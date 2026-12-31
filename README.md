# Fitness club and tracker | MongoDB

Advanced Databases (NoSQL), topic 9, group SE-2524.
Team: Ramazan Sagyngali, Askhat Bekeshev, Iskander Shaimerdinov.

A database for one fitness club: members, plans, trainers, workouts and daily activity from a tracker.

## What you need

| Tool | Version |
| --- | --- |
| MongoDB Community Server | 8.0 or newer (tested on 8.0.40 and 9.0.9) |
| mongosh | 2.x |
| mongoimport (MongoDB Database Tools) | 100.x |
| Node.js | 20.19 or newer (tested on 22) |

MongoDB must be running on `127.0.0.1:27017`. Run all commands from the main folder of the project.

## Rebuild the database

**1. Delete the old database** (step 2 stops if the collections already exist)

```sh
mongosh "mongodb://127.0.0.1:27017/fitness_club" --quiet --eval "db.dropDatabase()"
```

**2. Create the collections with validators**

```sh
mongosh "mongodb://127.0.0.1:27017/fitness_club" --quiet --file schema/create_collections.js
```

**3. Generate the data** (the files are the same after every run)

```sh
node data/generate_data.js
```

**4. Load plans, trainers and members with mongoimport**

```sh
mongoimport --uri "mongodb://127.0.0.1:27017/fitness_club" --collection plans --file data/plans.json --jsonArray --stopOnError
mongoimport --uri "mongodb://127.0.0.1:27017/fitness_club" --collection trainers --file data/trainers.json --jsonArray --stopOnError
mongoimport --uri "mongodb://127.0.0.1:27017/fitness_club" --collection members --file data/members.json --jsonArray --stopOnError
```

Each command must end with `0 document(s) failed to import`.

**5. Load workouts and daily activity with insertMany**

```sh
mongosh "mongodb://127.0.0.1:27017/fitness_club" --quiet --file data/load_data.js
```

**6. Check the data and the references**

```sh
mongosh "mongodb://127.0.0.1:27017/fitness_club" --quiet --file data/check_references.js
```

Expected: 5 plans, 25 trainers, 120 members, 400 workouts, 600 daily_activity, 0 orphans, 0 mismatches and `All checks passed.` Run this check before the queries, because the queries change the data.

**7. See a rejected insert**

```sh
mongosh "mongodb://127.0.0.1:27017/fitness_club" --quiet --file schema/test_rejected_insert.js
```

MongoDB answers with code 121.

## Run the queries

One query:

```sh
mongosh "mongodb://127.0.0.1:27017/fitness_club" --quiet --file queries/midterm/q02_entry.js
```

All ten queries in order:

```sh
mongosh "mongodb://127.0.0.1:27017/fitness_club" --quiet --file queries/run_all.js
```

Q01, Q04 and Q06 change the data: every run adds steps, adds one workout and moves the plan dates. To get the first results again, rebuild the database.

## Run the application

Create the file `.env` in the main folder. On Windows (cmd):

```bat
copy .env.example .env
```

On macOS or Linux:

```sh
cp .env.example .env
```

Then:

```sh
cd app
npm install
node index.js
```

The program reads the membership and the last 5 workouts of member 1024, then adds 350 steps to the current day. Another member and another number of steps: `node index.js 1024 500`.

## Folders

- `schema/`: validators and the rejected insert
- `data/`: generator, loader, check and JSON files
- `queries/midterm/`: ten queries, each with its question and operation number
- `app/`: Node.js program, one read and one write
- `tests/`: first tests of operations 1–3 in a separate database
- `docs/a3/`: ERD and CRD from Assignment 3
- `docs/midterm/`: report, slides, final CRD and UML diagrams
