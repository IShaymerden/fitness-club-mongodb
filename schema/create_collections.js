// Run once against an empty database in mongosh.
(() => {
  const names = ["plans", "trainers", "members", "workouts", "daily_activity"];
  if (db.getCollectionNames().some(n => names.includes(n))) {
    throw new Error("Choose a fresh database. Existing collections were left intact.");
  }
  const integer = (minimum, maximum) => ({
    bsonType: "number", multipleOf: 1, minimum,
    ...(maximum === undefined ? {} : { maximum })
  });
  const object = (required, properties) => ({ bsonType: "object", required, properties });
  const oneOf = (...values) => ({ bsonType: "string", enum: values });
  const id = integer(1), oid = { bsonType: "objectId" }, date = { bsonType: "date" };
  const name = { bsonType: "string", minLength: 2, maxLength: 100 };
  const type = oneOf("strength", "cardio", "yoga", "crossfit");
  const planName = oneOf("Basic", "Standard", "Premium", "Student", "Family");

  function create(collection, schema, extra) {
    const rule = { $jsonSchema: schema };
    db.createCollection(collection, {
      validator: extra ? { $and: [rule, extra] } : rule,
      validationLevel: "strict", validationAction: "error"
    });
  }

  create("plans", object(["_id", "name", "priceKzt", "durationDays"], {
    _id: id, name: planName,
    priceKzt: { bsonType: "decimal", minimum: 0, exclusiveMinimum: true },
    durationDays: { bsonType: "number", enum: [30, 90, 180, 365] },
    features: { bsonType: "array", maxItems: 10, items: { bsonType: "string" } }
  }));

  create("trainers", object(["_id", "name", "specialization", "experienceYears", "status"], {
    _id: id, name, specialization: type, experienceYears: integer(0, 50),
    status: oneOf("active", "on_leave", "left")
  }));

  create("members", object(["_id", "name", "email", "joinedAt", "status", "stats"], {
    _id: id, name, email: { bsonType: "string", pattern: "^[^@ ]+@[^@ ]+$" },
    joinedAt: date, status: oneOf("active", "frozen", "left"),
    plan: object(["_id", "name", "startDate", "endDate"], {
      _id: id, name: planName, startDate: date, endDate: date
    }),
    trainers: { bsonType: "array", maxItems: 3, items: object(["_id", "name"], { _id: id, name }) },
    stats: object(["totalWorkouts"], { totalWorkouts: integer(0), lastWorkoutAt: date })
  }), { $or: [
    { plan: { $exists: false } },
    { $expr: { $gt: ["$plan.endDate", "$plan.startDate"] } }
  ] });

  create("workouts", object(["_id", "memberId", "startedAt", "durationMin", "type", "exercises"], {
    _id: oid, memberId: id, trainerId: id, startedAt: date, durationMin: integer(5, 300), type,
    exercises: {
      bsonType: "array", minItems: 1, maxItems: 30,
      items: object(["name", "sets", "reps"], {
        name: { bsonType: "string", minLength: 1 }, sets: integer(1, 100), reps: integer(1, 100),
        weightKg: { bsonType: "number", minimum: 0, maximum: 500 }
      })
    }
  }));

  create("daily_activity", object(["_id", "memberId", "date", "steps", "activeMinutes", "lastSyncAt"], {
    _id: oid, memberId: id, date, steps: integer(0, 100000), activeMinutes: integer(0, 1440),
    calories: integer(0, 10000), lastSyncAt: date
  }), { $expr: { $eq: ["$date", { $dateTrunc: { date: "$date", unit: "day", timezone: "UTC" } }] } });

  db.members.createIndex({ email: 1 }, { unique: true });
  db.members.createIndex({ "trainers._id": 1 });
  db.daily_activity.createIndex({ memberId: 1, date: 1 }, { unique: true });
  db.workouts.createIndex({ memberId: 1, startedAt: -1 });
  db.workouts.createIndex({ trainerId: 1, startedAt: -1 });
  print("Created 5 validated collections and 5 secondary indexes.");
})();
