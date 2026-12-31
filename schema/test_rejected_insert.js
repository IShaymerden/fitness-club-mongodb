(() => {
  if (!db.getCollectionInfos({ name: "workouts" })[0]?.options.validator)
    throw new Error("Install the workouts validator first.");
  const invalid = {
    _id: new ObjectId(), memberId: 1024, startedAt: new Date(),
    durationMin: 500, type: "strength", exercises: []
  };
  try {
    db.workouts.insertOne(invalid);
  } catch (e) {
    if (e.code !== 121) throw e;
    print(e.name + ": " + e.message + " (code " + e.code + ")");
    const details = JSON.stringify(e.errInfo);
    for (const rule of ["maximum", "minItems"]) {
      if (!details.includes('"operatorName":"' + rule + '"'))
        throw new Error("Missing validation failure for " + rule);
      print("Rejected by " + rule);
    }
    return;
  }
  db.workouts.deleteOne({ _id: invalid._id });
  throw new Error("Validator accepted the invalid workout.");
})();
