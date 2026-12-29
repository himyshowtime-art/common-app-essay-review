import {planRevision} from './coach.mjs?v=10';
// Offline hints only. A lexical match is not a verified school offering.
import {criteria,noTask} from './checks.mjs?v=10';
import {routes,hasSchool} from './rubrics.mjs?v=10';
const cues={
 course:/\b(?:[A-Z]{2,8}[ -]?\d{2,4}[A-Za-z]?|courses?|classes|seminars?|lectures?|studios?|workshops?)\b|课程|研讨课|工作坊|选修课|课堂|门课|课上/iu,
 research:/\b(?:labs?|laborator(?:y|ies)|research(?:ers?| (?:program|project|cent[er]+|group|opportunit\w*|initiative|team))?|prof(?:essor)?s?|undergraduate research|research institutes?)\b|实验室|课题组|科研|教授|研究(?:所|团队|项目|中心|组|计划|课题|机会)/iu,
 program:/\b(?:dual[- ]degree|joint degree|certificate|interdisciplinary (?:program|major|track)|(?:honors?|scholars?|fellowship|degree|studies|exchange) programs?|program(?:me)?s?|departments?|concentrations?|pathways?|fellowships?)\b|双学位|跨院|院系|联合培养|培养计划|证书项目|学院|交换项目|荣誉项目|项目/iu,
 practice:/\b(?:clubs?|cooperative|student[- ]run|student (?:group|organization|newspaper|government)|internships?|externships?|co-?op|orchestra|debate team|outreach|volunteer\w*|societ(?:y|ies)|community (?:partner\w*|service|clinic)|practicum|service learning)\b|社团|实习|志愿|学生组织|学生会|社区合作|校报|乐团|服务学习|课外活动|实践机会/iu,
 mechanism:/\b(?:(?:open|core|flexible|common) curriculum|residential (?:colleges?|houses?|system)|honou?r code|quarter system|tradition|field block|cross[- ]registration|distribution requirements|pass[ /-]fail|campus culture|house system|reading period|independent study|tutorial system|shopping period)\b|选课制度|开放(?:式)?课程|核心课程|跨校选课|住宿学院|书院制|校园文化|传统|学季制|学期制|导师制|自由选课|无分数/iu,
 place:/\b(?:location|downtown|nearby|proximity|surrounding|walking distance|minutes? (?:away|from|by)|neighbou?rhood|waterfront|lakefront|subway|lake michigan|chicago|boston|new york city|silicon valley|evanston)\b|地理位置|校外|附近|周边|步行|临近|当地|密歇根湖|芝加哥|硅谷|波士顿|纽约市/iu
};
const useRE=/\b(?:appl(?:y|ying) .{2,35} to|build|measur|investigat|compar|design|study how|record|interview|test|experiment|collect|analy[sz]|map|model|explore how|examin|research how|run a|document|writ|prototyp|work with|trace|develop|teach|coach|revis|translat|organize|sample|rid(?:e|ing)|visit|mentor|tutor|perform|rehearse|spend|edit|creat|track|calculat|observ|adapt|audit|survey|check)\w*\b|比较|研究.{1,5}(?:如何|能否)|分析|测试|验证|试验|追踪|测量|收集|设计|组织|改进|采样|教给|带领|编写|搭建|采访|记录|观察|合作|创作|排练|开展|解决/iu;
const anchorRE=/\b(?:because|since|after|unlike|growing up|at home|my (?:own |first )?(?:work|project|team|neighbou?rhood|brother|sister|parents?|father|mother|family|spreadsheet|research|school|experience|question|hometown|grand\w+)|I (?:found|noticed|learned|grew|spent|had|couldn.t|kept|built|wonder|struggled|saw|tried|need|began)|I.ve|my (?:reason|goal)|reminds me|what I (?:need|care|want to understand))\b|因为|家乡|过去|原来|之前|曾经|自己做|我在.{1,12}时|我.{0,8}(?:观察到|遇到|一直|发现|想弄清|需要|困惑|负责|学过|做过|尝试过|家里|好奇)|让我想到/iu;
const schoolRE=/\b(?:at [A-Z][\w-]+|your|university|college|campus|offered|undergraduates?|students|school offers|through|alongside|opportunity|offers?|access to|available|eager|excited|drawn)\b|(?:大学|贵校|学校的|提供|吸引|校内|可以|参加|参与|加入|本科生|学院的|报名|选修|这里)/u;
const pastRE=/\b(?:my high school|my school|high school|last year|last summer|in tenth grade|my former|our school|I (?:took|joined|attended|founded|completed|started|ran|created|worked|volunteered|was))\b|中学|高中|初中|去年|上学期|我曾|我校|母校|我参加过/iu;
const futureRE=/\b(?:I|we)(?:['’](?:d|ll)|\s+(?:want|hope|plan|can|will|could|would|intend|aim|imagine|expect|look forward|dream|propose|am eager|would like|wish))\b|\b(?:let|allow|help|enable)(?:s|ing)? me\b|我.{0,10}(?:可以|打算|将|希望|计划|想|能|准备|会|想要)|让我(?:能|可以)|为此我/iu;
function tokens(s){
 const words=s.toLowerCase().match(/[a-z]{4,}|[\u4e00-\u9fff]{2,}/gu)||[];
 const omit=/^(?:their|these|would|could|there|place|while|this|that|with|what|when|through|were|your|from|them|want|course|college|school|take|also|being|hope|have|been|both|only|into|will|time|more|made|after|students|work|study|before|which|first|university|others|because|like|very|learn|using|used|just|research|about|data|project|never|some|each|other|where|much|most|well|different|they|program|once|make|class|team|year|than|give|many)$/;
 return new Set(words.filter(w=>!omit.test(w)).flatMap(w=>/^[a-z]/.test(w)?[w.replace(/s$/,'')]:[...w].slice(1).map((c,i)=>w[i]+c)));
}
const share=(a,b)=>[...a].filter(x=>b.has(x)).length;
const phrase=s=>s.length<=440?s:s.slice(0,438).trim();
const tiny=s=>s.length<=72?s:s.slice(0,70).replace(/\s\S*$/u,'')+'…';
function classify(s){
 s=s.replace(/\bof course\b|\bfree of classes\b/giu,'');
 const keys=Object.keys(cues).filter(key=>cues[key].test(s));
 const extra=(key,reg)=>reg.test(s)&&keys.includes(key);
 const drop=key=>{const i=keys.indexOf(key);if(i>=0)keys.splice(i,1);};
 if(extra('research',/research program|科研项目|研究项目/i)&&!/(?:fellowship|certificate|dual[- ]degree|honors|联合培养)/i.test(s))drop('program');
 if(extra('mechanism',/residential college|住宿学院/iu)&&!/(?:program|certificate|项目)/iu.test(s))drop('program');
 if(extra('mechanism',/开放(?:式)?课程|核心课程/iu)&&!/(?:课号|研讨课|课程名|[A-Z]{2,5}\d)/u.test(s))drop('course');
 return keys;
}
function resources(r){
 const pool=r.lines.map((l,i)=>{
  const s=l.s,personal=anchorRE.test(s)||(l.f.self&&l.f.act&&!futureRE.test(s));
  const action=useRE.test(s)&&futureRE.test(s);
  const campus=(!pastRE.test(s)||futureRE.test(s))&&(schoolRE.test(s)||/\b(?:sold me on|draws? me to|what appeals to me|their)\b/iu.test(s)||l.f.school||l.f.future||futureRE.test(s)||/['’]s |(?:[A-Z][a-z]+ ){1,4}(?:Lab|Seminar|Club|Program)|[A-Z]{2,7} ?\d{2,4}|贵校|这所|实验室|研讨课|教授的|大学的|开放课程/u.test(s));
  return {...l,i,personal,action,keys:campus?classify(s):[],terms:tokens(s)};
 });
 return routes.map(route=>{
  const items=[];
  for(const cur of pool.filter(t=>t.keys.includes(route.key))){
   const near=pool[cur.i+1];
   const linked=near?.action&&!near.keys.length&&near.p===cur.p&&(share(cur.terms,near.terms)>0||/\b(?:these|those|there|it|this|that|its|mine)\b|用它|在那里|这门|这些|该项目|这项/iu.test(near.s));
   const act=cur.keys.length===1?(cur.action?cur:(linked?near:null)):null;
   const tags=new Set([...cur.terms,...(act?.terms||[])]);
   const target=pool.filter(t=>t.personal&&!t.action&&t!==cur&&t!==act&&!t.keys.length&&share(t.terms,tags)>0).sort((a,b)=>share(b.terms,tags)-share(a.terms,tags)||Math.abs(cur.i-a.i)-Math.abs(cur.i-b.i))[0];
   const self=cur.keys.length===1?cur.personal&&(!futureRE.test(cur.s)||/because|after|since|my (?:previous|own|first)|因为|曾经|以前|困惑/iu.test(cur.s))?cur:target:null;
   const resource=phrase(cur.s),personal=self?phrase(self.s):'',action=act?phrase(act.s):'';
   if(items.some(m=>m.resource===resource))continue;
   const label=cur.s.match(cues[route.key])?.[0]||route.name;
   const analysis=personal&&action?'这里同时有个人线索和行动。对照两处原文，看看这项条件具体解决了你原来的哪个困难。':personal?'找到了和自己有关的材料，使用这项条件后会采取什么行动还不清楚。':action?'已经有做法。读者还想知道，你为什么会选择在这里做这件事。':'找到了“'+label+'”这一线索，暂未识别出它和个人需求的关系。';
   items.push({resource,personal,action,analysis});
   if(items.length>=12)break;
  }
  return {key:route.key,items};
 });
}
const flags={motive:['reason','act'],puzzle:['inquiry'],explore:['act','method'],thinking:['turn'],method:['field','method'],next:['future','inquiry']};
const explain={motive:'兴趣从哪里开始',puzzle:'希望解释的问题',explore:'自己尝试过的办法',thinking:'理解发生变化的地方',method:'学科对象与方法',next:'下一步想做的事'};
const move=(l)=>l.p+' 段';
function academic(r,key,guide){
 const fs=flags[key];
 if(!fs)return null;
 const hits=r.lines.map(l=>({l,n:l.f.vague&&!l.f.act?0:fs.filter(k=>l.f[k]).length,bonus:l.f.self&&!l.f.vague})).filter(x=>x.n&&(key!=='explore'||x.l.f.act)&&(key!=='next'||x.l.f.future)).sort((a,b)=>b.n-a.n||Number(b.bonus)-Number(a.bonus)||b.l.val-a.l.val);
 if(!hits.length)return [0,'','暂未识别到能说明'+explain[key]+'的材料。',guide];
 const {l,n,bonus}=hits[0];
 return [n===fs.length?(bonus?.85:.72):.55,l.s,'第 '+move(l)+'提供了关于“'+explain[key]+'”的线索。'+(n<fs.length?'前因与结果还需要连起来。':''),guide];
}
const links={
 detail:['concrete','act turn'],agency:['self act','act reason'],thinking:['turn','turn method'],voice:['self concrete','self feeling'],
 motive:['act concrete','self reason'],puzzle:['field inquiry','turn inquiry'],explore:['act method','effect turn'],method:['field','method inquiry'],
 next:['future','future inquiry'],use:['future act','method'],perspective:['others','others reason'],exchange:['others exchange','act exchange'],
 give:['others','give act'],belong:['others','self feeling'],receive:['others exchange','turn'],effect:['effect','self act'],stakes:['trouble','value reason'],
 adapt:['act','turn effect'],craft:['method','reason turn'],context:['concrete','turn reason'],joy:['feeling concrete','feeling self'],room:['concrete','you others'],
 thanks:['you act','feeling reason'],recipient:['you','exchange feeling'],goal:['future','method act'],judgment:['value','reason'],place:['place','place concrete'],
 personal:['self','reason'],access:['place','visit']
};
function assess(r,table,findings){
 const all=findings.flatMap(g=>g.items.map(x=>({...x,key:g.key})));
 const get=x=>+!!x.personal*3+2*!!x.action;
 const best=all.sort((a,b)=>get(b)-get(a))[0],use=all.find(a=>a.action),loose=all.find(a=>!a.action&&!a.personal);
 const title=x=>routes.find(y=>y.key===x?.key)?.name;
 const own=r.lines.find(l=>anchorRE.test(l.s)&&!futureRE.test(l.s));
 const a=best?.resource||'',p=best?.personal||own?.s||'',u=use?.action||'',kind=title(best);
 const only=best&&!best.personal&&!best.action,full=best?.personal&&best.action;
 const marks=table.map(([key,name,max,high,weak,guide])=>{
  const m=r.metrics.find(x=>x.key===key);
  const general=()=>[m?.rate/100||0,m?.reason?.startsWith('全文还没明确写出')?'':m?.quote||'',m?.reason?.replace(/第\s*\d+\s*段(?:第\s*\d+\s*句)?|第\s*\d+\s*句/g,'原稿').replace(/原稿\s*·?\s*原稿/g,'原稿')||'暂未识别出相关材料。',guide];
  let row;
  if(r.type==='major')row=academic(r,key,guide);
  if(hasSchool(r)){
   const subject=kind?'“'+kind+'”':'一项学校条件';
   const schoolRows={
    resource:[!a?0:only?.51:full?.88:.76,a,a?'可从'+subject+'看出选校依据。'+(loose?'部分内容还停在提及资源。':'还可检查所用信息是否准确。'):'尚未识别出可以定位的学校条件。',best?routes.find(x=>x.key===best.key).how:guide],
    fit:[!a?0:full?.88:best.personal?.73:.28,a,best?.personal?subject+'和个人材料有共同线索。'+(full?'下方可对照具体用法。':'参与方式还没有落到行动。'):a?'能找到学校一侧，暂未识别到说明你为什么需要它的原文。':'学校条件与个人需要之间还缺可对照的证据。',a?'回到'+subject+'，交代换一个环境会让自己遇到哪种限制。':guide],
    use:[!a?0:u?.84:.22,u||a,u?'找到了使用'+title(use)+'的行动，具体目标可再对照原文。':a?'能读到机会，参加之后你打算做什么还不清楚。':'缺少能落实到具体条件的行动。',guide],
    distinct:[!a?0:full?.78:best.personal?.64:.37,a,full?'有具体条件和行动可对照。这个安排能否换到另一所学校，仍需要比较。':'仅凭现有材料还很难解释为什么要选这里。',a?'遮住学校名称，指出'+subject+'中改变你计划的那项安排。':guide]
   };
   if(r.type==='school'){
    schoolRows.motive=[p?.83:0,p,p?'能找到个人出发点。'+(best?.personal?'它与'+subject+'可能有关。':'与学校的联系仍不清楚。'):'还看不出选择背后的具体需求。',guide];
    schoolRows.answer=[!a?.25:best.personal?.86:.58,a||r.lines[0].s,a?'写到了学校提供的条件。'+(best.personal?'有自己的选校线索。':'个人理由还有待展开。'):'暂未定位到这所学校吸引你的具体原因。',guide];
   }
   row=schoolRows[key]||row;
  }
  if(key==='answer'&&noTask(r)){
   const core=r.lines.slice().sort((a,b)=>Number(b.f.link)-Number(a.f.link)||b.val-a.val)[0];
   const tied=core.f.link||r.lines.length===1;
   row=[tied?.8:.57,core.s,tied?'可以从这段材料辨认出文章想表达的重点。':'暂未发现贯穿几段材料的共同线索。',guide];
  }
  if(!row)row=general();
  const [rate,quote,reason,direction]=row;
  const checks=criteria(r,[key,name,max,high]).map((item,i)=>{
   let text=quote,ratio=rate,why=reason;
   const pair=links[key];
   if(hasSchool(r)&&key==='fit'){
    text=i?best?.personal||'':a;ratio=i?(full?.86:.72):best?.personal?.9:.48;
    why=i?'个人材料与学校条件有相同线索，仍需核对因果。':'校方条件在原文中可以定位。';
   }else if(hasSchool(r)&&key==='use'){
    text=u;ratio=i?.72:.86;why=i?'有可对照的行动，项目资格和可行性仍需核实。':'找到了想尝试的具体动作。';
   }else if(pair&&quote&&r.type!=='short'&&!(key==='answer'&&noTask(r))){
    const keys=pair[i].split(' ');
    const line=r.lines.filter(l=>keys.some(k=>l.f[k])&&!l.f.vague).sort((a,b)=>keys.filter(k=>b.f[k]).length-keys.filter(k=>a.f[k]).length||b.val-a.val)[0];
    if(line){
     text=line.s;ratio=Math.min(.92,rate+(keys.every(k=>line.f[k])?.05:-.08));
     why='第 '+line.p+' 段有与“'+item.label+'”相关的文字线索。';
    }else if(key!=='economy'){ratio=Math.min(.35,rate);why='有相关叙述，但“'+item.label+'”还需读者推断。';}
   }else if(quote&&i===1){
    ratio=Math.max(0,rate-.08);
    why='对照原文判断，'+item.question+'？';
   }
   return {id:item.id,points:text?Math.max(0,Math.round(ratio*item.weight)):0,quote:text?phrase(text):'',reason:text?why:'暂未找到能说明“'+item.label+'”的直接证据。'};
  });
  return {key,checks,points:checks.reduce((t,z)=>t+z.points,0),quote:phrase(quote),reason,direction};
 });
 const priorities=marks.map((m,i)=>({...m,max:table[i][2]})).sort((a,b)=>(b.max-b.points)-(a.max-a.points)).slice(0,2).map(m=>({key:m.key,step:m.direction}));
 let impression,doubt;
 if(hasSchool(r)){
  impression=best?'目前最值得读的是“'+kind+'”。'+(best.personal?'个人材料和这项学校条件有共同线索。':'读者可以看到你对这所学校做了了解。')+(u?'还能找到你打算做的具体事情。':''):'目前稿件里还没有识别到明确的校方条件。可以先从影响你选择的一种学习或生活方式谈起。';
  doubt=!best?'把校名遮住，还能凭哪项具体条件辨认出你想去的学校？':loose?'“'+title(loose)+'”这部分和你的哪个具体需要有关？如果说不清，它是否值得占用篇幅？':full?'换一所学校，原计划里哪一步会变得困难？':'你在意的哪件事让你选中了这个机会？';
  if(loose)priorities[0].step='先回看“'+title(loose)+'”。'+routes.find(x=>x.key===loose.key).how+'如果与主线无关，可以省去。';
 }else{
  const ordered=marks.filter(m=>m.quote&&m.key!=='economy').sort((a,b)=>b.points-a.points);
  const strong=ordered[0]||marks.at(-1);
  impression='读这篇稿子时，最先值得保留的是“'+tiny(strong.quote)+'”。它为“'+table.find(x=>x[0]===strong.key)[1]+'”提供了线索。';
  doubt=table.find(x=>x[0]===priorities[0].key)[3].replace(/[。！？]$/,'')+'。现有材料是否足以让读者得出这个判断？';
 }
 return planRevision(r,{marks,findings,priorities,impression,doubt});
}
export const scan=(r,table)=>assess(r,table,hasSchool(r)?resources(r):[]);
