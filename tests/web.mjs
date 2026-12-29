import assert from 'node:assert/strict';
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
 assert.ok(r.tasks.length>=1&&r.tasks.every(t=>r.paras[t.p-1].includes(t.quote)));
 assert.ok(reportRows(r).every(a=>typeof a.s==='string'&&!a.s.includes('undefined')));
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
const doc=await xmlFromZip(makeWord(sample));
assert.ok(doc.includes('w:commentRangeStart')&&doc.includes(sample.score+' / 100'));
console.log(presets+' school presets and '+Object.keys(db.profiles).length+' profiles checked. Word export OK.');
