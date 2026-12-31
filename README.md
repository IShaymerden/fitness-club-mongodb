# Fitness Club | MongoDB

Advanced Databases (NoSQL) · Topic 9 · Team midterm project

[Schema and data report](docs/midterm/part2_schema_and_data.md) · [Unified schema](schema/create_collections.js)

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

## Run the activity tests

Use MongoDB Community Server 8.0 and mongosh 2.14.3. Start a local MongoDB instance and run this command from the repository root.

```sh
mongosh "mongodb://127.0.0.1:27017/participant3_test" --quiet --file tests/check.js
```

The script requires an empty participant3_test database and leaves its fixtures there. It checks the daily upsert, totals, membership projection, date boundaries, duplicate records and invalid values. Expected rejection codes are 11000 and 121. For another run, choose a fresh test database name in both the command and the guard in tests/check.js.

## Project files

- Diagrams: [ERD](docs/a3/erd.png) and [CRD](docs/a3/crd.png)
- [Sample documents](data/samples) for all five collections
- Original schema drafts: [members](schema/members.js), [plans](schema/plans.js), [daily activity](schema/daily_activity.js)
- [Workload queries](queries/midterm) for operations 1–3
- Report parts: [Part 1](docs/midterm/Workload.docx), [Part 2](docs/a3/A3_Part2_Diagrams_Workouts_Trainers.docx), [Part 3](docs/midterm/Activity.pdf)

## Team

Ramazan Sagyngali, Askhat Bekeshev, Iskander Shaimerdinov. Group SE-2524.
