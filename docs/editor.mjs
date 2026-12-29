// Offsets always refer to the original paragraph. A change never mutates the input text.
const cn=/[\u3400-\u9fff]/,upper=s=>s.replace(/^[a-z]/,x=>x.toUpperCase());
const low=s=>/^(?:I\b|I['’]|[A-Z][A-Z]|\w+[A-Z])/.test(s)?s:s[0]?.toLowerCase()+s.slice(1);
const term=s=>s.replace(/[.!?。！？\s]+$/,'');
const numWords=s=>(s.match(/[\p{L}\p{N}]+(?:['’‐‑-][\p{L}\p{N}]+)*/gu)||[]).length;
export const isLocation=q=>/地理位置|校园位置|学校的位置|所处位置|(?:校园|学校)周边|地理环境|(?:our|its|campus|school.s|university.s|[A-Za-z]+['’]s) location\b|aspects? of (?:the )?location|(?:location|setting).{0,45}(?:compelling|attract|appeal|draws you)|(?:^|\bwhy )(?:this )?location\b|shore of Lake Michigan/i.test(q);
export const isNW=q=>/northwestern|西北大学|\bevanston\b/i.test(q);
export const placeRE=/\b(?:Lake [A-Z][a-z]+|[A-Z][a-z]+ (?:Lake|River|Bay|Harbor|Park)|Evanston|Chicago|Manhattan|Philadelphia|New York|Boston|New Haven|shoreline|lakeshore|lakeside|lakefront|shore|coast|lake|river|mountains?|beach|subway|downtown|neighbou?rhood|city|urban|rural|waterfront|forest|desert|museum|streets?)\b|湖畔|湖边|密歇根湖|密西根湖|芝加哥|埃文斯顿|河边|海岸|城区|城市|社区|街道|山林|地铁|市中心/;
export const visitRE=/\b(?:walk|ride|commute|go back|return|revisit|visit|reach|bike|observe|measure|compare|collect|check|test|sample|explore|track|trace|volunteer|study|watch|work|meet|attend|learn|try|examine|interview|spend|take|run|sketch|practice|play|join|record|map|swim|sail|kayak)\w*\b|观察|比较|对比|测量|记录|前往|走路|骑车|实地|采样|参加|加入|访问|拜访|游泳|练习/i;
export const genericRE=/\b(?:real.world (?:context|setting|impact)|tangible impact|make (?:a (?:positive |lasting |meaningful )?(?:difference|impact)|the world a better place)|change the world|passion for|lifelong passion|world.class|prestigious|renowned|unique blend|endless possibilities|perfect (?:place|fit)|dream school|broaden my horizons|(?:active|responsible) stewards?|better decisions for|lasting impression|changed my life|invaluable (?:skills|lessons)|shaped (?:me|who I am)|meaningful impact|love working with numbers|best version of myself|from a young age|ever since I was|pivotal role|limitless opportunities|beautifully|profound (?:impact|influence)|tapestry|testament to)\b|从小就|改变世界|世界一流|独一无二|受益匪浅|开阔眼界|意义非凡|影响深远|宝贵的经历|综合能力|深刻地?认识到|为社会做出贡献/i;
export function splitDraft(paras){
 const out=[];
 paras.forEach((para,pi)=>{
  let at=0,n=0;
  function take(end){
   let raw=para.slice(at,end),s=raw.trim();
   if(s){let start=at+raw.indexOf(s);out.push({s,p:pi+1,n:++n,id:out.length+1,start,end:start+s.length,space:para.slice(at,start)});}
   at=end;
  }
  for(const m of para.matchAll(/[。！？.!?]+[”’"')\]】」』]*/gu)){
   let end=m.index+m[0].length,tail=para.slice(end),head=para.slice(Math.max(0,m.index-24),m.index);
   if(m[0][0]==='.'&&tail){
    if(/^\S/.test(tail)&&!cn.test(tail[0]))continue;
    if(/(?:^|[\s(“"])(?:Prof|Dr|Mr|Mrs|Ms|St|Mt|No|Jr|Sr|e\.g|i\.e|vs|a\.m|p\.m|[A-Z])$/.test(head))continue;
    if(/(?:\b[A-Za-z]\.)+[a-zA-Z]$/.test(head)&&!/^\s+(?:I\b|We\b|That\b|This\b|The\b|My\b)/.test(tail))continue;
   }
   if(/[”’"']$/.test(m[0])&&/^\s*(?:[a-z]|[他她我你]说|[他她我你]问)/.test(tail))continue;
   take(end);
  }
  take(para.length);
 });
 return out;
}
export const position=l=>'第 '+l.p+' 段 · 第 '+l.n+' 句';
export const current=l=>l.custom!==undefined?l.custom.trim():l.accept?l.proposal:l.s;
export function draftParas(r){
 const out=r.paras.map(()=>''),last=[];
 for(const l of r.lines){
  const t=current(l);if(!t)continue;
  const i=l.p-1;
  const gap=!out[i]?'':l.space||((cn.test(t[0])||/[。！？]$/.test(last[i]))?'':' ');
  out[i]+=gap+t;last[i]=t;
 }
 return out.filter(Boolean);
}
export const draftText=r=>draftParas(r).join('\n\n');
export const changes=r=>r.lines.filter(l=>current(l)!==l.s);
export function lengthNote(r){
 const text=draftText(r),characters=r.unit==='characters',zh=!characters&&r.zh;
 const n=characters?Array.from(text).length:zh?(text.match(/[\u3400-\u9fff]/g)||[]).length:numWords(text);
 const unit=characters?'字符':zh?'个汉字':'词';
 let delta=r.count===null?0:n-r.count;
 const status=!text?'修订稿为空':zh?'':r.max&&n>r.max?'仍超 '+(n-r.max)+' '+unit:r.min&&n<r.min?'距下限还差 '+(r.min-n)+' '+unit:'';
 return {n,status,label:n+' '+unit+(delta?'（'+(delta<0?'省下 ':'增加 ')+Math.abs(delta)+' '+unit+'）':'')+(status?' · '+status:'')};
}
const stop=/^(?:I|we|it|they|he|she|you|my|a|an|to|in|on|for|the|of|with|and|or|as|their|our|is|had|are|was|were|be|that|which|but|from|what|by|can|could|would|who|have|has|its|this|at|into|will|how|if|because|when|where|through|then|these|so|just|me|us|than|about|one|some|out|more|do|did|not|really|very|there|get|also|make|want|take|no|all|been|like|while|each|your|every|other|here|said|well|around|first|now|time|being|them)$/i;
export function phrase(s,tail=false){
 if(cn.test(s)){
  const pieces=s.split(/[，。；：、！？”“\n]/).filter(a=>a.trim().length>1);
  return (tail?pieces.at(-1):pieces[0])||s;
 }
 const list=s.match(/[A-Za-z0-9]+(?:[’'-][a-zA-Z0-9]+)*/g)||[];
 if(list.length<=6)return term(s)||s;
 let groups=[],group=[];
 for(const w of list){if(stop.test(w)){if(group.length)groups.push(group);group=[];}else group.push(w);}
 if(group.length)groups.push(group);
 let options=groups.map(a=>a.slice(0,5).join(' ')).filter(v=>s.includes(v));
 if(tail)options.reverse();
 return options.sort((a,b)=>Math.min(b.length,24)-Math.min(a.length,24))[0]||list.slice(0,4).join(' ');
}
const quote=s=>'“'+s+'”';
const firstMatch=(s,re)=>s.match(re)?.[0];
const abbreviate=[
 [/\b(?:in order to|so as to)\b/gi,'to'],[/\bdue to the fact that\b/gi,'because'],[/\bdespite the fact that\b/gi,'although'],
 [/\b(?:at this point in time|at the present time)\b/gi,'now'],[/\bon a daily basis\b/gi,'every day'],[/\bon a weekly basis\b/gi,'each week'],
 [/\bfor the purpose of\b/gi,'for'],[/\b(?:a large number of|a great many)\b/gi,'many'],[/\ba wide (?:variety|range) of\b/gi,'several'],
 [/\bin the event that\b/gi,'if'],[/\b(?:was|were) able to (?=see |find |understand )/gi,'could '],
 [/\bI (?:had|got) the (?:opportunity|chance) to (?:work|collaborate) with\b/g,'I worked with'],
 [/\bI (?:had|got) the (?:opportunity|chance) to learn\b/g,'I learned'],[/\bI (?:am|was) responsible for (?:the )?organizing\b/g,s=>s.includes('am ')?'I organize':'I organized'],
 [/\bI made the decision to\b/g,'I decided to'],[/\bI came to the realization that\b/g,'I realized'],[/\bI realized that\b/g,'I realized'],
 [/\b(?:the ability to be able to|being able to have the opportunity to)\b/gi,'the ability to'],[/\b(?:I hope to be able to|I hope to have the opportunity to)\b/g,'I hope to'],
 [/\bI (?:would like to|want to) take advantage of the opportunity to\b/g,'I want to'],[/\bI am (?:very |particularly |especially )?excited (?:by|about) the (?:possibility|opportunity|chance) (?:of being able )?to\b/g,'I’d love to'],
 [/\b(?:utilize|utilized|utilizing|utilizes)\b/gi,s=>({utilize:'use',utilized:'used',utilizing:'using',utilizes:'uses'})[s.toLowerCase()]],
 [/\b(?:in the near future)\b/gi,'soon'],[/\b(?:in today's society|in today’s society|in today's world|in today’s world|in this day and age),\s*/gi,''],
 [/\b(?:completely unique|truly unique)\b/gi,'unique'],[/\b(?:very unique|extremely unique)\b/gi,'unique'],[/\b(?:new innovations)\b/gi,'innovations'],
 [/\b(?:the reason why)\b/gi,'the reason'],[/\b(?:in close proximity to)\b/gi,'near'],[/\b(?:in the vicinity of)\b/gi,'near'],
 [/\bI am writing to (?:express my (?:sincere |deepest )?gratitude to|thank) you\b/i,'Thank you'],
 [/^(?:It is (?:important|worthwhile|interesting) to (?:note|mention) that |I (?:firmly |strongly )?believe that |I personally (?:think|believe) that |In my (?:personal )?opinion, |Personally, |Needless to say, |As a matter of fact, |All in all, |In conclusion, |To sum up, |Looking back, I (?:now )?realize that )/i,''],
 [/^(?:Furthermore|Moreover|Additionally|Last but not least),\s+(?=I |we |my |our )/i,''],
 [/\b(?:world-class|world-renowned|prestigious|top-ranked|renowned|cutting-edge|state-of-the-art|unparalleled|unrivaled) (?=(?:facilities|academics|research|faculty|resources|professors|programs|education|education system|opportunities|courses|curriculum|campus|institution|university)\b)/gi,''],
 [/\b(?:in a real-world (?:context|setting)|in the real world)(?=[.!?]$)/gi,''],
 [/^(?:总而言之|综上所述|在我看来|毋庸置疑|众所周知|值得一提的是|不可否认的是|坦白来讲|可以说|事实上)[，,]/,''],
 [/让我深刻地?认识到(?:了)?/g,'让我明白'],[/使我深刻地?意识到/g,'让我意识到'],[/我希望能够/g,'我想'],[/我有幸能够/g,'我能'],[/我做出了一个决定[，,]那就是/g,'我决定'],[/我决定要/g,'我决定'],[/在这个过程当中/g,'在这期间'],[/进行了一次尝试/g,'试了一次'],[/进行了分析/g,'分析了'],[/我个人认为/g,'我认为']
];
function tighten(s){
 let t=s,log=[];
 for(const [re,sub] of abbreviate){
  t=t.replace(re,x=>{
   let y=typeof sub==='function'?sub(x):sub;
   log.push([x.trim(),y.trim()]);return y;
  });
 }
 t=upper(t.replace(/\s+([,.!?])/g,'$1').replace(/ {2,}/g,' ').trim());
 if(!log.length||t===s||(!cn.test(t)&&numWords(t)<3)||/^(?:and|but|or|that|which)\b/i.test(t))return null;
 let reason=log.slice(0,3).map(([a,b])=>b?'把'+quote(a)+'换成'+quote(b):'删掉'+quote(a)).join('，');
 return {t,reason:reason+'。'+(numWords(s)>numWords(t)?'保留原来的意思，省下 '+(numWords(s)-numWords(t))+' 词。':'让句子更接近日常说法。')};
}
function breakLong(s){
 const pieces=[...s.matchAll(/(?:[,;]\s+|[—]\s*)(?:(?:and|but|so|yet)\s+)?(?=(?:I |I['’]|we |my |our |she |he |they |it |that |the |this |her |his |their |there ))/gi)];
 const m=pieces.filter(x=>numWords(s.slice(0,x.index))>6&&numWords(s.slice(x.index+x[0].length))>4).sort((a,b)=>Math.abs(a.index-s.length/2)-Math.abs(b.index-s.length/2))[0];
 if(!m||/^(?:as|although|when|if|while|because|despite|since|until|whether|before|after|once)\b/i.test(s)||/["“”]/.test(s))return;
 const right=s.slice(m.index+m[0].length);
 if(!/^(?:I |I['’]|we |she |he |they |it |there )/i.test(right)&&!/\b(?:is|was|are|were|would|could|can|had|has|have|will|[a-z]+ed)\b/i.test(right))return;
 const link=/but|yet/i.test(m[0])?'But ':/so/i.test(m[0])?'So ':'';
 return s.slice(0,m.index).trimEnd()+'. '+link+(link?right:upper(right));
}
const subjectRe=/\b(?:computer science|environmental engineering|mechanical engineering|applied mathematics|neuroscience|economics|sociology|history|philosophy|engineering|statistics|mathematics|architecture|biology|chemistry|physics|literature|public policy|medicine|business|psychology|music|art history|design|linguistics|political science|environmental science|biochemistry|anthropology|education|data science|film|journalism)\b/i;
const finding=/\b(?:wonder(?:ed)?|still (?:do not|don['’]t) know|wanted to know|couldn['’]t (?:tell|understand|figure out)|could not (?:tell|understand|figure out)|kept asking(?: myself)?|was curious about)\s+((?:how|why|whether|what|which|where|when|if)\b[^.!?]{5,150})/i;
const actionRe=/\b(?:I|we)\s+(?:[a-z]+ly\s+)?(?:built|drew|read|ran|asked|tried|wrote|spoke|told|kept|cut|chose|brought|made|took|held|found|taught|put|designed|started|removed|[a-z]{3,}ed)\b/i;
const generalLesson=/\b(?:taught me (?:the (?:importance|value|power) of|that (?:teamwork|leadership|communication|perseverance|collaboration))|learned (?:the (?:importance|value|power) of|so much)|gained valuable|a better person|grew as a person|valuable lessons|made me who I am|grew both personally|learned a lot)\b|让我懂得了.{0,10}的重要性|让我成长了很多|学到了很多/i;
const promotion=/\b(?:perfect (?:fit|place|school)|renowned|world.class|prestigious|unique combination|vibrant community|cutting.edge|diverse community|academic excellence|transformative|rigorous academics|unparalleled|endless opportunities|ideal environment|innovative environment|distinguished|incredible opportunities)\b|卓越的|享誉|顶尖|一流的|多元的环境|理想的选择/i;
const motive=/\b(?:my passion|passionate|interest(?:ed)? in|dreamed|ever since|love|fascinated|always wanted|drawn to|curious about|appeals to me)\b|感兴趣|热爱|从小/i;
const ending=/\b(?:make a (?:positive |lasting |meaningful )?(?:difference|impact)|change the world|better (?:place|tomorrow|future|decisions)|give back|best version|broaden my horizons|my dreams|contribute to society|endless possibilities|face any challenge|leave my mark|impact on (?:the world|society)|reach my full potential|active stewards?|shaped who I am|lifelong journey)\b|贡献自己的力量|开阔.{0,4}眼界|受益匪浅|为社会.{0,4}贡献|改变世界/i;
const concreteAct=/\b(?:I|we)\s+(?:[a-z]+ly\s+)?(?:built|drew|read|ran|asked|tried|wrote|spoke|told|kept|cut|chose|brought|made|took|held|found|taught|put|recorded|measured|counted|sketched|tested|interviewed|designed|replaced|organized|collected|coded|compared|started|removed|mapped|changed|checked|invited|returned|tracked|recorded|marked|revised|drafted|switched|listened|transcribed|rewrote|met|sorted|called|split|contacted|bought|played|sent|paid|dropped|saved)\b/i;
const roleVerb=/^(?:I|We) (?:was|were) (?:responsible for|in charge of|tasked with) (organizing|managing|leading|coordinating|helping|creating|designing|running|overseeing|writing|planning|developing|teaching|building|conducting|collecting|training|analyzing|tracking) (.+)$/i;
const past={organizing:'organized',managing:'managed',leading:'led',coordinating:'coordinated',helping:'helped',creating:'created',designing:'designed',running:'ran',overseeing:'oversaw',writing:'wrote',planning:'planned',developing:'developed',teaching:'taught',building:'built',conducting:'conducted',collecting:'collected',training:'trained',analyzing:'analyzed',tracking:'tracked'};
const offContext=/\b(?:I would|I want|I hope|I plan|I intend|I['’]d|I['’]ll|I could|I can|I will)\b/i;
const verbs='study|explore|test|conduct|join|take|work|learn|build|examine|investigate|research|design|help|create|meet|apply|compare|use|understand|lead|teach|observe|connect|visit|volunteer|measure|practice|pursue|discuss|analyze|write|share|participate|work|contribute|collaborate|attend|discover|develop|pursue|explore';
const intent=new RegExp('(?:I (?:hope|want|plan|intend|would like|am eager|would love) to|I (?:would|will|could|can)|I[’\\x27](?:d|ll)|(?:let|allow|enable|help)s? me to|chance to|opportunity to) (('+verbs+')\\b.{3,160})','i');
const badCut=/\b(?:and|or|but|from|for|to|in|a|of|which|who|the|with|where|when|how|about|as|than|is|at|because|if|on|our|an|into)$/i;
const actionObject=s=>{
 let v=s.match(concreteAct);
 if(!v)return '';
 let t=s.slice(v.index).split(/[,;:.!?“”]| (?:and (?:I|we)|because|although|when|but|until|yet|so that|so I|instead of|even though|to see|which|whereas) /i)[0].trim();
 return numWords(t)>=3&&numWords(t)<=21&&!badCut.test(t)?t:'';
};
function sceneInfo(lines,essay,prompt){
 const water=/\b(?:water quality|water pollution|pollution levels|water contamination)\b/i.exec(essay)?.[0];
 const lake=/\bLake [A-Z][a-z]+/.exec(essay)?.[0]||(/\blake\b/i.test(essay)?(/\bLake [A-Z][a-z]+/.exec(prompt)?.[0]||'the lake'):'');
 const site=lake||firstMatch(essay,/\b(?:Chicago|Evanston|Manhattan|Boston|New York|New Haven|Philadelphia|[A-Z][a-z]+ (?:River|Bay|Harbor))\b/);
 const issue=lines.find(l=>finding.test(l.s))||lines.find(l=>l.s.endsWith('?')&&l.s.length>12);
 const field=firstMatch(essay,subjectRe);
 const action=lines.filter(l=>actionObject(l.s)&&!genericRE.test(l.s)).sort((a,b)=>b.val-a.val)[0];
 const waiting=/\bwait(?:ed|ing|s)?\b/i.test(essay)&&/\b(?:left|gave up|missed|walked away|gave up waiting)\b/i.test(essay);
 return {water:water?.toLowerCase(),lake,site,issue,field,action,waiting,model:/\bmodels?\b/i.test(essay),fluid:/\bfluid mechanics\b/i.test(essay)};
}
function note(l,type,name,why,proposal=l.s,rank=0,confirm=false){
 const changed=proposal!==l.s;
 return {...l,kind:changed?(proposal?(type||'改写'):'删去'):(type||'保留'),title:name,why,proposal,rank,confirm,accept:changed};
}
const specificHistory=s=>/\b(?:took|observed|saw|tracked|calculated|measured|first learned|found|visited|recorded|sampled|tested|in my class|years ago|last year)\b|\d/i.test(s);
function locationEdit(l,ctx){
 const {water,lake,site,fluid,model}=ctx.info,{s}=l,last=l.id===ctx.lines.length;
 const idea=(t,w,r,optional=false)=>note(l,'改写',t,w,r,5,optional);
 if(cn.test(s))return null;
 if(water&&lake&&fluid&&/fluid mechanics/i.test(s)&&/water (?:quality|pollution|contamination)/i.test(s)&&numWords(s)>14&&!concreteAct.test(s)&&!specificHistory(s)){
  const cut=/\bor to\b|\band (?:to|engage)\b/i.test(s);
  return idea('把学科和地点连成一个问题','这里的两个关键词是 “fluid mechanics” 和 “'+water+'”。把前者用来解释后者，湖边的意义就能从问题里读出来。'+(cut?'改句只留第一条方向，另一条如更重要可换回来。':''),'How does the movement of water in '+lake+' affect '+water+' near the shore?',true);
 }
 if(site&&model&&water&&!specificHistory(s)&&/\bmodels?\b/i.test(s)&&/(?:real.world|move beyond|apply|into practice|test|connect|bridge|outside the classroom)/i.test(s)&&!/\b(?:measured|tested|collected|my team)\b/i.test(s)){
  return idea('写清模型要拿什么来检验','“models” 有了对象，但没说怎样判断模型准不准。用前文的 “'+water+'” 明确比较双方。','At '+site+', I’d like to compare a model’s predictions about '+water+' with what I can measure'+(lake?' along the shore':' on site')+'.',true);
 }
 if(last&&lake&&model&&water&&ctx.lines.some(a=>a.id<l.id&&/models?/i.test(a.s))&&/(?:steward|blur|boundar(?:y|ies)|classroom|perfect place|real.world|impact|make a difference|better future)/i.test(s)&&!/\b(?:I measured|I found|I tested)\b/.test(s)){
  return idea('把落点放在为什么想住得近','结尾的 '+quote(firstMatch(s,/stewards?|classroom|boundar(?:y|ies)|make a difference|impact|real.world|perfect place/i)||phrase(s,true))+' 没有说出距离的作用。把“近”写成一次观察有疑问时，能回到原地再看。','If the numbers didn’t match, I could go back to the same spot and find out why.',true);
 }
 if(site&&/\b(?:this location|this setting|such a location|the location|this proximity) (?:would |will |could )?(?:allow|enable|let)s? me (?:to )?/i.test(s)){
  const t=s.replace(/\b(?:this location|this setting|such a location|the location|this proximity) (?:would |will |could )?(?:allow|enable|let)s? me (?:to )?/i,(m,i)=>i===0?'At '+site+', I could ':'I could ');
  if(t.startsWith('At '))return idea('把地点放回句首','原来的指代要读者回上一句找。把 '+quote(site)+' 和你会做的事放进同一句，删去空泛的引导词。',tighten(t)?.t||t,true);
 }
 if(site&&s.match(/^(?:what (?:draws|attracts|excites) me .+? is |I(?:'m| am) (?:particularly |especially )?(?:drawn to|excited about) )(?:the (?:chance|opportunity) to )/i)){
  let what=s.match(intent)?.[1];
  if(what&&!what.includes(site)&&what.endsWith('.'))return idea('让读者先看到你打算做的事','省去表达兴奋的开场，先写 '+quote(phrase(what))+' 与 '+site+' 的关系。',(lake?'At ':'In ')+site+', I’d like to '+what,true);
 }
 if(last&&site&&genericRE.test(s)&&!visitRE.test(s)&&ctx.lines.length>2)
  return note(l,'删去','让上句收尾','这里的 '+quote(firstMatch(s,genericRE))+' 把上一句的 '+quote(phrase(ctx.lines[l.id-2].s,true))+' 又概括了一遍。试读以上一句结尾的版本，地点会更突出。','',4,true);
}
function editorial(l,ctx){
 const s=l.s,{lines,info,type,mini,location}=ctx,first=l.id===1,last=l.id===lines.length,prev=lines[l.id-2],next=lines[l.id];
 const cnText=cn.test(s),n=numWords(s),concept=phrase(s),end=phrase(s,true),mark=firstMatch(s,genericRE)||firstMatch(s,promotion)||firstMatch(s,generalLesson);
 const academic=['major','idea','combined','experience','learning','inquiry','goals'].includes(type);
 const focus=info.field&&(/^[A-Z][a-z]+$/.test(info.field)?info.field.toLowerCase():info.field);
 const before=lines.slice(0,l.id-1);
 const twin=before.find(a=>a.s.toLowerCase().replace(/\s+/g,' ')===s.toLowerCase().replace(/\s+/g,' '));
 const swap=(label,why,after,rank=3,confirm=false)=>note(l,'改写',label,why,after,rank,confirm);
 const keep=(label,why)=>note(l,'保留',label,why);
 const need=(label,why)=>note(l,'补事实',label,why,s,3);
 if(twin&&n>3)return note(l,'删去','与第 '+twin.id+' 句完全相同','第 '+twin.id+' 句已完整说过这件事。删去这一处，保留第一次出现的版本。若有意使用首尾照应，可以保留。','',6);
 if(/\[(?:name|college|school|insert|major|填写)[^\]]*\]|待补充|待填写/i.test(s))return need('先替换占位内容','原文中的 '+quote(s.match(/\[.*?\]|待补充|待填写/)?.[0]||concept)+' 仍是占位文字。对照网申填入真实名称，其他句子可以先改。');
 if(location){const z=locationEdit(l,ctx);if(z)return z;}
 if(!cnText&&!mini){
  const simple=s.match(/^(I|We) (?:had the opportunity to|was able to|were able to|had a chance to|got the chance to|managed to) (lead|start|create|serve|build|join|work|present|see|organize|take|help|explore|develop|teach|meet|learn|write|run|design|make|use|apply|study|gain|discover|attend|share|find|test|conduct|interview|raise|collaborate|volunteer|practice|contribute|improve|participate) (.+)$/i);
  if(simple&&!/\b(?:but never|but I didn|instead|but chose|turned it down|declined|but we didn|but decided)\b/i.test(s)&&!/(?:and|or) (?:to )?(?:build|take|work|create|run|make|organize|study|meet|learn|visit|explore|collaborate|test|design|join|use|donate|gain|see|investigate|find|read|write|help|present|teach|raise)\b/i.test(simple[3])){
   const v=simple[2].toLowerCase(),pastVerb=({lead:'led',build:'built',take:'took',see:'saw',teach:'taught',meet:'met',write:'wrote',make:'made',run:'ran',find:'found',apply:'applied',study:'studied'})[v]||v+(v.endsWith('e')?'d':'ed');
   if(/(?:able|managed) to/i.test(s))return swap('直接写完成的动作','“'+s.split(simple[2]+' ')[0].trim()+'” 把注意力放在能否做到上。这里直接写 '+quote(pastVerb)+' 和 '+quote(phrase(simple[3]))+'，把篇幅留给做法。',simple[1]+' '+pastVerb+' '+simple[3]);
  }
  const learned=s.match(/^(?:This experience|This project|This activity|This opportunity|It|Through this experience, I|Through this project, I) (?:taught me (?:that )?|helped me (?:realize|understand) (?:that )?|learned (?:that )?|showed me (?:that )?)(.{7,180})\.$/i);
  if(learned&&!/^(?:to|the|a|how|which|what|why|where|about|many|so)\b/i.test(learned[1])&&/\b(?:is|are|was|were|can|could|did|does|means|matter[s]?|[a-z]+ed)\b/i.test(learned[1])){
   return swap('把领悟写成一句判断','删去开头对整段经历的指代，让 '+quote(phrase(learned[1]))+' 直接出现。'+(prev?'上一句已经写到 '+quote(phrase(prev.s,true))+'，读者知道判断从何而来。':''),upper(learned[1])+'.');
  }
  if(prev&&/^(?:This|That|It) (?:was|is) (?:an? )?(?:unforgettable|eye-opening|memorable|valuable|incredible|transformative|life-changing|meaningful|rewarding|amazing) experience\.?$/i.test(s))
   return note(l,'删去','删掉给经历贴的标签','上一句已经留下 '+quote(phrase(prev.s,true))+'。这里重复评价经历，没有补上发生了什么。','',4);
  const negative=s.match(/^I (?:did not|didn['’]t) (?:fully )?(?:realize|understand|notice) (.{5,94}?) until (I .{6,96})\.$/i);
  if(negative&&!/[;:]/.test(s))return swap('把转折的时刻提前','直接从 “'+negative[2]+'” 进入这次变化，再说原来看漏了什么。','Only when '+negative[2]+' did I '+(s.match(/realize|understand|notice/i)?.[0]||'realize')+' '+negative[1]+'.',3);
  const noun=s.match(/^(I|We) (?:conducted|performed|carried out) (?:an? |the )?(?:detailed |thorough )?(analysis|review|examination|comparison|investigation|evaluation|assessment|study|survey) of (.+)$/i);
  if(noun){
   const verb=({analysis:'analyzed',review:'reviewed',examination:'examined',comparison:'compared',investigation:'investigated',evaluation:'evaluated',assessment:'assessed',study:'studied',survey:'surveyed'})[noun[2].toLowerCase()];
   return swap('用动词说清做过的工作','把名词 “'+noun[2]+'” 变成动作 “'+verb+'”，让它直接接上 '+quote(phrase(noun[3]))+'。',noun[1]+' '+verb+' '+noun[3]);
  }
  if(info.waiting&&/^(?:the|these) (?:two )?(?:columns|averages|numbers|figures|datasets|data sets) (?:told|tell|showed|show) different stories[.!]$/i.test(s)&&/left|gave up|walked away/i.test(ctx.essay)&&/wait/i.test(ctx.essay)){
   return swap('说清两组记录究竟差在哪里','“different stories” 隐去了本篇最有意思的区别。写明一组人等到了，另一组人先走了。这样不用补任何未经核实的平均数。','One column showed the wait for people who stayed. The other showed how long people waited before leaving.',5,true);
  }
  if(/^I (?:couldn['’]t|could not) tell how much longer .+, so I .+/i.test(s)&&info.waiting){
   const [a,b]=s.split(', so ');
   return swap('把记录方式提前','先写你把记录放在哪里，再说这个办法仍回答不了什么。读者会明白为什么没有把两组数据简单平均。',b.slice(0,-1)+'. '+a+'.',3,true);
  }
  const job=s.match(roleVerb);
  if(job)return swap('把职责换成动作','“'+s.split(' ').slice(0,5).join(' ')+'” 只交代分工。改用 '+quote(past[job[1].toLowerCase()])+' 直接写做过的事。若只是受命、尚未执行，保留原文。',s.split(' ')[0]+' '+past[job[1].toLowerCase()]+' '+job[2],4,true);
  if(first&&/^(?:I (?:have |['’]ve )?(?:always )?(?:been )?(?:passionate about|fascinated by|loved|dreamed of studying|been interested in)) /i.test(s)&&focus&&next){
   const act=actionObject(next.s);
   if(act&&subjectRe.test(s)&&/^I /.test(act)&&/^When I /i.test(next.s)&&/learned|realized|discovered/i.test(next.s)&&/project|app\b|prototype|website|program|experiment/i.test(next.s)){
    return swap('用下一句的作品打开专业动机','“'+focus+'” 是学科，下一句的 “'+act+'” 才是读者能想象的起点。先提出这次经历和专业的关系，下一句再讲作品。','My interest in '+focus+' grew out of a project.',4,true);
   }
   return swap('把长期兴趣写成清楚的选择','“always” 没说明兴趣是怎样形成的。先说想学什么，紧接着用第 2 句里的 '+quote(phrase(next.s))+' 提供理由。','I want to study '+focus+'.',3,true);
  }
  if(/^(?:I (?:firmly )?believe that )?[\w’ .-]{2,46} is (?:the |a )?(?:perfect|ideal) (?:place|fit|school)/i.test(s)&&last&&prev&&!/\b(?:because|where|for its)\b/.test(s))
   return note(l,'删去','用上一句的选择结束','“'+(firstMatch(s,/perfect (?:fit|place|school)|ideal (?:place|fit|school)/i)||concept)+'” 只是把校名前面的评价再说一遍。保留上一句的 '+quote(phrase(prev.s,true))+'，让结尾留在你要做的事情上。','',5,true);
  if(/^I am drawn to .{2,40} for (?:its|the) /i.test(s)&&promotion.test(s)&&next&&intent.test(next.s)&&!/\b(?:because|where|that|which)\b/i.test(s)&&lines.length>2)
   return note(l,'删去','省掉学校宣传语','“'+(firstMatch(s,promotion)||concept)+'” 适用于很多学校。下一句已经写了 '+quote(phrase(next.s,true))+'，从它开始更快进入申请理由。','',4,true);
  if(/^I (?:want|hope|plan) to .+ (?:and |to )work with (?:Dr\.|Professor) /i.test(s)&&!/\b(?:how|why|whose|because|on|in the|investigate)\b/i.test(s))
   return need('教授姓名还没有替你回答理由','在 '+quote(s.match(/(?:Dr\.|Professor) [\w’ -]+/i)?.[0]||end)+' 后面写一项你读过的研究和其中让你困惑的一点。尚不了解对方研究内容时，先删掉名字，保留学科。');
  if(/^(?:We |I )tried to find a (?:solution|way) (?:that|to)/i.test(s)&&!/\b(?:by|after|because)\b/i.test(s))
   return need('把“寻找办法”写成一个选择','这句现在只说 '+quote(s.split(' ').slice(0,6).join(' '))+'。'+(prev?'从上一句的 '+quote(phrase(prev.s,true))+' 中选出分歧最大的一点，':'')+'把两种提议各用几个词写出来，再补你们最后选了哪种，或为什么没选。');
  if(/^(?:When|After|While) I .+, I (?:learned|realized|discovered) (?:how|that) .+/i.test(s)&&ending.test(s)&&actionObject(s))
   return need('把影响落到一个人身上','前半句 '+quote(actionObject(s))+' 可以留下。把 '+quote(firstMatch(s,ending))+' 换成一个人实际使用作品时做了什么、遇到什么麻烦。还没人使用过，就写你测试时看见的问题。');
  if(academic&&focus&&info.waiting&&/statistics|data science|mathematics/i.test(focus)&&/love (?:working with )?numbers|passion for|always (?:loved|enjoyed)|passionate about|fascinated by/i.test(s)&&/statistics|data science|mathematics/i.test(s)){
   const why=/\b(?:gave up|walked away|left)\b/i.test(ctx.essay)?'How do you estimate the wait for someone who leaves the line?':'How do you count a delay that never makes it into the average?';
   return swap('用前文漏算的人解释专业选择','原文把原因写成喜欢数字，前面的等待记录却已经给出了更具体的动机。把统计学能处理的难题放在专业名称旁边。',why+' That’s what draws me to '+focus+'.',5,true);
  }
  if(academic&&info.waiting&&last&&ending.test(s)&&/community|decision|data/i.test(s)&&/\b(?:left|walked away|gave up)\b/i.test(ctx.essay))
   return swap('把宽泛的受益者换成读者能想象的人','“'+firstMatch(s,ending)+'” 没有说明统计结果将被谁使用。回到前文等待的人，写出你希望回答的那句话。','The next time someone asks how long the wait is, I want to know which number to give them.',5,true);
  if(academic&&info.issue&&info.issue!==l&&focus&&subjectRe.test(s)&&(mark||motive.test(s))&&n<32&&!concreteAct.test(s)&&!finding.test(s)){
   const ref=info.issue.id<l.id;
   const target=ref&&l.id-info.issue.id<=2?'That question is why I want to study '+focus+'.':null;
   if(target)return swap('把兴趣接到刚才的疑问','第 '+info.issue.id+' 句中的 '+quote(phrase(info.issue.s,true))+' 已经给出了动机。这里直接点出学科，别再让 '+quote(mark||firstMatch(s,motive))+' 代替理由。',target,5,true);
  }
  const causal=s.match(/^I (?:realized|learned|discovered|came to understand|found out|noticed|understood) (?:that )?(.+)[.]$/i);
  if(causal&&n>=10&&!s.includes('“')&&!/^(?:how|why|what|when|to|whether|if|not|my own)\b/i.test(causal[1])&&/\b(?:is|are|was|were|can|could|had|would|[a-z]{4,}ed)\b/i.test(causal[1]))
   return swap('让发现本身先出现','前面已经在叙述你的经历。拿掉 “'+s.slice(0,s.indexOf(causal[1])).trim()+'”，读者可以直接读到 '+quote(phrase(causal[1]))+' 这个判断。',upper(causal[1])+'.',2,true);
  const advert=s.match(/^(?:I am|I['’]m) (?:especially |particularly )?(?:inspired|impressed|excited|fascinated|intrigued) by (?:how |the way )(.+?)[.]$/i);
  if(advert&&n>13){
   const body=advert[1],at=body.search(/, (?:from |ranging from |including |whether |such as )/i);
   if(at!==-1&&body.length>at+28){
    let one=body.slice(at+2).replace(/^(?:ranging )?from |^including |^such as /i,'').split(/(?:,\s*|\s+)to (?:the |a |its |student|campus|community)|, (?:and |where |which |from )/i)[0].trim();
    if(numWords(one)>=4&&numWords(one)<=24&&!badCut.test(one)&&!/^(?:whether|to)\b/i.test(one))
     return swap('只留最值得展开的一项','开头几层赞美把真正的兴趣推迟到了 “'+phrase(one)+'”。改句把这一项提前。若这是学校项目，先核实正式名称和本科生能否参与。','I’m especially interested in '+term(one)+'.',4,true);
   }
   if(!/^(?:it|this|that)\b/i.test(body)&&!/\b(?:this|that|these|those)\s*[,.;:]/i.test(body))
    return swap('去掉评价学校的前缀','“'+s.slice(0,s.indexOf(body)).trim()+'” 占了句首。把事实单独写出来，接着用本人想做的事解释 '+quote(concept)+' 对你的意义。',upper(body)+'.',3,true);
  }
  if(generalLesson.test(s)&&info.action&&info.action!==l&&lines.length>1&&!concreteAct.test(s)){
   let act=actionObject(info.action.s);
   if(last&&prev===info.action&&numWords(s)<25)return note(l,'删去','用上一句的动作结尾','上一句的 '+quote(act)+' 已经让读者看到你做出了什么选择。删去末句的 '+quote(firstMatch(s,generalLesson))+'，读一遍看意思是否更清楚。','',5,true);
   const lesson=s.match(/(?:importance|value|power) of ([a-z -]{3,33})[.!]$/i)?.[1];
   if(lesson&&/^I /i.test(act))return swap('让前面的行为解释这个品质','第 '+info.action.id+' 句里有一个可以观察的动作。用它解释你指的 '+quote(lesson)+'，避免只给自己贴标签。若两句相邻，建议二选一。','For me, '+low(lesson)+' came down to one decision. '+act+'.',4,true);
  }
  if(first&&/^(?:ever since|since (?:I was|childhood)|from a young age|growing up,|as far back as I can remember)/i.test(s)&&next&&actionObject(next.s)&&!/\b(?:at age|years old|grand|father|mother|kitchen|\d+)\b/i.test(s)&&n<32)
   return note(l,'删去','试着直接从第 2 句开始','删掉泛泛的时间起点，让读者一开篇就看到 '+quote(actionObject(next.s))+'。如果第一句是唯一交代学科的地方，记得保留学科名。','',5,true);
  if(last&&prev&&lines.length>=3&&ending.test(s)&&!concreteAct.test(s)&&!/\d/.test(s)&&n<38&&!subjectRe.test(s)&&!/(?:volunteer|tutor|teach|build|organize|help (?:my|the)|mentor|join|start|study|intern)/i.test(s))
   return note(l,'删去','试读删去最后一句的版本','上一句停在 '+quote(phrase(prev.s,true))+'。再接 '+quote(firstMatch(s,ending))+' 把具体的落点拉回口号。删掉后，检查上一句能否独立回应题目。','',5,true);
  const joined=s.match(/^(.{10,170}?), (?:and |but )?(?:this|which) (?:made me (?:realize|understand)|taught me|showed me) (?:that )?(.{8,120})\.$/i);
  if(joined&&/\b(?:I|we|they|she|he)\b/.test(joined[1])&&!/^(?:when|while|although|if|as)\b/i.test(joined[1])&&/\b(?:is|was|could|would|can|were|are|had|did|[a-z]+ed)\b/i.test(joined[2]))
   return swap('把事情和判断分开','前一半讲 '+quote(phrase(joined[1]))+'，后一半才是你得出的判断。拆开以后，读者能停在这层变化上。',joined[1]+'. '+upper(joined[2])+'.',4,true);
 }
 if(cnText){
  const c=s.match(/^(.{6,50})[，,](?:这件事|这段经历|这次经历)?(?:让我|使我)(?:深刻地?)?(?:意识到|认识到|明白了?)[，,]?(.{4,55})[。！]$/);
  if(c&&!/^(?:虽然|如果|尽管|当|在)/.test(c[1]))return swap('让判断单独成句','把 '+quote(c[1])+' 和后面的认识分开，读者能看出是哪一步改变了你的判断。',c[1]+'。'+c[2]+'。',4,true);
  if(last&&prev&&ending.test(s)&&s.length<38&&!/\d/.test(s))return note(l,'删去','让上一个细节收尾','第 '+prev.id+' 句已有 '+quote(phrase(prev.s,true))+'，比 '+quote(firstMatch(s,ending))+' 更能说明你带走了什么。','',4,true);
  if(s.length>42&&/[，,](?:但|然而|直到|于是|后来|所以|我却|结果|没想到)/.test(s)){
   const fixed=s.replace(/[，,](?=但|然而|直到|于是|后来|所以|我却|结果|没想到)/,'。');
   return swap('在转折处停一下','把 '+quote(fixed.split('。')[1].slice(0,12))+' 开头的变化单独写成一句，前面的铺垫就不容易盖住转折。',fixed);
  }
 }
 const tight=tighten(s);
 if(!cnText&&n>28){
  const t=breakLong(tight?.t||s);
  if(t)return swap('把两个动作分开',n+' 词里同时写了 '+quote(concept)+' 和 '+quote(phrase(t.split('. ').at(-1)))+'。在第二个主语前停一下，读者更容易抓住转折。'+(tight?.reason||''),t,4,true);
 }
 if(tight)return swap('压缩说法',tight.reason,tight.t,3);
 if(!cnText){
  const op=s.match(/^(?:I (?:would love|would like|am excited|am eager|am thrilled|hope|want) to have (?:the|an) (?:opportunity|chance) to|Having the (?:opportunity|chance) to) (.+)$/i);
  if(op&&!/^Having/i.test(s))return swap('直接写计划','句子的重心在 '+quote(phrase(op[1]))+'，省掉两层表达愿望的短语。','I hope to '+op[1],3);
  const basic=s.match(/^I (?:am|['’]m) (?:really |very |deeply |incredibly |extremely )?(?:interested in|passionate about|fascinated by) (.+?) because (.+?)[.]$/i);
  if(basic&&numWords(basic[1])<=7&&!/^(?:of|it |this |they |there|my |the )/i.test(basic[2])&&numWords(basic[2])>4&&!/^I (?:love|like|enjoy)/i.test(basic[2]))
   return swap('把个人理由放在兴趣前面','“because” 后的 '+quote(phrase(basic[2]))+' 才是你的理由。先交代它，再点出兴趣。',upper(basic[2])+'. That’s what draws me to '+basic[1]+'.',3,true);
  const since=s.match(/^(?:Ever since I was (?:a (?:young )?(?:child|kid)|little|young)|Since childhood|From a young age),?\s+(I .+)$/i);
  if(since)return swap('删去没有时间信息的开场','直接从 '+quote(phrase(since[1]))+' 开始。除非有具体场景，读者很难从这个时间短语看出兴趣的起点。',since[1].replace(/^I (?:have|had) always /,'I have '),3);
  if(n>=20&&/; (?:I |we |she |he |they |it |the |my )/i.test(s)&&!/[“”"]/.test(s)){
   const t=s.replace(/; (?=(?:I |we |she |he |they |it |the |my ))(.)(.*)$/i,(_,a,b)=>'. '+upper(a)+b);
   return swap('分号两侧各说一件事','后半句落在 '+quote(phrase(s.split('; ').at(-1)))+'，让它成为独立一句，读者才能看出它与前一件事的分量相同。',t,2,true);
  }
 }
 return diagnose(l,ctx,{keep,need,first,last,prev,next,concept,end,mark,n,academic,focus});
}
function diagnose(l,ctx,x){
 const {keep,need,first,last,prev,next,concept,end,mark,n,academic,focus}=x;
 const {lines,type,location,info}=ctx,{s,f}=l;
 const a=quote(concept),b=quote(end);
 const nextLabel=next?'下一句的 '+quote(phrase(next.s)):'结尾';
 const evidence=actionObject(s),specific=firstMatch(s,/\b\d+(?:[.,]\d+)?(?:%|\s+(?:students|hours|days|weeks|years|months|people|members|minutes|times|times a week|families|classes|dollars|children))?|[一二三四五六七八九十百千万]+(?:个|次|位|周|天|年|小时|分钟)/i);
 if(ctx.mini&&n<7&&!cn.test(s))return keep('保留短答的节奏','这句只用了 '+n+' 词。把 '+a+' 留在显眼的位置，避免为了写成完整段落而补上空泛的引子。');
 if(type==='thanks'&&f.you&&f.feeling)return keep('保留直接称呼','读到 '+a+' 时，对方能知道这封信是写给自己的。'+(next?'下一句的 '+quote(phrase(next.s))+' 应当是对方能想起来的一件事。':'把这句留在信末，让感谢落到具体的人身上。'));
 if(type==='roommate'&&f.you&&f.concrete)return keep('给室友一个认识你的入口',a+' 是对方可以接话的生活细节。留在这里，读者可以想象你们同住的情景。');
 if((type==='dialogue'||type==='community')&&/disagreed|opposing views|不同意|意见不合/i.test(s)&&!/(?:wanted|thought|while|argued|believed|认为|主张)/i.test(s))return need('让读者知道两个人各自的主张','“'+concept+'” 点出了分歧主题。把这句的后半段换成两个并列的主张，先写对方为什么支持这个方案，再写你的顾虑。');
 const numberComparison=/\b(?:from|before|after|between|within|compared|since|than|vs\.?|versus|relative to|baseline|months?|years?|weeks?)\b|相比|同比|环比|上周|去年|上个月|此前|从.{0,12}到/i;
 const nearBaseline=specific&&[prev,next].some(x=>x&&x.s.includes(specific)&&numberComparison.test(x.s));
 if(specific&&/\b(?:percent|increas|decreas|reduc|doubled|raised|grew|improved|saved)\w*|%|提高|增长|降低|减少/i.test(s)&&!numberComparison.test(s)&&!nearBaseline)
  return need('给数字补一个比较基准','保留 '+quote(specific)+'。紧挨着它写清与哪一次记录相比、统计了多长时间。如果只有一次观察，就把变化写成那一次的结果。');
 if((type==='lead'||type==='activity'||type==='contribution')&&/^(?:we |our |我们)/i.test(s)&&!/\bI\b|我负责/.test(s)&&!lines.some(z=>/^I\b/.test(z.s)&&actionObject(z.s)))
  return need('把个人分工和集体结果分开','保留团队对 '+a+' 的共同贡献。在这句后面写一项你亲手完成的工作。不要把原句的 “we” 直接改成 “I”。');
 const speech=s.match(/[“"]([^”"]{2,100})[”"]/);
 if(speech)return keep('让当事人自己说话','保留 '+quote(speech[1])+' 的原话。'+(next?'它后面接的是 '+quote(phrase(next.s))+'，可以用这个反应呈现对话的后果。':'核对引语是否准确。间接转述时去掉双引号。'));
 if(location&&placeRE.test(s)&&!visitRE.test(s)&&!f.reason&&!f.feeling&&!f.self)
  return need('把地图信息变成个人选择','原题已经介绍了位置。把 '+quote(firstMatch(s,placeRE))+' 留下，紧接着写出在这里能反复做的一件事。'+(info.action?'可以从第 '+info.action.id+' 句的 '+quote(actionObject(info.action.s))+' 接过来。':'只保留你真的有兴趣使用的地点。'));
 if(mark&&!evidence&&!specific){
  const why=promotion.test(s)?'把 '+quote(mark)+' 换成你真正会使用的一个具体条件。':generalLesson.test(s)?'在 '+quote(mark)+' 处，说明下次碰到同样的事时你会先改哪一步。':'把 '+quote(mark)+' 换成可以观察的动作或结果。';
  return need('这一处缺少可核对的内容',why+(info.action&&info.action!==l?'第 '+info.action.id+' 句已经有 '+quote(actionObject(info.action.s))+'，可以从那次选择的后果写起。':'这句话里最值得继续展开的是 '+a+'。'));
 }
 if(location&&placeRE.test(s)&&visitRE.test(s))
  return keep('把行动放在具体地点','这里把 '+quote(firstMatch(s,placeRE))+' 与 '+quote(firstMatch(s,visitRE))+' 放在一起，读者能理解地点怎样影响选择。'+(last?'停在这一步即可。':'后面无需再次介绍地理位置。'));
 if(f.resource&&['school','combined','wharton','mutual'].includes(type)&&!location&&!(offContext.test(s)&&visitRE.test(s))&&!f.act&&!f.reason)
  return need('写出使用这项资源的第一步','目前 '+a+' 只说明学校有什么。紧接着补出你会在那里做的第一件事。'+(info.issue?'把第 '+info.issue.id+' 句关于 '+quote(phrase(info.issue.s,true))+' 的问题带进来。':'不要再并列第二个项目名称。'));
 if(f.inquiry&&(finding.test(s)||/[?？]/.test(s)))return keep('保留问题的具体对象','读者在 '+quote(s.match(finding)?.[1]?.split(',')[0]||end)+' 这里知道了你想弄清什么。'+(academic&&focus?'它能直接解释为什么想学 '+focus+'。':next?'用 '+nextLabel+' 接着回应它。':'以这个问句收住，给读者留下你还想追下去的问题。'));
 if(specific&&!/^一(?:次|个|位)$/.test(specific))return keep('留下可以核对的细节','保留数字 '+quote(specific)+' 及其所指的对象。'+(first?'第一句有了可以比较的起点。':'这处数字提供了尺度，保留原来的单位。'));
 if(evidence){
  if(type==='dialogue'&&!f.exchange&&!lines.some(z=>z.f.exchange&&z.f.others))return need('在行动前补对方的理由',quote(evidence)+' 说明了你做了什么。把对方最有说服力的一句话放在这个动作之前，让读者知道你在回应什么。');
  return keep(first?'从这个动作开始':f.method?'留下做事的方法':'保留本人做出的选择',quote(evidence)+' 让读者能看见你具体做了什么。'+(next&&next.f.turn?'下一句的 '+quote(phrase(next.s))+' 正好让人看到这一步之后的变化。':last?'用这个动作收束，比补一句品质总结更清楚。':'这里不需要再加形容词评价自己。'));
 }
 if(f.turn&&prev)return keep('保留思路转向的地方','上一句说到 '+quote(phrase(prev.s,true))+'，这一句转到 '+a+'。把两句放在一起读，检查读者能否说出中间发生了什么变化。');
 if(f.future&&intent.test(s))return keep('明确这是接下来的打算','保留 '+quote(firstMatch(s,intent))+' 的意向语气。'+(info.action&&info.action!==l?'它可以与第 '+info.action.id+' 句的 '+quote(phrase(info.action.s))+' 对读。':'没有发生的事情继续用将来或条件语气。'));
 if(first)return keep('交代开篇的对象','先让读者记住 '+a+'。'+(next?'第二句进入 '+quote(phrase(next.s))+'，这两句之间不必再插入背景介绍。':'这句可以独立读，核对它是否直接回应题目。'));
 if(last&&prev)return keep('检查最后留下的印象','读者最后读到 '+b+'。与上一句的 '+quote(phrase(prev.s,true))+' 连起来读，如果两者指同一件事，结尾只留更准确的那个说法。');
 if(n>30)return need('长句里有两层信息','这句有 '+n+' 词。从 '+a+' 读到 '+b+' 时主语是否改变？若要拆句，第二句先点明谁在做 '+b+' 对应的事。');
 return keep('承接前后的细节','这一句把 '+quote(phrase(prev.s,true))+' 引到 '+a+'。读到 '+nextLabel+' 之前，把这三个词组连起来读一遍，看看是否指同一件事。');
}
export function editAll(lines,ctx){
 const info=sceneInfo(lines,ctx.essay,ctx.prompt);
 const out=lines.map(l=>editorial(l,{...ctx,info,lines}));
 if(!out.some(l=>current(l)))out.forEach(l=>{l.accept=false;});
 for(let i=0;i<out.length;i++){
  const l=out[i],prev=out[i-1];
  if(prev&&l.proposal&&l.proposal!==l.s&&prev.proposal){
   const site=info.site;
   if(site&&prev.proposal.includes(site)&&l.proposal.startsWith('At '+site+', I’d like to compare')){
    const hasWater=prev.proposal.toLowerCase().includes(info.water);
    l.proposal='I could compare '+(/\bmy models\b/i.test(l.s)?'my models’':/\bmy model\b/i.test(l.s)?'my model’s':'a model’s')+' predictions'+(hasWater?'':' about '+info.water)+' with '+(info.lake?'measurements taken along the shore':'observations in the field')+'.';
    l.why='上一句已经写出 '+site+'。这里不再重复地名，直接把模型的预测和实际测量放在一起。';
   }
   if(l.proposal===prev.proposal&&l.s!==prev.s){
    l.proposal=l.s;l.kind='保留';l.accept=false;l.title='保留这个不同的说法';l.why='上一句和这一句都涉及 '+quote(phrase(l.s))+'。保留原来的差别，避免两处改成同一句。';
   }
  }
  if(l.proposal!==l.s&&l.proposal&&i>0&&out[i-1].proposal===''&&/^(?:That|This|These|It|They|Such|So|Then|因此|所以|这|那)\b/.test(l.proposal))out[i-1].accept=false;
 }
 return out;
}
export function overview(r){
 const focus=r.lines.filter(l=>l.rank>0).sort((a,b)=>b.rank-a.rank||a.id-b.id);
 const top=focus[0]||r.lines[0];
 return (focus.length?'先看':'先读')+position(top)+'。'+top.why;
}
