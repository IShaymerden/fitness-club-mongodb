// Run once in an empty database. Merge this block into the team schema.
db.createCollection("plans", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["_id", "name", "priceKzt", "durationDays"],
    properties: {
      _id: { bsonType: "int", minimum: 1 },
      name: { enum: ["Basic", "Standard", "Premium", "Student", "Family"] },
      priceKzt: { bsonType: "decimal", minimum: 0, exclusiveMinimum: true },
      durationDays: { bsonType: "int", enum: [30, 90, 180, 365] },
      features: { bsonType: "array", maxItems: 10, items: { bsonType: "string" } }
    }
  } },
  validationLevel: "strict",
  validationAction: "error"
});
