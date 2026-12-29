import {families,familyFor} from './families.mjs?v=13';
import {draft,feedback} from './teacher.mjs?v=21';
import {example,exampleReview} from './example.mjs?v=21';
import {readerReport,taskText,localOverview} from './reader.mjs?v=21';
import {drawReport} from './pane.mjs?v=21';
import db from './data.mjs?v=13';
import {review} from './engine.mjs?v=19';
import {makeWord,makePDF,readFile} from './formats.mjs?v=21';
import {interpret,counter} from './flow.mjs?v=19';

const $=id=>document.getElementById(id);
const el=(tag,s='',cls='')=>{const e=document.createElement(tag);e.textContent=s;e.className=cls;return e;};
const keys=['school','preset','type','prompt','essay','unit','limit'];
const fields=()=>Object.fromEntries(keys.map(k=>[k,$(k).value]));
const namedButton=(id,text)=>$(id).querySelector('span').textContent=text;

let result=null,pick='',active=false,manual=false,settings={},resultKey='',sample=null,undo=null,timer;
const signature=()=>JSON.stringify([fields(),manual]);
const hasReport=()=>!!result&&signature()===resultKey;
for(const [code,s] of Object.entries(db.schools))$('school').add(new Option(s.name,code));
for(const f of families){
 const group=el('optgroup');group.label=f.id+'  '+f.name+' · '+f.en;
 for(const code of f.types)group.append(new Option(db.profiles[code].name,code));
 $('type').append(group);
}
$('type').add(new Option(db.profiles.other.name,'other'));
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
 $('type').options[0].text=q||e?'自动 · '+autoName:'自动识别';
 const family=familyFor(settings.key);
 const guidance=[hint,!settings.geo&&family?(family.name+'　'+db.profiles[settings.key].guide):''].filter(Boolean);
 $('hint').hidden=!guidance.length;$('hint').textContent=guidance.join(' ');
 if(!manual){$('unit').value=settings.unit;if(document.activeElement!==$('limit'))$('limit').value=settings.max||'';}
 const value=counter(e,$('unit').value,+$('limit').value);
 $('count').textContent=value.text;$('count').classList.toggle('over',value.over);
 $('range').textContent=manual?'已使用自定义上限':[min?'最少 '+min:'',target?'建议约 '+target:''].filter(Boolean).join(' · ')||'留空即可自动识别';
 const sch=db.schools[data.school],chosen=sch?.prompts[data.preset];
 $('optionInfo').textContent=[sch?.name.split(' · ')[0],chosen?.name||(data.type?name:''),manual&&$('limit').value?$('limit').value+($('unit').value==='words'?' 词':' 字符'):''].filter(Boolean).join(' · ')||'让建议更贴合该校的公开要求和题型重点。';
 $('optionInfo').classList.toggle('hasChoice',!!(sch||data.type||manual));
 $('schoolMatch').hidden=!suggested;
 $('schoolMatch').textContent=suggested?'＋ 选择 '+db.schools[suggested].name.split(' · ')[0]:'';
 $('detected').hidden=!(q||e||chosen||data.type);
 $('detectedText').textContent=(data.type||chosen?'当前题型 · ':settings.key==='other'?'':q?'自动识别 · ':'按正文推测 · ')+name;
 $('resetAll').hidden=!(q||e||sch||data.type||manual);
 namedButton('grade',hasReport()?'查看报告':'开始批改');
 resizePrompt();
}
function forget(){
 result=null;resultKey='';
 for(const id of ['details','summary','topscore','modes','scoreCard'])$(id).replaceChildren();
 $('question').querySelector('p').textContent='';
}
function snapshot(){
 return {data:fields(),manual,source:$('source').textContent,open:!$('settings').hidden,result,resultKey};
}
function loadForm(x={}){
 const data=x.data||{};forget();
 $('school').value=data.school||'';schools();
 for(const k of keys)if(k!=='school')$(k).value=data[k]||(k==='unit'?'words':'');
 manual=!!x.manual;result=x.result||null;resultKey=x.resultKey||'';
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
 if(!report){if(sample){const back=sample;sample=null;loadForm(back);}else update();}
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
 $('essay').focus({preventScroll:true});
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
async function copyText(s,b,msg){
 if(!s)return;
 const old=b.textContent;
 try{await navigator.clipboard.writeText(s);b.textContent=msg;setTimeout(()=>b.textContent=old,2100);}
 catch{
  if(!$('popup').open)popup('选中并复制',[]);const x=el('textarea','');x.value=s;x.readOnly=true;x.rows=7;$('inside').append(x);x.select();
 }
}
$('fontSize').onclick=()=>{
 const big=$('output').classList.toggle('largeText');
 $('fontSize').setAttribute('aria-pressed',String(big));
};
function render(r){
 $('state').textContent=r.source;
 const label=el('div','','reportTitle');
 const metadata=[r.school==='通用评阅'?'':r.school,'原稿 '+r.length,r.source].filter(Boolean);
 label.append(el('h1',r.name),el('p',metadata.join('   ·   ')));
 $('topscore').replaceChildren(label);
 drawReport(r,$('summary'),$('details'),$('modes'));
 $('upgrade').hidden=!!r.reader;
 $('upgradeBtn').onclick=()=>openGPT(r);
 for(const s of r.warnings)$('summary').append(el('p',s,/超出|超过|低于/.test(s)?'risk':'caption'));
 $('question').hidden=!r.prompt;$('question').open=false;$('question').querySelector('p').textContent=r.prompt;
}
function adopt(r,next){
 if(result!==r)return;
 result=next;resultKey=signature();
 if($('output').hidden)openReport();else{render(next);setView(true);}
}
const fieldsFor=r=>({...fields(),min:r.min,max:r.max,manual,unit:r.unit});
function grade(deep=false){
 if(active||!$('output').hidden)return;
 if(document.activeElement===$('limit'))$('limit').blur();
 const data=fields();

 if(!data.essay.trim())return tip('请粘贴或导入文书正文。','essay');
 if(!$('limit').checkValidity()){
  expand(true);$('limit').focus();return tip('篇幅上限请填写 1 至 30000 的整数，也可留空。');
 }
 try{
  if(!hasReport()){
   const r=review({...data,min:manual?0:settings.min,target:manual?0:settings.target,max:+data.limit,manual},{dimensions:true});
   forget();
   result=sample?.lesson==='mentor'?readerReport(r,feedback,'教学示例 · 虚构文稿 · GPT 评语经编辑'):sample?readerReport(r,exampleReview,'教学示例 · 虚构学校与文稿'):localOverview(r);
   resultKey=signature();
  }
  if(deep)openGPT(result);else openReport();
 }catch(e){
  if(e.message.includes('上限')){expand(true);$('limit').focus();tip(e.message);}
  else tip(e.message||'请检查正文后再试。','essay');
 }
}
$('deep').onclick=()=>grade(true);
$('submission').onsubmit=e=>{e.preventDefault();grade();};
$('submission').onkeydown=e=>{
 if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();grade();}
};
if(/Mac|iPhone|iPad/.test(navigator.platform||''))$('shortcut').textContent='⌘ + Enter 本机快评';
$('mentor').onclick=()=>{
 if(active)return;
 sample={...snapshot(),lesson:'mentor'};loadForm({data:draft,source:'教学试稿'});grade();
};
$('try').onclick=()=>{
 if(active)return;
 sample=snapshot();loadForm({data:example,source:'教学示例'});grade();
};
async function upload(f,k){
 if(!f||active)return;active=true;$('grade').disabled=$('deep').disabled=true;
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
 finally{active=false;$('grade').disabled=$('deep').disabled=false;$('file').value='';}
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
async function save(pdf){
 const r=result;if(!r)return;let b=$(pdf?'pdf':'word');b.disabled=true;
 try{
  toast('正在生成文件…');
  const options={includeDraft:$('includeDraft').checked};
  let data=pdf?await makePDF(r,options):makeWord(r,options);
  const type=pdf?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const a=el('a',''),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;
  a.download='Essay_Review_'+r.type+'_'+r.score+(pdf?'.pdf':'.docx');
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),90000);
  toast((pdf?'PDF':'Word')+' 已生成，请查看浏览器下载。');
 }catch(e){toast('生成失败，请使用新版浏览器并重试。');}finally{b.disabled=false;}
}
$('word').onclick=()=>save(false);$('pdf').onclick=()=>save(true);
function popup(title,lines){$('title').textContent=title;$('inside').replaceChildren(...lines.map(x=>el('p',x)));$('popup').showModal();}
$('guide').onclick=()=>popup('评分说明',['只需要正文。提供题目后可检查是否答全问题。可选学校和题型，匹配后会参考公开题目要求。',...families.map(f=>f.id+'  '+f.name+' · '+f.en+'　'+f.guide),'总分由各维度得分相加。Why School 重点看学校条件、个人需求和具体用法是否能互相解释。六种写法供选用，写得多不额外加分。','Why Major 分开看兴趣起源、学术好奇心、主动探索、认知成长、专业理解、未来方向和结构表达。其他题型按原题换用相应维度。','本机按文字线索估算。GPT 结果须通过原文比对，学校信息和项目资格需另行核实。分数仅用于改稿，不代表学校评分或录取概率。']);
$('privacy').onclick=()=>popup('隐私与用量',['本机快评、教学示例和下载在浏览器内完成。不会发送原稿，刷新后清空。','公开页面不收集密钥，也不使用站长的 API 余额。复制精批任务只写入剪贴板，粘贴到 ChatGPT 后会按你所用账号的规则处理。','在线试批仅在已配置的私有后台开放。每次最多一篇，只有明确提交才发送题目、正文和选填要求给 OpenAI。请移除姓名和联系方式，仅使用获授权的稿件。']);
$('close').onclick=()=>$('popup').close();
schools();update();
let onlineAbort;
const remote=document.querySelector('meta[name="essay-backend"]')?.content==='private';
function openGPT(r){
 if(result!==r)return;
 popup('GPT 维度精评',[]);
 const panel=$('inside'),id=signature();
 const showReport=()=>{if($('output').hidden)openReport();};
 const status=el('p','','reason');status.setAttribute('role','status');
 const paste=el('textarea','','returnAI');paste.placeholder='粘贴 ChatGPT 返回的完整结果';paste.setAttribute('aria-label','导入 GPT 精批结果');paste.rows=3;paste.maxLength=300000;
 const copy=btn('复制原稿和评分指令',()=>copyText(taskText(r),copy,'已复制'),'outline');
 const chat=el('a','打开 ChatGPT');chat.href='https://chatgpt.com/';chat.target='_blank';chat.rel='noopener noreferrer';
 const accept=btn('导入并查看修改建议',()=>{
  try{
   const next=readerReport(r,paste.value,'导入的 GPT 精批');
   if(signature()!==id||result!==r)throw Error('原文已经改变，请重新打开精批。');
   $('popup').close();adopt(r,next);
  }catch(e){status.textContent=e.message;}
 },'solid');
 if(remote){
  const send=btn('发送给 GPT 并精批',async()=>{
   if(onlineAbort||result!==r||id!==signature())return;
   const owner=onlineAbort=new AbortController();
   const timer=setTimeout(()=>owner.abort(),100000);
   send.disabled=true;status.textContent='GPT 正在通读全文并核对维度证据…';
   try{
    const res=await fetch('./api/review',{method:'POST',headers:{'content-type':'application/json','x-review-intent':'single'},body:JSON.stringify({...fieldsFor(r),consent:true}),cache:'no-store',redirect:'error',signal:owner.signal});
    const obj=await res.json();
    if(!res.ok)throw Error(obj.message||'未能完成精批。');
    if(result!==r||id!==signature()||owner.signal.aborted)return;
    const next=readerReport(r,obj.review,'GPT-5.4 mini · 文书批改');
    $('popup').close();adopt(r,next);
   }catch(e){status.textContent=(owner.signal.aborted?'请求已中止。':e.message)+' 不会自动重试。';}
   finally{clearTimeout(timer);if(onlineAbort===owner)onlineAbort=null;}
  },'solid');
  const check=el('p','正在核对试用状态…','reason');send.disabled=true;
  panel.append(el('p','私有试批仅供站长测试。仅在点击发送后，题目、正文和选填要求会提交给 OpenAI。请先去掉个人信息。'),check,send);
  fetch('./api/status',{cache:'no-store',redirect:'error'}).then(res=>res.json()).then(s=>{check.textContent=s.message;send.disabled=!s.ready;}).catch(()=>{check.textContent='未能核对免费试用状态，已停止在线调用。';});
 }else panel.append(el('p','公开版不使用站长的 API 额度。可以用自己的 ChatGPT 获取改稿建议和分项评分，再回这里下载 Word 和 PDF。'));
 const more=el(remote?'details':'div','','reviewTransfer');
 if(remote)more.append(el('summary','用自己的 ChatGPT 批改'));
 more.append(el('p','复制任务，粘贴到 ChatGPT 发送，再把返回的整段结果粘贴到下方。请先去掉个人信息。','reason'),copy,chat,paste,accept);
 panel.append(more,status);
 if($('output').hidden)panel.append(btn('先看本机快评',()=>{$('popup').close();showReport();}));
}
$('popup').onclose=()=>{onlineAbort?.abort();onlineAbort=null;$('inside').replaceChildren();};
if(new URLSearchParams(location.search).get('sample')==='mentor')$('mentor').click();
if(new URLSearchParams(location.search).get('sample')==='school')$('try').click();
if(sample&&new URLSearchParams(location.search).get('view')==='notes')$('modes').querySelector('[aria-controls="notes"]')?.click();
