// Run once in an empty database. Merge this block into the team schema.
db.createCollection("members", {
  validator: { $and: [
    { $jsonSchema: {
      bsonType: "object",
      required: ["_id", "name", "email", "joinedAt", "status", "stats"],
      properties: {
        _id: { bsonType: "int", minimum: 1 },
        name: { bsonType: "string", minLength: 2, maxLength: 100 },
        email: { bsonType: "string", pattern: "^[^@ ]+@[^@ ]+$" },
        joinedAt: { bsonType: "date" },
        status: { enum: ["active", "frozen", "left"] },
        plan: {
          bsonType: "object",
          required: ["_id", "name", "startDate", "endDate"],
          properties: {
            _id: { bsonType: "int" },
            name: { bsonType: "string" },
            startDate: { bsonType: "date" },
            endDate: { bsonType: "date" }
          }
        },
        trainers: {
          bsonType: "array",
          maxItems: 3,
          items: {
            bsonType: "object",
            required: ["_id", "name"],
            properties: {
              _id: { bsonType: "int" },
              name: { bsonType: "string" }
            }
          }
        },
        stats: {
          bsonType: "object",
          required: ["totalWorkouts"],
          properties: {
            totalWorkouts: { bsonType: "int", minimum: 0 },
            lastWorkoutAt: { bsonType: "date" }
          }
        }
      }
    } },
    // A member may have no plan. If there is one, it must end after it starts.
    { $or: [
      { plan: { $exists: false } },
      { $expr: { $gt: ["$plan.endDate", "$plan.startDate"] } }
    ] }
  ] },
  validationLevel: "strict",
  validationAction: "error"
});
db.members.createIndex({ email: 1 }, { unique: true });
db.members.createIndex({ "trainers._id": 1 }); // operation 7: clients of a trainer
