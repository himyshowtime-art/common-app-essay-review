import {reportView} from '../docs/report.mjs';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {revisionPlan} from '../docs/guidance.mjs';
import {annotatedDraft} from '../docs/clarity.mjs';
import {review} from '../docs/engine.mjs';
import {readerReport,localOverview,taskText} from '../docs/reader.mjs';
import {makeWord,xmlFromZip,reportRows} from '../docs/formats.mjs';
import {example,exampleReview} from '../docs/example.mjs';
import {handle} from '../server/review.mjs';
const original=review(example,{dimensions:true}),r=readerReport(original,exampleReview);
assert.equal(r.type,'school');assert.equal(r.score,86);
assert.equal(r.metrics.length,7);assert.equal(r.findings.length,6);
assert.equal(r.findings[0].items[0].personal.p,1);
assert.equal(r.findings[0].items[0].action.p,2);
assert.equal(r.findings[1].items[0].level,'mention');
assert.equal(r.findings[2].items.length,0);
assert.equal(r.findings[4].items[0].level,'complete');
assert.equal(r.score,r.metrics.reduce((sum,m)=>sum+m.points,0));
const rows=reportRows(r).map(x=>x.s).join('\n');
assert(rows.indexOf(r.summary)>=0&&rows.indexOf(r.summary)<rows.indexOf('评分维度'));
assert(!/模拟招生官|读者印象与追问|读者感受|主线判断|保留主线/.test(rows));
const labeled=readerReport(original,{...exampleReview,impression:'模拟招生官总评：'+exampleReview.impression});
assert.equal(labeled.summary,exampleReview.impression);
assert(!/下一稿先改什么|值得保留\n|先改这里\n/.test(rows));
const reportStart=reportRows(r),firstGrid=reportStart.findIndex(a=>a.cells);
assert(firstGrid>3&&firstGrid>reportStart.findIndex(a=>a.advice));
assert.equal(reportStart[0].score,r.score+' / 100');
assert.deepEqual(reportStart[firstGrid].cells,['评分维度','得分','为什么这样评','下一稿怎么改']);
assert(!reportStart.some(a=>a.page||a.spans));
assert(!/需本人确认|逐句|修订全文|原句|改句/.test(rows));
for(const record of [r.summary,...r.priorities.map(p=>p.step)])assert(rows.includes(record));
const xml=await xmlFromZip(makeWord(r));
assert(xml.includes('<w:tbl>')&&!xml.includes('<w:pageBreakBefore/>'));assert.equal((xml.match(/w:commentRangeStart /g)||[]).length,r.comments.length);assert.equal((xml.match(/<w:tr>/g)||[]).length,1+r.metrics.length+r.comments.length);
const task=taskText(original);
for(const word of ['impression','findings','personal','resource','action','research','mechanism','课程','本科研究机会','社团','跨院','原文','未选用的路径不扣分'])assert(task.includes(word));
const local=localOverview(original);
assert(!local.reader&&local.doubt&&local.findings[0].items.length===1);
assert.equal(local.findings[0].items[0].level,'complete');
assert(local.findings[1].items.every(x=>!x.personal));
assert(local.findings[4].items.length===1);
const front=readerReport(local,JSON.stringify(exampleReview));
assert.equal(front.score,r.score);
for(const change of [a=>a.findings.pop(),a=>a.marks.pop(),a=>a.marks[0].checks.pop(),a=>a.findings[0].items[0].personal='unseen',a=>a.marks[0].checks[0].points=120,a=>a.priorities[0].key='wrong',a=>a.doubt='',a=>a.marks[0].checks[0].quote='Not in this essay.',a=>a.findings[0].items[0].resource='',a=>a.findings[0].key='research',a=>a.marks[0].reason='第 3 句建议换掉。']){
 const x=structuredClone(exampleReview);change(x);assert.throws(()=>readerReport(original,x));
}
const one=structuredClone(exampleReview);
one.findings.slice(1).forEach(f=>f.items=[]);one.marks.forEach((x,i)=>x.checks.forEach((c,j)=>c.points=r.metrics[i].checks[j].weight));
assert.equal(readerReport(original,one).score,100);
const first=one.findings[0].items[0];
first.personal='';first.action='';
const mentions=readerReport(original,one);
assert.equal(mentions.metrics.find(m=>m.key==='fit').points,10);
assert.equal(mentions.metrics.find(m=>m.key==='use').points,6);
assert.equal(mentions.findings[0].items[0].level,'mention');
first.action=exampleReview.findings[0].items[0].action;
assert.equal(readerReport(original,one).findings[0].items[0].level,'used');
first.personal=exampleReview.findings[0].items[0].personal;first.action='';
assert.equal(readerReport(original,one).findings[0].items[0].level,'linked');
const test=(essay,prompt='Why school?')=>localOverview(review({prompt,essay},{dimensions:true}));
const weak=test('I joined a club in high school. I hope to attend a world-class university. I love this campus and the amazing people there.');
assert(weak.findings.every(x=>!x.items.length));assert.equal(weak.metrics.find(m=>m.key==='fit').points,0);
const numbered=test('I want to take CS 101 and CS 205. I hope to join the Robotics Lab. I would love to join a club.');
assert.deepEqual(numbered.findings[0].items.map(n=>n.resource.text),['CS 101','CS 205']);assert.equal(numbered.findings[1].items[0].level,'mention');assert.equal(numbered.findings[0].items[0].personal,null);
const cn=test('我曾经遇到过水质测量不稳定的问题。在贵校的环境化学研讨课上，我打算比较两种方法对水质测量的影响。我想加入学校的河口实验室。','为什么选择这所大学？');
assert.equal(cn.findings[0].items[0].level,'complete');assert(cn.findings[1].items.length);
const major=test(example.essay,'Why major?');assert.deepEqual(major.metrics.map(m=>m.weight),[15,20,20,20,15,5,5]);assert(!major.findings.length);
assert(!taskText(major).includes('选校题专项取证'));
assert(!test(example.essay,'Why our location in Evanston?').findings.length);
assert(test(example.essay,'Why do you want to study physics at Cornell?').findings.length===6);
const onlyText=localOverview(review({essay:example.essay},{dimensions:true}));
assert.equal(onlyText.type,'school');assert.equal(onlyText.metrics[0].name,'主旨与取材');
assert.equal(onlyText.prompt,'');assert.equal(onlyText.max,0);
assert(taskText(onlyText).includes('不得虚构原题'));
assert.equal(r.metrics.flatMap(m=>m.checks).length,14);
for(const t of [r,onlyText,major,weak,cn,local]){
 for(const m of t.metrics){
  assert.equal(m.points,m.checks.reduce((s,c)=>s+c.points,0));
  assert.equal(m.weight,m.checks.reduce((s,c)=>s+c.weight,0));
  assert(m.checks.every(c=>!c.points||t.essay.includes(c.quote.text)));
 }
}
const lakePlan=test('I hope to study water quality at Lake Michigan. This location would allow me to move beyond models and into the ecosystem itself, testing solutions in a real-world context.', 'What aspects of our location are most compelling to you and why?');
assert(lakePlan.location);
assert(lakePlan.priorities[0].step.includes('Lake Michigan'));
assert(lakePlan.priorities[0].step.includes('降雨前后'));
assert(lakePlan.priorities[1].step.includes('real-world context'));
assert(local.priorities[0].step.includes('Transit Planning'));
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
const orphan=setup();
const single=await handle(req({essay:example.essay,consent:true}),orphan,fake);
assert.equal(single.status,200);assert.equal(calls,2);
console.log('Explicit consent, fail-closed grant, no retries, 25 simultaneous requests, reader feedback, scoring and Word passed with mocked API.',r.length);

