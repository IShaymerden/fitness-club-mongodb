// Q08 (operation 8). What were the last 10 serious sessions of trainer 7, and with whom?
// Serious: strength or longer than an hour, but not 20 minutes or less.
db.workouts.aggregate([
  { $match: {
      trainerId: 7,
      $or: [ { type: "strength" }, { durationMin: { $gt: 60 } } ],
      durationMin: { $not: { $lte: 20 } } } },
  { $sort: { startedAt: -1 } },
  { $limit: 10 },
  // Follow the reference: memberId -> members._id
  { $lookup: { from: "members", localField: "memberId", foreignField: "_id", as: "member" } },
  { $project: { _id: 0, startedAt: 1, type: 1, durationMin: 1,
                member: { $first: "$member.name" } } }
]).forEach((doc) => print(JSON.stringify(doc)));
