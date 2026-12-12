const registry=Object.freeze({
  science_detective:{label:'Science Detective',mode:'choice'},
  true_false_arena:{label:'True or False Arena',mode:'boolean'},
  unlock_the_lab:{label:'Unlock the Lab',mode:'choice'},
  science_sorting:{label:'Science Sorting Lab',mode:'mapping'},
  memory_match:{label:'Memory Match',mode:'mapping'},
  sequence_mission:{label:'Sequence Mission',mode:'sequence'},
  science_escape_room:{label:'Science Escape Room',mode:'choice'},
  science_boss_battle:{label:'Science Boss Battle',mode:'choice'},
  multiple_choice:{label:'Pilihan Ganda',mode:'choice',legacy:true},
  guess_image:{label:'Tebak Gambar',mode:'choice',legacy:true},
  true_false:{label:'Benar atau Salah',mode:'boolean',legacy:true}
});
export const gameDefinition=(type)=>registry[type]||null;
export const gameTypeIds=()=>Object.keys(registry);

const canonical=(value)=>{
  if(Array.isArray(value))return JSON.stringify(value.map(canonical));
  if(value&&typeof value==='object')return JSON.stringify(Object.fromEntries(Object.keys(value).sort().map((key)=>[key,canonical(value[key])])));
  if(typeof value==='string')return value.trim().toLowerCase();
  return value;
};
const parseKey=(value)=>{if(typeof value!=='string')return value;try{return JSON.parse(value)}catch{return value}};

export function gradeGameAnswer(type,submittedValue,correctValue){
  const definition=gameDefinition(type);if(!definition)throw new TypeError(`Unknown game type: ${type}`);
  const answer=parseKey(submittedValue),expected=parseKey(correctValue);
  if(definition.mode==='boolean'){
    const valid=(v)=>v===true||v===false||v==='true'||v==='false';
    if(!valid(answer)||!valid(expected))throw new TypeError('Boolean game answer must be true or false.');
    const right=String(answer).toLowerCase()===String(expected).toLowerCase();return {correct:right?1:0,total:1,passed:canonical(answer)===canonical(expected)};
  }
  if(definition.mode==='mapping'){
    if(!answer||!expected||Array.isArray(answer)||Array.isArray(expected)||typeof answer!=='object'||typeof expected!=='object')throw new TypeError('Mapping game answer must be an object.');
    const keys=Object.keys(expected);if(!keys.length||Object.keys(answer).length!==keys.length||keys.some((key)=>!Object.hasOwn(answer,key)))throw new TypeError('Mapping answer must contain each configured item exactly once.');
    const correct=keys.filter((key)=>canonical(answer[key])===canonical(expected[key])).length;return {correct,total:keys.length,passed:correct===keys.length};
  }
  if(definition.mode==='sequence'){
    if(!Array.isArray(answer)||!Array.isArray(expected)||!expected.length||answer.length!==expected.length||new Set(answer.map(String)).size!==answer.length||new Set(expected.map(String)).size!==expected.length)throw new TypeError('Sequence answer must list every configured item exactly once.');
    const validSet=new Set(expected.map(String));if(answer.some((item)=>!validSet.has(String(item))))throw new TypeError('Sequence answer contains an unknown item.');
    const correct=expected.filter((item,index)=>String(answer[index])===String(item)).length;return {correct,total:expected.length,passed:correct===expected.length};
  }
  if(!['string','number'].includes(typeof answer)||!['string','number'].includes(typeof expected))throw new TypeError('Choice game answer must be a string or number.');
  const right=canonical(answer)===canonical(expected);return {correct:right?1:0,total:1,passed:right};
}
