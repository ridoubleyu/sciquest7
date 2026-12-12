const parseIds = (value) => {
  try { const ids=typeof value==='string'?JSON.parse(value):value; return Array.isArray(ids)?[...new Set(ids.map(Number).filter((id)=>Number.isInteger(id)&&id>0))]:[]; }
  catch { return []; }
};

export async function checkMissionAccess(executor,userId,challenge) {
  if(challenge.status && challenge.status!=='published') return {allowed:false,reason:'Misi ini belum dipublikasikan.'};
  if(challenge.prerequisite_subchapter_id){const [[row]]=await executor.execute('SELECT is_completed FROM student_subchapter_progress WHERE user_id=? AND subchapter_id=? LIMIT 1',[userId,challenge.prerequisite_subchapter_id]);if(Number(row?.is_completed)!==1)return {allowed:false,reason:'Selesaikan submateri prasyarat terlebih dahulu.',requirement:{type:'subchapter',id:Number(challenge.prerequisite_subchapter_id)}};}
  const ids=parseIds(challenge.prerequisite_challenge_ids);
  for(const id of ids){const [[done]]=await executor.execute('SELECT id FROM challenge_attempts WHERE user_id=? AND challenge_id=? AND passed=1 LIMIT 1',[userId,id]);if(!done)return {allowed:false,reason:'Selesaikan misi prasyarat terlebih dahulu.',requirement:{type:'mission',id}};}
  return {allowed:true,reason:''};
}

export function calculateStars(score,passed,challenge){
  if(!passed)return 0;
  if(score>=Number(challenge.star_three_score??90))return 3;
  if(score>=Number(challenge.star_two_score??70))return 2;
  return 1;
}

export function jakartaDate(date=new Date()){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  const pick=(type)=>parts.find((part)=>part.type===type)?.value;
  return `${pick('year')}-${pick('month')}-${pick('day')}`;
}

export async function recordDailyActivity(connection,userId,evaluateAchievements=true){
  await connection.execute(`INSERT INTO student_daily_activity(user_id,activity_date,activity_count,last_activity_at) VALUES(?,?,1,CURRENT_TIMESTAMP) ON DUPLICATE KEY UPDATE activity_count=activity_count+1,last_activity_at=CURRENT_TIMESTAMP`,[userId,jakartaDate()]);
  if(evaluateAchievements)await updateAchievementProgress(connection,userId);
}

export async function recordMissionResult(connection,{userId,challengeId,score,passed,stars,xpEarned}){
  await connection.execute(`INSERT INTO student_challenge_progress (user_id,challenge_id,attempt_count,best_score,best_stars,xp_earned,first_completed_at,last_activity_at)
    VALUES (?,?,1,?,?,?,IF(?,CURRENT_TIMESTAMP,NULL),CURRENT_TIMESTAMP)
    ON DUPLICATE KEY UPDATE attempt_count=attempt_count+1,best_score=GREATEST(COALESCE(best_score,0),VALUES(best_score)),best_stars=GREATEST(best_stars,VALUES(best_stars)),xp_earned=GREATEST(xp_earned,VALUES(xp_earned)),first_completed_at=COALESCE(first_completed_at,IF(?,CURRENT_TIMESTAMP,NULL)),last_activity_at=CURRENT_TIMESTAMP`,[userId,challengeId,score,stars,xpEarned,passed?1:0,passed?1:0]);
  await recordDailyActivity(connection,userId,false);
  const [[row]]=await connection.execute('SELECT attempt_count,best_score,best_stars,xp_earned,first_completed_at,last_activity_at FROM student_challenge_progress WHERE user_id=? AND challenge_id=?',[userId,challengeId]);
  return {...row,attemptCount:Number(row.attempt_count),bestScore:Number(row.best_score??0),bestStars:Number(row.best_stars),xpEarned:Number(row.xp_earned)};
}

function streakFromDates(values){
  const dates=values.map((value)=>typeof value==='string'?value.slice(0,10):new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(value));
  const active=new Set(dates),today=jakartaDate();let cursor=active.has(today)?today:new Date(Date.parse(today+'T00:00:00Z')-86400000).toISOString().slice(0,10),current=0;
  while(active.has(cursor)){current++;cursor=new Date(Date.parse(cursor+'T00:00:00Z')-86400000).toISOString().slice(0,10)}
  const ascending=[...active].sort();let longest=0,run=0,prior=null;
  for(const day of ascending){const serial=Date.parse(day+'T00:00:00Z');run=prior!==null&&serial-prior===86400000?run+1:1;longest=Math.max(longest,run);prior=serial;}
  return {current,longest,activeDays:active.size,activeDates:[...active].sort().reverse().slice(0,35),todayActive:active.has(today)};
}

