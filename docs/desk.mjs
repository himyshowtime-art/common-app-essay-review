import {position,current,draftText,changes,lengthNote} from './editor.mjs?v=4';
import {availability,deviceReview,applyEdits,requestText,validateEdits} from './deep.mjs?v=4';
import db from './data.mjs';
import {review} from './engine.mjs?v=5';
import {makeWord,makePDF,readFile} from './formats.mjs?v=4';
import {interpret,counter} from './flow.mjs?v=5';

const $=id=>document.getElementById(id);
const el=(tag,s='',cls='')=>{const e=document.createElement(tag);e.textContent=s;e.className=cls;return e;};
const keys=['school','preset','type','prompt','essay','unit','limit'];
const fields=()=>Object.fromEntries(keys.map(k=>[k,$(k).value]));
const namedButton=(id,text)=>$(id).querySelector('span').textContent=text;
let mode='lines',pending=null,aiState='unavailable',prior=null,runId=0,filter=false;
let result=null,pick='',active=false,manual=false,settings={},resultKey='',sample=null,undo=null,timer;
const signature=()=>JSON.stringify([fields(),manual]);
const hasReport=()=>!!result&&signature()===resultKey;
for(const [code,s] of Object.entries(db.schools))$('school').add(new Option(s.name,code));
for(const [code,t] of Object.entries(db.profiles))$('type').add(new Option(t.name,code));
function expand(open){
 $('refine').setAttribute('aria-expanded',String(open));$('settings').hidden=!open;
}
function schools(){
 const sch=db.schools[$('school').value];
 $('preset').replaceChildren(new Option('按输入的题目评阅',''));
 for(const [k,v] of Object.entries(sch?.prompts||{}))$('preset').add(new Option(v.name,k));
 $('presetLabel').hidden=!sch||!Object.keys(sch.prompts).length;
}
function tip(s,k){
 const e=$(k?k+'Error':'alert');e.textContent=s;e.hidden=false;
 if(k){$(k).setAttribute('aria-invalid','true');$(k).focus();}
}
function resetError(k){
 $('alert').hidden=true;
 if(k){$(k+'Error').hidden=true;$(k).removeAttribute('aria-invalid');}
}
function toast(s){
 clearTimeout(timer);$('saved').textContent=s;
 timer=setTimeout(()=>$('saved').textContent='',2600);
}
function resizePrompt(){
 const t=$('prompt');
 if($('entry').hidden)return;
 t.style.height='auto';t.style.height=t.scrollHeight+'px';
}
function update(){
 resetError();
 const data=fields(),q=data.prompt.trim(),e=data.essay.trim();
 settings=interpret(data);
 const {autoName,hint,suggested,name,min,target}=settings;
 $('type').options[0].text=q?'自动 · '+autoName:'根据题目自动识别';
 $('hint').hidden=!hint;$('hint').textContent=hint;
 if(!manual){$('unit').value=settings.unit;if(document.activeElement!==$('limit'))$('limit').value=settings.max||'';}
 const value=counter(e,$('unit').value,+$('limit').value);
 $('count').textContent=value.text;$('count').classList.toggle('over',value.over);
 $('range').textContent=manual?'已使用自定义上限':[min?'最少 '+min:'',target?'建议约 '+target:''].filter(Boolean).join(' · ')||'留空即可自动识别';
 const sch=db.schools[data.school],chosen=sch?.prompts[data.preset];
 $('optionInfo').textContent=[sch?.name.split(' · ')[0],chosen?.name||(data.type?name:''),manual&&$('limit').value?$('limit').value+($('unit').value==='words'?' 词':' 字符'):''].filter(Boolean).join(' · ')||'让建议更贴合该校的公开要求和题型重点。';
 $('optionInfo').classList.toggle('hasChoice',!!(sch||data.type||manual));
 $('schoolMatch').hidden=!suggested;
 $('schoolMatch').textContent=suggested?'＋ 选择 '+db.schools[suggested].name.split(' · ')[0]:'';
 $('detected').hidden=!q;
 $('detectedText').textContent=(data.type||chosen?'当前题型 · ':settings.key==='other'?'':'自动识别 · ')+name;
 $('resetAll').hidden=!(q||e||sch||data.type||manual);
 namedButton('grade',hasReport()?'查看批改报告':result?'重新批改':'开始批改');
 resizePrompt();
}
function stopAI(){
 pending?.abort();pending=null;runId++;
}
function forget(){
 stopAI();prior=null;result=null;resultKey='';aiState='unavailable';mode='lines';filter=false;
 for(const id of ['details','summary','topscore','extra'])$(id).replaceChildren();
 $('question').querySelector('p').textContent='';
}
function snapshot(){
 return {data:fields(),manual,source:$('source').textContent,open:!$('settings').hidden,result,resultKey,mode,prior,aiState,filter};
}
function loadForm(x={}){
 const data=x.data||{};forget();
 $('school').value=data.school||'';schools();
 for(const k of keys)if(k!=='school')$(k).value=data[k]||(k==='unit'?'words':'');
 manual=!!x.manual;result=x.result||null;resultKey=x.resultKey||'';mode=x.mode||'lines';prior=x.prior||null;aiState=x.aiState||'unavailable';filter=!!x.filter;
 $('source').textContent=x.source||'支持中英文';expand(!!x.open);resetError('essay');resetError('prompt');update();
}
function clearUndo(){undo=null;$('undoBar').hidden=true;}
function saveUndo(msg){
 undo=snapshot();$('undoMsg').textContent=msg;$('undoBar').hidden=false;
}
function setView(report){
 $('entry').hidden=report;$('output').hidden=!report;$('try').hidden=report;
 document.body.classList.toggle('reading',report);toast('');
 document.title=(report?'批改报告':'小文书批改台')+' · Common App';
 if(!report){stopAI();if(sample){const back=sample;sample=null;loadForm(back);}else update();}
 window.scrollTo({top:0,behavior:'instant'});
 $(report?'topscore':'entryTitle').focus({preventScroll:true});
}
function openReport(){
 render(result);setView(true);
 if(!history.state?.report)history.pushState({report:true},'');
}
function back(){
 if(history.state?.report)history.back();else setView(false);
}
let clearOnReturn=false;
window.addEventListener('popstate',e=>{
 if(e.state?.report&&hasReport()){render(result);setView(true);return;}
 if(e.state?.report)history.replaceState({},'');
 setView(false);
 if(clearOnReturn){clearOnReturn=false;newDraft();}
});
function newDraft(){
 if(!$('resetAll').hidden){saveUndo('已清空本篇内容');loadForm();}
 $('prompt').focus({preventScroll:true});
}
if(history.state?.report)history.replaceState({},'');
$('another').onclick=()=>{if(history.state?.report){clearOnReturn=true;back();}else{setView(false);newDraft();}};
$('back').onclick=back;
$('resetAll').onclick=newDraft;
$('undoClear').onclick=()=>{if(undo){loadForm(undo);clearUndo();}};
function revealControls(){
  requestAnimationFrame(()=>{
   if(!$('settings').hidden&&$('grade').getBoundingClientRect().bottom>innerHeight-10)
    $('grade').scrollIntoView({block:'nearest'});
  });
}
$('refine').onclick=()=>{expand($('settings').hidden);revealControls();};
$('lengthEdit').onclick=()=>{expand(true);$('limit').focus();$('limit').select();};
$('defaults').onclick=()=>{manual=false;$('type').value='';$('school').value='';schools();update();};
function changeSchool(){
 const linked=$('preset').value;
 schools();if(linked)$('type').value='';update();revealControls();
}
$('school').onchange=changeSchool;
$('schoolMatch').onclick=()=>{if(settings.suggested){$('school').value=settings.suggested;changeSchool();$('refine').focus({preventScroll:true});}};
$('preset').onchange=()=>{$('type').value=db.schools[$('school').value]?.prompts[$('preset').value]?.type||'';update();};
$('type').onchange=()=>{$('preset').value='';update();};
$('limit').oninput=()=>{manual=!!$('limit').value||$('limit').validity.badInput;update();};
$('limit').onblur=()=>{if(!manual){$('limit').value=settings.max||'';update();}};
$('unit').onchange=()=>{manual=true;update();};
window.addEventListener('resize',resizePrompt);
const btn=(label,fn,cls='')=>{const b=el('button',label,cls);b.type='button';b.onclick=fn;return b;};
const changedText=r=>changes(r).length+' 处修改 · '+lengthNote(r).label;
function stamp(){
 if(!result)return;
 if($('tally'))$('tally').textContent=changedText(result);
 if($('clean'))$('clean').disabled=!draftText(result);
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
  tag.className='tag '+(changed?'activeTag':l.kind==='补事实'?'need':'muted');
  tag.textContent=l.custom!==undefined?'已编辑':l.proposal!==l.s&&!l.accept?'已还原':l.kind;
  after.hidden=!changed;box.classList.toggle('paired',changed);
  txt.textContent=current(l)||'删去本句';prefix.textContent=l.custom!==undefined?'手改':'改句';
  after.classList.toggle('cut',!current(l));
  before.classList.toggle('dimmed',changed);
  toggle.hidden=l.proposal===l.s&&l.custom===undefined;
  toggle.textContent=changed?'还原原句':'使用改句';
  if(l.custom!==undefined&&!changed&&l.proposal===l.s)toggle.hidden=true;
  why.hidden=l.proposal!==l.s&&!l.accept&&l.custom===undefined;
  if(box.isConnected)stamp();
 }
 const toggle=btn('还原原句',()=>{const same=current(l)===l.s;delete l.custom;l.accept=same&&l.proposal!==l.s;editing.hidden=true;edit.textContent='手动编辑';refresh();});
 const edit=btn('手动编辑',()=>{
  if(editing.hidden){editing.value=current(l);editing.hidden=false;editing.style.height=Math.max(90,editing.scrollHeight+4)+'px';editing.focus();edit.textContent='完成';}
  else{editing.hidden=true;edit.textContent='手动编辑';}refresh();
 });
 editing.oninput=()=>{l.custom=editing.value;editing.style.height='auto';editing.style.height=Math.max(90,editing.scrollHeight+4)+'px';refresh();};
 bar.append(toggle,edit);head.append(bar);box.append(editing);refresh();return box;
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
 applyEdits(r,lines,source);prior=last;mode='lines';filter=false;render(r);window.scrollTo({top:0,behavior:'instant'});
}
function draw(r){
 const d=$('details');d.replaceChildren();
 for(const b of $('modes').children){const sel=b.dataset.mode===mode;b.classList.toggle('selected',sel);b.setAttribute('aria-pressed',sel);}
 const tools=el('div','','reportTools'),t=el('span','','tally');t.id='tally';tools.append(t);
 if(mode==='lines'){
  const interesting=l=>l.kind!=='保留'||current(l)!==l.s;
  const total=r.lines.filter(interesting).length;
  if(!total)filter=false;
  if(prior)tools.append(btn('返回上一版',()=>{Object.assign(r,prior);prior=null;filter=false;render(r);}));
  if(total&&total!==r.lines.length){
   const label=el('label','','filter'),switcher=el('input');
   switcher.type='checkbox';switcher.checked=filter;switcher.onchange=()=>{filter=switcher.checked;draw(r);};
   label.append(switcher,document.createTextNode('只看修改建议'));tools.append(label);
  }
  d.append(tools);
  let p=0;
  for(const l of r.lines){
   if(filter&&!interesting(l))continue;
   if(p!==l.p){p=l.p;d.append(el('h3','第 '+p+' 段','paraHead'));}
   d.append(sentenceCard(l));
  }
  d.append(btn('查看修订全文',()=>navigate('draft'),'solid bottomNext'));
 }else if(mode==='draft'){
  const wrap=el('div',draftText(r)||'当前没有保留的句子，可返回逐句对照还原。','draftCopy');
  const copy=btn('复制全文',()=>copyText(draftText(r),copy,'已复制'),'outline');
  const clean=btn('下载纯文稿 Word',()=>save(false,true),'outline');clean.id='clean';
  copy.disabled=!draftText(r);tools.append(copy,clean);d.append(tools,wrap,btn('返回逐句编辑',()=>navigate('lines'),'outline'));
 }else{
  d.append(el('h3','本题侧重'),el('p',r.focus));
  if(r.parts.length)d.append(el('p',r.parts.join('  /  '),'reason'));
  for(const a of r.metrics){
   const row=el('div','','metric'),bar=el('span'),i=el('i');i.style.width=a.rate+'%';if(a.rate<75)i.style.background='#c68b37';bar.append(i);
   row.append(el('b',a.name),bar,el('strong',a.points+' / '+a.weight));d.append(row,el('p',a.reason,'reason'));
  }
  if(r.example)d.append(el('h3','相关案例的写法'),el('p',r.example));
  d.append(el('p','按原稿中的词句估分，仅供改稿参考。','reason'));
 }
 stamp();
}
function navigate(next){
 if(!result)return;
 const scrolled=$('modes').getBoundingClientRect().top<=2;
 mode=next;draw(result);
 if(scrolled)$('modes').scrollIntoView({block:'start'});
}
for(const b of $('modes').children)b.onclick=()=>navigate(b.dataset.mode);
function render(r){
 $('state').textContent=r.source||'本地规则评阅';
 const grade=el('div',r.score,'grade');grade.append(el('small','/ 100'));
 const label=el('div','','reportTitle');label.append(el('h1',r.name),el('span',[r.school,'原稿 '+r.length,r.paras.length+' 段 '+r.lines.length+' 句'].join(' · ')));
 $('topscore').replaceChildren(grade,label);
 $('summary').replaceChildren(el('p',r.summary,'summary'));
 for(const s of r.warnings)$('summary').append(el('p',s,'risk'));
 $('question').open=false;$('question').querySelector('p').textContent=r.prompt;
 $('extra').replaceChildren(toolsPanel(r));showNative();draw(r);
}
function grade(){
 if(active||!$('output').hidden)return;
 if(document.activeElement===$('limit'))$('limit').blur();
 const data=fields();
 if(!data.prompt.trim())return tip('请先粘贴或导入文书题目。','prompt');
 if(!data.essay.trim())return tip('请粘贴或导入文书正文。','essay');
 if(!$('limit').checkValidity()){
  expand(true);$('limit').focus();return tip('篇幅上限请填写 1 至 30000 的整数，也可留空。');
 }
 try{
  if(!hasReport()){
   const r=review({...data,min:manual?0:settings.min,target:manual?0:settings.target,max:+data.limit,manual});
   forget();result=r;resultKey=signature();
   const gen=runId;
   availability(result).then(v=>{if(gen===runId&&result){aiState=v;if($('nativeBtn'))showNative();}});
  }
  openReport();
 }catch(e){
  if(e.message.includes('上限')){expand(true);$('limit').focus();tip(e.message);}
  else tip(e.message||'请检查正文后再试。','essay');
 }
}
$('submission').onsubmit=e=>{e.preventDefault();grade();};
$('submission').onkeydown=e=>{
 if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();grade();}
};
if(/Mac|iPhone|iPad/.test(navigator.platform||''))$('shortcut').textContent='⌘ + Enter 快速批改';
$('try').onclick=()=>{
 if(active)return;
 sample=snapshot();loadForm({data:db.example,source:'示例文书'});grade();
};
async function upload(f,k){
 if(!f||active)return;active=true;$('grade').disabled=true;
 const before=$(k).value;
 try{
  const t=await readFile(f);
  if(!t||t.length>$(k).maxLength)throw Error('文件为空或篇幅过长，请每次只导入一篇。');
  if(before!==$(k).value)throw Error('导入期间内容已变动，请重新选择文件。');
  if(before.trim())saveUndo('已替换'+(k==='prompt'?'题目':'正文'));else clearUndo();
  $(k).value=t;
  if(k==='essay')$('source').textContent=f.name;
  else {manual=false;if($('preset').value){$('preset').value='';$('type').value='';}}
  resetError(k);update();
 }catch(e){tip('导入失败。'+(e.message.includes('请')?e.message:'请另存为普通 DOCX 或 UTF-8 TXT，也可以直接粘贴。'),k);}
 finally{active=false;$('grade').disabled=false;$('file').value='';}
}
for(const k of ['prompt','essay']){
 $(k).oninput=()=>{clearUndo();resetError(k);if(k==='essay')$('source').textContent='支持中英文';update();};
 const x=$(k+'Field');
 x.onclick=ev=>{if(ev.target===x||ev.target.classList.contains('cap')||ev.target.classList.contains('counter'))$(k).focus();};
 x.ondragover=e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();x.classList.add('drag');}};
 x.ondragleave=()=>x.classList.remove('drag');
 x.ondrop=e=>{x.classList.remove('drag');if(!e.dataTransfer.files.length)return;e.preventDefault();upload(e.dataTransfer.files[0],k);};
}
document.ondragover=e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();};
document.ondrop=e=>{if(e.dataTransfer.files.length)e.preventDefault();};
for(const b of document.querySelectorAll('[data-file]'))b.onclick=()=>{pick=b.dataset.file;$('file').click();};
$('file').onchange=()=>upload($('file').files[0],pick);
async function save(pdf,clean=false){
 const r=result;if(!r)return;if(clean&&!draftText(r))return;let b=$(clean?'clean':pdf?'pdf':'word');b.disabled=true;
 try{
  toast('正在生成文件…');
  let data=pdf?await makePDF(r):makeWord(r,clean);
  const type=pdf?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const a=el('a',''),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;
  a.download=(clean?'修订稿_':'小文书全文精批_')+r.school.split(' · ')[0]+'_'+r.type+'_'+r.score+(pdf?'.pdf':'.docx');
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),90000);
  toast((pdf?'PDF':'Word')+' 已生成，请查看浏览器下载。');
 }catch(e){toast('生成失败，请使用新版浏览器并重试。');}finally{b.disabled=false;}
}
$('word').onclick=()=>save(false);$('pdf').onclick=()=>save(true);
function popup(title,lines){$('title').textContent=title;$('inside').replaceChildren(...lines.map(x=>el('p',x)));$('popup').showModal();}
$('guide').onclick=()=>popup('评分说明',['只需要题目和正文。未选择学校时，按题目识别文书类型，无法识别时使用通用标准。选填学校和题型能结合公开题目及写作要求，不代表校方内部偏好。','分数针对原稿。常规 Why Major 使用 12 项指标。各项按是否出现相关线索、是否在同一句出现、是否有具体行动或转折等估分，再按权重合计并四舍五入。极短答的指标会精简。','词句规则可能漏掉隐含动机，也可能高估关键词密集的文章。它无法验证真实经历、学校资源和录取机会。不要用它筛选学生。','修订稿会自动合并改句。你可以逐句还原或手改，下载报告会同步更新。重新批改会替换上一次报告，刷新前请先下载。']);
$('privacy').onclick=()=>popup('本地处理与费用',['文件由浏览器读取，评阅和下载都在当前设备完成。不会将题目、文书或报告发送到 GitHub、模型接口或其他服务器。网址是公开的，其他人看不到你在本页输入的内容。','无需账号，不调用付费 API。可选的本机模型只在支持的浏览器中运行。点复制精批任务会把全文复制到剪贴板，只有你自己粘贴发送才会交给其他服务。页面不会主动保存你的文书，刷新后需重新填写。下载的报告包含原文，请妥善保管。','请只使用有权处理的材料，提交申请前核对学校的工具使用规定。']);
$('close').onclick=()=>$('popup').close();schools();update();
