// Runs the ten midterm queries in order. Start it from the main folder of the project.
[
  "q01_sync", "q02_entry", "q03_activity", "q04_save_workout", "q05_member_workouts",
  "q06_renew_plan_and_sync", "q07_trainer_clients", "q08_trainer_workouts_lookup",
  "q09_exercises_and_nor", "q10_batch_insert_and_delete"
].forEach((name) => {
  print("\n=== " + name);
  load("queries/midterm/" + name + ".js");
});
