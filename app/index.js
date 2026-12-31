// Two queries from an application: one read and one write.
//   node index.js [memberId] [steps]
const path = require("node:path");
const { MongoClient } = require("mongodb");

// The address of the database is in the file .env in the main folder.
try { process.loadEnvFile(path.join(__dirname, "..", ".env")); } catch { /* no file: checked in main */ }

const memberId = Number(process.argv[2] ?? 1024);
const steps = Number(process.argv[3] ?? 350);

// READ (operations 2 and 5): the entrance check and the last 5 workouts.
async function checkIn(db) {
  const member = await db.collection("members").findOne(
    { _id: memberId },
    { projection: { _id: 0, name: 1, status: 1, plan: 1, "stats.totalWorkouts": 1 } }
  );
  if (!member) return false;

  const valid = member.status === "active" && member.plan?.endDate > new Date();
  const until = member.plan ? member.plan.name + " until " + member.plan.endDate.toISOString().slice(0, 10) : "no plan";
  console.log(`${member.name}: ${valid ? "WELCOME" : "STOP"} (${member.status}, ${until})`);
  console.log(`Workouts: ${member.stats.totalWorkouts}. The last 5:`);

  const last = await db.collection("workouts")
    .find({ memberId }, { projection: { _id: 0, startedAt: 1, type: 1, durationMin: 1 } })
    .sort({ startedAt: -1 }).limit(5).toArray();
  for (const w of last) {
    console.log(`  ${w.startedAt.toISOString().slice(0, 10)}  ${w.type}, ${w.durationMin} min`);
  }
  return true;
}

// WRITE (operation 1): the tracker adds steps to the current day.
async function addSteps(db) {
  const now = new Date();
  const today = new Date(now.toISOString().slice(0, 10));      // 00:00 UTC
  const day = await db.collection("daily_activity").findOneAndUpdate(
    { memberId, date: today },
    { $inc: { steps, activeMinutes: Math.min(15, Math.round(steps / 118)) },
      $set: { lastSyncAt: now } },
    { upsert: true, returnDocument: "after" }
  );
  console.log(`Added ${steps} steps. Today: ${day.steps} steps`);
}

async function main() {
  const uri = process.env.MONGODB_URI;                         // never written in the code
  if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env");
  if (!Number.isInteger(memberId) || !Number.isInteger(steps) || steps < 1) {
    throw new Error("Usage: node index.js [memberId] [steps]");
  }

  const client = new MongoClient(uri);
  try {
    const db = client.db();                                    // the name fitness_club is in the URI
    if (await checkIn(db)) await addSteps(db);
    else console.log("Member not found");                      // no steps for an unknown member
  } finally {
    await client.close();
  }
}

main().catch((e) => { console.error("Error: " + e.message); process.exitCode = 1; });
