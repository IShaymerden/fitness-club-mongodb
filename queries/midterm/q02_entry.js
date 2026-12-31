// Q02 (operation 2). What membership details does reception need at entry?
printjson(db.members.findOne(
  { _id: 1024 },
  { _id: 0, name: 1, status: 1, plan: 1, "stats.totalWorkouts": 1 }
));
