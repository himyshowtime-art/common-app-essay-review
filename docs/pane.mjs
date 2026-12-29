import {annotatedDraft,scoringView} from './clarity.mjs?v=19';
import {revisionPlan} from './guidance.mjs?v=19';

const el=(tag,s='',cls='')=>{const e=document.createElement(tag);e.textContent=s;e.className=cls;return e;};
function advice(items){
 const x=el('section','','reportBlock edits');x.id='advice';x.setAttribute('aria-label','修改建议');
 for(const {title,step} of items){
  const part=el('article','','editNote');
  part.append(el('h3',title),el('p',step));x.append(part);
 }
 return x;
}
function points(m){
 const score=el('span','','points');
 score.append(el('b',m.points),el('span',' / '+m.weight));
 return score;
}
function dimensions(r,jump){
 const x=el('section','','reportBlock');x.id='scores';x.setAttribute('aria-label','维度评分');
 const list=el('div','','dimTable');
 for(const [i,m] of r.metrics.entries()){
  const row=el('article','','dimRow');
  row.id='metric-'+i;row.tabIndex=-1;
  const head=el('div','','rowHead');head.append(el('h3',m.name),points(m));
  row.append(head);
  if(r.reader)row.append(el('p',m.reason,'scoreReason'));
  if(m.limited)row.append(el('p','这项得分受文中选校依据的限制。','caption'));
  row.append(el('p',m.action,'scoreAction'));
  const read=el('details','','checkList');
  read.append(el('summary','查看小分与原文位置'));
  for(const c of m.checks){
   const h=el('div','','checkLine');
   h.append(el('span',c.label),points(c));
   if(c.quote){
    const b=el('button','第 '+c.quote.p+' 段','inspectQuote');
    b.type='button';b.onclick=()=>jump(c.quote);h.append(b);
   }
   read.append(h);
   if(m.key==='exchange'&&!r.reader&&/这里写了讨论|写到了讨论后的回应/.test(c.reason))read.append(el('p',c.reason,'caption'));
  }
  row.append(read);list.append(row);
 }
 x.append(list);return x;
}
function manuscript(r){
 const blocks=annotatedDraft(r);
 const annotated=blocks.some(p=>p.note);
 const title=annotated?'原文批注':'文书原稿';
 const x=el('section','','reportBlock');x.id='notes';x.setAttribute('aria-label',title);
 if(r.prompt||r.presetName)x.append(el('p',r.prompt||r.presetName,'draftQuestion'));
 for(const {text,spans,note} of blocks){
  const group=el('div','','passage');group.tabIndex=-1;
  const p=el('p','','draftPara');
  let offset=0;
  for(const [lo,hi] of spans){
   p.append(document.createTextNode(text.slice(offset,lo)),el('mark',text.slice(lo,hi)));
   offset=hi;
  }
  p.append(document.createTextNode(text.slice(offset)));group.append(p);
  if(note)group.append(el('p',note,'marginNote'));
  x.append(group);
 }
 return [title,x];
}
function scoreCard(r,open){
 const box=document.getElementById('scoreCard');
 const total=el('div','','total'),number=el('div',r.score,'grade');
 number.append(el('small',' / 100'));
 total.append(el('strong',r.reader?'综合得分':'本机估分'),number);
 const jump=el('button','查看评分','jump');jump.onclick=()=>open();
 total.append(jump);
 const list=el('div','','breakdown');
 list.append(el('p','点击维度，查看依据和改法'));
 for(const [i,m] of r.metrics.entries()){
  const b=el('button','','metric'),bar=el('span','','meter'),level=el('i');
  b.setAttribute('aria-controls','metric-'+i);
  b.onclick=()=>open(i);
  level.style.width=m.rate+'%';bar.append(level);
  b.append(el('span',m.name),points(m),bar);
  list.append(b);
 }
 box.replaceChildren(total,list);
}
export function drawReport(r,summary,body,nav){
 const {metrics}=scoringView(r),{brief,items}=revisionPlan(r);
 const view={...r,metrics};
 summary.replaceChildren(...(brief?[el('p',brief,'impression')]:[]));
 const edits=advice(items),original=manuscript(r);
 const grade=dimensions(view,q=>{
  choose(original[1]);
  const group=original[1].querySelectorAll('.passage')[q.p-1];
  const p=group.querySelector('p'),s=r.paras[q.p-1],i=s.indexOf(q.text);
  if(i>=0)p.replaceChildren(document.createTextNode(s.slice(0,i)),el('mark',q.text),document.createTextNode(s.slice(i+q.text.length)));
  group.focus({preventScroll:true});group.scrollIntoView({block:'center'});
 });
 const sections=[['修改建议',edits],['维度评分',grade],original];
 const lead=document.getElementById('lead');
 const choose=(current,index,initial=false)=>{
  const scrolled=!initial&&nav.parentNode.getBoundingClientRect().top<0;
  lead.hidden=current!==edits;
  for(const [,node,b] of sections){
   node.hidden=node!==current;
   b.setAttribute('aria-pressed',String(node===current));
  }
  const metrics=document.querySelectorAll('#scoreCard .metric');
  metrics.forEach((b,i)=>b.classList.toggle('selected',index===i));
  if(initial)return;
  const row=index===undefined?null:document.getElementById('metric-'+index);
  if(row){
   row.focus({preventScroll:true});
   row.scrollIntoView({block:'start'});
  }else if(scrolled)nav.parentNode.scrollIntoView({block:'start'});
 };
 nav.replaceChildren();body.replaceChildren();
 for(const item of sections){
  const [label,node]=item,b=el('button',label);item.push(b);
  b.setAttribute('aria-controls',node===edits?'lead advice':node.id);
  b.onclick=()=>choose(node);
  nav.append(b);body.append(node);
 }
 scoreCard(view,i=>choose(grade,i));
 choose(edits,undefined,true);
}
