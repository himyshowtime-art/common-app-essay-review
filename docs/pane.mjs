const el=(tag,s='',cls='')=>{const e=document.createElement(tag);e.textContent=s;e.className=cls;return e;};
const leaf=(k,s,cls='')=>{const p=el('p','',cls);p.append(el('strong',k+'　'),document.createTextNode(s));return p;};
const section=(id,label,sub)=>{
 const x=el('section','','reportBlock');x.id=id;x.tabIndex=-1;
 x.append(el('h2',label),el('p',sub,'caption'));return x;
};
function evidence(title,e){
 const x=el('div','',e?'citation':'citation empty');
 x.append(el('b',title+(e?'　·　第 '+e.p+' 段':'')),el('p',e?.text||'未找到对应原文'));
 return x;
}
function dimensions(r){
 const x=section('scores','维度评分',r.metrics.length+' 个维度 · '+r.metrics.flatMap(m=>m.checks).length+' 个评分项。点击小项分数查看原文、判断依据和评分标准。');
 const toggle=el('button','展开全部依据','outline allChecks');
 toggle.onclick=()=>{const show=toggle.textContent==='展开全部依据';for(const d of x.querySelectorAll('details'))d.open=show;toggle.textContent=show?'收起全部依据':'展开全部依据';};
 x.append(toggle);
 const wrap=el('div','','dimTable');
 const top=el('div','','dimHead');top.append(el('b','评估维度'),el('b','得分'),el('b','判断依据与修改方向'));wrap.append(top);
 for(const m of r.metrics){
  const row=el('article','','dimRow'),score=el('div','','dimPoints'),body=el('div','','dimBody');
  const bar=el('span','','meter'),level=el('i');
  level.style.width=m.rate+'%';bar.append(level);score.append(el('strong',m.points),el('small',' / '+m.weight),bar);
  if(m.rate<65)score.classList.add('mutedScore');
  body.append(el('p',m.reason),leaf('方向',m.direction,'direction'));
  if(m.limited)body.append(el('p','这项的分数受已摘录的关联证据限制。','caption'));
  const read=el('details','','checkList');
  const label=el('summary',m.checks.map(c=>c.label+' '+c.points+'/'+c.weight).join('　·　'));
  read.append(label);
  for(const c of m.checks){
   const item=el('section','','checkPart');
   item.append(leaf(c.label+' '+c.points+'/'+c.weight,c.question+'？'),evidence('原文',c.quote),leaf('判断',c.reason));
   read.append(item);
  }
  read.append(leaf('高分表现',m.high),leaf('常见不足',m.weak));
  body.append(read);row.append(el('h3',m.name),score,body);wrap.append(row);
 }
 x.append(wrap);return x;
}
function resources(r){
 const x=section('links','学校与我的关联','下面是六种可选写法。只要一条关系讲得透，也能得高分。题目明确要求的内容优先。');
 const index=el('div','','routeIndex');
 for(const [i,f] of r.findings.entries()){
  const b=el('button','','routeJump');
  b.append(el('b',(i+1)+'  '+f.name),el('span',f.items.length?(f.items.length===1?f.items[0].status:f.items.length+' 处提及'):'未提及'));
  if(!f.items.length)b.classList.add('absent');
  const card=el('article','','routeCard');card.tabIndex=-1;
  b.onclick=()=>{card.focus({preventScroll:true});card.scrollIntoView({block:'start'});};index.append(b);
  const h=el('h3',(i+1)+'　'+f.name);
  if(!f.items.length)h.append(el('small','未提及','eBadge missing'));
  card.append(h,leaf('可以怎么写',f.how,'how'));
  for(const item of f.items){
   const part=el('div','','routeItem');
   part.append(el('span',item.status,'eBadge '+item.level));
   const quotes=el('div','','eGrid');
   quotes.append(evidence('学校提供什么',item.resource),evidence('和我有什么关系',item.personal),evidence('我打算怎么用',item.action));
   part.append(quotes,el('p',item.analysis,'judgment'));card.append(part);
  }
  x.append(card);
 }
 x.insertBefore(index,x.querySelector('article'));return x;
}
export function drawReport(r,summary,body,nav){
 const top=el('div','','impression');
 top.append(el('h2',r.reader?'模拟招生官总评':'本机快评'),el('p',r.summary),el('h3','读完还想知道'),el('p',r.doubt));
 if(!r.reader)top.append(el('small','按文字线索估分，可能漏掉隐含关系或误读上下文。','localHint'));
 summary.replaceChildren(top);
 const plan=section('priorities','下一稿怎么改','先处理最影响说服力的地方。');
 r.priorities.forEach((p,i)=>{const a=el('article','','priority');const copy=el('div');copy.append(el('h3',p.title+(p.title===p.name?'':'　·　'+p.name)),el('p',p.step));a.append(el('span',i+1,'stepIndex'),copy);plan.append(a);});
 const sections=[['修改方向',plan],['维度评分',dimensions(r)]];
 if(r.findings.length)sections.push(['选校关联',resources(r)]);

 const text=section('original','文书原稿',r.length);
 r.paras.forEach((s,i)=>{const p=el('p','','draftPara');p.append(el('small','第 '+(i+1)+' 段'),document.createTextNode(s));text.append(p);});
 sections.push(['原稿',text]);nav.replaceChildren();body.replaceChildren();
 for(const [title,node] of sections){
  const b=el('button',title);
  b.onclick=()=>{node.focus({preventScroll:true});node.scrollIntoView({block:'start'});};
  nav.append(b);body.append(node);
 }
}
