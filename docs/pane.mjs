// The full essay remains visible as the reader moves from one marginal note to another.
import {position,current} from './editor.mjs?v=4';
function el(tag,cls,text=''){
 const x=document.createElement(tag);x.className=cls;x.textContent=text;return x;
}
function button(text,fn,cls=''){
 const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;
}
export function drawSummary(r,box,go){
 const intro=el('div','impression');
 intro.append(el('h2','',r.reader?'招生官视角总评':'全文快评'),el('p','',r.summary));
 if(r.doubt)intro.append(el('h3','',r.reader?'还没说服我的地方':'接下来怎么改'),el('p','',r.doubt));
 box.replaceChildren(intro);
 if(r.priorities?.length){
  const steps=el('div','steps');
  steps.append(el('h3','','优先修改'));
  r.priorities.forEach(({id,step},index)=>{
   const b=button('',()=>go(id),'step');
   b.append(el('span','stepIndex',index+1),el('span','stepText',step),el('span','stepTarget',position(r.lines[id-1])+'  ↘'));
   steps.append(b);
  });
  box.append(steps);
 }
}
export function drawNotes(r,host,id,select,card){
 const wrap=el('div','marginView'),body=el('section','paperText'),side=el('aside','commentPane');
 const targets=new Map();
 wrap.append(body,side);host.append(el('p','tapTip','点原文中的任一句，查看批注和改法。着色处建议优先看。'),wrap);
 for(let i=0;i<r.paras.length;i++){
  const p=el('p',''),lines=r.lines.filter(l=>l.p===i+1);
  let prev=0;
  for(const l of lines){
   p.append(document.createTextNode(r.paras[i].slice(prev,l.start)));
   const b=button(l.s,()=>show(l.id,true),'excerpt');
   b.setAttribute('aria-label',position(l)+' '+l.s);b.setAttribute('aria-controls','currentNote');
   if(l.kind!=='保留'||l.custom!==undefined)b.classList.add('marked');
   targets.set(l.id,b);p.append(b);prev=l.end;
  }
  body.append(p);
 }
 side.id='currentNote';side.setAttribute('aria-label','选中句的批注');
 function show(n,move){
  const l=r.lines[n-1];
  select(n);
  targets.forEach((b,k)=>b.setAttribute('aria-pressed',String(n===k)));
  const controls=el('div','noteNav'),back=button('上一句',()=>show(n-1,true)),forward=button('下一句',()=>show(n+1,true));
  back.disabled=n===1;forward.disabled=n===r.lines.length;
  controls.append(back,el('span','',n+' / '+r.lines.length),forward);
  const note=card(l);
  note.querySelector('.lineHead small').textContent=position(l);
  const why=note.querySelector('.lineWhy');
  note.querySelector('.amended').before(why);
  side.replaceChildren(controls,note);
  if(move){
   const narrow=matchMedia('(max-width: 800px)').matches;
   if(narrow)side.scrollIntoView({block:'start'});
   else{
    const pos=targets.get(n).getBoundingClientRect();
    if(pos.top<90||pos.bottom>innerHeight-55)targets.get(n).scrollIntoView({block:'center'});
    if(side.getBoundingClientRect().top>innerHeight-230)side.scrollIntoView({block:'start'});
   }
  }
 }
 show(targets.has(id)?id:1,false);
 return n=>show(n,true);
}
