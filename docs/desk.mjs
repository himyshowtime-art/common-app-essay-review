import db from './data.mjs';
import {review,words,han,limits,detect} from './engine.mjs?v=2';
import {makeWord,makePDF,readFile} from './formats.mjs?v=2';
const $=id=>document.getElementById(id);
const el=(tag,s,cls='')=>{let e=document.createElement(tag);e.textContent=s;e.className=cls;return e;};
let result=null,edited=false,pick='',active=false,manual=false,min=0,target=0;
for(const [code,s] of Object.entries(db.schools))$('school').add(new Option(s.name,code));
for(const [code,t] of Object.entries(db.profiles))$('type').add(new Option(t.name,code));
function resetResult(){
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
 $('type').options[0].text=q?'自动 · '+db.profiles[detect(q)].name:'根据题目自动识别';
 $('hint').hidden=!pr&&!$('school').value;
 $('hint').textContent=pr?.guide||db.schools[$('school').value]?.guide||'';
 if(lim&&!manual){
   let fromQ=auto.max||auto.target||auto.min;
   $('unit').value=fromQ?auto.unit:(pr?.unit||'words');
   $('limit').value=auto.max||(!auto.target&&pr?.max)||'';
   min=auto.min||pr?.min||0;target=auto.target||(!auto.max&&pr?.target)||0;
 }
 $('range').textContent=[min?'最少 '+min:'',target?'建议约 '+target:''].filter(Boolean).join(' · ');
 const cn=han(e)>e.length*.22,chars=$('unit').value==='characters',n=chars?[...e].length:cn?han(e):words(e);
 $('count').textContent=n+(chars?' 字符':cn?' 个汉字':' 词')+($('limit').value&&(!cn||chars)?' / '+$('limit').value:'');
 $('count').style.color=+($('limit').value||99999)<n&&(!cn||chars)?'#9a4e18':'';
}
function render(r){
 $('empty').hidden=true;$('result').hidden=false;$('output').classList.add('filled');$('state').textContent='规则初评';
 const top=el('div','','top'),grade=el('div',r.score,'grade');grade.append(el('small','/ 100'));
 const label=el('div','');label.append(el('strong',r.name),el('span',r.length));top.append(grade,label);
 $('topscore').replaceChildren(top,el('p',r.summary,'summary'));
 for(let s of r.warnings)$('topscore').append(el('p',s,'risk'));
 const d=$('details');d.replaceChildren();
 let m=el('details','');m.append(el('summary','分项得分与依据（'+r.metrics.length+' 项）'));m.open=true;
 for(const a of r.metrics){
  let row=el('div','','metric'),bar=el('span',''),i=el('i','');i.style.width=a.rate+'%';if(a.rate<75)i.style.background='#db9d4d';bar.append(i);row.append(el('b',a.name),bar,el('strong',a.points+' / '+a.weight));m.append(row,el('p',a.reason,'reason'));
 }
 d.append(el('h3','值得保留 · 第 '+r.keep.p+' 段'),el('blockquote',r.keep.quote),el('p',r.keep.why),el('h3','优先修改'));
 r.tasks.forEach((t,i)=>{let x=el('div','','item');x.append(el('b',(i+1)+'. '+t.title+' · 第 '+t.p+' 段'),el('blockquote',t.quote),el('p',t.action),el('em','想一想　'+t.ask));d.append(x);});
 d.append(m,el('h3','本题重点'),el('p',r.focus));
 if(r.parts.length)d.append(el('p','逐项核对　'+r.parts.join(' / ')));
 if(r.example)d.append(el('h3','案例启发'),el('p',r.example));
 d.append(el('p','分数根据词句线索估算，不代表招生官评价。请人工复核题意、事实和表达。','reason'));
 if(innerWidth<=800)$('output').scrollIntoView({behavior:'smooth'});
}
function grade(){
 if(active)return;
 try{
  resetResult();
  if(!$('limit').checkValidity())throw Error('上限请填 1 至 30000 的整数，或留空。');
  const data=Object.fromEntries(['prompt','essay','school','preset','type','unit'].map(k=>[k,$(k).value]));
  result=review({...data,min,target,max:+$('limit').value});render(result);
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
async function save(pdf){
 const r=result;if(!r)return;let b=$(pdf?'pdf':'word');b.disabled=true;
 try{
  $('saved').textContent='正在生成文件…';
  let data=pdf?await makePDF(r):makeWord(r);
  const type=pdf?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const a=el('a',''),url=URL.createObjectURL(new Blob([data],{type}));a.href=url;
  a.download='小文书批改_'+r.school.split(' · ')[0]+'_'+r.type+'_'+r.score+(pdf?'.pdf':'.docx');
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),90000);
  $('saved').textContent=(pdf?'PDF':'Word')+' 已生成，请查看浏览器下载。';
 }catch(e){$('saved').textContent='生成失败，请使用新版浏览器并重试。';}finally{b.disabled=false;}
}
$('word').onclick=()=>save(false);$('pdf').onclick=()=>save(true);
function popup(title,lines){$('title').textContent=title;$('inside').replaceChildren(...lines.map(x=>el('p',x)));$('popup').showModal();}
$('guide').onclick=()=>popup('评分说明',['这是免费规则初评，按题型检查不同的文字线索。建议先核对自动识别的题型，再看原句和修改建议。','常规 Why Major 使用 12 项指标。各项按是否出现相关线索、是否在同一句出现、是否有具体行动或转折等估分，再按权重合计并四舍五入。极短答的指标会精简。','词句规则可能漏掉隐含动机，也可能高估关键词密集的文章。它无法验证真实经历、学校资源和录取机会。不要用它筛选学生。','校本参考 2026–27 学年公开题面，未收录的题目按通用题型初评。最终要求以申请系统为准。']);
$('privacy').onclick=()=>popup('本地处理与费用',['文件由浏览器读取，评阅和下载都在当前设备完成。不会将题目、文书或报告发送到 GitHub、模型接口或其他服务器。网址是公开的，其他人看不到你在本页输入的内容。','无账号、无付费 API。页面不会主动保存你的文书，刷新后需重新填写。下载的报告包含原文，请妥善保管。','请只使用有权处理的材料，提交申请前核对学校的工具使用规定。']);
$('close').onclick=()=>$('popup').close();schools();update(true);