// Calibrate the same topic in stages, including irrelevant names and evidence across paragraphs.
const before='I had two nitrate readings from the creek, but I could not tell whether rainfall explained the difference.';
const lab='At Alderwick, the River Systems Lab studies how nitrate levels change after rain.';
const follow='I would use those records to compare nitrate levels in the same creek at different times after a storm.';
const ladder=[
 'I want to go to your university because I love the world-class research opportunities.',
 'I would like to join the River Systems Lab because I love science.',
 lab,before+'\n\n'+lab,before+'\n\n'+lab+' '+follow
].map(s=>test(s));
assert.deepEqual(ladder.map(x=>x.findings[1].items[0].rank),[0,1,2,3,5]);
assert(ladder.every((x,i)=>!i||x.score>ladder[i-1].score));
assert.equal(ladder[0].findings[1].items[0].personal,null);
assert.equal(ladder[1].findings[1].items[0].detail,null);
assert.equal(ladder[2].findings[1].items[0].personal,null);
assert.equal(ladder[3].findings[1].items[0].bridge,null);
assert.equal(ladder[4].findings[1].items[0].personal.text,before);
assert.equal(ladder[4].findings[1].items[0].personal.p,1);
assert.equal(ladder[4].findings[1].items[0].detail.p,2);
assert.equal(ladder[4].findings[1].items[0].action.text,follow);
assert.equal(ladder[4].diagnosis.verdict,'保留主线');
assert.equal(new Set(ladder.map(x=>x.diagnosis.why)).size,5);
assert.equal(test(before+' '+lab+' '+follow,'').type,'school');
for(const item of [...ladder,local,major,r,weak,cn,onlyText,lakePlan]){
 assert(item.diagnosis?.why&&item.diagnosis.keep&&item.diagnosis.missing);
 assert(item.comments.length<=3);
 const exported=reportRows(item,{includeDraft:true}).map(p=>p.s).join('\n');
 for(const n of reportView(item).notes)assert(item.paras[n.p-1].includes(n.quote)&&exported.includes(n.quote)&&exported.includes(n.move));
 for(const f of item.findings)for(const record of f.items){
  for(const prop of ['resource','detail','personal','bridge','action']){
   const e=record[prop];if(e)assert(item.paras[e.p-1].includes(e.text)&&exported.includes(e.text));
  }
  // Resource fields remain checked for scoring. The original, not a separate
  // checklist, carries the evidence in a student's copy.
  assert(record.revision.length&&record.analysis.length);
 }
}
for(const mutate of [
 x=>x.diagnosis.verdict='未知',x=>x.comments.push(x.comments[0]),x=>x.comments[0].quote='An invented comment.',
 x=>x.findings[0].items[0].bridge='fabricated',x=>x.findings[0].items[0].detail='unknown',
 x=>x.findings[0].items[0].revision='',x=>delete x.findings[0].items[0].identified,
 x=>{const item=x.findings[0].items[0];for(const k of ['personal','detail','action','bridge'])item[k]=item.resource;}
]){
 const copy=structuredClone(exampleReview);mutate(copy);assert.throws(()=>readerReport(original,copy));
}
assert(task.includes('bridge')&&task.includes('revision')&&task.includes('identified')&&task.includes('资深美国本科申请文书老师'));
const {draft,feedback}=await import('../docs/teacher.mjs');
const lesson=readerReport(review(draft,{dimensions:true}),feedback);
assert.equal(lesson.score,77);assert.equal(lesson.location,true);assert.equal(lesson.comments.length,3);
assert.equal(lesson.diagnosis.verdict,'调整重心');assert(!lesson.findings.length);
assert.equal(test(draft.essay,draft.prompt).diagnosis.verdict,'调整重心');
assert.equal(test(draft.essay+' I would compare turbidity after the storm.',draft.prompt).diagnosis.verdict,'保留主线');
const docLesson=await xmlFromZip(makeWord(lesson,{includeDraft:true}));
assert(lesson.comments.every(c=>docLesson.includes(c.quote.text)&&docLesson.includes(c.comment)&&docLesson.includes(c.move)));
console.log('School-specific evidence, distinct gaps, teacher comments and live-score teaching example passed.',ladder.map(r=>r.score));
const steps=ladder[3].priorities.map(p=>p.step).join(' ');
assert(steps.includes('硝酸盐浓度')&&steps.includes('雨后多久')&&!steps.includes('进组愿望'));
assert(!ladder[4].priorities.some(p=>p.step.includes('雨后多久')));

