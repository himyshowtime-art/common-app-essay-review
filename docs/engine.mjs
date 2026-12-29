import {collaborationTopic} from './guidance.mjs?v=19';
import {splitDraft,isLocation,isNW,placeRE,visitRE,genericRE,editAll,overview,phrase,position} from './editor.mjs?v=7';
import db from './data.mjs?v=13';
export const han=s=>(s.match(/[\u3400-\u9fff]/g)||[]).length;
export const words=s=>(s.match(/[\p{L}\p{N}]+(?:[’'‐‑-][\p{L}\p{N}]+)*/gu)||[]).filter(w=>!han(w)).length;
export function limits(q){
 const c=/characters?|字符/i.test(q),u=c?'characters':'words',x=q.replace(/(\d),(\d{3})/g,'$1$2');
 const named=x.match(/\b(one|two|three|four|five)[ -](?:words?|adjectives?)\b/i);
 if(!c&&named&&!/\d+\s*words?/i.test(x))return {unit:u,max:['','one','two','three','four','five'].indexOf(named[1].toLowerCase())};
 const pat=c?'(?:characters?|字符)':'(?:words?|词|字)';
 const m=r=>x.match(new RegExp(r,'i'));
 let b=m('(\\d+)\\s*(?:to|[-–—~至])\\s*(\\d+)\\s*'+pat);
 if(b)return {unit:u,min:+b[1],max:+b[2]};
 let n=m('(?:fewer than|less than|少于|低于)\\s*(\\d+)\\s*'+pat);
 if(n&&!/no (?:fewer|less) than/i.test(x))return {unit:u,max:+n[1]-1};
 let t=m('(?:approximately|around|about|约)\\s*(\\d+)\\s*'+pat);
 if(t&&!/maximum|最多|上限|limit|or fewer/i.test(x))return {unit:u,target:+t[1]};
 let min=m('(?:minimum(?: of)?|at least|至少|最少|min)\\s*:?\\s*(\\d+)');
 let cap=m('(?:maximum(?: of)?|no more than|up to|最多|上限|max|limit)\\s*:?\\s*(\\d+)')||m('(\\d+)\\s*[- ]?'+pat);
 return {unit:u,min:+min?.[1]||0,max:min&&min[1]===cap?.[1]?0:+cap?.[1]||0};
}
export function inferType(essay=''){
 const t=essay.trim();
 if(!t)return 'other';
 if(/(?:dear|hey|hi)\s+(?:future |my )?(?:roomie|roommate)|未来的室友|亲爱的室友/iu.test(t))return 'roommate';
 if(/^(?:dear|亲爱的|敬爱的)/iu.test(t)&&/thank|grateful|gratitude|感激|感谢|谢谢/iu.test(t))return 'thanks';
 if(/(?:we |I |they )?disagreed|different sides|opposing view|our argument|意见不合|持不同观点|我们争论|发生分歧/iu.test(t)&&/listen|said|ask|realiz|suggest|argu|discuss|told|听|问|说|理解|反思/iu.test(t))return 'dialogue';
 if(/\b(?:open curriculum)\b|开放课程/iu.test(t)&&/Brown|布朗/.test(t))return 'learning';
 const field=/(?:major(?:ing)? in|why I (?:study|chose)|(?:pursue|study) (?:a degree in )?(?:math|biology|physics|chemistry|engineering|economics|computer|data science|linguistics|sociology|anthropology|medicine|art history|psychology|political|history|philosophy|literature|music|statistics|business|neuroscience)|选择.{1,10}专业|攻读|想学(?:习)?.{0,6}(?:科学|工程|数学|学|文学|历史)|希望学习)/iu.test(t);
 const resource=/\b(?:seminar|professor|lab|laboratory|cooperative|program|curriculum|studio|courses?|clubs?|residential college|[A-Z]{2,7}[- ]?\d{3})\b|课程|教授|社团|研讨课|实验室|双学位|培养项目|校园生活/iu.test(t);
 const school=/\b(?:[A-Z][a-zA-Z]+ (?:University|College)|your (?:college|campus|university|school)|[Aa]t [A-Z][A-Za-z]+,|[A-Z][A-Za-z]+['’]s (?:[A-Z]|program|campus|curriculum))|贵校|这所大学|大学的|学校的|入学后/u.test(t)||Object.values(db.schools).some(c=>c.name.split(' · ').some(n=>n.length>=3&&t.includes(n)));
 const plan=/\b(?:I(?:['’]d|['’]ll| plan| want| will| hope| could| would)|draws? me|excites me|I am drawn|opportunity)\b|我想|希望|将|期待|计划|想参加|我会|吸引我/iu.test(t);
 if((school&&plan&&resource)||(/\b(?:your (?:research|lab|program|courses?|faculty|curriculum|clubs?)|at [A-Z][a-zA-Z]+,? I (?:plan|hope|could|would)|(?:[A-Z]{2,7}[- ]?\d{2,4}).{1,70}(?:lab|seminar|courses?|research))\b|贵校|你校|大学的/iu.test(t)&&resource))return field?'combined':'school';
 if(field)return 'major';
 if(collaborationTopic(t))return 'teamwork';
 if(/\b(?:I (?:failed|struggled|fell short)|my first attempt|I couldn.t .{2,40} at first)\b|第一次.{0,10}(?:失败|没成功)|我失败/iu.test(t)&&/again|instead|tried|second|重来|第二次|后来/iu.test(t))return 'challenge';
 if(/\b(?:teammate|partners?|my team|we worked together|our team)\b|队友|组员|我的搭档|我们小组/iu.test(t)&&/\b(?:suggested|proposed|changed|revised|we decided|I asked|listened)\b|建议|提出|商量|一起改/iu.test(t))return 'teamwork';
 if(/\b(?:my shift|part.time job|worked at|after my shift|family business|babysat|family responsibilities|my job at)\b|兼职|照顾弟弟|照顾妹妹|每次下班|家里的店/iu.test(t))return 'activity';
 if(/\b(?:I wondered why|I kept wondering|I was curious|what fascinated me|I was puzzled)\b|一直好奇|让我好奇|我想弄清/iu.test(t))return 'idea';
 if(/\b(?:my community|our community|belonging|sense of belonging)\b|归属感|我的社群|我们社区/iu.test(t))return 'community';
 if(/\b(?:gives? me joy|brings? me joy|my happiest|my favorite part of)\b|最开心|快乐的事/iu.test(t))return 'joy';
 if(t.length<=100&&words(t)+han(t)/2<10)return 'short';
 return 'other';
}
export function detect(q){
 if(/why (?:school|us|college).{0,24}(?:major|field)|why (?:this |your )?major.{0,32}(?:school|university|college|why us)|选校.{0,10}专业|专业.{0,10}选校/iu.test(q))return 'combined';
 if(/(?:ideal classmates or collaborators|dream up an undergraduate|设计一门课)/iu.test(q))return 'project';
 if(/(?:in|using) (?:one|two|three|four|five|[1-5]) (?:words?|adjectives?)\b|用[一二三四五两12345]个词/iu.test(q))return 'short';
 if(/(?:disagree|dispute|conflicting views|difference of opinion|分歧|不同意)/iu.test(q))return 'dialogue';
 if(/\b(?:our (?:courses|curriculum|programs)|courses?,? (?:professors|research)|why (?:us|school|college)).{0,80}(?:interests|study|major|field)|学什么.{0,12}学校/iu.test(q))return 'combined';
 if(/(?:what|which|who).{0,50}(?:collaborators|teammates?|work with|collaborate with)|希望.{0,12}(?:谁|什么样的人).{0,9}合作/iu.test(q))return 'project';
 if(/\b(?:teamwork|collaborat(?:ed|e|ion|ing|ive)|worked (?:together|with others|as a team)|work (?:with a team|as a team)|team effort|member of a team|ideal teammate)\b|团队合作|协作|与.{1,6}合作|合作经历|一起完成/iu.test(q)&&!/leadership|led a team|领导|带队/iu.test(q))return 'teamwork';
 if(/\b(?:leadership|led a|took the lead|led your|guided others|took initiative)\b|带领|领导力|领导团队|带队/iu.test(q))return 'lead';
 if(/\b(?:challenge(?:s|d)?|failure|failed|mistake you|overcame|setbacks?)\b|失败|犯错|受挫/iu.test(q)&&!/intellectual challenge|most (?:significant|important) challenge.{0,36}society|global challenge|challenge (?:our|the) world/iu.test(q))return 'challenge';
 if(/\b(?:employment|work experience|a job|part.time job|family responsibilit\w*|extracurricular|activity outside|job you hold)\b|工作经历|兼职|家庭责任|课外活动/iu.test(q))return 'activity';
 if(/(?:have you pursued|explored|pursued|delved into).{0,50}(?:academic|interest|curiosity)|持续探索|如何追求.{0,6}兴趣/iu.test(q))return 'inquiry';
 if(/\b(?:academic interest|intellectual curiosity|topic or idea|excited about learning|idea or experience.{0,45}learning|curious about)\b|学术兴趣|学术好奇心|对什么好奇/iu.test(q)&&!/\b(?:at [A-Z]|our (?:courses|curriculum|college)|chosen major)|选修|贵校|为什么选.{0,6}专业/u.test(q))return 'idea';
 if(/\b(?:personal (?:trait|quality|characteristic)|what makes you (?:different|unique)|who (?:has )?(?:influenced|inspired|shaped) you|person who (?:influenced|inspires|shaped)|influence on (?:you|your life)|something (?:unique|distinctive) about you)\b|个人特质|你的个性|与众不同|影响最大的人|对你影响最深/iu.test(q)&&!/contribut|community|roommate|室友|贡献|社群|in (?:three|[1-5]) words/i.test(q))return 'personal';
 if(/for (?:fun|pleasure)|just for the joy|纯粹为了(?:开心|好玩)/iu.test(q))return 'joy';
 if(/add (?:another|a fourth|one more) .?be\b|what .?be.? would|第四个.{0,3}be|增加一个.{0,3}be/iu.test(q))return 'principle';
 if(/\b(?:who (?:do you|would you) (?:most )?admire|short answer|describe yourself briefly)\b|最欣赏谁|简短问答/iu.test(q))return 'short';
 if(/creative (?:process|side)|express your creativity|创作过程|创造力/iu.test(q))return 'creative';
 if(/(?:what is your impression of|why (?:are you (?:drawn|applying) to|you chose)|good match for your (?:goals|values)|why (?:duke|brown|penn|yale|dartmouth|cornell)\??$)/iu.test(q))return 'school';
 if(/(?:dream up an undergraduate|teach a class on any|ideal classmates or collaborators|设计一门课)/iu.test(q))return 'project';
 if(/(?:bridge builders|differing perspectives|across divides|different backgrounds or perspectives)/iu.test(q))return 'dialogue';
 if(/(?:communities, networks, or student groups|groups you see yourself connecting)/iu.test(q))return 'school';
 if(/(?:engineering at [A-Z].*programs offered|your (?:academic )?interests.*programs? (?:at|offered)|aspects of .+ curriculum.*interests)/i.test(q))return 'combined';
 const match=r=>r.test(q);
 if(isLocation(q))return 'school';
 if(match(/\b(?:in |list |choose |which |what |give us )?(?:one|two|three|four|five|[1-5]) (?:words?|adjectives?)\b|用[一二三四五两12345]个词|三个词|short takes?\b/i))return 'short';
 if(match(/^why (?:major|this field)\b/i)&&!match(/\bat \w|school|university|college|学校/i))return 'major';
 if(match(/why (?:school|college|us)\b|^为什么.{0,4}(?:选校|这所学校)/i)&&!match(/major|study|专业|学科/i))return 'school';
 if(match(/^(?:why (?:this |our )?(?:school|college|university|us)\b|why (?:do|would) you (?:want to |like to )?(?:attend|join|choose|apply to)\b|为什么(?:选择|申请).{1,18}(?:学校|学院|大学))/i)&&!match(/why (?:this |your )?major|why (?:you )?(?:want to )?study|为何选.{0,4}专业/i))return 'school';
 if(match(/roommate|室友/i))return 'roommate';
 if(match(/thank.{0,3}you|note of gratitude|感谢/i))return 'thanks';
 if(match(/opposing|disagree|across differences|difference of opinion|different viewpoint|分歧|不同观点/i))return 'dialogue';
 if(match(/non.negotiable|不可妥协/i))return 'principle';
 if(match(/\bjoy\b|happiness|快乐|开心/i))return 'joy';
 if(match(/what.*teach a class|dream up|开设一门/i))return 'project';
 if(match(/open curriculum|successful college experience|开放课程/i))return 'learning';
 if(match(/challenge.{0,23}society|global challenge|社会议题/i))return 'issue';
 if(match(/challenge you|difficult|adversity|obstacle|setback|困难|挑战|挫折/i))return 'challenge';
 if(match(/community|communities|社群|社区/i)){
  if(match(/(?:shape|influence) your perspective|how .*shape .* shape|learn from and contribute|双向/i))return 'mutual';
  if(match(/bring|contribut|enrich|engag|贡献|带来/i))return 'contribution';
  return 'community';
 }
 if(match(/contribut|贡献/i))return 'contribution';
 if(match(/leadership|\bled a\b|领导力/i))return 'lead';
 if(match(/extracurricular|activity|responsibilit|课外|活动/i))return 'activity';
 if(match(/intellectual|topic or idea|excited about learning|学术想法|好奇/i)&&!match(/\bat [A-Z]|our curriculum/))return 'idea';
 if(match(/future goals|career goals|hope to use|职业目标/i))return 'goals';
 if(match(/major|study|academic area|field of|discipline|academi[c]|engineering|专业|学科/i)){
  if(match(/\bat [A-Z]|our (?:college|university|program)|programs offered|and why (?:this|[A-Z])|\bat our|\bat (?:this|your) (?:school|college|university)|在.{1,10}(?:探索|学习)|这所学校/))return 'combined';
  return 'major';
 }
 if(match(/background|identity|raised|growing up|成长|身份/i))return 'identity';
 if(match(/why (?:us|this|our)|good fit|attend|university|college|选校|这所学校|为什么.{0,12}大学|为什么选择/i))return 'school';
 if(match(/^(?:why\b|为什么)/i)&&Object.values(db.schools).some(c=>[...c.name.split(' · '),...c.alias.split(',')].some(v=>v.length>=2&&q.toLowerCase().includes(v.toLowerCase()))))return 'school';
 if(match(/short take|characters|列出|list (?:five|the|a)/i))return 'short';
 return 'other';
}
const patterns={
 self:/\b(i|i'm|my|mine|me|we|our|i’d|i’ve)\b|我/i,
 act:/\b(?:I|we|my team and I)\s+(?:\w+ )?(?:made|built|took|chose|began|started|read|wrote|tried|kept|taught|ran|cut|told|gave|left|drew|found|sent|set|met|changed|put|asked|led|saw|did|spent|created|[a-z]{4,}ed)\b|我.{0,12}(?:做|把|写|帮|选|试|改|发现|开始|决定|问|记录|组织|读|跟随|弹|学)/i,
 concrete:/\d|["“”]|(?:\b(?:on|in|at|during|after|before) (?:my|our|the|a|[A-Z])|\b(?:week|minute|night|desk|morning|afternoon|room|day|kitchen|class|bus|school|library|brother|sister|mother|grandma|coach|friend|first|last|student|table|lab)\b)|小时|那天|那次|分钟|一次|家里|同学|妈妈|爸爸|老师|朋友|课堂|实验室|比赛|放学|图书馆|钢琴/i,
 reason:/\bbecause\b|\bsince\b|reason|drew me|draws me|led me|that.s why|why i|made me|so (?:i|we)|what i love|want to|motivated|interested|curious|fascinat|compell|因为|原因|之所以|吸引|好奇|于是|让我|所以|想要|希望/i,
 turn:/\b(?:but|yet|however|until|instead|despite|rather|although|while|still|unlike|actually|why|whether)\b|realiz|learned|wonder|surpris|mistak|assum|differen|changed|question|expected|couldn.t|no longer|反而|却|不过|直到|但|发现|意识|原以为|原来|不再|思考|理解|明白|不同|为什么|改变|反思/i,
 inquiry:/[?？]|\b(?:how|what if|why|whether|question|problem|wonder|curious|difference|unknown|uncertainty|puzzle|explain)\b|investigat|为什么|如何|怎样|问题|好奇|研究|不确定|究竟|能否|是否/i,
 method:/analy[zs]|compar|hypothes|algorithm|measur|design|estimat|bias|calculat|column|sample|observ|experiment|simulat|theor|evidence|interview|archiv|test(?:ed|ing)?\b|model|prototype|draft|translat|trial|code|programming|narrat|interpret|experiment|document|survey|proof|record|practic|revision|rhythm|数据|模型|观察|统计|测量|方案|方法|比较|对比|实验|推理|分析|记录|采访|档案|设计|测试|算法|研究|节奏|叙述|推导/i,
 field:/\b(?:major|study|studying|academic|field|college|languag\w*|humanities|history|literature|engineering|math\w*|art|design|physics|music|computer|science|policy|finance|business|health|law|medicine|philosophy|\w+(?:ology|nomics|istics|istry|atics))\b|专业|想学|科学|工程|数学|物理|文学|经济|生物|化学|音乐|历史|艺术|商科|计算机|统计/i,
 future:/\b(?:will|plan|intend|hope|aspire|aim|wish|want|would|next|future|pursue|goal|imagine|dream|i.ll|i.d)\b|想要|未来|打算|将|希望|计划|想学|继续|下一|想在|期待/i,
 resource:/\b(?:seminar|studio|courses?|campus|curriculum|curricula|lab|laboratory|research group|program|clubs?|centers?|professor|practicum|workshop|residential|internship|library|institute|society|community|department|project|classes|college)\b|课程|社团|社群|实验室|教授|学院|校园|项目|研究所|社区|中心|图书馆/i,
 others:/\b(?:friends?|her|she|he|him|they|their|them|us|we|team|family|mother|brother|sister|dad|parents?|teacher|coach|club|classmates?|people|community|everyone|together|students?|others|members?|someone|roommates?)\b|同伴|同学|团队|家人|大家|老师|父亲|母亲|他|她|我们|对方|社群|社区|孩子/i,
 exchange:/ask|said|discuss|listen|explain|collaborat|reply|replied|answer|argu|disagree|shared|debate|negotiat|talk|invited|respond|suggest|spoke|told|showed|conversation|问|说|听|讨论|分歧|回应|商量|沟通|解释|合作|一起|交流|分享|建议/i,
 give:/\b(?:help|support|offer|contribute|bring|organize|create|share|teach|invite|build|join|start|host|work with|mentor)\w*\b|贡献|带来|创建|帮助|合作|加入|组织|邀请|支持|分享|参与/i,
 trouble:/\b(?:failed|hard|difficult|challenge|risk|cost|fear|problem|struggle\w*|lack|limited|without|couldn.t|unable|wrong|stuck|mistake|lost|no|never|too|unable|conflict|disagree\w*)\b|困难|挑战|没有|失败|不够|担心|无法|代价|缺少|限制|冲突|难以|分歧/i,
 effect:/\b(?:after|since|finally|now|became|result|changed|more|fewer|less|improved|from .{1,24} to|by then|began|different)\b|结果|后来|终于|这次|变化|改变|变得|从此|现在|第一次|减少|增加/i,
 feeling:/\b(?:joy|love|like|excite\w*|laugh\w*|favorite|enjoy\w*|happ\w*|smil\w*|delight\w*|fun|miss|care|remember|proud|grateful|thank\w*|comfort)\b|喜欢|热爱|欣喜|兴奋|快乐|开心|享受|感谢|难忘|笑|放松|在意/i,
 you:/\b(?:you|your|yours|dear|hi|hey|roommate|thanks)\b|你|您|亲爱的|谢谢|室友/i,
 value:/\b(?:believe|value|matter\w*|important|essential|should|prefer|priority|care|justice|rights|fair|need|non.negotiable|choice)\b|认为|重要|意义|希望|不可|应该|关心|在乎|坚持|选择/i,
 vague:/world.class|prestigious|cutting.edge|ever since i was|from a young age|renowned|top.ranked|endless possibilities|make (?:a difference|the world a better place)|passion for|love working with numbers|always (?:wanted|dreamed|loved)|better decisions for|改变世界|顶尖|久负盛名|世界一流|从小就|受益匪浅|开阔眼界|充满热情/i
};
const signals={detail:'concrete',agency:'act',thinking:'turn',voice:'self concrete',motive:'reason self',puzzle:'inquiry field',explore:'act method',method:'method field',choice:'field reason',scope:'turn trouble',next:'future inquiry',goal:'future value',bridge:'future method',resource:'resource school',use:'resource future',fit:'self resource reason',belong:'others self',give:'give future',receive:'others turn',effect:'effect concrete',perspective:'others reason',exchange:'others exchange',stakes:'trouble concrete',adapt:'act turn',craft:'act method',context:'others concrete',joy:'feeling concrete',recipient:'you',thanks:'feeling you',room:'you concrete',spark:'concrete self',judgment:'value reason'};
const titles={act:'自己的行动',self:'第一人称视角',concrete:'情境细节',reason:'动机解释',turn:'前后思考',inquiry:'追问',method:'方法或尝试',field:'学科方向',future:'未来计划',resource:'学校资源',school:'目标学校',others:'相关人物',exchange:'对话互动',give:'参与方式',trouble:'具体困难',effect:'变化结果',feeling:'感受',you:'直接称呼',value:'判断或价值',link:'主题延续',topic:'题面关联'};
const core={personal:'self concrete',teamwork:'others act exchange',major:'field reason',combined:'field reason resource future',idea:'inquiry reason',school:'resource self',dialogue:'others exchange turn',mutual:'others give turn',community:'others self',thanks:'you feeling',roommate:'you concrete',contribution:'self give',activity:'act self',creative:'act method',joy:'feeling concrete',challenge:'trouble act',identity:'self concrete',lead:'act others',issue:'value reason',goals:'future field',inquiry:'inquiry method future',project:'future method',wharton:'value resource',principle:'value self',experience:'act field',learning:'self future',extended:'turn reason',short:'topic',other:'self topic'};
const token=s=>[...new Set((s.toLowerCase().match(/[a-z]{4,}|[\u3400-\u9fff]{2}/gu)||[]).filter(x=>!(/^(?:this|that|then|with|from|have|about|which|into|your|what|will|just|they|them|there|their|when|essay|would|like|some|were|more|because|very|only|could|also|even|been|make|after|please|words|describe|tell|college|为什么|我们|自己|这个|文书)$/i).test(x)))];
const round=n=>Math.round(n*100)/100;
export function geoQuestion(q,school,preset){
 return (school==='northwestern'&&preset==='location')||isLocation(q);
}
export function geoLimit(q,school,preset){
 return geoQuestion(q,school,preset)&&(school==='northwestern'||(!school&&isNW(q)))?db.schools.northwestern.prompts.location.max:0;
}
const geoProfile={name:'Why Location · 地理位置',guide:'选一个确实吸引你的地点，解释距离、环境或周边资源怎样影响你的选择。题目没有要求未来贡献。',weights:{answer:22,place:20,personal:24,access:16,voice:10,economy:8}};
const geoCriteria={place:{name:'地点细节'},personal:{name:'个人吸引力'},access:{name:'位置与选择'}};
const geoSignal={place:'place',personal:'reason self',access:'place visit'};
const geoTitle={place:'具体地点',visit:'实际活动'};
function citeLine(l){return position(l)+'「'+phrase(l.s)+'」';}

export function review(input,{dimensions=false}={}){
 const q=(input.prompt||'').trim(),essay=(input.essay||'').trim(),campus=db.schools[input.school],preset=campus?.prompts[input.preset];
 if(!essay)throw Error('请填写文书正文。');
 const location=geoQuestion(q,input.school,input.preset)||(!q&&!input.preset&&!input.type&&/(?:this location|campus location|lakefront|this setting|地理位置|临湖|湖畔)/iu.test(essay)&&placeRE.test(essay)),knownCap=geoLimit(q,input.school,input.preset);
 const type=location?'school':preset?.type||input.type||(q?detect(q):inferType(essay)),profile=location?geoProfile:db.profiles[type],lim=limits(q);
 const unit=input.unit||lim.unit||'words',chars=Array.from(essay).length,zh=han(essay)>chars*.22,w=words(essay),n=unit==='characters'?chars:zh?null:w;
 const max=input.manual?+input.max||0:+input.max||lim.max||knownCap||0,min=input.manual?0:+input.min||lim.min||0,mini=type==='short'||(max>0&&max<=(unit==='characters'?400:75));
 if(!/[\p{L}\p{N}]/u.test(essay)||(!!q&&!mini&&w+han(essay)/2<10))throw Error('正文太短，请补充完整的文书。极短答可在题目中注明要求的词数。');
 if(essay===q)throw Error('题目和正文相同，请检查上传的文件。');
 if(max&&min&&max<min)throw Error('上限小于题目规定的下限，请核对。');
 const warnings=[];
 const inferred=!q&&!preset&&!input.type;
 if(!q&&!preset)warnings.push((inferred&&type!=='other'?'按正文推测为「'+profile.name+'」。':'')+'未提供原题，按文章本身评估，不判断漏答。'+(!max&&!min?'未设篇幅限制。':''));
 if(location&&((preset&&input.preset!=='location')||(input.type&&input.type!=='school')))warnings.push('题面问的是地理位置，本次按地点与个人选择评阅。请核对所选校本题。');
 if(knownCap&&unit==='words'&&max>knownCap)warnings.push('西北大学地理位置题通常要求少于 200 词，当前上限为 '+max+' 词。'+(n>knownCap?'按 199 词计算，原稿多出 '+(n-knownCap)+' 词。':'')+'请核对申请页面。');
 const label=unit==='characters'?'字符':'词';
 if(!mini&&w+han(essay)/2<35)warnings.push('现有篇幅很短，内容判断仅供参考。');
 if(n===null)warnings.push('中文初稿暂不按英文词数扣分，译成英文后请复核。');
 else if(max&&n>max)warnings.push('超出上限 '+(n-max)+' '+label+'。先删重复信息，保留能说明判断的片段。');
 else if(min&&n<min)warnings.push('距离下限还差 '+(min-n)+' '+label+'。');
 if(lim.max&&max&&lim.max!==max)warnings.push('填写的上限与原题中识别到的上限不同，请以网申为准。');
 if(/\[(?:school|name|insert.*?|major)\]|待补充|待填写/i.test(essay))warnings.push('正文疑似有未替换的占位符。');
 const paras=essay.split(/\n+/).map(x=>x.trim()).filter(Boolean),parts=splitDraft(paras);
 if(!parts.length||parts.length>260||paras.length>160)throw Error('请每次只提交一篇小文书，避免粘贴大量断行。');
 const keys=token(q),times=new Map();
 for(const l of parts){l.words=token(l.s);for(const t of l.words)times.set(t,(times.get(t)||0)+1);}
 if(!mini&&!zh&&w>22&&times.size<4)throw Error('缺少可分析的有效正文，请检查重复或无关字符。');
 const names=campus?[...campus.name.split(' · '),...campus.alias.split(','),input.school].filter(v=>v.length>=3):[];
 for(const l of parts){
  let f=l.f={};for(const [k,re] of Object.entries(patterns))f[k]=re.test(l.s);
  f.vague=f.vague||genericRE.test(l.s);
  f.place=placeRE.test(l.s);f.visit=visitRE.test(l.s);
  if(location){
   f.reason=f.reason||f.feeling||/\b(?:appeals?|drawn|fascinat\w*|could|opportunity|would|matters?|want|let me|can|like to|interests?|hope|luck|back|again)\b|希望|能|方便|喜欢|吸引|想/i.test(l.s);
   f.concrete=f.concrete||f.place;
  }
  f.school=names.some(x=>l.s.toLowerCase().includes(x.toLowerCase()))||(!campus&&/\bat [A-Z]|your (?:college|university)|贵校/.test(l.s));
  f.link=l.words.some(x=>times.get(x)>1);f.topic=l.words.some(x=>keys.includes(x));l.val=+f.concrete*3+2*f.act+2*f.turn+f.inquiry+f.method+f.self+f.link-4*f.vague;
 }
 const weak=parts.find(x=>x.f.vague),longest=parts.reduce((a,b)=>a.s.length>=b.s.length?a:b),long=zh?longest.s.length>70:words(longest.s)>36;
 const repeats=parts.filter((x,i)=>i&&parts.slice(0,i).some(a=>a.s===x.s));
 const required=(location?'place reason self':core[type]||core.other).split(' ');
 const best=(ks,omit=new Set())=>parts.slice().sort((a,b)=>(Number(omit.has(a))-Number(omit.has(b)))*200+(ks.filter(x=>b.f[x]).length-ks.filter(x=>a.f[x]).length)*30+b.val-a.val)[0];
 const count=k=>parts.filter(l=>l.f[k]).length;
 let weights={...profile.weights};
 if(mini&&type!=='short'){
  const top=Object.entries(weights).filter(([k])=>!['answer','voice','economy'].includes(k)).sort((a,b)=>b[1]-a[1]).slice(0,3);
  weights={answer:28,voice:12,economy:15};let sum=top.reduce((n,k)=>n+k[1],0),left=45;top.forEach(([k,v],i)=>{let a=i===2?left:Math.round(v*45/sum);weights[k]=a;left-=a;});
 }
 const clip=l=>({p:l.p,quote:l.s,line:l.id});
 const metrics=Object.entries(weights).map(([key,weight])=>{
  const d=geoCriteria[key]||db.criteria[key],ks=key==='answer'?required:key==='focus'?['link','turn']:key==='economy'?[]:(geoSignal[key]||signals[key]).split(' ');
  const hits=ks.filter(k=>count(k)),missing=ks.filter(k=>!count(k)),e=best(ks);
  const close=ks.every(k=>e.f[k]),some=hits.length>0;
  let rate=!some?40:missing.length?(hits.length/ks.length<.5?50:65):close?((e.val>=4||mini)?90:80):78;
  const label=k=>titles[k]||geoTitle[k];
  let reason='';
  if(missing.length)reason=(some?citeLine(e)+' 找到了'+hits.filter(k=>e.f[k]).map(label).join('、')+'。':'')+'全文还没明确写出'+missing.map(label).join('、')+'。';
  else if(!close){
   const x=parts.find(t=>ks.some(k=>!e.f[k]&&t.f[k]));
   reason=citeLine(e)+' 与 '+citeLine(x)+' 分别提供了'+hits.map(label).join('、')+'。两处的联系需要读者推断。';
  }else reason=citeLine(e)+' 写到了'+hits.map(label).join('、')+'。';
  let anchor=e;
  if(key==='answer'&&type==='short'){rate=80;reason='短答需人工核对问题、数量和指定形式。'}
  if(key==='economy'){rate=Math.max(40,95-15*!!weak-15*!!repeats.length-10*long-15*!!(max&&n>max));anchor=weak||repeats[0]||longest;reason=[weak?'有泛化表达。':'',repeats.length?'有重复句。':'',long?'有较长句。':''].join('')||'未标出明显重复或过长的句子。';}
  if(key==='focus'&&parts.length===1){rate=75;reason='单句只检查是否集中回应题目。';}
  if(weak&&['choice','fit','motive','voice','personal'].includes(key)){rate=Math.min(rate,70);reason+=position(weak)+' 的 “'+(weak.s.match(genericRE)?.[0]||phrase(weak.s))+'” 容易套用到别处。';}
  if(!mini&&parts.length<3&&rate>70&&key!=='economy')rate-=12;
  if(repeats.length&&['focus','voice','thinking'].includes(key)){rate=Math.min(rate,60);reason+='有重复句，请检查是否推进了同一个问题。';}
  if(key==='resource'&&!count('school')&&!campus){rate=count('resource')?74:40;reason='未指定学校，请核对资源名称和适用资格。';}
  if(!some&&key!=='economy'&&key!=='answer'&&key!=='focus')rate=Math.min(rate,30);
  if(location&&key==='access'&&count('place')&&!count('visit'))reason+='如果你写的是环境本身对你的感受，也可以保留这种写法。';
  return {key,name:d.name,weight,rate,points:round(weight*rate/100),reason,...clip(anchor)};
 });
 const score=Math.round(round(metrics.reduce((n,m)=>n+m.points,0)));
 const lines=dimensions?parts:editAll(parts,{type,location,mini,essay,prompt:q});
 const ref=!location&&db.cards.filter(c=>c.types.includes(type)).sort((a,b)=>Number(b.campus===input.school)-Number(a.campus===input.school))[0];
 const r={inferred,presetName:preset?.name||'',type,location,score,metrics,lines,warnings,essay,prompt:q,paras,zh,max,min,unit,
  school:campus?.name||(knownCap?db.schools.northwestern.name:'通用评阅'),name:inferred&&type==='other'?'通用评阅 · 仅正文':profile.name,
  focus:location?profile.guide:preset?.guide||[profile.guide,campus?.guide].filter(Boolean).join(' '),parts:location?['哪一处地点或环境吸引你','为什么这对你重要']:preset?.parts||[],
  example:ref?.lesson||'',length:(n===null?han(essay)+' 个汉字':n+' '+label)+(max?' / 上限 '+max+' '+label:input.target?' / 建议约 '+input.target+' '+label:''),count:n};
 if(!dimensions)r.summary=overview(r);
 return r;
}
