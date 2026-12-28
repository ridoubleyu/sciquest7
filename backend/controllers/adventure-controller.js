import db from '../config/db.js';
import { checkMissionAccess, jakartaDate, calculateExpeditionAccess } from '../services/adventure-progression.js';

const idOf=(value)=>/^[1-9]\d*$/.test(String(value??''))?Number(value):null;
const ok=(res,data)=>res.json({status:'success',...data});
const fail=(res,status,message)=>res.status(status).json({status:'error',message});

export async function getAdventureProgress(req,res,next){
  try{
    const userId=idOf(req.user?.id);if(!userId)return fail(res,401,'Sesi siswa tidak valid.');
    const [rows]=await db.execute(`SELECT c.id,c.title,c.subchapter_id,c.challenge_type,c.challenge_order,c.passing_score,c.xp_reward,c.is_required,c.prerequisite_subchapter_id,c.prerequisite_challenge_ids,c.star_two_score,c.star_three_score,ch.id world_id,aw.id adventure_world_id,aw.name world_title,aw.world_order chapter_order,COUNT(DISTINCT q.id) question_count,MAX(CASE WHEN a.passed=1 THEN 1 ELSE 0 END) legacy_completed,MAX(a.score) attempt_best,COUNT(DISTINCT a.id) attempt_count,MAX(sp.best_score) best_score,MAX(sp.best_stars) best_stars,MAX(sp.xp_earned) xp_earned,MAX(sp.first_completed_at) first_completed_at,MAX(sp.last_activity_at) last_activity_at,COUNT(DISTINCT gs.id) active_session_count
      FROM challenges c JOIN subchapters s ON s.id=c.subchapter_id JOIN chapters ch ON ch.id=s.chapter_id JOIN adventure_worlds aw ON aw.chapter_id=ch.id AND aw.status='published' LEFT JOIN challenge_questions q ON q.challenge_id=c.id LEFT JOIN challenge_attempts a ON a.user_id=? AND a.challenge_id=c.id LEFT JOIN student_challenge_progress sp ON sp.user_id=? AND sp.challenge_id=c.id LEFT JOIN challenge_game_sessions gs ON gs.user_id=? AND gs.challenge_id=c.id AND gs.status='in_progress'
      WHERE c.status='published' GROUP BY c.id,ch.id ORDER BY ch.chapter_order,c.challenge_order,c.id`,[userId,userId,userId]);
    const completedIds=new Set(rows.filter((row)=>Number(row.legacy_completed)===1||row.first_completed_at).map((row)=>Number(row.id)));
    const missions=await Promise.all(rows.map(async(row)=>{
      const questionCount=Number(row.question_count),completed=completedIds.has(Number(row.id));
      const inProgress=Number(row.active_session_count)>0,valid=questionCount>0,status=!valid?'unavailable':completed?'completed':inProgress?'in_progress':'available';
      const requirement=null;
      return {id:Number(row.id),title:row.title,subchapterId:Number(row.subchapter_id),worldId:Number(row.world_id),adventureWorldId:Number(row.adventure_world_id),worldTitle:row.world_title,worldOrder:Number(row.chapter_order),type:row.challenge_type,order:Number(row.challenge_order),passingScore:Number(row.passing_score),xpReward:Number(row.xp_reward),required:Boolean(row.is_required),status,requirement,attemptCount:Number(row.attempt_count||0),activeSessionCount:Number(row.active_session_count||0),bestScore:Number(row.best_score??row.attempt_best??0),bestStars:Number(row.best_stars||0),xpEarned:Number(row.xp_earned||0),completedAt:row.first_completed_at||null,questionCount};
    }));
    const [subchapterRows]=await db.execute(`SELECT s.id,s.title,
      CASE WHEN EXISTS (SELECT 1 FROM challenges c WHERE c.subchapter_id=s.id AND c.status='published' AND (
        EXISTS (SELECT 1 FROM student_challenge_progress p WHERE p.user_id=? AND p.challenge_id=c.id AND p.first_completed_at IS NOT NULL)
        OR EXISTS (SELECT 1 FROM challenge_attempts a WHERE a.user_id=? AND a.challenge_id=c.id AND a.passed=1)
      )) THEN 1 ELSE 0 END completed,
      CASE WHEN EXISTS (SELECT 1 FROM challenges c JOIN challenge_questions q ON q.challenge_id=c.id WHERE c.subchapter_id=s.id AND c.status='published') THEN 1 ELSE 0 END has_challenge
      FROM subchapters s JOIN chapters ch ON ch.id=s.chapter_id JOIN adventure_worlds aw ON aw.chapter_id=ch.id AND aw.status='published'
      WHERE s.is_published=1 ORDER BY aw.world_order,s.subchapter_order,s.id`,[userId,userId]);
    const expeditionAccess=calculateExpeditionAccess(subchapterRows);
    const required=missions.filter((m)=>m.required&&m.status!=='unavailable');
    const completedRequired=required.filter((m)=>m.status==='completed').length;
    const [worldRows]=await db.execute('SELECT w.id,w.chapter_id,w.world_order,w.slug,w.name,w.subtitle,w.description,w.cover_url,w.background_url,w.illustration_url,w.theme_key,w.status,c.title chapter_title FROM adventure_worlds w JOIN chapters c ON c.id=w.chapter_id WHERE w.status=\'published\' ORDER BY w.world_order,w.id');
    const worlds=worldRows.map((row)=>{const items=required.filter((m)=>m.worldId===Number(row.chapter_id));const completed=items.filter((m)=>m.status==='completed').length;return {id:Number(row.chapter_id),worldId:Number(row.id),chapterId:Number(row.chapter_id),title:row.name,slug:row.slug,order:Number(row.world_order),subtitle:row.subtitle,description:row.description,coverUrl:row.cover_url,backgroundUrl:row.background_url,illustrationUrl:row.illustration_url,themeKey:row.theme_key,chapterTitle:row.chapter_title,totalRequired:items.length,completed,available:items.filter((m)=>m.status==='available').length,locked:items.filter((m)=>m.status==='locked').length,percent:items.length?Math.round(completed/items.length*100):0,xpEarned:items.reduce((sum,m)=>sum+m.xpEarned,0),stars:items.reduce((sum,m)=>sum+m.bestStars,0)}});
    const today=jakartaDate();const [activity]=await db.execute('SELECT activity_date FROM student_daily_activity WHERE user_id=? ORDER BY activity_date DESC',[userId]);
    const days=new Set(activity.map((row)=>typeof row.activity_date==='string'?row.activity_date.slice(0,10):new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(row.activity_date)));let cursor=days.has(today)?today:new Date(Date.parse(today+'T00:00:00Z')-86400000).toISOString().slice(0,10),streak=0;
    while(days.has(cursor)){streak++;cursor=new Date(Date.parse(cursor+'T00:00:00Z')-86400000).toISOString().slice(0,10)}
    let longestStreak=0,run=0,priorDay=null;for(const day of [...days].sort()){const serial=Date.parse(day+'T00:00:00Z');run=priorDay!==null&&serial-priorDay===86400000?run+1:1;longestStreak=Math.max(longestStreak,run);priorDay=serial;}
    const [[collection]]=await db.execute('SELECT COALESCE(SUM(best_stars),0) stars,COALESCE(SUM(xp_earned),0) xp,COUNT(first_completed_at) completed FROM student_challenge_progress WHERE user_id=?',[userId]);
    const [badgeRows]=await db.execute('SELECT b.id,b.code,b.name,b.description,b.icon,b.criteria_type,b.criteria_value,b.world_order,sb.earned_at FROM badge_definitions b LEFT JOIN student_badges sb ON sb.badge_id=b.id AND sb.user_id=? WHERE b.is_active=1 ORDER BY b.id',[userId]);
    const [achievementRows]=await db.execute('SELECT d.id,d.code,d.name,d.description,d.icon,d.metric,d.target,COALESCE(s.progress_value,0) progress_value,s.completed_at FROM achievement_definitions d LEFT JOIN student_achievements s ON s.achievement_id=d.id AND s.user_id=? WHERE d.is_active=1 ORDER BY d.id',[userId]);
    return ok(res,{missions,worlds,expeditionAccess,adventure:{completed:completedRequired,total:required.length,percent:required.length?Math.round(completedRequired/required.length*100):0},collection:{completedMissions:Number(collection.completed),stars:Number(collection.stars),xp:Number(collection.xp),earnedBadges:badgeRows.filter((x)=>x.earned_at).length,totalBadges:badgeRows.length},badges:badgeRows.map((x)=>({id:Number(x.id),code:x.code,name:x.name,description:x.description,icon:x.icon,earned:Boolean(x.earned_at),earnedAt:x.earned_at,criteriaType:x.criteria_type,criteriaValue:Number(x.criteria_value),worldOrder:x.world_order==null?null:Number(x.world_order)})),achievements:achievementRows.map((x)=>({id:Number(x.id),code:x.code,name:x.name,description:x.description,icon:x.icon,metric:x.metric,target:Number(x.target),progress:Number(x.progress_value),completed:Boolean(x.completed_at),completedAt:x.completed_at})),streak:{current:streak,longest:longestStreak,todayActive:days.has(today),timezone:'Asia/Jakarta',activeDays:activity.length,activeDates:[...days].slice(0,35)},rewards:{badgesAvailable:true,achievementsAvailable:true}});
  }catch(error){return next(error)}
}

export async function checkChallengeStart(req,res,next){
  try{const userId=idOf(req.user?.id),challengeId=idOf(req.params.id);if(!userId)return fail(res,401,'Sesi siswa tidak valid.');if(!challengeId)return fail(res,400,'ID misi tidak valid.');const [[challenge]]=await db.execute('SELECT id,status,prerequisite_subchapter_id,prerequisite_challenge_ids FROM challenges WHERE id=?',[challengeId]);if(!challenge||challenge.status!=='published')return fail(res,404,'Misi tidak tersedia.');const access=await checkMissionAccess(db,userId,challenge);if(!access.allowed)return fail(res,403,access.reason);return ok(res,{allowed:true,challengeId});}catch(error){return next(error)}
}
