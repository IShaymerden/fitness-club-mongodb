# Fitness Club | MongoDB

Advanced Databases (NoSQL) · Topic 9 · Team midterm project

This first contribution covers daily activity, member check-in and 30-day history. The check-in test uses a synthetic member until the team integrates the members collection.

## Run the activity tests

Use MongoDB Community Server 8.0 and mongosh 2.14.3. Start a local MongoDB instance and run this command from the repository root.

```sh
mongosh "mongodb://127.0.0.1:27017/participant3_test" --quiet --file tests/check.js
```

The script requires an empty participant3_test database and leaves its fixtures there. It checks the daily upsert, totals, membership projection, date boundaries, duplicate records and invalid values. Expected rejection codes are 11000 and 121. For another run, choose a fresh test database name in both the command and the guard in tests/check.js.

## Project files

- Diagrams: [ERD](docs/a3/erd.png) and [CRD](docs/a3/crd.png)
- [Sample documents](data/samples) for all five collections
- Schemas: [members](schema/members.js), [plans](schema/plans.js), [daily activity](schema/daily_activity.js)
- [Workload queries](queries/midterm) for operations 1–3
- Report parts: [Part 1](docs/midterm/Workload.docx), [Part 2](docs/a3/A3_Part2_Diagrams_Workouts_Trainers.docx), [Part 3](docs/midterm/Activity.pdf)

## Team

Ramazan Sagyngali, Askhat Bekeshev, Iskander Shaimerdinov. Group SE-2524.
