import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {review} from '../docs/engine.mjs';
import {readerReport,localOverview,taskText} from '../docs/reader.mjs';
import {makeWord,xmlFromZip,reportRows} from '../docs/formats.mjs';
import {draftText,lengthNote} from '../docs/editor.mjs';
import {example,exampleReview} from '../docs/example.mjs';
import {handle} from '../server/review.mjs';
const original=review(example),r=readerReport(original,exampleReview);
assert.equal(r.type,'major');assert.equal(r.score,81);
assert.equal(r.count,128);assert.equal(r.lines.length,8);
assert(r.lines.every(l=>l.s.includes(l.anchor)));
assert(r.priorities[0].id===8);
assert(lengthNote(r).n<=150);
assert.equal(r.metrics.length,12);
assert(draftText(r).includes('that missing number'));
const rows=reportRows(r).map(x=>x.s).join('\n');
assert(rows.indexOf('招生官视角总评')<rows.indexOf('优先修改'));
assert(rows.indexOf('优先修改')<rows.indexOf('逐句修改意见'));
assert(!rows.includes('需本人确认'));
for(const record of [r.summary,r.doubt,...r.priorities.map(p=>p.step),...r.lines.map(l=>l.why)])assert(rows.includes(record));
const xml=await xmlFromZip(makeWord(r));
assert(xml.includes(r.doubt));assert.equal((xml.match(/<w:commentRangeStart/g)||[]).length,8);
assert(!reportRows(r,true).map(a=>a.s).join('').includes(r.summary));
assert(taskText(original).includes('impression'));
const local=localOverview(original);
assert(local.doubt.includes('make a positive impact'));
assert(local.summary.includes('almost identical'));
assert(!local.lines.some(x=>x.title.includes('比较基准')));
const missing=review({prompt:example.prompt,essay:'We raised attendance by 52%. I kept a record of the students who came to each class.'});
assert(missing.lines[0].title.includes('比较基准'));
assert(!local.reader&&local.doubt&&local.summary!==local.lines[0].why);
for(const change of [a=>a.edits.pop(),a=>a.marks.pop(),a=>a.edits[1].anchor='unseen',a=>a.marks[0].rate=120,a=>a.priorities[0].id=88,a=>a.doubt='',a=>a.edits[2].text='I ran 211 experiments.']){
 const x=structuredClone(exampleReview);change(x);assert.throws(()=>readerReport(original,x));
}
const now=Date.now();
function setup(){
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE review_slots (slot TEXT PRIMARY KEY, started_ms INTEGER NOT NULL)');
 const DB={prepare:sql=>({bind:(...args)=>({first:async()=>db.prepare(sql).get(...args),run:async()=>({success:true,meta:{changes:db.prepare(sql).run(...args).changes}})})})};
 const snap={organization:'sample',project:'demo',autoRecharge:false,postpaid:false,purchasedCents:0,paymentMethod:false,exclusive:true,freeCents:150,verifiedAt:now,expiresAt:now+86400000*4};
 return {DB,OPENAI_API_KEY:'mock',OPENAI_ORG_ID:'sample',OPENAI_PROJECT_ID:'demo',REVIEW_GRANT_CHECK:JSON.stringify(snap)};
}
const input={...example,consent:true,model:'invalid',url:'https://invalid.example',tools:['web_search']};
const req=(data=input,headers={})=>new Request('https://example.test/api/review',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json','x-review-intent':'single','oai-authenticated-user-id':'test',...headers},body:JSON.stringify(data)});
let calls=0;
const fake=async(url,opts)=>{
 calls++;
 assert.equal(url,'https://api.openai.com/v1/responses');assert.equal(opts.redirect,'error');
 const x=JSON.parse(opts.body);assert.equal(x.model,'gpt-5.4-mini-2026-03-17');assert.equal(x.store,false);assert(!x.tools);
 assert.equal(x.max_output_tokens,8000);assert.equal(x.text.format.strict,true);
 return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(exampleReview)}]}]});
};
const env=setup();
for(const patch of [{autoRecharge:true},{purchasedCents:1},{postpaid:true},{paymentMethod:true},{exclusive:false},{freeCents:10},{verifiedAt:now-17*60*1000},{verifiedAt:now+3600000},{expiresAt:now+500},{organization:'wrong'},{project:'wrong'}]){
 const bad={...env,REVIEW_GRANT_CHECK:JSON.stringify({...JSON.parse(env.REVIEW_GRANT_CHECK),...patch})};
 assert.equal((await handle(req(),bad,fake)).status,503);
}
for(const key of Object.keys(env))assert.equal((await handle(req(),{...env,[key]:undefined},fake)).status,503);
for(const x of [req({...input,consent:false}),req(input,{origin:'https://other.test'}),req(input,{'oai-authenticated-user-id':''}),req({...input,essay:'not ok'}),req({...input,essay:'Very long essay. '.repeat(400)})])assert(!(await handle(x,env,fake)).ok);
assert.equal(calls,0);
const ok=await Promise.all(Array.from({length:25},()=>handle(req(),env,fake)));
assert.equal(ok.filter(x=>x.status===200).length,1);assert.equal(ok.filter(x=>x.status===429).length,24);assert.equal(calls,1);
for(const bad of [async()=>{throw Error('timeout')},async()=>Response.json({}, {status:429}),async()=>Response.json({status:'incomplete'}),async()=>Response.json({status:'completed',output:[]})]){
 const e=setup();assert.equal((await handle(req(),e,bad)).status,502);assert.equal((await handle(req(),e,fake)).status,429);
}
assert.equal(calls,1);
console.log('Explicit consent, fail-closed grant, no retries, 25 simultaneous requests, reader feedback, scoring and Word passed with mocked API.',lengthNote(r).label);
