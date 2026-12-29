import {reportView} from './report.mjs?v=21';
const el=(tag,s='',cls='')=>{const e=document.createElement(tag);e.textContent=s;e.className=cls;return e;};
const button=(name,fn,cls='')=>{const b=el('button',name,cls);b.type='button';b.onclick=fn;return b;};
function paragraph(s,cls=''){
 const p=el('p','',cls);
 const stop=s.search(/[。！？]/u);
 if(stop>0&&stop<42&&stop<s.length-1)p.append(el('strong',s.slice(0,stop+1)),document.createTextNode(s.slice(stop+1)));
 else p.textContent=s;
 return p;
}
function dimensions(v,jump){
 const block=el('section','','assessments');
 block.id='scores';block.setAttribute('aria-label','维度评分');
 const head=el('div','','gradeRow gradeLabels');
 for(const s of ['评分维度','得分','为什么这样评','下一稿怎么改'])head.append(el('b',s));
 block.append(head);
 for(const [i,m] of v.metrics.entries()){
  const row=el('article','','gradeRow');
  const label=button(m.label,()=>{const show=more.hidden;more.hidden=!show;label.setAttribute('aria-expanded',String(show));},'criterion');
  const more=el('div','','criterionDetail');more.hidden=true;more.id='checks-'+i;
  label.setAttribute('aria-controls',more.id);label.setAttribute('aria-expanded','false');
  label.title='查看小分与原文位置';
  const name=el('h3');name.append(label);
  row.append(name,el('b',m.points+' / '+m.weight,'fraction'),el('p',m.reason,'reason'),el('p',m.action,'revision'));
  if(m.limited)more.append(el('p','此项得分还受选校依据完整程度的限制。','caption'));
  for(const c of m.checks){
   const unit=el('div','','checkLine');
   unit.append(el('span',c.label),el('b',c.points+' / '+c.weight));
   if(c.quote)unit.append(button('查看第 '+c.quote.p+' 段',()=>jump(c.quote),'inspectQuote'));
   if(c.reason&&v.guided)unit.append(el('span',c.reason,'detailReason'));
   more.append(unit);
  }
  row.append(more);block.append(row);
 }
 return block;
}
function manuscript(r){
 const box=el('details','','original');box.id='original';
 box.append(el('summary','查看完整原文'));
 const passages=r.paras.map((s,i)=>{
  const p=el('p',s,'draftPara');p.tabIndex=-1;p.setAttribute('aria-label','原文第 '+(i+1)+' 段');box.append(p);return p;
 });
 const back=button('回到批注',()=>{box.open=false;if(trigger){trigger.focus();trigger.scrollIntoView({block:'center'});}});
 let trigger;
 back.hidden=true;box.append(back);
 return {box,jump({p,text,start}){
  const para=passages[p-1],s=r.paras[p-1];if(!para)return;
  trigger=document.activeElement;back.hidden=false;
  for(const active of box.querySelectorAll('mark'))active.replaceWith(document.createTextNode(active.textContent));
  const pos=start>=0&&s.slice(start,start+text.length)===text?start:s.indexOf(text);box.open=true;
  if(pos>=0)para.replaceChildren(document.createTextNode(s.slice(0,pos)),el('mark',text),document.createTextNode(s.slice(pos+text.length)));
  para.focus({preventScroll:true});(para.querySelector('mark')||para).scrollIntoView({block:'center'});
 }};
}
function notes(v,jump){
 const sec=el('section','','annotations');sec.id='notes';
 sec.append(el('h2','原文旁批'));
 for(const n of v.notes){
  const row=el('article','','excerptRow');
  const left=el('div'),right=el('div');
  const a=button(n.quote,()=>jump({p:n.p,text:n.quote,start:n.start}),'excerptLink');
  a.title='在原文中定位';left.append(el('span',n.locator,'where'),a);
  right.append(el('p',n.comment+n.move));
  if(n.example)right.append(el('p',n.example,'suggestion'));
  row.append(left,right);sec.append(row);
 }
 return sec;
}
export function drawReport(r,summary,body,nav){
 const v=reportView(r);
 const score=el('span',r.score+' / 100');
 document.getElementById('scoreCard').replaceChildren(el('span','总分'),score);
 const {box,jump}=manuscript(r);
 const grades=dimensions(v,jump),margins=notes(v,jump);
 summary.replaceChildren(...v.intro.map(s=>paragraph(s)));
 body.replaceChildren(grades,margins);
 if(v.closing)body.append(paragraph(v.closing,'closing'));
 body.append(box);
 nav.replaceChildren();
 for(const [name,section] of [['修改方向',summary],['维度评分',grades],['原文旁批',margins],['文书原稿',box]]){
  const b=button(name,()=>{
   if(section===box)box.open=true;
   section.tabIndex=-1;section.focus({preventScroll:true});section.scrollIntoView({block:'start'});
  });
  b.setAttribute('aria-controls',section.id);nav.append(b);
 }
}
