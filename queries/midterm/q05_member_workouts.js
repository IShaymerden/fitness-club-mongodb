// Q05 (operation 5). What are the last 10 gym workouts of the member
// that were longer than 30 minutes?
db.workouts.find(
  { memberId: 1024,
    type: { $in: ["strength", "crossfit"] },
    durationMin: { $gt: 30 } },
  { _id: 0, startedAt: 1, type: 1, durationMin: 1 }
).sort({ startedAt: -1 }).limit(10).forEach((doc) => print(JSON.stringify(doc)));
