import { gameDefinition } from './game-type-registry.js';

const parseJson=(value,fallback)=>{if(value&&typeof value==='object')return value;if(typeof value==='string'){try{return JSON.parse(value)}catch{return fallback}}return fallback};

export async function readChallengeConfiguration(executor,challengeId,{includeAnswers=true}={}){
  const [[version]]=await executor.execute("SELECT id,challenge_id,version_number,game_type,status,config_payload FROM challenge_configuration_versions WHERE challenge_id=? AND status='published' ORDER BY version_number DESC LIMIT 1",[challengeId]);
  if(!version)return null;
  let payload=parseJson(version.config_payload,null);
  if(!payload){
    const [rows]=await executor.execute('SELECT id,challenge_id,question,options,correct_answer,explanation,image_url,question_order FROM challenge_questions WHERE challenge_id=? ORDER BY question_order,id',[challengeId]);
    payload={gameType:version.game_type,questions:rows.map((row)=>({id:Number(row.id),challengeId:Number(row.challenge_id),question:row.question,options:parseJson(row.options,[]),correctAnswer:row.correct_answer,explanation:row.explanation||'',imageUrl:row.image_url||'',questionOrder:Number(row.question_order)}))};
    await executor.execute('UPDATE challenge_configuration_versions SET config_payload=? WHERE id=? AND config_payload IS NULL',[JSON.stringify(payload),version.id]);
  }
  return {id:Number(version.id),challengeId:Number(version.challenge_id),versionNumber:Number(version.version_number),gameType:version.game_type,status:version.status,questions:payload.questions.map((question)=>includeAnswers?question:(({correctAnswer,_correctAnswer,...safe})=>safe)(question))};
}

export async function snapshotDraftConfiguration(executor,challengeId,adminId=null){
  const [[challenge]]=await executor.execute('SELECT challenge_type FROM challenges WHERE id=?',[challengeId]);
  if(!challenge)throw new Error('Mission tidak ditemukan untuk snapshot konfigurasi.');
  const [rows]=await executor.execute('SELECT id,challenge_id,question,options,correct_answer,explanation,image_url,question_order FROM challenge_questions WHERE challenge_id=? ORDER BY question_order,id',[challengeId]);
  const payload=JSON.stringify({gameType:challenge.challenge_type,questions:rows.map((row)=>({id:Number(row.id),challengeId:Number(row.challenge_id),question:row.question,options:parseJson(row.options,[]),correctAnswer:row.correct_answer,explanation:row.explanation||'',imageUrl:row.image_url||'',questionOrder:Number(row.question_order)}))});
  const [[latest]]=await executor.execute("SELECT id,version_number,status FROM challenge_configuration_versions WHERE challenge_id=? ORDER BY version_number DESC LIMIT 1 FOR UPDATE",[challengeId]);
  if(latest?.status==='draft'){
    await executor.execute('UPDATE challenge_configuration_versions SET game_type=?,config_payload=?,created_by=?,created_at=CURRENT_TIMESTAMP WHERE id=?',[challenge.challenge_type,payload,adminId,latest.id]);
    return {id:Number(latest.id),versionNumber:Number(latest.version_number),status:'draft'};
  }
  const versionNumber=Number(latest?.version_number||0)+1;
  const [result]=await executor.execute("INSERT INTO challenge_configuration_versions(challenge_id,version_number,game_type,status,config_payload,created_by) VALUES(?,?,?,'draft',?,?)",[challengeId,versionNumber,challenge.challenge_type,payload,adminId]);
  return {id:Number(result.insertId),versionNumber,status:'draft'};
}

export async function publishDraftConfiguration(executor,challengeId,adminId=null){
  const [[draft]]=await executor.execute("SELECT id,version_number,game_type FROM challenge_configuration_versions WHERE challenge_id=? AND status='draft' ORDER BY version_number DESC LIMIT 1 FOR UPDATE",[challengeId]);
  if(!draft){
    const current=await readChallengeConfiguration(executor,challengeId,{includeAnswers:true});
    if(!current)throw new Error('Konfigurasi mission tidak tersedia.');
    return current;
  }
  const [[challenge]]=await executor.execute('SELECT challenge_type FROM challenges WHERE id=?',[challengeId]);
  if(!challenge||!gameDefinition(challenge.challenge_type))throw new Error('Jenis game tidak valid.');
  const [rows]=await executor.execute('SELECT id,challenge_id,question,options,correct_answer,explanation,image_url,question_order FROM challenge_questions WHERE challenge_id=? ORDER BY question_order,id',[challengeId]);
  const config_payload=JSON.stringify({gameType:challenge.challenge_type,questions:rows.map((row)=>({id:Number(row.id),challengeId:Number(row.challenge_id),question:row.question,options:parseJson(row.options,[]),correctAnswer:row.correct_answer,explanation:row.explanation||'',imageUrl:row.image_url||'',questionOrder:Number(row.question_order)}))});
  if(!rows.length)throw new Error('Konfigurasi game membutuhkan minimal satu pertanyaan.');
  await executor.execute("UPDATE challenge_configuration_versions SET status='archived' WHERE challenge_id=? AND status='published'",[challengeId]);
  await executor.execute("UPDATE challenge_configuration_versions SET game_type=?,config_payload=?,status='published',published_by=?,published_at=CURRENT_TIMESTAMP WHERE id=?",[challenge.challenge_type,config_payload,adminId,draft.id]);
  return {id:Number(draft.id),challengeId:Number(challengeId),versionNumber:Number(draft.version_number),gameType:challenge.challenge_type,status:'published',questions:JSON.parse(config_payload).questions};
}

export function publicGameConfiguration(configuration){
  if(!configuration)return null;
  const privateFields=new Set(['answer','correct','iscorrect','is_correct','correctanswer','correct_answer','correctmapping','pairid','correctorder','answerkey','solution','unlockcode','secretcode','finalcode','doorcode']);
  const scrub=(value)=>{if(Array.isArray(value))return value.map(scrub);if(!value||typeof value!=='object')return value;return Object.fromEntries(Object.entries(value).filter(([key])=>!privateFields.has(key.toLowerCase())).map(([key,item])=>[key,scrub(item)]));};
  return {...configuration,questions:configuration.questions.map(({correctAnswer,_correctAnswer,...question})=>({...question,options:scrub(question.options)}))};
}
