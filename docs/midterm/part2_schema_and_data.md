# Fitness Club & Tracker · Schema and data

## 3. Collections and schema validation

All five collections use strict `$jsonSchema` validators with `validationAction: "error"`. Plans require positive Decimal128 prices and one of four durations. Trainer records restrict specialization, employment status and years of experience. Members can have up to three trainers. A plan must end after it starts. Workouts last 5–300 minutes and contain 1–30 exercises. Each exercise requires a name, sets and reps. Activity dates must equal their UTC midnight value under `$dateTrunc`.

Unique indexes protect member emails and member–day pairs. Three more indexes support trainer assignments and workout history by member or trainer.

### Rejected insert

```js
db.workouts.insertOne({
  _id: new ObjectId(), memberId: 1024, startedAt: new Date(),
  durationMin: 500, type: "strength", exercises: []
});
```

MongoDB returned `MongoServerError: Document failed validation (code 121)`. The session exceeded the 300-minute limit and contained no exercises.

![Both failed rules in mongosh](reject.png)

## 4. Data population and import

A seeded Node.js generator produced 1,150 synthetic documents. We imported 5 plans, 25 trainers and 120 members with `mongoimport --jsonArray`. We then loaded 400 workouts and 600 daily activity records with `insertMany`. The records span July–December 2026 and include 120 coached sessions and 280 solo sessions. Attendance varies from four visits per week to no visits. All five `$lookup` checks returned zero orphaned references. Every copied plan and trainer name matched its source. Recomputing workout counts and latest timestamps from the sessions found zero discrepancies.

![Counts and integrity checks in mongosh](check.png)

The figures show captured mongosh output replayed in an xterm.js terminal. The run used MongoDB 8.0.40 on an isolated local port. The commands below use the default port.

## Load and verify the fitness club dataset

Run from the repository root with Node.js, MongoDB 8.0, mongosh and MongoDB Database Tools on PATH. Start with an empty `fitness_club` database. For another run, choose a fresh database name in every URI. The setup script stops if any target collection exists.

```sh
node data/generate_data.js
mongosh "mongodb://127.0.0.1:27017/fitness_club" --file schema/create_collections.js
mongoimport --uri "mongodb://127.0.0.1:27017/fitness_club" --collection plans --file data/plans.json --jsonArray --stopOnError
mongoimport --uri "mongodb://127.0.0.1:27017/fitness_club" --collection trainers --file data/trainers.json --jsonArray --stopOnError
mongoimport --uri "mongodb://127.0.0.1:27017/fitness_club" --collection members --file data/members.json --jsonArray --stopOnError
mongosh "mongodb://127.0.0.1:27017/fitness_club" --file data/load_data.js
mongosh "mongodb://127.0.0.1:27017/fitness_club" --file schema/test_rejected_insert.js
mongosh "mongodb://127.0.0.1:27017/fitness_club" --file data/check_references.js
```

Run the checks before modifying the dataset. For member 1024, Q01 updated the December 26 record, Q02 returned an active Standard plan and Q03 returned five days in the requested window.

## AI usage

OpenAI Codex helped implement the validators, generator, import scripts and integrity checks from the team’s schema and workload requirements. Codex ran the scripts against an isolated MongoDB instance, checked the results against Q01–Q03 and drafted this report.
