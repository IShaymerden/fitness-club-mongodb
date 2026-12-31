// Run from the repository root after the three mongoimport commands.
(() => {
  const read = name => EJSON.parse(require("fs").readFileSync("data/" + name + ".json", "utf8"));
  for (const [name, count] of Object.entries({
    plans: 5, trainers: 25, members: 120, workouts: 0, daily_activity: 0
  })) {
    const info = db.getCollectionInfos({ name })[0];
    if (!info?.options.validator || db[name].countDocuments() !== count)
      throw new Error("Check schema and initial count for " + name);
  }
  const workouts = read("workouts"), days = read("daily_activity");
  if (workouts.length !== 400 || days.length !== 600) throw new Error("Regenerate the data first.");
  db.workouts.insertMany(workouts);
  db.daily_activity.insertMany(days);
  print("insertMany: " + db.workouts.countDocuments() + " workouts, " +
    db.daily_activity.countDocuments() + " daily activity records.");
})();
