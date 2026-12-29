'use strict';
const $=x=>document.getElementById(x);
const fields=['id','school','preset','program','type','unit','max','min','target','prompt','essay','previous','requirements'];
const shared=['school','preset','program','type','unit','max','min','target','prompt','requirements'];
let cfg, jobs=[], current, serial=0, busy=false, demoReport, seq=0;
const el=(tag,text,cls='')=>{let e=document.createElement(tag);e.textContent=text;e.className=cls;return e;};
const draft=()=>({id:'S'+String(++serial).padStart(3,'0'),school:'',preset:'',program:'',type:'major',unit:'words',max:'',min:'',target:'',prompt:'',essay:'',previous:'',requirements:''});
function say(t=''){ $('alert').textContent=t;$('alert').hidden=!t; }
async function api(op,body){
 const r=await fetch('/'+op,{method:'POST',headers:{'Content-Type':'application/json','X-Review':cfg.token},body:JSON.stringify(body)});
 const x=await r.json();if(!r.ok)throw Error(x.error||'本地服务已重启，请重新打开页面');return x;
}
function download(name,raw,mime='application/octet-stream'){
 const b=typeof raw==='string'?Uint8Array.from(atob(raw),x=>x.charCodeAt(0)):raw;
 const url=URL.createObjectURL(new Blob([b],{type:mime}));let a=el('a','');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function updateQueue(){
 $('total').textContent=jobs.length;$('queue').replaceChildren();
 for(const [i,j] of jobs.entries()){
  let b=el('button','',j===current?'chosen':'');
  b.append(el('b',j.review?j.review.result.score+' 分':j.status||'待批'),document.createTextNode((i+1)+'  '+(j.data.id||'未编号').slice(0,18)),el('span',j.source||j.data.school||cfg.profiles[j.data.type].name));
  b.disabled=busy;b.onclick=()=>select(j);$('queue').append(b);
 }
 $('bundle').disabled=busy||!jobs.some(j=>j.review);
 $('all').disabled=busy||!jobs.some(j=>!j.review);
 $('go').disabled=busy||!!current.review;
 $('go').textContent=current.review?'已生成报告':'批改并生成 Word';
 $('status').textContent='已完成 '+jobs.filter(j=>j.review).length+' / '+jobs.length+' 份';
}
function setBusy(val){
 busy=val;
 document.querySelectorAll('section input,section select,section textarea,section button,nav button,header button').forEach(e=>e.disabled=val);
 updateQueue();
}
function render(j){
 const out=$('result');out.replaceChildren();$('state').textContent=j.status||'未批改';
 if(j.error)out.append(el('p',j.error,'warn'));
 if(!j.review){
  let blank=el('div','','blank');const x=cfg.profiles[j.data.type];
  blank.append(el('strong',x.name),el('p',x.guide));
  let l=el('ol','');['分项计分，独立检查漏答和超限','指出值得保留的一句，给出理由','列出按优先级排列的改稿任务','在 Word 原文中标亮并加批注'].forEach(t=>l.append(el('li',t)));
  blank.append(el('h3','报告包含'),l,el('p','每篇分开评阅，成绩仅用于内部改稿。','fine'));
  out.append(blank);return;
 }
 $('state').textContent=j===demoReport?'示例':'已完成';
 const r=j.review.result;
 let banner=el('div','','score');banner.append(el('em',r.band),el('b',r.score),document.createTextNode(' / 100'),el('span',r.status+'   ·   '+r.length));out.append(banner);
 const btn=el('button',j===demoReport?'下载示范 Word':'下载批改后的 Word','mainbtn');btn.id=j===demoReport?'demoDownload':'download';
 btn.onclick=()=>download(j.review.name,j.review.file);out.append(btn,el('p',r.summary));
 if(r.school_read)out.append(el('h3','校本反馈'),el('blockquote',r.school_read.quote),el('p',r.school_read.comment));
 for(const t of r.blockers.concat(r.pending))out.append(el('p',t,'warn'));
 for(const a of r.rows){let e=el('span',a.title+'  '+a.points+'/'+a.weight,'chip');e.title=a.reason;out.append(e);}
 out.append(el('h3','值得保留 · 第 '+r.keep.line+' 段'),el('blockquote',r.keep.quote),el('p',r.keep.why));
 r.tasks.forEach((t,i)=>{let d=el('div','','task');d.append(el('h3',(i+1)+'　'+t.issue),el('q',t.quote),el('p',t.action),el('p',t.question,'fine'));out.append(d);});
 if(r.revision)out.append(el('h3','上一稿对比'),el('p',r.revision));
 let audit=el('details','');audit.append(el('summary','老师复核 · 分项依据与必答检查'));
 for(const x of r.coverage)audit.append(el('p',x.state+'　'+x.ask+'　'+x.quote));
 for(const x of r.rows)audit.append(el('h3',x.title+'　'+x.points+'/'+x.weight),el('p',x.reason),el('blockquote',x.quote||'未找到原文支持'));
 audit.append(el('p','内部标准 v'+r.version+' · 参照案例 '+r.examples.join('、'),'fine'));out.append(audit);
}
function recount(){
 const d=current.data,chars=d.unit==='characters';
 let n=chars?Array.from(d.essay.trim()).length:(d.essay.match(/[\p{L}\p{N}]+(?:[’'\-‐‑][\p{L}\p{N}]+)*/gu)||[]).length;
 $('counter').textContent=!chars&&/[\u4e00-\u9fff]{3}/.test(d.essay)?'待译后计词':'约 '+n+(chars?' 字符':' 词')+(+d.max?' / '+d.max:'');
}
function presets(d){
 const sch=cfg.schools[d.school];const box=$('preset');
 box.replaceChildren(new Option('通用 · 按原题评分',''));
 for(const [k,v] of Object.entries(sch?.prompts||{}))box.add(new Option(v.name,k));
 box.value=d.preset||'';
}
function lens(d){
 const s=cfg.schools[d.school],v=s?.prompts[d.preset],box=$('lens');box.replaceChildren();
 box.append(el('strong',v?'本题重点　':'通用评阅　'),document.createTextNode(v?.guide||s?.guide||'没有对应校本题也可以批改。请选择题型并粘贴网申原题。'));
 if(v?.parts.length)box.append(el('div','逐项核对 · '+v.parts.join(' / ')));
 if(v&&['caltech','nd'].includes(d.school))box.append(el('div',s.guide));
 if(s&&!s.general){let link=el('a','对照招生办原页 ↗');link.href=v?.url||s.url;link.target='_blank';link.rel='noopener noreferrer';box.append(link);}
}
function modeChange(k,d){
 if(k==='school'||k==='type'){
  if(d.preset){for(const name of ['min','max','target'])$(name).value=d[name]='';$('unit').value=d.unit='words';}
  d.preset='';presets(d);
 }
 if(k==='preset'){
  const v=cfg.schools[d.school]?.prompts[d.preset];
  if(v)$('type').value=d.type=v.type;
  for(const name of ['min','max','target'])$(name).value=d[name]=v?.[name]||'';
  $('unit').value=d.unit=v?.unit||'words';
 }
 lens(d);
}
function select(j){
 presets(j.data);lens(j.data);
 current=j;for(const k of fields)$(k).value=j.data[k]||'';
 updateQueue();recount();render(j);
}
function fresh(){let j={data:draft()};jobs.push(j);select(j);}
function discard(j){delete j.review;delete j.status;delete j.error;}
function viewResult(j){
 render(j);
 if(innerWidth<=1080)$('result').scrollIntoView({behavior:'smooth',block:'start'});
}
async function importFiles(files){
 if(!files.length||busy||document.querySelector('dialog[open]'))return;
 if(files.length+jobs.length-(current.data.essay?0:1)>100){say('每批最多 100 份，请分批导入');return;}
 const basis=current.data;setBusy(true);say();let added=[],failed=[];
 try{
  for(const file of files){
   try{
    if(file.size>5000000)throw Error('文件大于 5 MB');
    const data=await new Promise((ok,fail)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=()=>fail(Error('读取失败'));f.readAsDataURL(file);});
    const m=await api('parse',{data,name:file.name}),d=draft();
    if(!added.length&&!basis.essay&&!current.review){serial--;d.id=basis.id;}
    if(!m.prompt)for(const k of shared)d[k]=basis[k];
    Object.assign(d,m);
    added.push({data:d,source:file.name});
   }catch(e){failed.push(file.name+' · '+e.message);}
  }
  if(added.length){
   if(!basis.essay&&!current.review){jobs=jobs.filter(x=>x!==current);}
   jobs.push(...added);select(added[0]);
  }
  if(failed.length)say(failed.join('\n'));
 }finally{setBusy(false);$('files').value='';}
}
async function run(list){
 if(busy)return;
 say();setBusy(true);try{
 for(const j of list){
  try{ await api('precheck',{draft:j.data});}
  catch(e){select(j);say((j.data.id||'本篇')+' · '+e.message);return;}
 }
 }finally{setBusy(false);}
 if(!$('agree').checked||(!cfg.key&&!$('key').value.trim())){$('modelDialog').showModal();say('请在设置中确认本次处理，或使用「用 ChatGPT 辅助批改」。设置后再点批改。');return;}
 if(list.length>1&&!confirm('将分别调用 API 批改 '+list.length+' 篇文书，产生按量费用。继续吗？'))return;
 setBusy(true);let errors=0;
 try{
  for(const j of list){
   select(j);discard(j);j.status='批改中…';updateQueue();render(j);
   try{j.review=await api('grade',{draft:j.data,consent:true,key:$('key').value.trim(),model:$('model').value.trim()});j.status='已完成';}
   catch(e){j.error=e.message;j.status='需复核';errors++;}
   updateQueue();viewResult(j);
   if(j.error&&/HTTP (400|401|403|404|429)/.test(j.error))break;
  }
  if(errors)say('本批有未出分的文书，请点左栏查看。已完成的报告可单独下载。');
 }finally{setBusy(false);}
}
async function init(){
 cfg=await (await fetch('/config')).json();
 for(const [v,s] of Object.entries(cfg.schools))$('school').add(new Option(s.name,v));
 for(const [v,p] of Object.entries(cfg.profiles))$('type').add(new Option(p.name,v));
 $('model').value=cfg.model;$('keyHint').textContent=(cfg.key?'已读取环境变量，密钥可留空。':'仅在本页使用，不保存密钥。')+' 请勿将密钥发给学生或填进文书。';
 fresh();
 for(const k of fields)$(k).addEventListener('input',()=>{current.data[k]=$(k).value;if(['school','preset','type'].includes(k))modeChange(k,current.data);discard(current);say();recount();updateQueue();render(current);});
 $('settings').onclick=()=>$('modelDialog').showModal();
 $('save').onclick=()=>say();
 $('add').onclick=()=>jobs.length>=100?say('每批最多 100 篇'):fresh();
 $('remove').onclick=()=>{if(current.data.essay&&!confirm('移除此篇和本页中的评分？'))return;jobs=jobs.filter(x=>x!==current);jobs.length?select(jobs[0]):fresh();};
 $('clear').onclick=()=>{if(confirm('清空本页全部文书和结果？下载好的文件不会被删除。')){jobs=[];serial=0;$('paste').value='';demoReport=null;fresh();say();}};
 $('copy').onclick=()=>{if(!current.data.prompt){say('请先填写原题');return;}let n=0;for(const j of jobs)if(j!==current&&!j.data.prompt&&!j.review){for(const k of shared)j.data[k]=current.data[k];n++;}updateQueue();$('status').textContent='已复制到 '+n+' 篇空白题目';};
 $('drop').onclick=()=>$('files').click();$('files').onchange=()=>importFiles([...$('files').files]);
 document.ondragover=e=>{e.preventDefault();$('drop').classList.add('hover');};
 document.ondragleave=()=>$('drop').classList.remove('hover');
 document.ondrop=e=>{e.preventDefault();$('drop').classList.remove('hover');importFiles([...e.dataTransfer.files]);};
 $('go').onclick=()=>run([current]);$('all').onclick=()=>run(jobs.filter(x=>!x.review));
 $('bundle').onclick=async()=>{try{const items=jobs.filter(x=>x.review).map(x=>({draft:x.data,judgment:x.review.judgment}));const b=await api('bundle',{items});download('reviews.zip',b.file);}catch(e){say(e.message);}};
 $('sample').onclick=async()=>{try{
  const preview=await api('preview');demoReport={review:preview,data:preview.draft};
  const box=el('dialog','');const close=el('button','返回我的文书','outline');
  close.onclick=()=>box.close();const trg=$('result');const state=$('state').textContent;render(demoReport);
  box.append(close,...Array.from(trg.childNodes));$('state').textContent=state;render(current);document.body.append(box);
  box.onclose=()=>box.remove();box.showModal();
 }catch(e){say(e.message);}};
 $('manual').onclick=async()=>{try{await api('precheck',{draft:current.data});$('paste').value='';$('manualError').textContent='';$('manualDialog').showModal();}catch(e){say(e.message);}};
 $('packet').onclick=async()=>{try{const a=await api('packet',{draft:current.data});download('review-task.txt',new TextEncoder().encode(a.packet),'text/plain');}catch(e){$('manualError').textContent=e.message;}};
 $('apply').onclick=async()=>{try{
  const raw=$('paste').value.trim().replace(/^\x60{3}(json)?\s*/i,'').replace(/\s*\x60{3}$/,'');
  const j=JSON.parse(raw);current.review=await api('complete',{draft:current.data,judgment:j});delete current.error;current.status='已完成';$('paste').value='';$('manualDialog').close();updateQueue();viewResult(current);say();
 }catch(e){$('manualError').textContent=e instanceof SyntaxError?'请粘贴完整的 JSON 对象。':e.message;}};
 window.onbeforeunload=e=>{if(jobs.some(j=>j.data.essay)){e.preventDefault();e.returnValue='';}};
}
init().catch(()=>say('请从启动脚本打开本地批改台。'));