// A single report model must drive both exports and the on-screen feedback.
for(const result of [r,lesson,local,cn,weak,major,onlyText,...ladder]){
 const v=reportView(result),short=reportRows(result);
 const head=short.findIndex(a=>a.header), first=short.findIndex(a=>a.advice);
 assert(first>0&&first<head&&!short.some(a=>a.spans||a.page));
 assert.equal(short[0].score,result.score+' / 100');
 assert.deepEqual(short.filter(a=>a.advice).map(a=>a.s),[...v.intro,v.closing].filter(Boolean));
 const cards=short.filter(a=>a.dimension);
 assert.equal(cards.length,result.metrics.length);
 assert.deepEqual(cards.map(a=>a.cells),v.metrics.map(m=>[m.label,m.points+' / '+m.weight,m.reason,m.action]));
 assert(v.metrics.every(m=>m.reason&&m.action));
 assert(v.notes.length>=1&&v.notes.length<=3);
 assert.deepEqual(short.filter(a=>a.annot).map(a=>a.annot),v.notes);
 for(const n of v.notes){
  assert(n.locator&&n.quote&&n.move&&n.comment);
  assert.equal(result.paras[n.p-1].slice(n.start,n.start+n.quote.length),n.quote);
 }
 const entries=reportRows(result,{includeDraft:true}),text=entries.map(a=>a.s).join('\n');
 assert.equal(entries.filter(a=>a.first).length,1);
 assert.equal(entries.filter(a=>a.page).length,1);
 assert(!/未找到原文|未找到对应原文|选校证据与修改建议|附录|常见不足|分项评分与证据|关联靠推断/u.test(text));
 assert.deepEqual(entries.filter(a=>a.spans).map(a=>a.s),result.paras);
 for(const a of entries.filter(a=>a.spans))for(const [b,e] of a.spans)assert(b>=0&&e>b&&e<=a.s.length);
}
const longXml=await xmlFromZip(makeWord(r,{includeDraft:true}));
assert(['<w:shd','<w:u ','<w:tblHeader/>','<w:cantSplit/>','<w:commentRangeStart','<w:pageBreakBefore/>'].every(s=>longXml.includes(s)));
assert(rows.includes(exampleReview.comments[1].quote));
const shared=structuredClone(exampleReview);
shared.comments=[{quote:'student-run Bicycle Cooperative.',comment:'后面这句。',move:'可以删掉。'},{quote:'I’m also excited about the Urban Mobility Lab and the student-run Bicycle Cooperative.',comment:'前面这句。',move:'可以删掉。'}];
const merged=annotatedDraft(readerReport(original,shared));
assert.equal(merged[1].spans.length,1);
assert.equal(merged[1].note,'前面这句。后面这句。可以删掉。');
const noPrompt=localOverview(review({essay:'I moved the microphone.',prompt:''},{dimensions:true}));
assert(!reportRows(noPrompt).some(a=>a.s.includes('把原题拆开')));

// Organizing a discussion is different from responding to a teammate.
const meeting='Our team had different priorities. I organized a meeting with the editors. The group made two lists of stories.';
const meetingReview=body=>localOverview(review({essay:body},{dimensions:true}));
const beforeEdit=meetingReview(meeting),afterEdit=meetingReview(meeting+' After listening, I moved the interview to Friday.');
assert.equal(beforeEdit.type,'teamwork');
assert(afterEdit.metrics.find(m=>m.key==='exchange').checks[1].points>beforeEdit.metrics.find(m=>m.key==='exchange').checks[1].points);
assert(reportRows(beforeEdit).filter(a=>a.s.includes('The group made two lists of stories.')).length<=1);
assert(revisionPlan(beforeEdit).items.some(i=>i.step.includes('清单')));
