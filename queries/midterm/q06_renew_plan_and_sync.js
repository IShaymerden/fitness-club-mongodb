// Q06 (operation 6). How do we renew the member's plan, and how do we keep
// the copied plan name correct when the club renames a plan?

// Part A. Renewal. Follow the reference: the duration is stored only in plans.
const member = db.members.findOne({ _id: 1024 }, { plan: 1 });
const plan = db.plans.findOne({ _id: member.plan._id });
const start = member.plan.endDate;
const end = new Date(start.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

printjson(db.members.updateOne(
  { _id: 1024 },
  { $set: { "plan.startDate": start, "plan.endDate": end } },
  { writeConcern: { w: "majority" } }
));

// Part B. Renaming (Extended Reference pattern).
// Members are found by plan._id, so it is safe to call this again after a failure.
function renamePlan(planId, newName) {
  // step 1: the original
  db.plans.updateOne({ _id: planId }, { $set: { name: newName } });
  // step 2: all copies
  return db.members.updateMany({ "plan._id": planId }, { $set: { "plan.name": newName } });
}
const oldName = plan.name;
printjson(renamePlan(plan._id, "Standard Plus"));
const left = db.members.countDocuments({ "plan._id": plan._id, "plan.name": oldName });
print("copies with the old name: " + left);

// Return the old name, so that the other queries see the same data.
renamePlan(plan._id, oldName);
