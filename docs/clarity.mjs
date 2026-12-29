// Student-facing reading prompts. Scoring and evidence continue to come from the rubric.
const school={
 answer:['这所学校为什么适合我？','我想学录音。这所学校让一年级学生自己录制一场现场演出。'],
 resource:['我看中的这门课或这个项目，具体能让我做什么？','录音课会让学生把同一场演出的几条音轨分别回放，再自己混音。'],
 motive:['我为什么在意这件事？','我给校乐队录了三次音，每次鼓一进来，就听不清人声了。'],
 fit:['学校提供的条件，能帮我解决哪个具体问题？','有了分开的音轨，我就能查出人声是在录制时太弱，还是在混音时被鼓声盖住了。'],
 use:['如果有这个机会，我打算先做什么？','我想把副歌混出两个版本，请主唱听听哪一版更容易听清歌词。'],
 distinct:['换一所学校，我的计划会在哪一步变得不同？','吸引我的是新生就能跟一支乐队排练整学期。我能带着上周的录音回去，试试新的麦克风位置。'],
 economy:['删掉哪一句，读者仍然能看懂我的选择？','“这里还有许多优秀的社团”可以删掉。把字数留给第一次录音没解决的问题。']
};
const place={
 answer:'我说清了最吸引我的地点，以及它为什么吸引我吗？',
 place:'读者能想象出我想去的具体地方吗？',
 personal:'我过去的哪段经历，让我特别在意这个地方？',
 access:'离这里近，能让我多做什么、做得多频繁？',
 economy:'哪一句只在介绍风景，删掉也不影响读者理解我的选择？'
};
const prompts={
 answer:'把原题拆开看，每个必答的问题都能在文中找到回答吗？',
 resource:'文中写到了学校提供的哪种具体机会？',fit:'这个机会和我的经历、需要或计划有什么关系？',
 use:'我会怎样利用这个机会，第一步准备做什么？',motive:'哪一件事让读者明白我为什么在意它？',
 puzzle:'我到底想弄明白什么？能用一句话说清吗？',detail:'读者能从哪个细节看见当时的情形？',
 agency:'当时有哪些选择，我为什么选了这一种？',explore:'我主动做了什么来寻找答案？',
 thinking:'哪条新信息让我改变了原来的想法或做法？',method:'这个专业的哪种方法能帮我看清问题？',
 choice:'为什么选这个方向，和相近的其他方向有什么区别？',focus:'各段之间有什么联系，哪一段让人突然失去头绪？',
 voice:'隐去姓名，朋友能从哪句话认出我？',economy:'有没有两句话在说同一件事？篇幅合适吗？',
 scope:'我的证据能支持哪个结论，还有什么解释没有排除？',goal:'我最终希望为谁解决什么问题？',
 bridge:'我打算把学到的东西用在哪件具体的事上？',next:'接下来最想追问或尝试的是什么？',
 belong:'我与这个群体的关系，在哪次日常互动中最明显？',receive:'和他们相处之后，我的哪种想法或习惯变了？',
 give:'如果回到类似的群体，我能为谁做一件什么事？',context:'我的家庭、处境或经历，怎样影响了我当时的选择？',
 perspective:'对方最在意什么？我有没有把对方的理由讲清楚？',exchange:'听到对方的回应后，我接着做了什么？',
 stakes:'当时难在哪里？如果不处理，会影响谁？',effect:'我从什么变化看出自己的做法有没有用？',
 adapt:'最初的办法碰到什么困难，后来我怎样调整？',craft:'我放弃了哪种做法，为什么更喜欢最后的版本？',
 joy:'即使没人看见，我也会反复做的那个小动作是什么？',recipient:'哪句话让人一读就知道这是写给谁的？',
 thanks:'对方做的哪件小事，今天还在影响我？',room:'室友读完后，能想象和我同住的一天吗？',
 spark:'在这么短的回答里，哪个细节最容易让人记住我？',judgment:'我作出了什么判断，依据是什么？'
};
export function readingGuide(r,m){
 if(m.key==='answer'&&m.name==='主旨与取材'){
  return {question:'读完后，别人能用一句话说出我最想让他们记住什么吗？哪个细节支撑了它？',example:''};
 }
 const item=r.type==='school'&&!r.location?school[m.key]:undefined;
 return {question:item?.[0]||(r.location&&place[m.key])||prompts[m.key]||m.high,example:item?.[1]||''};
}

