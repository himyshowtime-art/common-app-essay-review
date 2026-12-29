// Server use only. No user-supplied URL, model, instructions, quotes, price or quota.
import {review} from '../docs/engine.mjs?v=8';
import {messages,readerReport,schema} from '../docs/reader.mjs?v=8';
import db from '../docs/data.mjs';
const model='gpt-5.4-mini-2026-03-17';
const endpoint='https://api.openai.com/v1/responses';
const trial='admissions-review-v1';
const MAX_AGE=15*60*1000;
const never='当前未取得有效的赠送额度核验，未调用 GPT。';
const closed='本次试批额度已锁定，不会再次调用。';
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const reject=(message,status=403)=>json({ready:false,message},status);
function verifiedGrant(env,now){
 // A short-lived, operator-verified snapshot is required. No authorisation by browser input.
 if(!env.OPENAI_API_KEY||!env.DB||!env.OPENAI_ORG_ID||!env.OPENAI_PROJECT_ID||!env.REVIEW_GRANT_CHECK)return false;
 try{
  const v=JSON.parse(env.REVIEW_GRANT_CHECK);
  return v.organization===env.OPENAI_ORG_ID&&v.project===env.OPENAI_PROJECT_ID&&v.autoRecharge===false&&
   v.postpaid===false&&v.purchasedCents===0&&v.paymentMethod===false&&v.exclusive===true&&
   Number.isSafeInteger(v.freeCents)&&v.freeCents>=100&&Number.isSafeInteger(v.verifiedAt)&&
   now>=v.verifiedAt&&now-v.verifiedAt<=MAX_AGE&&Number.isSafeInteger(v.expiresAt)&&v.expiresAt-now>86400000;
 }catch{return false;}
}
function bounded(input){
 if(!input||typeof input!=='object'||input.consent!==true)throw Error();
 const {school='',type='',preset='',prompt,essay,unit='words',manual=false}=input;
 const max=Number(input.max||0),min=Number(input.min||0);
 if(typeof essay!=='string'||typeof prompt!=='string'||!essay.trim()||!prompt.trim()||essay.length>6500||prompt.length>2300)throw Error();
 if(![school,type,preset].every(s=>typeof s==='string'&&s.length<90)||!['words','characters'].includes(unit)||typeof manual!=='boolean')throw Error();
 if(school&&!Object.hasOwn(db.schools,school)||type&&!Object.hasOwn(db.profiles,type)||preset&&!Object.hasOwn(db.schools[school]?.prompts||{},preset))throw Error();
 if(![max,min].every(n=>Number.isInteger(n)&&n>=0&&n<=30000))throw Error();
 const r=review({prompt,essay,school,type,preset,unit,max,min,manual},{dimensions:true});
 if(r.lines.length>36)throw Error();
 const [instructions,text]=messages(r);
 const body=JSON.stringify({model,store:false,service_tier:'default',instructions:instructions.content,
  input:text.content,max_output_tokens:8000,reasoning:{effort:'low'},
  text:{format:{type:'json_schema',name:'essay_reader',strict:true,schema}}});
 if(new TextEncoder().encode(body).length>24576)throw Error();
 return {r,body};
}
export async function handle(request,env,http=fetch,clock=Date.now){
 const {origin,pathname}=new URL(request.url),view=pathname==='/api/status';
 if(!view&&pathname!=='/api/review')return reject('找不到接口。',404);
 if(!request.headers.get('oai-authenticated-user-id'))return reject('仅限私有站点的登录用户。',401);
 if(request.method!==(view?'GET':'POST'))return reject('不支持该请求。',405);
 if(!view&&(request.headers.get('origin')!==origin||request.headers.get('x-review-intent')!=='single'||
  request.headers.get('content-type')?.split(';')[0]!=='application/json'))return reject('请从本站提交。');
 if(!verifiedGrant(env,clock()))return reject(never,503);
 if(view){
  try{
   const used=await env.DB.prepare('SELECT slot FROM review_slots WHERE slot = ?').bind(trial).first();
   return used?reject(closed,429):json({ready:true,message:'已核验赠送额度。全站限一次试批，失败不重试。'});
  }catch{return reject(never,503);}
 }
 let r,body;
 try{
  const raw=await request.text();
  if(raw.length>15000)throw Error();
  ({r,body}=bounded(JSON.parse(raw)));
 }catch{return reject('请核对题目与正文。每次最多 36 句，篇幅过长请缩短。',400);}
 if(!verifiedGrant(env,clock()))return reject(never,503);
 try{
  // Unique persistent reservation across visitors and deployments. Never release on timeout, error or malformed output.
  const claim=await env.DB.prepare('INSERT OR IGNORE INTO review_slots(slot,started_ms) VALUES (?,?)').bind(trial,clock()).run();
  if(!claim.success||claim.meta?.changes!==1)return reject(closed,429);
 }catch{return reject(never,503);}
 if(!verifiedGrant(env,clock()))return reject(never,503);
 try{
  const res=await http(endpoint,{method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(90000),
   headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.OPENAI_API_KEY,'OpenAI-Organization':env.OPENAI_ORG_ID,'OpenAI-Project':env.OPENAI_PROJECT_ID},body});
  if(!res.ok)return reject(res.status===429?'额度或速率限制，试批已停止。':'GPT 服务未完成请求，试批已停止。',502);
  const output=await res.json();
  if(output.status!=='completed')throw Error();
  const texts=output.output.filter(t=>t.type==='message').flatMap(t=>t.content).filter(t=>t.type==='output_text');
  if(texts.length!==1)throw Error();
  const parsed=JSON.parse(texts[0].text);
  readerReport(r,parsed);
  return json({review:parsed});
 }catch{return reject('没有收到完整可用的精批结果，已停止。',502);}
}
