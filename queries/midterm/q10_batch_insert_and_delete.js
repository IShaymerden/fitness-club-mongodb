// Q10 (operation 1). The tracker was offline for three days and sends them together.
// Then we learn that another person wore it. How do we add and delete these days?

// The days after the last saved day of this member.
const last = db.daily_activity.find({ memberId: 1024 }).sort({ date: -1 }).limit(1).next().date;
const day = (n) => new Date(last.getTime() + n * 24 * 60 * 60 * 1000);

printjson(db.daily_activity.insertMany([
  { memberId: 1024, date: day(1), steps: 7340,
    activeMinutes: 61, calories: 305, lastSyncAt: day(4) },
  { memberId: 1024, date: day(2), steps: 9120,
    activeMinutes: 78, calories: 384, lastSyncAt: day(4) },
  { memberId: 1024, date: day(3), steps: 15480,
    activeMinutes: 131, calories: 640, lastSyncAt: day(4) }
]));
db.daily_activity.find(
  { memberId: 1024, date: { $gt: last } }, { _id: 0, date: 1, steps: 1 }
).forEach((doc) => print(JSON.stringify(doc)));

printjson(db.daily_activity.deleteMany({ memberId: 1024, date: { $gt: last } }));
