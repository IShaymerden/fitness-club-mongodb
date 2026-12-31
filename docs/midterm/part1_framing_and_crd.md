# Midterm Report — Part 1: Project Framing, UML Diagrams & Final CRD

**Course:** Advanced Databases (NoSQL) — RBDNoSQL 2217  
**Team:** Askhat Bekeshev, Iskander Shaimerdinov, Ramazan Sagyngali (Group SE-2524)  
**Topic 9:** Fitness Club and Tracker  
**Part 1 Author:** Askhat Bekeshev (Stage 1: Project Framing, UML, Final CRD, Presentation)

---

## 1. Project Framing

### 1.1 System Goal and Relevance

The **Fitness Club & Tracker** database powers a unified platform for a single mid-sized fitness club serving ~2,000 active members, 25 personal trainers, and 5 membership plans. Club members use a mobile app and wearable fitness tracker to log daily steps and gym workouts, trainers monitor assigned clients and recent sessions, and front-desk reception verifies active memberships at the club entrance.

The system addresses two simultaneous operational pressures: high-frequency background telemetry (~128,000 automatic tracker updates per day, every 15 minutes per active member) and latency-sensitive front-desk operations (entrance checks under 100 ms where a member is physically waiting at the turnstile, plus durable recording of plan renewals and completed workouts).

### 1.2 Why MongoDB (Workload-Driven Justification)

The choice of MongoDB is driven directly by the club's access patterns rather than generic NoSQL claims:

1. **High-frequency daily step aggregation (Operation 1 & Operation 3):** Trackers send ~128,000 step updates per day (~4 updates/hour × 16 hours × 2,000 members). In MongoDB, `daily_activity` stores one document per `(memberId, date)` and updates it atomically with `$inc` and `upsert: true`. Reading a 30-day activity chart (Operation 3, ~1,000/day) then fetches at most 30 pre-aggregated documents using a single index scan on `{ memberId: 1, date: 1 }`, avoiding a relational table with millions of raw 15-minute intervals and expensive `GROUP BY` queries.
2. **Workouts and exercises are always read together (Operation 4 & Operation 5):** Each workout contains 4–10 exercises that are written once and always displayed together in a member's workout history (~500 reads/day). Embedding `exercises[]` directly inside `workouts` eliminates a `workouts JOIN exercises` on every history screen. Moreover, optional attributes such as `weightKg` (absent for bodyweight exercises like Plank) and `trainerId` (absent in ~70% of solo workouts) are naturally omitted without nullable columns.
3. **Sub-100 ms entrance verification without JOINs (Operation 2):** Reception checks a member's status, active plan name, expiration date, and total workout count ~860 times/day. In a normalized relational schema, this requires joining `members` with `plans` and running `COUNT(*)` over `workouts`. Using MongoDB's **Extended Reference** (`members.plan`) and **Computed** (`members.stats.totalWorkouts`) patterns, Operation 2 executes as a single primary-key lookup (`db.members.findOne({ _id })`) in one collection.
4. **Bounded M:N trainer relationships (Operation 7):** A member works with at most 3 trainers, while a trainer coaches ~40 members. Storing a bounded array `members.trainers` (`maxItems: 3`) with copied `{ _id, name }` avoids a relational junction table while a multikey index on `{ "trainers._id": 1 }` still serves a trainer's client list in milliseconds.

### 1.3 Analysis of Existing Systems

To validate which data must be read together on real user screens, we analyzed two widely used fitness platforms:

