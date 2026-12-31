# 5-Minute Defense Speaker Notes (6 Slides)

Total time budget: **~4.5 minutes** (strictly under the 5-minute limit).

- **Slide 1 — Title (15 sec, Askhat):** Introduce the team, Topic 9 (Fitness Club & Tracker), and the goal: turning our Assignment 3 paper model into a reproducible MongoDB database.
- **Slide 2 — Goal, Workload & Why MongoDB (50 sec, Askhat):** Explain the club scale (2,000 members, 25 trainers, 5 plans) and the two key pressures: 128k daily tracker updates and < 100 ms entrance check-in. Mention Strava (embedded workout details) and Mindbody (denormalized check-in screen) and how our model unifies both.
- **Slide 3 — Final CRD & Changes Since A3 (45 sec, Askhat):** Walk through the 5 collections (`plans`, `members`, `trainers`, `workouts`, `daily_activity`), embedded blocks (yellow), references (arrows), and highlight the 3 Midterm upgrades: strict `$jsonSchema` on all 5 collections, `$expr` cross-field/UTC-day rules, and Extended JSON arrays.
- **Slide 4 — Core Operation: Save Workout Sequence Diagram (45 sec, Askhat):** Trace Operation 4 (`POST /workouts` → `workouts.insertOne` → `members.updateOne` `$inc`/`$set`). Explicitly state the trade-off: 2 writes (~860/day) keep Operation 2 (Entrance Check) at 1 single read (< 100 ms) without `COUNT(*)`.
- **Slide 5 — Schema Validation & Generated Data (45 sec, Iskander):** Show strict validation (`validationLevel: "strict"`, `validationAction: "error"`), the rejected insert (error code `121`), generated dataset sizes (400 workouts, 600 daily_activity), `mongoimport` + `insertMany`, and `$lookup` integrity check (0 orphaned references).
- **Slide 6 — Live Demo: 2 Queries & Driver App (60 sec, Roma):** Switch to terminal and run 2 live queries (`q02_entry.js` single-read check-in and `q08_trainer_workouts_lookup.js` with `$lookup`) + `node app/index.js` showing read + write through the MongoDB driver.
