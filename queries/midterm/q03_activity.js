// Q03 (operation 3). How active was the member over the 30 days ending Dec 26?
db.daily_activity.find(
  { memberId: 1024, date: {
      $gte: ISODate("2026-11-27T00:00:00Z"),
      $lte: ISODate("2026-12-26T00:00:00Z") } },
  { _id: 0, date: 1, steps: 1, activeMinutes: 1 }
).sort({ date: 1 }).forEach((doc) => print(JSON.stringify(doc)));