- **Strava (Workout & Activity Tracking):** On its workout feed and session detail screen, Strava renders session metadata (date, duration, workout type) together with all nested interval/exercise splits in one immediate view, while keeping daily/monthly activity trend charts on a separate progress screen. This confirms our decision to **embed `exercises[]` inside `workouts`** (always read together in Operation 5) while **referencing `daily_activity` in its own collection** (read independently over 30-day ranges in Operation 3 without bloating the `members` document).
- **Mindbody (Gym & Studio Management):** Mindbody's client management interface brings together a member's profile, active memberships/passes, and attendance history in one dashboard for staff. This shows that membership status and visit activity are routinely viewed alongside the member profile. Our model supports this access pattern explicitly via **Extended Reference** (`members.plan`) and the **Computed pattern** (`members.stats`) to meet our club's own under-100 ms entrance check requirement, accepting rare multi-document updates when a plan is renamed (`plans` → `members.plan.name`).

**What our system does better:** Rather than splitting club administration (Mindbody) and personal workout/tracker telemetry (Strava) into disconnected databases, our 5-collection MongoDB model unifies both workloads in one schema while enforcing strict document bounds (`maxItems: 3` trainers, `maxItems: 30` exercises, UTC day-truncated `daily_activity`) through `$jsonSchema` validation.

### 1.4 UML Diagrams

- **Use Case Diagram (`docs/midterm/use_case.png`):** Maps the five system actors (*Fitness Tracker*, *Club Member*, *Front Desk / Reception*, *Personal Trainer*, *Club Manager*) directly to all 10 workload operations (`Op 1` – `Op 10`) defined in Assignment 3 Step 1, including monthly peak-hours reporting (`Op 10`).
- **Sequence Diagram (`docs/midterm/sequence.png`):** Traces **Operation 4 (Save a Workout)** from the member's mobile app through the Backend API to MongoDB. It makes the exact cost of the Computed pattern explicit: two database writes (`db.workouts.insertOne(...)` followed by `db.members.updateOne(...)` with `$inc` / `$set` inside a session/transaction). Because Operation 4 runs ~860 times/day, this two-write cost is low and keeps Operation 2 (Entrance Check) at a single sub-100 ms read.

---

## 2. Final CRD and Changes Since Assignment 3

The final Collection Relationship Diagram is stored in `docs/midterm/crd_final.png`. The five-collection architecture (`plans`, `members`, `trainers`, `workouts`, `daily_activity`) remains intact, with the following refinements made while turning the Assignment 3 design into a working MongoDB database:

1. **Strict `$jsonSchema` enforcement on all 5 collections (`schema/create_collections.js`):** Every bound promised in Assignment 3 is now enforced at the database level with `validationLevel: "strict"` and `validationAction: "error"` — including `maxItems: 3` on `members.trainers`, `minItems: 1` / `maxItems: 30` on `workouts.exercises`, `maxItems: 10` on `plans.features`, and allowed `enum` values for `status`, `type`, `specialization`, and `durationDays`.
2. **Cross-field and temporal invariants:** Added `$expr` validation rules inside the validators: `members.plan.endDate > members.plan.startDate` (when a plan is present) and UTC day truncation (`$dateTrunc` to `"day"`) on `daily_activity.date` paired with a unique compound index `{ memberId: 1, date: 1 }` so each member has at most one activity document per calendar day.
3. **Extended JSON & numeric type alignment:** Sample and import files (`data/*.json`) were standardized as Extended JSON arrays (`[ ... ]`) using `$date`, `$oid`, and `$numberDecimal` (`plans.priceKzt`) so `mongoimport --jsonArray` passes strict schema validation without type mismatches.
4. **Diagram clarity fix (Assignment 3 feedback):** Fixed the ERD relationship lines in `docs/a3/erd.png` so all cardinality labels sit cleanly beside/above continuous connector lines rather than breaking them.

---

## AI Usage (Part 1 — Askhat Bekeshev)

I used an AI assistant to structure the project framing arguments around our Assignment 3 workload numbers, generate the initial draw.io XML and clean renderings for the Use Case and Sequence UML diagrams, and draft the slide deck. I verified every operation number (`Op 1`–`Op 10`), collection name, field name, and database call against our team's actual MongoDB schema and edited the final text and slides myself.
