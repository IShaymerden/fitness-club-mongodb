// Node.js, no packages. A fixed seed keeps the exported fixtures reproducible.
const fs = require("node:fs");
const path = require("node:path");
let seed = 2524;
function random(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor(seed / 4294967296 * n);
}
const pick = a => a[random(a.length)];
function shuffle(a) {
  for (let i = a.length - 1; i > 0; --i) {
    const j = random(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const range = n => Array.from({ length: n }, (_, i) => i);
const date = (day, minutes = 0) => ({
  $date: new Date(Date.UTC(2026, 6, 1 + day, 0, minutes)).toISOString()
});
const oid = (time, serial) => ({
  $oid: (Date.parse(time.$date) / 1000 | 0).toString(16) + "a3c5220001" + serial.toString(16).padStart(6, "0")
});
const plans = ["Basic", "Standard", "Premium", "Student", "Family"].map((name, i) => ({
  _id: i + 1, name, priceKzt: { $numberDecimal: String([15000,39000,85000,9500,260000][i]) + ".00" },
  durationDays: [30,90,180,30,365][i],
  features: ["Gym access", ...[[], ["Group classes"], ["Group classes","Pool","Sauna"],
    ["Off-peak classes"], ["Pool","Family classes"]][i]]
}));
const first = "Arman Askar Sanzhar Timur Ruslan Madi Alik Adil Nurlan Ilyas Amina Aliya Dina Zarina Dana Kamila Madina Anel Asel Sabina".split(" ");
const last = "Amanov Bekov Zhanov Serikov Karimov Temirov Nurin Saparov Kadyrov".split(" ");
const people = shuffle(last.flatMap(s => first.map((f,i) => f + " " + s + (i >= 10 ? "a" : ""))));
const exercises = {
  strength: ["Barbell Back Squat","Bench Press","Plank","Deadlift","Dumbbell Row","Leg Press","Cable Curl","Face Pull"],
  cardio: ["Treadmill Run","Plank","Jump Rope","Cycling","Rowing","Step Up","Elliptical"],
  yoga: ["Plank","Downward Dog","Warrior II","Tree Pose","Child Pose","Bridge Pose","Cobra Pose"],
  crossfit: ["Barbell Back Squat","Treadmill Run","Plank","Burpee","Box Jump","Wall Ball","Pull Up"]
};
const trainers = range(25).map(i => ({
  _id: i + 1, name: i === 6 ? "Daniyar Seitov" : people.pop(),
  specialization: i === 6 ? "strength" : Object.keys(exercises)[i % 4],
  experienceYears: 1 + random(17), status: i < 22 ? "active" : i === 24 ? "left" : "on_leave"
}));
function routine(type) {
  const pool = exercises[type].slice();
  const chosen = [];
  const count = 4 + random(3);
  while (chosen.length < count) {
    const index = random(10) < 7 ? 0 : random(pool.length);
    const [name] = pool.splice(index, 1);
    const item = { name, sets: 2 + random(3), reps: 6 + random(10) };
    if (/Squat|Press|Deadlift|Row$|Curl/.test(name)) item.weightKg = 10 + 2.5 * random(24);
    if (["Treadmill Run","Cycling","Rowing","Elliptical"].includes(name)) item.sets = item.reps = 1;
    chosen.push(item);
  }
  return chosen;
}
const members = [], workouts = [], daily_activity = [];
// 4 regulars (4/week), 12 weekly visitors, occasional visitors and inactive accounts.
const coached = shuffle(range(400).map(i => i < 120));
for (let i = 0; i < 120; i++) {
  const memberId = 1001 + i, demo = memberId === 1024;
  const status = i < 98 ? "active" : i < 110 ? "frozen" : "left";
  const joined = random(30);
  const m = {
    _id: memberId, name: demo ? "Aigerim Omarova" : people.pop(),
    email: "member" + memberId + "@example.com", joinedAt: date(joined),
    status, stats: { totalWorkouts: 0 }
  };
  if (status !== "left") {
    const { _id, name, durationDays } = demo ? plans[1] : pick(plans);
    const start = Math.max(joined, 183 - random(durationDays));
    m.plan = { _id, name, startDate: date(start), endDate: date(start + durationDays) };
  }
  const count = i < 4 ? 24 : i < 16 ? 8 : i < 32 ? 4 : i < 104 ? 2 : 0;
  const coaches = demo ? [trainers[6]] : shuffle(trainers.slice(0,22)).slice(0, 1 + random(3));
  const offset = demo ? 154 : joined + random(90);
  for (let k = 0; k < count; k++) {
    const day = i < 4 ? offset + Math.floor(k * 7 / 4) : i < 16 || demo ? offset + 7*k :
      joined + k*37 + random(37);
    const startedAt = date(day, 60*(2 + random(14)) + 15*random(4));
    const coach = coached[workouts.length] ? pick(coaches) : null;
    const type = coach?.specialization ?? pick(["strength","strength","cardio","cardio","yoga","crossfit"]);
    const w = { _id: oid(startedAt, workouts.length), memberId, startedAt,
      durationMin: 35 + 5*random(10), type, exercises: routine(type) };
    if (coach) w.trainerId = coach._id;
    workouts.push(w);
    m.stats.totalWorkouts++;
    m.stats.lastWorkoutAt = startedAt;
    if (coach || demo) m.trainers = coaches.map(({_id, name}) => ({_id, name}));
  }
  members.push(m);
  const days = demo ? [154,161,168,175,178] :
    shuffle(range((status === "left" ? 120 : 183) - joined)).slice(0,5).map(d => d + joined);
  for (const d of days) {
    const steps = 800 + random(14500), activeMinutes = Math.round(steps / 145) + random(25);
    const lastSyncAt = date(d, demo && d === 178 ? 810 : 960 + random(170));
    daily_activity.push({ _id: oid(lastSyncAt, 1000 + daily_activity.length), memberId, date: date(d),
      steps, activeMinutes, calories: Math.round(steps * 0.038 + activeMinutes * 2), lastSyncAt });
  }
}
for (const [key, rows] of Object.entries({ plans, trainers, members, workouts, daily_activity })) {
  const lines = rows.map(row => JSON.stringify(row)).join(",\n");
  fs.writeFileSync(path.join(__dirname, key + ".json"), "[\n" + lines + "\n]\n");
  console.log(key, rows.length);
}
