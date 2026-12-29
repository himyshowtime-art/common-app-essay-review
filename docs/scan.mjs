import {discussionEvidence} from './guidance.mjs?v=19';
import {inspect,guideFor,nextComparison} from './links.mjs?v=13';
import {planRevision} from './coach.mjs?v=18';
// Offline hints only. A lexical match is not a verified school offering.
import {criteria,noTask} from './checks.mjs?v=13';
import {routes,hasSchool} from './rubrics.mjs?v=13';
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
const names={
 course:/\b[A-Z]{2,8}[ -]?\d{2,4}[A-Za-z]?\b|\b(?:[A-Z][\w-]+ ){1,5}(?:[Ss]eminar|[Ww]orkshop|[Cc]ourse|[Ss]tudio|[Cc]lass)\b|《[^》]{2,28}》|[\u4e00-\u9fa5]{2,12}(?:研讨课|工作坊|选修课)/gu,
 research:/\b(?:[A-Z][\w-]+ ){1,5}(?:Lab(?:oratory)?|Research (?:Center|Project|Group)|Institute)\b|\b(?:Professor|Prof\.) [A-Z][a-z-]+|[\u4e00-\u9fa5]{2,12}(?:实验室|课题组|研究所|研究中心)/gu,
 program:/\b(?:[A-Z][\w-]+ ){1,5}(?:Program(?:me)?|Fellowship|Certificate|Initiative|Scholars|Degree)\b|[\u4e00-\u9fa5]{2,12}(?:双学位|联合培养|培养项目|奖学金项目)/gu,
 practice:/\b(?:[A-Z][\w-]+ ){1,5}(?:Society|Club|Cooperative|Orchestra|Council|Collective|Association|Newspaper|Team)\b|[\u4e00-\u9fa5]{2,12}(?:社团|乐团|协会|合作社|志愿队)/gu,
 mechanism:/\b(?:(?:open|core|flexible) curriculum|residential (?:colleges?|houses?)|honou?r code|quarter system|(?:\w+ )?field block|cross[- ]registration|pass[ /-]fail|tutorial system)\b|开放(?:式)?课程|核心课程|跨校选课|住宿学院|书院制|学季制|导师制|自由选课/giu,
 place:/\b(?:Lake [A-Z][a-z]+|[A-Z][a-z]+ (?:Lake|River|Bay|Harbor|Park)|Chicago|New York City|Silicon Valley|Boston|Evanston)\b|密歇根湖|芝加哥|波士顿|硅谷|纽约市/gu
};
const teaching={
 course:/\b(?:students (?:will |can |must )?(?:work|read|build|study|compare|learn|examine|use|write|create|design|analy[zs]e)|taught (?:through|by using)|teaches|covers|coursework|syllabus|class project|weekly (?:critique|workshop)|uses? (?:a |the )?(?:field|case|real|archiv|data|primary)|we (?:read|study|build|examine))\b|课程(?:要求|介绍|安排|涵盖|讲授)|课上(?:要|会|学生|需要)|学生(?:将|能|要|可以|学习|会|用)|教我们/iu,
 research:/\b(?:(?:studies|investigates|examines|tracks|measures|measuring|tracking|studying|examining|explores|investigating|analy[sz]es|models|focuses on|research on|research into|uses|using|collects|develops|maps|testing) [\w-]+|(?:field|interview|survey|patient|sensor) data)\b|(?:研究|尝试|利用|探究|追踪|测量|记录|分析|采集|研究的)[\u4e00-\u9fa5]{3,}/iu,
 program:/\b(?:combines?|pairs?|requires?|integrates?|rotations?|joint (?:studio|capstone)|capstone|bridges?|alternates?|semesters? (?:of|in)|offers? (?:a |the )?(?:joint|cross|dual))\b|联合开设|轮转|共同完成|要求学生|交替|结合|跨院修读|双导师|毕业设计/iu,
 practice:/\b(?:hosts?|runs?|mentors?|trains?|serves?|tutors?|repairs?|publishes|broadcasts|rehearses?|meets? (?:each|weekly|every)|organizes?|partners? with|works? with|produces?|prints?|performs?)\b|定期|每周|为.{1,16}提供|组织.{1,10}活动|服务于|排练|刊登|维修|辅导/iu,
 mechanism:/\b(?:keeps?|allows?|lets?|requires?|choose|take .{1,40} without|no (?:fixed|distribution|core)|every (?:week|student|month)|free of classes|without (?:a |the )?(?:grade|requirement)|opt out|shared meals)\b|无需|不必|允许|每周|每学期|跨院(?:修|选)|自由选择|要求.{2,}/iu,
 place:/\b(?:walk(?:ing)?|within|blocks?|bus ride|train ride|minutes? (?:away|from|to|by)|each morning|every afternoon|short ride|across (?:the|from))\b|步行|分钟|直达|一站|每天|每周/iu
};
function identify(line,key){
 const hits=[...line.s.matchAll(names[key])].map(x=>x[0].replace(/^(?:I |In |At |The |Your |在贵校的|在学校的|学校的|我(?:会|还想|想|很想|打算)?(?:加入|选择|申请|参加|选修)|学校的|贵校的|这里的)/u,'')).filter(s=>!(/^(?:the |its |your |a |学校|该|学校的|校内|著名|一流|丰富的|先进的|顶尖|知名|贵校)?(?:[Ll]abs?|[Cc]lubs?|[Cc]ourse|[Ss]eminar|[Pp]rogram|实验室|课题组|社团|工作坊)$/u.test(s)));
 return [...new Set(hits.map(s=>s.replace(/^(?:学校的|贵校的)/u,'')))];
}
const pointer=/\b(?:these|those|there|it|this|that|its|mine|such|their)\b|用它|在那里|这门|这些|该项目|这项|这样|这套|该校|该组|该课|其中/iu;
const explains=/\b(?:because|so that|which (?:would|could|lets?)|would (?:allow|help|let|give)|to (?:compare|test|distinguish|trace|understand|find out|see (?:if|how)|explain|check|explore how)|unlike|without|instead of|for the first time)\b|因此|这样|因为|才能|让我(?:能|可以|有机会)|弥补|从而|用来|而不|之所以|恰好|帮我|解决了|不再/iu;
// A school description containing “because” or “after rain” is not a student's prior experience.
function personalSignal(l){
 const past=/\b(?:I (?:can.t|cannot|couldn.t|measured|collected|tested|counted|compared|recorded|charted|mapped|tracked|realized|asked|observed|tried|noticed|had|wonder|struggled|need|kept|built|saw|found|grew|worked|learned|used|failed)|my (?:first|own|last|previous|project|family|team|school|spreadsheet|brother|sister|research|experience|question|hometown|goal|neighbou?rhood|parents?))\b|我.{0,10}(?:曾经|观察到|遇到|发现|负责|学过|做过|尝试过|困惑|弄不懂|想弄清|测量过)|我家|我当时|我的(?:经历|家乡|调查|记录|项目)|原来我/iu.test(l.s);
 return past||l.f.self&&!l.f.vague&&!futureRE.test(l.s)&&(l.f.act||l.f.trouble||anchorRE.test(l.s)&&l.f.concrete);
}
function resources(r){
 const pool=r.lines.map((l,i)=>{
  const s=l.s,personal=personalSignal(l);
  const action=useRE.test(s)&&futureRE.test(s)&&!/(?:join|visit|attend|take) (?:the )?(?:[A-Z][a-z]+ ){0,4}(?:Club|Lab|[Pp]rogram|[Cc]ourse)\.?$/u.test(s);
  const campus=(!pastRE.test(s)||futureRE.test(s))&&(schoolRE.test(s)||/\b(?:sold me on|draws? me to|what appeals to me|their)\b/iu.test(s)||l.f.school||l.f.future||futureRE.test(s)||/['’]s |(?:[A-Z][a-z]+ ){1,4}(?:Lab|Seminar|Club|Program)|[A-Z]{2,7} ?\d{2,4}|贵校|这所|实验室|研讨课|教授的|大学的|开放课程/u.test(s));
  return {...l,i,personal,action,keys:campus?classify(s):[],terms:tokens(s)};
 });
 return routes.map(route=>{
  const items=[],key=route.key,g=guideFor(key);
  for(const cur of pool.filter(t=>t.keys.includes(key))){
   const ids=identify(cur,key);
   const multi=cur.keys.length>1||ids.length>1;
   const next=pool.slice(cur.i+1,cur.i+4);
   const stop=next.findIndex(t=>t.keys.length||t.p>cur.p+1);
   const near=stop<0?next:next.slice(0,stop);
   const schoolDetail=l=>!pastRE.test(l.s)&&teaching[key].test(l.s)&&(!futureRE.test(l.s)||/\b(?:which|where|whose|that|students|members)\b|学生|课程要求|课上会|团队研究/iu.test(l.s));
   const description=multi?null:schoolDetail(cur)?cur:near.find(l=>schoolDetail(l)&&(pointer.test(l.s)||l.p===cur.p&&/\b(?:students|members|the college|the course|the lab|the program|the group)\b|课上|组里|成员|学生/iu.test(l.s)));
   const act=multi?null:cur.action?cur:near.find(l=>l.action&&(pointer.test(l.s)||share(cur.terms,l.terms)>0||description&&share(description.terms,l.terms)>0));
   const tags=new Set([...cur.terms,...(description?.terms||[]),...(act?.terms||[])]);
   const picked=multi?null:pool.filter(t=>t.personal&&!t.action&&t!==cur&&t!==act&&t!==description&&!t.keys.length&&share(t.terms,tags)>0).sort((a,b)=>share(b.terms,tags)-share(a.terms,tags)||Math.abs(cur.i-a.i)-Math.abs(cur.i-b.i))[0];
   const self=multi?null:cur.personal&&(!futureRE.test(cur.s)||/because|after|since|my (?:previous|own|first)|因为|曾经|以前|困惑/iu.test(cur.s))?cur:picked;
   const connected=self&&[cur,...near].find(t=>t!==self&&explains.test(t.s)&&(t===act||t===cur||pointer.test(t.s))&&(share(t.terms,self.terms)>0||/\b(?:my|what I|because I)\b|我|困惑/iu.test(t.s)));
   const explicit=connected||(self===cur&&explains.test(cur.s)&&cur);
   const detail=phrase(description?.s||''),personal=phrase(self?.s||''),action=phrase(act?.s||''),bridge=phrase(explicit?.s||'');
   for(const id of ids.length?ids:['']){
    const resource=id||phrase(cur.s);
    const identified=!!(id||detail);
    if(items.some(m=>m.resource===resource))continue;
    const item={resource,identified,personal,action,detail,bridge};
    const {gap,rank}=inspect(item);
    const name='“'+tiny(resource)+'”';
    const analysis=[
     '在'+name+'里能读到一个机会类别，还无法辨认具体安排。',
     '能辨认'+name+'。'+(action?'你已写了打算做的事，但':'')+'原稿里还找不到关于“'+g.labels[1]+'”的独立说明。',
     name+'有了具体内容。'+(action?'也有你想做的事。':'')+'读者还不知道这个选择从你自己的什么需要出发。',
     '我读到了你为什么在意这件事，也看懂了'+name+'的安排。可如果少了它，你原来的计划会在哪一步遇到困难？',
     '已经找到你选择'+name+'的个人理由。如果题目只问偏好，理由讲清楚即可。',
     '能从个人问题读到'+name+'的用法。这一条优先保留，没必要再凑同类资源。'
    ][rank];
    const revision=gap<0?'保留“'+tiny(action)+'”中与你之前经历呼应的部分。与这一选择无关的介绍可以缩短。':g.next[gap];
    let specific=nextComparison(item,key);
    if(!specific&&rank===3&&key==='mechanism'&&action&&/(?:each|every) (?:week|month|year)|weekly|每[周月年]/iu.test(detail)){
     specific={why:'你已经写了想用'+name+'做什么。读到这里，我还想知道为什么值得一再回去。',step:'写写第二次去的时候，你想拿什么和第一次比。这会让人明白，学校固定留出这段时间对你有什么用。'};
    }
    items.push({...item,analysis:specific?.why||analysis,revision:specific?.step||revision});
    if(items.length>=12)break;
   }
   if(items.length>=12)break;
  }
  return {key,items};
 });
}
const flags={motive:['reason','act'],puzzle:['inquiry'],explore:['act','method'],thinking:['turn'],method:['field','method'],next:['future','inquiry']};
const explain={motive:'兴趣从哪里开始',puzzle:'希望解释的问题',explore:'自己尝试过的办法',thinking:'理解发生变化的地方',method:'学科对象与方法',next:'下一步想做的事'};
const move=(l)=>l.p+' 段';
function academic(r,key,guide){
 const fs=flags[key];
 if(!fs)return null;
 const hits=r.lines.map(l=>({l,n:l.f.vague&&!l.f.act?0:fs.filter(k=>l.f[k]).length,bonus:l.f.self&&!l.f.vague})).filter(x=>x.n&&(key!=='explore'||x.l.f.act)&&(key!=='next'||x.l.f.future)).sort((a,b)=>b.n-a.n||Number(b.bonus)-Number(a.bonus)||b.l.val-a.l.val);
 if(!hits.length)return [0,'','我还没读到'+explain[key]+'。',guide];
 const {l,n,bonus}=hits[0];
 return [n===fs.length?(bonus?.85:.72):.55,l.s,'读到第 '+move(l)+'，我能看出'+explain[key]+'。'+(n<fs.length?'前因与结果还需要连起来。':''),guide];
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
 const exchange=discussionEvidence(r);
 const all=findings.flatMap(g=>g.items.map(x=>({...x,key:g.key})));
 const get=x=>inspect(x).rank*4+2*!!x.personal+Number(!!x.action);
 const best=all.sort((a,b)=>get(b)-get(a))[0],use=all.find(a=>a.action),loose=all.find(a=>!a.action&&!a.personal);
 const title=x=>routes.find(y=>y.key===x?.key)?.name;
 const own=r.lines.find(l=>personalSignal(l)&&!futureRE.test(l.s));
 const a=best?.resource||'',p=best?.personal||own?.s||'',u=use?.action||'',kind=title(best);
 const only=best&&!best.detail,full=best?.personal&&best.detail&&best.bridge&&best.action;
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
   if(best){
    const route=guideFor(best.key);
    const name='“'+tiny(a)+'”';
    if(schoolRows.resource){schoolRows.resource[2]=best.detail?name+'有具体内容可以核对。':name+'只写到了'+(best.identified?'名称':'一类机会')+'，尚未识别出'+route.labels[1]+'。';schoolRows.resource[3]=best.detail?'保留解释'+route.labels[1]+'的内容，删去同义赞美。':route.next[0];}
    schoolRows.fit[2]=best.analysis;
    schoolRows.fit[3]=best.revision;
    if(!u)schoolRows.use[3]=route.next[3];
    if(!best.detail)schoolRows.distinct[2]='去掉'+name+'之后，还看不出哪个具体安排会改变你的选择。';
    if(!best.detail&&schoolRows.answer){schoolRows.answer[0]=best.personal?.6:.35;schoolRows.answer[2]='稿件点到学校条件，还需解释为什么这项条件值得你选择这里。';}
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
   if(hasSchool(r)&&key==='resource'){
    text=i?best?.detail:a;ratio=i?.87:best?.identified?.9:.28;
    why=i?'能定位该机会具体提供的内容。':best?.identified?'已辨认具体的学校条件。':'目前只能辨认机会类别。';
   }else if(hasSchool(r)&&key==='fit'){
    text=i?best?.bridge:best?.personal||a;
    ratio=i?(full?.86:.76):best?.personal?(best.detail?.9:.55):.24;
    why=i?'该处把个人理由同选校条件连了起来。':best?.personal?'能找到与这项条件有关的个人材料。':'只能找到学校一侧，缺少学生需要的证据。';
   }else if(hasSchool(r)&&key==='use'){
    text=i?use?.bridge||use?.detail&&u:u;ratio=i?.72:.86;
    why=i?'文中找到了使用这项条件的依据，本机未核实项目资格。':'找到了想尝试的具体动作。';
   }else if(pair&&quote&&r.type!=='short'&&!(key==='answer'&&noTask(r))){
    const keys=pair[i].split(' ');
    const line=r.lines.filter(l=>keys.some(k=>l.f[k])&&!l.f.vague).sort((a,b)=>keys.filter(k=>b.f[k]).length-keys.filter(k=>a.f[k]).length||b.val-a.val)[0];
    if(line){
     text=line.s;ratio=Math.min(.92,rate+(keys.every(k=>line.f[k])?.05:-.08));
     why='看第 '+line.p+' 段。'+(keys.every(k=>line.f[k])?'这句话里能读出“'+item.label+'”。':'要看懂“'+item.label+'”，还得联系前后文。');
    }else if(key!=='economy'){ratio=Math.min(.35,rate);why='有相关叙述，但“'+item.label+'”还需读者推断。';}
   }else if(quote&&i===1){
    ratio=Math.max(0,rate-.08);
    why='再看这句话，'+item.question.replace(/[？?。]$/u,'')+'？';
   }
   if(key==='exchange'&&i===1&&exchange){
    if(exchange.reaction){text=exchange.reaction.s;ratio=Math.max(ratio,.72);why='写到了讨论后的回应。再看它具体接住了对方的哪条意见。';}
    else if(/discuss|meeting|讨论|开会|商量/iu.test(exchange.talk.s)){
     text=exchange.talk.s;ratio=Math.min(ratio,.35);why='这里写了讨论，还没看出哪项决定受到了对方的影响。';
    }
   }
   // A stock closing by itself is weak evidence of reflection or a decision.
   if(['thinking','agency','exchange','receive','effect','belong'].includes(key)&&text&&
     /(?:I learned (?:about )?(?:the )?(?:importance|value|power) of|taught me the (?:importance|value) of|让我明白了.{0,8}重要性|让我受益匪浅)/iu.test(text)&&text.length<115){
     ratio=Math.min(ratio,.35);why='这处只有心得，得回到当时的动作看发生了什么。';
   }
   return {id:item.id,points:text?Math.max(0,Math.round(ratio*item.weight)):0,quote:text?phrase(text):'',reason:text?why:'暂未找到能说明“'+item.label+'”的直接证据。'};
  });
  return {key,checks,points:checks.reduce((t,z)=>t+z.points,0),quote:phrase(quote),reason,direction};
 });
 const priorities=marks.map((m,i)=>({...m,max:table[i][2]})).sort((a,b)=>(b.max-b.points)-(a.max-a.points)).slice(0,2).map(m=>({key:m.key,step:m.direction}));
 let impression,doubt;
 if(hasSchool(r)){
  impression=best?'目前最值得读的是“'+kind+'”。'+(best.personal?'个人材料和这项学校条件有共同线索。':'读者可以看到你对这所学校做了了解。')+(u?'还能找到你打算做的具体事情。':''):'读完这篇，我还猜不出你为什么偏偏想去这所学校。';
  doubt=!best?'把校名遮住，还能凭哪项具体条件辨认出你想去的学校？':loose?'“'+title(loose)+'”这部分和你的哪个具体需要有关？如果说不清，它是否值得占用篇幅？':full?'换一所学校，原计划里哪一步会变得困难？':'你在意的哪件事让你选中了这个机会？';
  if(loose)priorities[0].step='先回看“'+title(loose)+'”。'+routes.find(x=>x.key===loose.key).how+'如果与主线无关，可以省去。';
 }else{
  const ordered=marks.filter(m=>m.quote&&m.key!=='economy').sort((a,b)=>b.points-a.points);
  const strong=ordered[0]||marks.at(-1);
  const anchor=strong.quote&&r.lines.find(l=>l.s.includes(strong.quote));
  const detail=anchor&&!anchor.f.vague?strong.quote.replace(/[。.!！?？]$/u,''):'';
  impression=detail?(detail.length<=130?'读到第 '+anchor.p+' 段的“'+detail+'”，我想多听你说两句。':'我会先回到第 '+anchor.p+' 段。这一段里最值得多写两句的，是你当时在想什么。'):'我读完后，想听你把自己最在意的那件事讲得再细一点。';
  doubt=table.find(x=>x[0]===priorities[0].key)[3].replace(/[。！？]$/,'')+'。现有材料是否足以让读者得出这个判断？';
 }
 return planRevision(r,{marks,findings,priorities,impression,doubt});
}
export const scan=(r,table)=>assess(r,table,hasSchool(r)?resources(r):[]);
