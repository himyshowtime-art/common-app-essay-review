import {position,current,draftText,changes,lengthNote} from './editor.mjs?v=4';
import {availability,deviceReview,applyEdits,requestText,validateEdits} from './deep.mjs?v=4';
import db from './data.mjs';
import {review,words,han,limits,detect,geoQuestion,geoLimit} from './engine.mjs?v=4';
import {makeWord,makePDF,readFile} from './formats.mjs?v=4';
const $=id=>document.getElementById(id);
const el=(tag,s,cls='')=>{let e=document.createElement(tag);e.textContent=s;e.className=cls;return e;};
let mode='lines',pending=null,aiState='unavailable',prior=null,runId=0;
let result=null,edited=false,pick='',active=false,manual=false,min=0,target=0;
for(const [code,s] of Object.entries(db.schools))$('school').add(new Option(s.name,code));
for(const [code,t] of Object.entries(db.profiles))$('type').add(new Option(t.name,code));
function resetResult(){
 pending?.abort();pending=null;prior=null;runId++;mode='lines';aiState='unavailable';document.querySelector('main').classList.remove('reading');$('details').replaceChildren();$('topscore').replaceChildren();
 result=null;$('result').hidden=true;$('empty').hidden=false;$('output').classList.remove('filled');$('state').textContent='等待提交';$('saved').textContent='';$('alert').hidden=true;
}
function tip(s){$('alert').textContent=s;$('alert').hidden=false;}
const preset=()=>db.schools[$('school').value]?.prompts[$('preset').value];
function schools(){
 const sch=db.schools[$('school').value];
 $('preset').replaceChildren(new Option('按实际原题评阅',''));
 for(const [k,v] of Object.entries(sch?.prompts||{}))$('preset').add(new Option(v.name,k));
 $('presetLabel').hidden=!sch||!Object.keys(sch.prompts).length;
}
function update(lim=false){
 resetResult();
 const q=$('prompt').value.trim(),e=$('essay').value.trim(),pr=preset(),auto=limits(q);
 const geo=geoQuestion(q,$('school').value,$('preset').value),geoMax=geoLimit(q,$('school').value,$('preset').value);
 $('type').options[0].text=geo?'自动 · 地理位置':q?'自动 · '+db.profiles[detect(q)].name:'根据题目自动识别';
 $('hint').hidden=!geo&&!pr&&!$('school').value;
 $('hint').textContent=geo?'地理位置题 · 解释一个地点为什么吸引你。'+(geoMax?'西北大学此题少于 200 词。':''):pr?.guide||db.schools[$('school').value]?.guide||'';
 if(lim&&!manual){
   let fromQ=auto.max||auto.target||auto.min;
   $('unit').value=fromQ?auto.unit:(pr?.unit||'words');
   $('limit').value=auto.max||(!auto.target&&(geoMax||pr?.max))||'';
   min=auto.min||(!geo&&pr?.min)||0;target=auto.target||(!auto.max&&pr?.target)||0;
 }
 $('range').textContent=[min?'最少 '+min:'',target?'建议约 '+target:''].filter(Boolean).join(' · ');
 const cn=han(e)>e.length*.22,chars=$('unit').value==='characters',n=chars?[...e].length:cn?han(e):words(e);
 $('count').textContent=n+(chars?' 字符':cn?' 个汉字':' 词')+($('limit').value&&(!cn||chars)?' / '+$('limit').value:'');
 $('count').style.color=+($('limit').value||99999)<n&&(!cn||chars)?'#9a4e18':'';
}
const btn=(label,fn,cls='')=>{const b=el('button',label,cls);b.type='button';b.onclick=fn;return b;};
const changedText=r=>changes(r).length+' 处修改 · '+lengthNote(r).label;
function stamp(){
 if(!result)return;
 if($('tally'))$('tally').textContent=changedText(result);
 if($('clean'))$('clean').disabled=!draftText(result);
 $('saved').textContent='';
}
async function copyText(s,b,msg){
 if(!s)return;
 const old=b.textContent;
 try{await navigator.clipboard.writeText(s);b.textContent=msg;setTimeout(()=>b.textContent=old,2100);}
 catch{
  popup('选中并复制',[]);const x=el('textarea','');x.value=s;x.readOnly=true;x.rows=9;$('inside').append(x);x.select();
 }
}
function sentenceCard(l){
 const box=el('article','','lineCard');box.id='line-'+l.id;
 const head=el('div','','lineHead'),tag=el('span',l.kind,l.kind==='保留'?'tag muted':l.kind==='补事实'?'tag need':'tag');
 head.append(tag,el('b',l.title),el('small','第 '+l.n+' 句'));box.append(head);
 const before=el('div','','pairText original');
 before.append(el('small','原句'),el('div',l.s));box.append(before);
 const after=el('div','','pairText amended'),txt=el('div',''),prefix=el('small','改句');
 after.append(prefix,txt);box.append(after);
 const why=el('div','','lineWhy');why.append(el('small','理由'),el('div',l.why));box.append(why);
 const bar=el('div','','lineActions'),editing=el('textarea','','inlineEdit');
 editing.hidden=true;editing.setAttribute('aria-label','编辑'+position(l));editing.maxLength=Math.max(3200,l.s.length);
 function refresh(){
  const changed=current(l)!==l.s;
  tag.textContent=l.custom!==undefined?'已编辑':l.proposal!==l.s&&!l.accept?'已还原':l.kind;
  after.hidden=!changed;
  txt.textContent=current(l)||'删去本句';prefix.textContent=l.custom!==undefined?'手改':'改句';
  after.classList.toggle('cut',!current(l));
  before.classList.toggle('dimmed',changed);
  toggle.hidden=l.proposal===l.s&&l.custom===undefined;
  toggle.textContent=changed?'还原原句':'使用改句';
  if(l.custom!==undefined&&!changed&&l.proposal===l.s)toggle.hidden=true;
  why.hidden=l.proposal!==l.s&&!l.accept&&l.custom===undefined;
  stamp();
 }
 const toggle=btn('还原原句',()=>{const same=current(l)===l.s;delete l.custom;l.accept=same&&l.proposal!==l.s;editing.hidden=true;edit.textContent='手动编辑';refresh();});
 const edit=btn('手动编辑',()=>{
  if(editing.hidden){editing.value=current(l);editing.hidden=false;editing.style.height=Math.max(90,editing.scrollHeight+4)+'px';editing.focus();edit.textContent='完成';}
  else{editing.hidden=true;edit.textContent='手动编辑';}refresh();
 });
 editing.oninput=()=>{l.custom=editing.value;editing.style.height='auto';editing.style.height=Math.max(90,editing.scrollHeight+4)+'px';refresh();};
 bar.append(toggle,edit);box.append(editing,bar);refresh();return box;
}
function showNative(){
 const b=$('nativeBtn');if(!b)return;
 b.hidden=!['available','downloadable','downloading'].includes(aiState);
 b.textContent=pending?'停止精批':aiState==='available'?'本机 AI 精批':'下载浏览器模型并精批';
 if($('nativeHint'))$('nativeHint').textContent=b.hidden?'':aiState==='available'?'英文评语，模型在浏览器内运行。':'可选功能。首次下载模型会占用较大流量和磁盘空间。';
}
function toolsPanel(r){
 const panel=el('details','','extras');panel.append(el('summary','更多精批方式'));
 const native=btn('本机 AI 精批',async()=>{
  if(pending){pending.abort();return;}
  const gen=runId;pending=new AbortController();const signal=pending.signal;showNative();
  try{
   const edits=await deviceReview(r,signal,m=>{if(gen===runId)status.textContent=m;});
   if(!signal.aborted&&gen===runId)useDeep(r,edits,'本机模型评语');
  }catch(e){if(gen===runId)status.textContent=signal.aborted?'已停止，原评语保留。':'本机模型未返回完整的逐句结果，原评语保留。';}
  finally{if(gen===runId){pending=null;showNative();}}
 },'outlined');native.id='nativeBtn';native.hidden=true;
 const hint=el('div','','reason');hint.id='nativeHint';
 const status=el('div','','reason');status.setAttribute('role','status');
 panel.append(native,hint,status);
 const b=btn('复制精批任务',()=>copyText(requestText(r),b,'已复制题目和全文'),'outlined');
 const output=el('textarea','','returnAI');output.placeholder='在此粘贴 ChatGPT 返回的完整 JSON';output.setAttribute('aria-label','粘贴精批结果');output.rows=3;output.maxLength=360000;
 const apply=btn('导入逐句意见',()=>{
  try{useDeep(r,validateEdits(output.value,r),'外部导入评语');}catch(e){status.textContent=e.message;}
 });
 panel.append(el('div','也可复制题目和全文，自己粘贴到 ChatGPT 做深入批改。网站不会代发。','reason'),b,output,apply);
 return panel;
}
function useDeep(r,lines,source){
 if(result!==r)return;
 const last={lines:r.lines,source:r.source,summary:r.summary};
 applyEdits(r,lines,source);prior=last;mode='lines';render(r);
}
function draw(r){
 const d=$('details');d.replaceChildren();
 for(const b of $('modes').children){b.classList.toggle('selected',b.dataset.mode===mode);b.setAttribute('aria-pressed',b.dataset.mode===mode);}
 if(mode==='lines'){
  const tools=el('div','','reportTools'),t=el('small','');t.id='tally';tools.append(t);
  if(prior)tools.append(btn('返回上一版',()=>{Object.assign(r,prior);prior=null;render(r);}));
  d.append(tools);
  let p=0;
  for(const l of r.lines){
   if(p!==l.p){p=l.p;d.append(el('h3','第 '+p+' 段','paraHead'));}
   d.append(sentenceCard(l));
  }
  d.append(btn('查看修订全文',()=>navigate('draft'),'mainbtn bottomNext'));
 }else if(mode==='draft'){
  const bar=el('div','','reportTools'),t=el('small','');t.id='tally';bar.append(t);
  const wrap=el('div','','draftCopy');
  const copy=btn('复制全文',()=>copyText(draftText(r),copy,'已复制'));
  const clean=btn('下载纯文稿 Word',()=>save(false,true));clean.id='clean';
  copy.disabled=!draftText(r);bar.append(copy,clean);wrap.textContent=draftText(r)||'当前没有保留的句子，可返回逐句对照还原。';d.append(bar,wrap,btn('返回逐句编辑',()=>navigate('lines'),'outlined'));
 }else{
  d.append(el('h3','原稿得分 · '+r.score+' / 100'),el('p',r.focus));
  if(r.parts.length)d.append(el('p',r.parts.join('  /  '),'reason'));
  for(const a of r.metrics){
   const row=el('div','','metric'),bar=el('span',''),i=el('i','');i.style.width=a.rate+'%';if(a.rate<75)i.style.background='#c78b42';bar.append(i);
   row.append(el('b',a.name),bar,el('strong',a.points+' / '+a.weight));d.append(row,el('p',a.reason,'reason'));
  }
  if(r.example)d.append(el('h3','相关案例的写法'),el('p',r.example));
  d.append(el('p','原稿按词句线索估分，分数不代表招生评价。','reason'));
 }
 stamp();
}
function navigate(next){
 if(!result)return;mode=next;draw(result);
 if($('modes').getBoundingClientRect().top<0)$('modes').scrollIntoView({block:'start'});
}
for(const b of $('modes').children)b.onclick=()=>navigate(b.dataset.mode);
function render(r){
 document.querySelector('main').classList.add('reading');
 $('empty').hidden=true;$('result').hidden=false;$('output').classList.add('filled');$('state').textContent=r.source||'本地评阅';
 const top=el('div','','top'),grade=el('div',r.score,'grade');grade.append(el('small','/ 100'));
 const label=el('div','');label.append(el('strong',r.name),el('span','原稿 '+r.length+' · '+r.paras.length+' 段 '+r.lines.length+' 句'));top.append(grade,label);
 $('topscore').replaceChildren(top,el('p',r.summary,'summary'));
 for(let s of r.warnings)$('topscore').append(el('p',s,'risk'));
 $('topscore').append(toolsPanel(r));showNative();draw(r);
}
function grade(){
 if(active)return;
 try{
  resetResult();
  if(!$('limit').checkValidity())throw Error('上限请填 1 至 30000 的整数，或留空。');
  const data=Object.fromEntries(['prompt','essay','school','preset','type','unit'].map(k=>[k,$(k).value]));
  result=review({...data,min,target,max:+$('limit').value});render(result);
  const gen=runId;
  availability(result).then(v=>{if(gen===runId&&result){aiState=v;if($('nativeBtn'))showNative();}});
  if(innerWidth<=800)$('output').scrollIntoView({behavior:'smooth'});
 }catch(err){tip(err.message);if(!$('prompt').value.trim())$('prompt').focus();else if(!$('essay').value.trim())$('essay').focus();}
}
async function upload(f,k){
 if(!f||active)return;active=true;$('grade').disabled=true;
 try{
  const t=await readFile(f);
  if(!t||t.length>$(k).maxLength)throw Error('文件为空或篇幅过长，请每次只导入一篇。');
  if($(k).value.trim()&&!confirm('用导入的文字替换已有'+(k==='prompt'?'题目':'正文')+'？'))return;
  $(k).value=t;edited=true;if(k==='essay')$('source').textContent=f.name;
  else manual=false;
  update(k==='prompt');
 }catch(e){tip('导入失败。'+(e.message.includes('请')?e.message:'请另存为普通 DOCX 或 UTF-8 TXT，也可以直接粘贴。'));}
 finally{active=false;$('grade').disabled=false;$('file').value='';}
}
for(const k of ['prompt','essay']){
 $(k).oninput=()=>{edited=true;if(k==='essay')$('source').textContent='支持中英文';update(k==='prompt');};
 const x=$(k+'Field');x.ondragover=e=>{e.preventDefault();x.classList.add('drag');};x.ondragleave=()=>x.classList.remove('drag');
 x.ondrop=e=>{if(!e.dataTransfer.files.length)return;e.preventDefault();x.classList.remove('drag');upload(e.dataTransfer.files[0],k);};
}
document.ondragover=e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();};document.ondrop=e=>{if(e.dataTransfer.files.length)e.preventDefault();};
for(const b of document.querySelectorAll('[data-file]'))b.onclick=()=>{pick=b.dataset.file;$('file').click();};
$('file').onchange=()=>upload($('file').files[0],pick);
$('school').onchange=()=>{schools();manual=false;$('type').value='';update(true);};
$('preset').onchange=()=>{manual=false;$('type').value=preset()?.type||'';update(true);};
$('type').onchange=()=>{if(preset()){$('preset').value='';manual=false;}update(true);};
for(const k of ['limit','unit'])$(k).oninput=()=>{manual=true;update();};
$('grade').onclick=grade;
function load(s={}){
 for(const k of ['essay','prompt','school'])$(k).value=s[k]||'';
 schools();$('preset').value=s.preset||'';$('type').value=s.type||'';$('source').textContent=s.essay?'自拟示例':'支持中英文';
 manual=false;edited=false;update(true);
}
$('try').onclick=()=>{if(edited&&($('essay').value||$('prompt').value)&&!confirm('用示例替换本页内容？'))return;load(db.example);grade();};
$('resetAll').onclick=()=>{if((edited||result)&&!confirm('清空本页题目、正文和批改结果？'))return;load();$('prompt').focus();};
async function save(pdf,clean=false){
 const r=result;if(!r)return;if(clean&&!draftText(r))return;let b=$(clean?'clean':pdf?'pdf':'word');b.disabled=true;
 try{
  $('saved').textContent='正在生成文件…';
  let data=pdf?await makePDF(r):makeWord(r,clean);
  const type=pdf?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const a=el('a',''),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;
  a.download=(clean?'修订稿_':'小文书全文精批_')+r.school.split(' · ')[0]+'_'+r.type+'_'+r.score+(pdf?'.pdf':'.docx');
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),90000);
  $('saved').textContent=(pdf?'PDF':'Word')+' 已生成，请查看浏览器下载。';
 }catch(e){$('saved').textContent='生成失败，请使用新版浏览器并重试。';}finally{b.disabled=false;}
}
$('word').onclick=()=>save(false);$('pdf').onclick=()=>save(true);
function popup(title,lines){$('title').textContent=title;$('inside').replaceChildren(...lines.map(x=>el('p',x)));$('popup').showModal();}
$('guide').onclick=()=>popup('评分说明',['分数针对原稿。逐句对照里可以采纳改法、还原或直接手改。修订全文和下载报告会同步更新，重新评分前请先保存。','常规 Why Major 使用 12 项指标。各项按是否出现相关线索、是否在同一句出现、是否有具体行动或转折等估分，再按权重合计并四舍五入。极短答的指标会精简。','词句规则可能漏掉隐含动机，也可能高估关键词密集的文章。它无法验证真实经历、学校资源和录取机会。不要用它筛选学生。','校本参考 2026–27 学年公开题面，未收录的题目按通用题型初评。最终要求以申请系统为准。']);
$('privacy').onclick=()=>popup('本地处理与费用',['文件由浏览器读取，评阅和下载都在当前设备完成。不会将题目、文书或报告发送到 GitHub、模型接口或其他服务器。网址是公开的，其他人看不到你在本页输入的内容。','无需账号，不调用付费 API。可选的本机模型只在支持的浏览器中运行。点复制精批任务会把全文复制到剪贴板，只有你自己粘贴发送才会交给其他服务。页面不会主动保存你的文书，刷新后需重新填写。下载的报告包含原文，请妥善保管。','请只使用有权处理的材料，提交申请前核对学校的工具使用规定。']);
$('close').onclick=()=>$('popup').close();schools();update(true);
