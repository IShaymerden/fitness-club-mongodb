// Q09 (operation 9). In which last 10 workouts did members do the Barbell Back Squat,
// without yoga and very short visits?
db.workouts.find(
  { "exercises.name": "Barbell Back Squat",
    $nor: [ { type: "yoga" }, { durationMin: { $lte: 25 } } ] },
  { _id: 0, memberId: 1, startedAt: 1, type: 1, durationMin: 1 }
).sort({ startedAt: -1 }).limit(10).forEach((doc) => print(JSON.stringify(doc)));
