import {annotatedDraft,readingGuide,scoringView} from './clarity.mjs?v=18';

const el=(tag,s='',cls='')=>{const e=document.createElement(tag);e.textContent=s;e.className=cls;return e;};
const leaf=(k,s,cls='')=>{
 const p=el('div','','labeled '+cls);
 p.append(el('strong',k),el('p',s));return p;
};
function evidence(title,e){
 const x=el('div','',e?'citation':'citation empty');
 x.append(el('b',title+(e?'　·　第 '+e.p+' 段':'')),el('blockquote',e?.text||''));
 return x;
}
function points(m){
 const score=el('span','','points');
 score.append(el('b',m.points),el('span',' / '+m.weight));
 return score;
}
function dimensions(r){
 const x=el('section','','reportBlock');x.id='scores';x.setAttribute('aria-label','维度评分');
 const list=el('div','','dimTable');
 for(const [i,m] of r.metrics.entries()){
  const row=el('article','','dimRow');
  row.id='metric-'+i;row.tabIndex=-1;
  const head=el('div','','rowHead');head.append(el('h3',m.name),points(m));
  row.append(head,leaf('评分依据',m.reason),leaf(m.priority?'优先修改':'怎么改',m.action,'direction'));
  if(m.limited)row.append(el('p','现有的选校证据限制了这一项的得分。','caption'));
  const read=el('details','','checkList');
  read.append(el('summary','查看原文和分项得分（'+m.checks.length+'）'));
  for(const c of m.checks){
   const item=el('section','','checkPart'),h=el('div','','rowHead');
   h.append(el('b',c.label),points(c));
   item.append(h,el('p',c.reason));
   if(c.quote)item.append(evidence('原文',c.quote));
   read.append(item);
  }
  const guide=el('details','','guideExample'),q=readingGuide(r,m);
  guide.append(el('summary','这项看什么？'),el('p',q.question,'ask'));
  if(q.example)guide.append(leaf('虚构示例',q.example));
  else guide.append(leaf('评分标准',m.high));
  row.append(read,guide);list.append(row);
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
  const group=el('div','','passage');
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
 const {brief,metrics}=scoringView(r);
 const view={...r,metrics};
 summary.replaceChildren(...(brief?[el('p',brief,'impression')]:[]));
 const grade=dimensions(view);
 const sections=[['维度评分',grade],manuscript(r)];
 const lead=document.getElementById('lead');
 const choose=(current,index,initial=false)=>{
  const scrolled=!initial&&nav.parentNode.getBoundingClientRect().top<0;
  lead.hidden=current!==grade;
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
  b.setAttribute('aria-controls',node===grade?'lead scores':node.id);
  b.onclick=()=>choose(node);
  nav.append(b);body.append(node);
 }
 scoreCard(view,i=>choose(grade,i));
 choose(grade,undefined,true);
}
