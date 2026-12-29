import {evidenceRows,guideFor} from './links.mjs?v=13';
import {readingGuide} from './clarity.mjs?v=14';

const el=(tag,s='',cls='')=>{const e=document.createElement(tag);e.textContent=s;e.className=cls;return e;};
const leaf=(k,s,cls='')=>{
 const p=el('div','','labeled '+cls);
 p.append(el('strong',k),el('p',s));return p;
};
const section=(id,label,sub='')=>{
 const x=el('section','','reportBlock');x.id=id;x.tabIndex=-1;
 x.append(el('h2',label));
 if(sub)x.append(el('p',sub,'caption'));
 return x;
};
function evidence(title,e){
 const x=el('div','',e?'citation':'citation empty');
 x.append(el('b',title+(e?'　·　第 '+e.p+' 段':'')),el('blockquote',e?.text||'未找到对应原文'));
 return x;
}
function points(m){
 const score=el('span','','points');
 score.append(el('b',m.points),el('span',' / '+m.weight));
 return score;
}
function dimensions(r){
 const x=section('scores','维度评分',r.metrics.length+' 个维度，共 '+r.metrics.flatMap(m=>m.checks).length+' 个小项。展开每一项可对照原文。');
 const list=el('div','','dimTable');
 for(const [i,m] of r.metrics.entries()){
  const row=el('article','','dimRow');
  row.id='metric-'+i;row.tabIndex=-1;
  const head=el('div','','rowHead');head.append(el('h3',m.name),points(m));
  row.append(head,leaf('评分依据',m.reason),leaf('怎么改',m.direction,'direction'));
  if(m.limited)row.append(el('p','现有的选校证据限制了这一项的得分。','caption'));
  const read=el('details','','checkList');
  read.append(el('summary','查看原文和分项得分（'+m.checks.length+'）'));
  for(const c of m.checks){
   const item=el('section','','checkPart'),h=el('div','','rowHead');
   h.append(el('b',c.label),points(c));
   item.append(h,el('p',c.reason),evidence('原文',c.quote));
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
function resources(r){
 const x=section('links','学校与我的关联','六种写法供你选择。讲透一条理由就可以，没写到的类别不单独扣分。');
 const selected=r.findings.find(f=>f.items.length)||r.findings[0];
 for(const f of r.findings){
  const card=el('details','','routeCard');card.open=f===selected;
  const h=el('summary'),count=f.items.length;
  h.append(el('b',f.name),el('span',count?(count===1?f.items[0].status:count+' 处提及'):'未提及',count?'status':'status absent'));
  card.append(h);
  for(const [i,item] of f.items.entries()){
   const part=el('div','','routeItem');
   if(count>1)part.append(el('h3',(i+1)+'　'+item.status));
   part.append(leaf('判断',item.analysis),leaf('怎么改',item.revision,'direction'));
   const quotes=el('div','','linkEvidence');
   const rows=evidenceRows(f.key,item);
   for(const field of rows)if(field.quote)quotes.append(evidence(field.label,field.quote));
   const missing=rows.filter(t=>!t.quote).map(t=>t.label);
   if(missing.length)quotes.append(el('p','没有找到相应原文的部分有「'+missing.join('」「')+'」。','caption'));
   part.append(quotes);card.append(part);
  }
  const help=el('details','','guideExample');help.open=!count;
  help.append(el('summary','这种关联怎么写？'),el('p',f.how),leaf('虚构示例',guideFor(f.key).example));
  card.append(help);x.append(card);
 }
 return x;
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
 const top=el('div','','impression'),d=r.diagnosis;
 if(d){
  top.append(el('h2',d.verdict),el('p',d.why,'verdict'),
   leaf('关键问题',d.missing),leaf('值得保留',d.keep));
 }else top.append(el('h2',r.reader?'模拟招生官总评':'本机快评'),el('p',r.summary),leaf('读者追问',r.doubt));
 summary.replaceChildren(top);
 const plan=section('priorities','下一稿先改什么');
 r.priorities.forEach((p,i)=>{
  const a=el('article','','priority'),copy=el('div');
  copy.append(el('h3',p.title),el('p',p.step));
  a.append(el('span',String(i+1).padStart(2,'0'),'stepIndex'),copy);
  plan.append(a);
 });
 if(d){
  const reader=el('details','','readerView');
  reader.append(el('summary',r.reader?'模拟招生官总评与追问':'读者印象与追问'),el('p',r.summary),leaf('读者追问',r.doubt));
  reader.open=!!r.reader;plan.append(reader);
 }
 if(!r.reader)plan.append(el('p','本机根据文字线索估分，可能漏读上下文。','caption'));
 const grade=dimensions(r);
 const sections=[['总评与建议',plan],['维度评分',grade]];
 if(r.comments?.length){
  const notes=section('notes',r.reader?'老师批注':'原文与修改建议');
  for(const c of r.comments){
   const n=el('article','','teacherNote');
   n.append(evidence('原文',c.quote),leaf('读者感受',c.comment),leaf('怎么改',c.move,'direction'));
   notes.append(n);
  }
  sections.push(['原文批注',notes]);
 }
 if(r.findings.length)sections.push(['选校证据',resources(r)]);
 const text=section('original','文书原稿',r.length);
 r.paras.forEach((s,i)=>{const p=el('p','','draftPara');p.append(el('small','第 '+(i+1)+' 段'),document.createTextNode(s));text.append(p);});
 sections.push(['原稿',text]);
 const lead=document.getElementById('lead');
 const choose=(current,index,initial=false)=>{
  const scrolled=!initial&&nav.parentNode.getBoundingClientRect().top<0;
  lead.hidden=current!==plan;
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
  b.setAttribute('aria-controls',node===plan?'lead priorities':node.id);
  b.onclick=()=>choose(node);
  nav.append(b);body.append(node);
 }
 scoreCard(r,i=>choose(grade,i));
 choose(plan,undefined,true);
}
