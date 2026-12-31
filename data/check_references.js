(() => {
  const errors = [];
  function check(label, actual, expected = 0) {
    print(label + ": " + actual);
    if (actual !== expected) errors.push(label + " expected " + expected);
  }
  for (const [name, count] of Object.entries({
    plans: 5, trainers: 25, members: 120, workouts: 400, daily_activity: 600
  })) check(name, db[name].countDocuments(), count);

  function audit(source, field, from, before = [], copied) {
    const pipeline = [...before, { $lookup: {
      from, localField: field, foreignField: "_id", as: "target"
    } }];
    const count = match => {
      const rows = db[source].aggregate([...pipeline, { $match: match }, { $count: "n" }]).toArray();
      return rows.length ? rows[0].n : 0;
    };
    check(source + "." + field + " -> " + from + " orphans", count({ target: { $size: 0 } }));
    if (copied) check(copied + " mismatches", count({
      $expr: { $ne: ["$" + copied, { $arrayElemAt: ["$target.name", 0] }] }
    }));
  }
  audit("workouts", "memberId", "members");
  audit("workouts", "trainerId", "trainers", [{ $match: { trainerId: { $exists: true } } }]);
  audit("daily_activity", "memberId", "members");
  audit("members", "plan._id", "plans", [{ $match: { plan: { $exists: true } } }], "plan.name");
  // Check each assignment separately, even when another trainer matches.
  audit("members", "trainers._id", "trainers", [{ $unwind: "$trainers" }], "trainers.name");

  const badStats = db.members.aggregate([
    { $lookup: { from: "workouts", localField: "_id", foreignField: "memberId", as: "sessions" } },
    { $match: { $expr: { $or: [
      { $ne: ["$stats.totalWorkouts", { $size: "$sessions" }] },
      { $ne: [{ $ifNull: ["$stats.lastWorkoutAt", null] }, { $max: "$sessions.startedAt" }] }
    ] } } },
    { $project: { _id: 1 } }
  ]).toArray();
  check("Workout stats mismatches", badStats.length);
  check("Coached workouts", db.workouts.countDocuments({ trainerId: { $exists: true } }), 120);
  check("Demo member with plan 2 and trainer 7", db.members.countDocuments({
    _id: 1024, name: "Aigerim Omarova", status: "active", "plan._id": 2,
    trainers: { $elemMatch: { _id: 7, name: "Daniyar Seitov" } }
  }), 1);
  if (errors.length) throw new Error(errors.join(", "));
  print("All checks passed.");
})();
