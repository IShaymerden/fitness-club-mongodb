const check = (value,msg) => {if (!value) throw Error(msg); print('PASS '+msg)};
check(db.getName()==='participant3_test' && db.getCollectionNames().length===0,'empty test DB');
load('schema/daily_activity.js');
const sample=EJSON.parse(fs.readFileSync('data/samples/daily_activity.json','utf8'))[0];
db.members.insertOne({_id:1024,name:'Test Member',status:'active',plan:{name:'Standard',endDate:ISODate('2027-01-01')},stats:{totalWorkouts:32}});
const sync=()=>// Q01 (operation 1). How do we add a new tracker interval?
db.daily_activity.updateOne(
  { memberId: 1024, date: ISODate("2026-12-26T00:00:00Z") },
  { $inc: { steps: 280, activeMinutes: 3, calories: 12 },
    $set: { lastSyncAt: ISODate("2026-12-26T14:45:00Z") } },
  { upsert: true }
);
const entry=()=>// Q02 (operation 2). What membership details does reception need at entry?
db.members.findOne(
  { _id: 1024 },
  { _id: 0, name: 1, status: 1, plan: 1, "stats.totalWorkouts": 1 }
);
const history=()=>// Q03 (operation 3). How active was the member over the 30 days ending Dec 26?
db.daily_activity.find(
  { memberId: 1024, date: {
      $gte: ISODate("2026-11-27T00:00:00Z"),
      $lt:  ISODate("2026-12-27T00:00:00Z") } },
  { _id: 0, date: 1, steps: 1, activeMinutes: 1 }
).sort({ date: 1 }).toArray();
check(sync().upsertedCount===1,'upsert creates day');
db.daily_activity.deleteOne({memberId:1024});
db.daily_activity.insertOne(sample);
check(sync().modifiedCount===1,'update');
const day=db.daily_activity.findOne();
printjson(day);
check(day.steps===6400 && day.activeMinutes===56 && day.calories===330 && day.lastSyncAt.toISOString()==='2026-12-26T14:45:00.000Z','totals');
printjson(entry());
check(entry().stats.totalWorkouts===32 && entry().plan.endDate instanceof Date && !entry()._id,'entry');
for (let i=-30;i<=1;i++) if(i!==0) db.daily_activity.insertOne({...sample,_id:new ObjectId(),date:new Date(sample.date.getTime()+i*86400000),lastSyncAt:new Date(sample.lastSyncAt.getTime()+i*86400000)});
db.daily_activity.insertOne({...sample,_id:new ObjectId(),memberId:1025});
const days=history();
printjson(days);
check(days.length===30 && days[0].date.toISOString().startsWith('2026-11-27') && days[29].steps===6400,'30-day window, member filter and sort');
for (const [fields,expected] of [[{},11000],[{activeMinutes:1441},121],[{date:ISODate('2026-12-26T00:01:00Z')},121]]) {
 let code; try { db.daily_activity.insertOne({...sample,_id:new ObjectId(),...fields}) } catch(e){code=e.code;print(e.message)}
 check(code===expected,'rejection '+expected);
}
