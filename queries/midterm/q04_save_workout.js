// Q04 (operation 4). How do we save a finished workout and count it for the member?

// Step 1. The workout with its exercises is one document.
printjson(db.workouts.insertOne({
  memberId: 1024,
  trainerId: 7,
  startedAt: ISODate("2026-12-26T13:00:00Z"),
  durationMin: 55,
  type: "strength",
  exercises: [
    { name: "Barbell Back Squat", sets: 4, reps: 8, weightKg: 47.5 },
    { name: "Lat Pulldown", sets: 3, reps: 10, weightKg: 32.5 },
    { name: "Plank", sets: 3, reps: 1 }
  ]
}));

// Step 2. The counter in the profile must follow the workouts (Computed pattern).
printjson(db.members.updateOne(
  { _id: 1024 },
  { $inc: { "stats.totalWorkouts": 1 },
    $set: { "stats.lastWorkoutAt": ISODate("2026-12-26T13:00:00Z") } }
));
