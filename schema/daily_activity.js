// Run once in an empty database. Merge this block into the team schema.
db.createCollection("daily_activity", {
  validator: { $and: [
    { $jsonSchema: {
      bsonType: "object",
      required: ["_id", "memberId", "date", "steps", "activeMinutes", "lastSyncAt"],
      properties: {
        _id: { bsonType: "objectId" },
        memberId: { bsonType: "int" },
        date: { bsonType: "date" },
        steps: { bsonType: "int", minimum: 0, maximum: 100000 },
        activeMinutes: { bsonType: "int", minimum: 0, maximum: 1440 },
        calories: { bsonType: "int", minimum: 0, maximum: 10000 },
        lastSyncAt: { bsonType: "date" }
      }
    } },
    { $expr: { $eq: ["$date", { $dateTrunc: { date: "$date", unit: "day", timezone: "UTC" } }] } }
  ] },
  validationLevel: "strict",
  validationAction: "error"
});
db.daily_activity.createIndex({ memberId: 1, date: 1 }, { unique: true });
