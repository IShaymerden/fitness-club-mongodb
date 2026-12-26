// Q01 (operation 1). How do we add a new tracker interval?
db.daily_activity.updateOne(
  { memberId: 1024, date: ISODate("2026-12-26T00:00:00Z") },
  { $inc: { steps: 280, activeMinutes: 3, calories: 12 },
    $set: { lastSyncAt: ISODate("2026-12-26T14:45:00Z") } },
  { upsert: true }
);
