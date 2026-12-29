import assert from 'node:assert/strict';
import {localOverview} from '../docs/reader.mjs';
import db from '../docs/data.mjs';
import {detect,limits,review} from '../docs/engine.mjs';
import {makeWord,xmlFromZip,reportRows} from '../docs/formats.mjs';

assert.equal(detect('Why do you want to study your chosen major? (150 words)'), 'major');
assert.equal(detect('Why Brown'), 'school');
assert.equal(detect('Why do you want to study engineering at Cornell?'), 'combined');
assert.equal(detect('你为什么选择这个专业？'), 'major');
assert.equal(detect('为什么选择这所大学？'), 'school');
assert.equal(detect('What brings you joy?'),'joy');
assert.deepEqual(limits('150–200 words'),{unit:'words',min:150,max:200});
assert.equal(limits('Fewer than 1,000 characters').max,999);
assert.equal(limits('approximately 250 words').target,250);
const {prompt,essay}=db.example;
const check=input=>{
 const r=review(input);
 assert.equal(r.metrics.reduce((s,m)=>s+m.weight,0),100);
 assert.ok(r.score>=0&&r.score<=100);
 assert.ok(r.lines.length>=1&&r.lines.every(t=>r.paras[t.p-1].slice(t.start,t.end)===t.s&&t.why&&t.kind));
 const table=localOverview(r);
 assert.equal(table.metrics.reduce((s,m)=>s+m.weight,0),100);
 assert.ok(reportRows(table).every(a=>typeof a.s==='string'&&!a.s.includes('undefined')));
 return r;
};
let presets=0;
for(const [school,c] of Object.entries(db.schools)){
 for(const [preset,p] of Object.entries(c.prompts)){
  const r=check({prompt,essay,school,preset,...p,type:''});
  assert.equal(r.type,p.type);
  presets++;
 }
}
for(const type of Object.keys(db.profiles))check({prompt,essay,type});
assert.throws(()=>review({prompt,essay:prompt}));
assert.throws(()=>review({prompt,essay:''}));
assert.equal(check({prompt:'Name a color.',essay:'Red',type:'short',max:3}).count,1);
const sample=check(db.example);
assert.equal(sample.metrics.length,12);
const weak=check({prompt,essay:'I have always loved this major. I want to make a difference in the world. This field is my passion.'});
assert.ok(sample.score>weak.score);
const graded=localOverview(sample);
const doc=await xmlFromZip(makeWord(graded));
assert.ok(doc.includes('<w:tbl>')&&doc.includes(graded.score+' / 100'));
console.log(presets+' school presets and '+Object.keys(db.profiles).length+' profiles checked. Word export OK.');
import {current,changes,draftText,splitDraft,lengthNote} from '../docs/editor.mjs';
import {requestText,validateEdits,applyEdits} from '../docs/deep.mjs';
assert.equal(sample.lines.length,7);
assert.ok(draftText(sample).includes('leaves the line'));
assert.equal((doc.match(/w:commentRangeStart /g)||[]).length,reportRows(graded).filter(a=>a.annot).length);
assert.ok(['评分维度','为什么这样评','下一稿怎么改','原文旁批','<w:tblHeader/>'].every(s=>doc.includes(s))&&reportRows(graded).some(x=>x.advice)&&!doc.includes('分项评分与证据'));
assert.ok(!reportRows(graded).some(a=>/需本人确认|待确认|想一想|先圈出/.test(a.s)));
assert.equal(detect("What aspects of our location appeal to you?"),'school');
const geo=check({prompt:'Why is our location near Evanston attractive to you?',school:'northwestern',type:'contribution',essay:'I want to study water quality at Lake Michigan. My goal is to test my models in the real world. I hope to make a difference in the world.'});
assert.equal(geo.location,true);assert.equal(geo.max,199);assert.ok(!geo.metrics.some(m=>m.key==='give'));
assert.ok(geo.lines[1].proposal.includes('model')&&geo.lines[1].proposal.includes('measure'));
const full=check({prompt:'Why do you want to study biology?',essay:'I was responsible for organizing meetings. The group read articles by Dr. West. I used 3.5 hours per day. I used 3.5 hours per day. I believe that biology is where I would like to start. I made the decision to attend!'});
assert.equal(full.lines.length,6);assert.equal(full.lines[0].proposal,'I organized meetings.');assert.equal(current(full.lines[3]),'');
assert.equal((draftText(full).match(/3\.5 hours/g)||[]).length,1);
full.lines.forEach(l=>l.accept=false);assert.equal(draftText(full),full.essay);
full.lines[0].custom='I scheduled our meetings.';assert.equal(changes(full).length,1);
assert.match(draftText(full),/^I scheduled/);
assert.ok(lengthNote(full).n>0);
const cn=check({prompt:'成长故事',essay:'我在医院工作了三周，帮忙登记名单。这段经历让我深刻地意识到了耐心的重要性。后来我开始留意每一位病人。'});
assert.equal(cn.lines.length,3);assert.ok(draftText(cn).includes('。后来'));
const seg=splitDraft(['Prof. Lin asked, “Did it cost $2.50?” I nodded. We met in the U.S. Senate.']);
assert.equal(seg.length,3);
const raw={edits:sample.lines.map(x=>({id:x.id,anchor:x.s,action:'keep',why:'原文的细节可以保留。',text:''}))};
assert.ok(requestText(sample).includes(sample.lines[0].s));
assert.equal(validateEdits(raw,sample).length,7);
assert.throws(()=>validateEdits({edits:[]},sample));
raw.edits[0].action='revise';raw.edits[0].text='I read 920 books.';assert.throws(()=>validateEdits(raw,sample));
raw.edits[0].text='I volunteer at the library.';let newSet=validateEdits(raw,sample);applyEdits(sample,newSet,'test');
assert.match(draftText(sample),/^I volunteer at/);
console.log('Sentence coverage, edits, Chinese, US abbreviations, location, dimension reports, and import validation passed.');
const lake=check({prompt:'Why our location in Evanston?',essay:'My class tracks water quality. I am especially excited about the opportunity to study fluid mechanics and water quality at Lake Michigan. I would like to test my models in a real-world setting.'});
assert.equal((draftText(lake).match(/Lake Michigan/g)||[]).length,1);
assert.match(draftText(lake),/measurements/);
const work=check({prompt:'Describe a meaningful extracurricular activity.',essay:'We conducted an analysis of city bus routes. I was able to build a map of our neighborhood. This was a meaningful experience.'});
assert.equal(draftText(work),'We analyzed city bus routes. I built a map of our neighborhood.');
import {interpret, suggestSchool, counter} from '../docs/flow.mjs';
assert.equal(suggestSchool('Why are you applying to Stanford?'),'stanford');
assert.equal(suggestSchool('Why Brown?'),'brown');
assert.equal(suggestSchool('Talk about a meal of brown rice.'),'');
assert.equal(suggestSchool('At Yale and at Stanford'),'');
assert.equal(suggestSchool('在耶鲁大学，你想探索什么？'),'yale');
const general=check({essay,prompt:'Tell us something surprising.'});
assert.equal(general.school,'通用评阅');
assert.equal(general.type,'other');
assert.equal(interpret({prompt:'Why major?'}).key,'major');
assert.equal(interpret({prompt:'Describe yourself in three words.'}).max,3);
assert.equal(interpret({prompt:'How does Northwestern’s location influence your choice?'}).max,199);
assert.equal(interpret({school:'northwestern',preset:'location'}).max,199);
assert.equal(interpret({prompt:'150 words',school:'northwestern',preset:'location'}).max,150);
assert.equal(interpret({prompt:'Why Major?',type:'school'}).key,'school');
assert.equal(check({essay:'Curious, stubborn, hungry.',prompt:'Describe yourself in three words.'}).type,'short');
assert.equal(check({prompt:'Why major? 150 words',essay,manual:true,max:120}).max,120);
assert.equal(counter('hello there','words',1).over,true);
assert.equal(counter('我在听雨','words',2).over,false);
assert.equal(counter('a b c','characters',4).n,5);
console.log('No required selections, optional school suggestions, generic fallback, short answers and limits passed.');
const {families,familyFor}=await import('../docs/families.mjs');
assert.equal(families.length,8);
assert.deepEqual(families.flatMap(f=>f.types).sort(),Object.keys(db.profiles).filter(t=>t!=='other').sort());
for(const [q,t,id] of [
 ['Why do you want to study physics at Cornell?','combined',1],
 ['Why major?','major',1],
 ['How have you been shaped by your community?','community',2],
 ['Briefly describe a job you hold or responsibilities you have for your family. (50 words)','activity',3],
 ['Describe a failure. How did you respond?','challenge',4],
 ['Describe a time you disagreed with someone and what you learned.','dialogue',4],
 ['What topic or idea excites you?','idea',5],
 ['What makes you unique?','personal',6],
 ['Who has influenced you most?','personal',6],
 ['Describe a time you collaborated with another student.','teamwork',7],
 ['How did you show leadership?','lead',7],
 ['What do you do just for fun?','joy',8],
 ['Describe yourself in three words.','short',8],
 ['你在兼职中承担了什么？','activity',3],['你如何应对失败？','challenge',4],['说说你最重要的团队合作经历。','teamwork',7],
 ['什么激发了你的学术兴趣？','idea',5],['是什么让你与众不同？','personal',6]
]){
 assert.equal(detect(q),t,q);assert.equal(familyFor(t).id,id);
}
const collaboration=localOverview(review({prompt:'Describe a time you collaborated with someone.',essay:'I built a ramp for the stage. My teammate suggested moving it to the other side. We changed the entrance after she showed us where the door opened.'},{dimensions:true}));
assert.equal(collaboration.type,'teamwork');assert.equal(collaboration.findings.length,0);
assert(collaboration.metrics.some(x=>x.checks.some(c=>c.label==='共同决定')));
console.log('Eight families and distinct work, setback, disagreement, curiosity, trait and teamwork cases passed.');