async function updateAchievementProgress(connection,userId){
  const [[summary]]=await connection.execute(`SELECT COUNT(*) completed,COALESCE(SUM(p.best_stars),0) stars FROM student_challenge_progress p JOIN challenges c ON c.id=p.challenge_id WHERE p.user_id=? AND p.first_completed_at IS NOT NULL AND c.status='published' AND c.is_required=1`,[userId]);
  const [activity]=await connection.execute('SELECT activity_date FROM student_daily_activity WHERE user_id=? ORDER BY activity_date DESC',[userId]);
  const streak=streakFromDates(activity.map((row)=>row.activity_date));
  const metrics={missions_completed:Number(summary.completed),total_stars:Number(summary.stars),streak_days:streak.current};
  const [achievements]=await connection.execute('SELECT * FROM achievement_definitions WHERE is_active=1');
  const newlyCompletedAchievements=[];
  for(const achievement of achievements){const [[previous]]=await connection.execute('SELECT completed_at FROM student_achievements WHERE user_id=? AND achievement_id=?',[userId,achievement.id]);const value=metrics[achievement.metric]||0,target=Number(achievement.target),completed=value>=target;await connection.execute(`INSERT INTO student_achievements(user_id,achievement_id,progress_value,completed_at) VALUES(?,?,?,IF(?,CURRENT_TIMESTAMP,NULL)) ON DUPLICATE KEY UPDATE progress_value=GREATEST(progress_value,VALUES(progress_value)),completed_at=COALESCE(completed_at,IF(?,CURRENT_TIMESTAMP,NULL))`,[userId,achievement.id,value,completed?1:0,completed?1:0]);if(completed&&!previous?.completed_at)newlyCompletedAchievements.push({id:Number(achievement.id),code:achievement.code,name:achievement.name,description:achievement.description,icon:achievement.icon});}
  return {streak,metrics,newlyCompletedAchievements};
}

export async function evaluateProgressRewards(connection,{userId,challengeId,score,passed}){
  const [[summary]]=await connection.execute(`SELECT COUNT(*) completed,COALESCE(SUM(p.best_stars),0) stars FROM student_challenge_progress p JOIN challenges c ON c.id=p.challenge_id WHERE p.user_id=? AND p.first_completed_at IS NOT NULL AND c.status='published' AND c.is_required=1`,[userId]);
  const [worldRows]=await connection.execute(`SELECT ch.chapter_order,COUNT(DISTINCT CASE WHEN c.is_required=1 AND q.id IS NOT NULL THEN c.id END) total,COUNT(DISTINCT CASE WHEN c.is_required=1 AND q.id IS NOT NULL AND p.first_completed_at IS NOT NULL THEN c.id END) completed FROM chapters ch LEFT JOIN subchapters s ON s.chapter_id=ch.id LEFT JOIN challenges c ON c.subchapter_id=s.id AND c.status='published' LEFT JOIN challenge_questions q ON q.challenge_id=c.id LEFT JOIN student_challenge_progress p ON p.user_id=? AND p.challenge_id=c.id WHERE ch.chapter_order IN (1,2,3) GROUP BY ch.id,ch.chapter_order`,[userId]);
  const worlds=new Map(worldRows.map((row)=>[Number(row.chapter_order),{total:Number(row.total),completed:Number(row.completed)}]));
  const [activity]=await connection.execute('SELECT activity_date FROM student_daily_activity WHERE user_id=? ORDER BY activity_date DESC',[userId]);
  const streak=streakFromDates(activity.map((row)=>row.activity_date));
  const [definitions]=await connection.execute('SELECT * FROM badge_definitions WHERE is_active=1');
  const newlyUnlockedBadges=[];
  for(const badge of definitions){let achieved=false;switch(badge.criteria_type){case'missions_completed':achieved=Number(summary.completed)>=Number(badge.criteria_value);break;case'perfect_mission':achieved=Boolean(passed&&score>=Number(badge.criteria_value));break;case'world_complete':{const world=worlds.get(Number(badge.world_order));achieved=Boolean(world?.total&&world.completed===world.total);break;}case'all_worlds_complete':achieved=[1,2,3].every((order)=>{const world=worlds.get(order);return Boolean(world?.total&&world.completed===world.total)});break;}
    if(achieved){const [insert]=await connection.execute('INSERT IGNORE INTO student_badges(user_id,badge_id,source_challenge_id) VALUES(?,?,?)',[userId,badge.id,challengeId]);if(insert.affectedRows){newlyUnlockedBadges.push({id:Number(badge.id),code:badge.code,name:badge.name,description:badge.description,icon:badge.icon});}}
  }
  const achievements=await updateAchievementProgress(connection,userId);
  return {newlyUnlockedBadges,newlyCompletedAchievements:achievements.newlyCompletedAchievements,streak:achievements.streak,metrics:achievements.metrics};
}
