# Part 2. Diagrams, workouts and trainers

Assignment 3. Topic 9: Fitness club and tracker. Participant 2.

## Step 2. Diagrams and relationships

### ERD and CRD

We drew two diagrams in draw.io. The ERD (`erd.png`) shows the fitness club itself, without any database. It has six entities: `Plan`, `Member`, `Trainer`, `Workout`, `Exercise` and `DailyActivity`. Every line has a cardinality with numbers.

The CRD (`crd.png`) shows what is stored in MongoDB. It has five collections: `members`, `plans`, `trainers`, `workouts` and `daily_activity`. Yellow blocks are embedded data, and arrows are references to another collection.

The main difference is `Exercise`. In the ERD it is a separate entity. In the CRD it is an array inside `workouts`, so it does not have its own collection.

Where the numbers come from: a member trains 3 times a week, so 3 × 52 = 156 workouts per year. We assume that 30% of workouts are done with a trainer, so one trainer has 312,000 × 0.3 ÷ 25 ≈ 3,700 workouts per year.

### Workout and exercises

This is a one-to-many relationship. One workout has 4–10 exercises. They are always read together: when a member opens the workout history, the exercises are shown too (operation 5). We search by exercise only once a day, in the report of popular exercises (operation 9). After a workout is saved, its exercises almost never change. **Decision: embed.** The `exercises` array is stored inside each workout.

### Trainer and workouts

This is also a one-to-many relationship, but a much bigger one. One trainer has about 3,700 workouts per year, and the number keeps growing. The trainer profile is opened without the workouts. We search workouts by trainer and by date when a trainer checks the latest sessions (operation 8). New workouts appear every day with no limit. **Decision: reference.** Each workout stores `trainerId`. If the member trained alone, the field is not there.

## Step 3. Collections

### `workouts`

| Field | BSON type | Required | Allowed values |
| --- | --- | --- | --- |
| `_id` | ObjectId | yes | created by MongoDB |
| `memberId` | Int32 | yes | `_id` from `members` |
| `trainerId` | Int32 | no | `_id` from `trainers` |
| `startedAt` | Date | yes | not in the future |
| `durationMin` | Int32 | yes | 5–300 |
| `type` | String | yes | `strength`, `cardio`, `yoga`, `crossfit` |
| `exercises` | Array | yes | 1–30 objects |
| `exercises.name` | String | yes | name of the exercise |
| `exercises.sets`, `exercises.reps` | Int32 | yes | 1–100 |
| `exercises.weightKg` | Double | no | 0–500, missing for bodyweight exercises |

Sample document (`data/samples/workouts.json`):

```json
[
  {
    "_id": {
      "$oid": "676af4c2a1b2c3d4e5f60914"
    },
    "memberId": 1024,
    "trainerId": 7,
    "startedAt": {
      "$date": "2026-12-24T18:30:00Z"
    },
    "durationMin": 60,
    "type": "strength",
    "exercises": [
      {
        "name": "Barbell Back Squat",
        "sets": 4,
        "reps": 8,
        "weightKg": 45.0
      },
      {
        "name": "Romanian Deadlift",
        "sets": 3,
        "reps": 10,
        "weightKg": 35.0
      },
      {
        "name": "Dumbbell Shoulder Press",
        "sets": 3,
        "reps": 12,
        "weightKg": 10.0
      },
      {
        "name": "Lat Pulldown",
        "sets": 3,
        "reps": 10,
        "weightKg": 30.0
      },
      {
        "name": "Plank",
        "sets": 3,
        "reps": 1
      }
    ]
  }
]
```

**Operations:** 4 (save a workout), 5 (last 10 workouts of a member), 8 (latest workouts for a trainer), 9 (report of popular exercises).

**Planned indexes:**
- `{ memberId: 1, startedAt: -1 }` for operation 5
- `{ trainerId: 1, startedAt: -1 }` for operation 8

Here `-1` means newest first, so the last 10 workouts come straight from the index.

**Growth check:** the `exercises` array has at most 30 items and does not grow after the workout is saved. Only the number of documents grows, about 312,000 per year, and this is normal.

### `trainers`

| Field | BSON type | Required | Allowed values |
| --- | --- | --- | --- |
| `_id` | Int32 | yes | greater than 0 |
| `name` | String | yes | 2–100 characters |
| `specialization` | String | yes | `strength`, `cardio`, `yoga`, `crossfit` |
| `experienceYears` | Int32 | yes | 0–50 |
| `status` | String | yes | `active`, `on_leave`, `left` |

Sample document (`data/samples/trainers.json`):

```json
[
  {
    "_id": 7,
    "name": "Daniyar Seitov",
    "specialization": "strength",
    "experienceYears": 7,
    "status": "active"
  }
]
```

**Operations:** 7 (clients of a trainer) and 8 (latest workouts of a trainer). Both use the trainer `_id`.

**Planned indexes:** the default `_id` index is enough, because there are only 25 trainers.

**Growth check:** there are no growing arrays. The clients of a trainer are stored in `members.trainers`, and the workouts are stored in `workouts`.

## Step 4. Computed pattern

**Problem:** the front desk wants to see how often a member comes to the club. Without a stored number, we have to count the member's workouts every time.

**Before:** `members` has no number, so we count again on every visit.

```js
db.workouts.countDocuments({ memberId: 1024 })
```

**After:** the number is already in the member document.

```json
{
  "_id": 1024,
  "name": "Aigerim Omarova",
  "stats": {
    "totalWorkouts": 42,
    "lastWorkoutAt": { "$date": "2026-12-24T18:30:00Z" }
  }
}
```

**Benefit:** operation 2 stays one read from one collection. The front desk sees "42 workouts" without a second query.

**Cost:** operation 4 now makes two writes: the workout and the counter. If the second write fails, the number will be wrong. So we run both writes in one transaction, or recount the numbers from time to time.

```js
db.members.updateOne(
  { _id: 1024 },
  {
    $inc: { "stats.totalWorkouts": 1 },
    $set: { "stats.lastWorkoutAt": new Date("2026-12-24T18:30:00Z") }
  }
)
```

## AI usage

I used an AI assistant to check that the JSON samples are valid, to get a first layout of the ERD in draw.io and to fix my English in Steps 2–4. I checked all numbers, field names and IDs against Part 1, changed the sample data and rewrote the paragraphs in my own words.