// A submitted essay must work without a school or prompt, across the full menu.
const {reportView}=await import('../docs/report.mjs');
const {paths}=await import('../docs/paths.mjs');
const reportFor=o=>localOverview(review(o,{dimensions:true}));
const directions=new Set();
for(const type of Object.keys(db.profiles)){
 assert.ok(paths[type]?.[2]&&paths[type]?.[3],type);
 directions.add(paths[type][2]);
 const r=reportFor({type,essay}),v=reportView(r);
 assert.equal(v.metrics.reduce((sum,m)=>sum+m.points,0),v.score);
 assert.equal(v.metrics.reduce((sum,m)=>sum+m.weight,0),100);
 assert.ok(v.intro.length===2&&v.intro.every(s=>s.trim()));
 assert.ok(v.notes.length>=1&&v.notes.length<=3,type);
 assert.ok(v.metrics.every(m=>m.reason&&m.action&&m.label&&m.reason!==m.action));
 for(const n of v.notes)assert.equal(r.paras[n.p-1].slice(n.start,n.start+n.quote.length),n.quote);
 const xml=await xmlFromZip(makeWord(r));
 assert.equal((xml.match(/w:commentRangeStart /g)||[]).length,v.notes.length);
 for(const heading of ['评分维度','得分','为什么这样评','下一稿怎么改','原文旁批'])assert.ok(xml.includes(heading));
 assert(!/undefined|NaN|模拟招生官|需本人确认/u.test(xml));
}
assert.equal(directions.size,Object.keys(db.profiles).length);
const exchange=reportView(reportFor({type:'community',essay:'I used to translate every word. A neighbor asked me to let her try. I learned the value of community.'}));
assert(exchange.intro[1].includes('translate every word')&&exchange.intro[1].includes('第 2 句'));
const curiosity=reportView(reportFor({type:'major',essay:'I read three books on pricing and compared two bike shops. Both charged more on Sundays, but only one lost sales.'}));
assert(curiosity.intro[0].includes('only one lost sales')&&curiosity.intro[1].includes('第 1 句'));
const tinyReview=reportView(reportFor({type:'short',essay:'Cold pizza under the kitchen light.'}));
assert.equal(tinyReview.notes.length,1);assert.equal(tinyReview.closing,'');
const escaped=reportFor({type:'activity',essay:'I cut <paper> & folded it. I organized a class for beginners.'});
const documentXML=await xmlFromZip(makeWord(escaped,{includeDraft:true}));
assert(documentXML.includes('&lt;paper&gt; &amp;')&&!documentXML.includes('<paper>'));
console.log('All profiles share scores, reasons, next steps, exact quote offsets and anchored Word comments.');