// One short assessment and a single action per criterion. Keep the score data intact.
export function scoringView(r){
 const tasks=new Map();
 const used=new Set();
 for(const p of r.plan?.items||r.priorities||[]){
  const step=p.step.trim();
  if(!step||used.has(step))continue;
  used.add(step);
  if(!tasks.has(p.key))tasks.set(p.key,[]);
  tasks.get(p.key).push(step);
 }
 const byKey=new Map(r.metrics.map(m=>[m.key,m]));
 const metrics=[];
 for(const key of new Set([...tasks.keys(),...byKey.keys()])){
  const m=byKey.get(key);
  if(!m)continue;
  const steps=tasks.get(key);
  metrics.push({...m,priority:!!steps,action:steps?steps.join(' '):m.direction});
 }
 // Prefer complete sentences. Avoid a fragment or an unfinished quote in a short header.
 const choice=r.reader?[r.summary,r.diagnosis?.why]:[r.diagnosis?.why,r.summary];
 for(const t of choice){
  if(!t||used.has(t)||metrics.some(m=>m.action===t||m.reason===t))continue;
  const lines=t.trim().split(/(?<=[。！？])(?=[^”’」』】])/u);
  const first=lines[0];
  const two=lines.slice(0,2).join('');
  const brief=two.length<=90?two:first;
  if(brief&&brief.length<=98)return {brief,metrics};
 }
 return {brief:'',metrics};
}

// The student's paragraph is the citation. Keep a single continuous note below it.
// When no note was supplied, use at most one relevant school observation for a
// paragraph, without duplicating the score table or displaying empty fields.
export function annotatedDraft(r){
 const groups=r.paras.map((text,i)=>({text,p:i+1,notes:[],ranges:[]}));
 const used=new Set();
 const add=(q,comment,move)=>{
  const g=groups[q.p-1],start=g.text.indexOf(q.text);
  if(start<0)return;
  const parts=[comment,move].map(s=>s.trim()).filter(s=>s&&!used.has(s)&&used.add(s));
  if(!parts.length)return;
  const note=parts.map((s,i)=>i&&!/[。！？.!?…”」]$/u.test(parts[i-1])?'。'+s:s).join('');
  g.notes.push({start,note});
  if(q.text.length<g.text.length&&q.text.length<=150)g.ranges.push([start,start+q.text.length]);
 };
 for(const c of r.comments||[])add(c.quote,c.comment,c.move);
 const table=scoringView(r).metrics;
 const items=(r.findings||[]).flatMap(f=>f.items)
   .filter(t=>!table.some(m=>m.reason===t.analysis||m.action===t.revision))
   .sort((a,b)=>Number(!!b.personal)-Number(!!a.personal)||b.rank-a.rank);
 let left=3-(r.comments?.length||0);
 for(const t of items){
  if(left<=0)break;
  if(groups[t.resource.p-1].notes.length)continue;
  add(t.resource,t.analysis,t.revision);left--;
 }
 return groups.map(({p,text,notes,ranges})=>{
  const note=notes.sort((a,b)=>a.start-b.start).map(x=>x.note).join('');
  const spans=[];
  for(const [start,end] of ranges.sort((a,b)=>a[0]-b[0])){
   const last=spans.at(-1);
   if(last&&start<=last[1])last[1]=Math.max(end,last[1]);
   else spans.push([start,end]);
  }
  return {p,text,note,spans};
 });
}
