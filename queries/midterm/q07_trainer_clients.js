// Q07 (operation 7). Which current clients of trainer 7 have a plan with group classes
// (every plan except Basic)?
db.members.find(
  { $and: [
      { "trainers._id": 7 },
      { status: { $ne: "left" } },
      { "plan.name": { $ne: "Basic" } }
  ] },
  { name: 1, status: 1, "plan.name": 1, "plan.endDate": 1 }
).sort({ name: 1 }).forEach((doc) => print(JSON.stringify(doc)));
