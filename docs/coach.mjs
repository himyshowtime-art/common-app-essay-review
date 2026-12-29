// Local planning aids use only fragments found in the draft. Suggestions are questions, never biographical claims.
import {phrase,genericRE,placeRE} from './editor.mjs?v=7';
const directions={
 course:'挑出一项课堂任务，说明你会拿什么问题去做这项任务，以及做完后希望分清什么。',
 research:'只保留一个和你有关的研究问题。写出你想学的观察或分析方法，以及它能帮你区分哪两种解释。还没进组就用探索的语气。',
 program:'把两门领域拆开。先交代只用第一种方法会遗漏什么，再说明另一部分训练怎样补足它。',
 practice:'先写你想和哪群人一起做什么，再用过去的一次尝试说明你可以从哪件小事做起。',
 mechanism:'做一次对照。交代在一般安排下你会怎样学，有了这个制度后你会改选什么、保留什么，或者腾出什么时间。',
 place:'写清从校园到现场的距离会改变哪种习惯。能反复去和只参观一次，能观察到的东西有什么不同？'
};
const steps={
 major:['先交代这次经历里哪件事和预期相反，再写当时最想弄明白的一个问题。删去一条与这个问题无关的履历。','把后来的一次尝试接上来，分清原来的解释和现在的判断。最后点出这门学科独有的哪种方法能继续检验它。'],
 idea:['把你觉得有意思的现象摆在最前面。用两个都说得通的解释，展示真正令你着迷的分歧。','用一条自己观察过的细节说明目前更相信哪种解释，最后留一个还没想明白的地方。'],
 experience:['选一个由你作出决定的时刻。压短活动背景，说明你当时还可以怎么做，为什么没有选另一条路。','把决定带来的结果接回学科问题。写清哪项能力已经用上了，哪一步仍需要新的训练。'],
 goals:['先说清想解决谁的什么难题，把职业名称放到后面。用自己的观察说明你为何在乎这种后果。','从目标倒推第一步。挑一种现在还不熟悉的能力，说明学会后你准备怎样试用它。'],
 community:['先交代自己和哪些人反复碰面。挑一件群体内部习以为常、外人可能看不懂的事，解释它为何重要。','回到今天的一项日常习惯。对照加入这个群体以前和以后，写清是谁让你有了这种变化。'],
 contribution:['保留你和别人真实互动的部分，补上对方原先需要什么、你怎样知道的。缩短对个人品质的概括。','从过去做过的事挑一个能带到大学的做法。先写会和谁商量，再写第一步可以怎样尝试，别替对方决定需要什么。'],
 mutual:['把经历里改变你做法的那个人写出来。交代到了这个社群，你还想听到哪一种自己欠缺的观点。','再反过来写一次。选一件你已经做过的小事，说明哪个做法可以和新同伴一起试，以及对方可以怎样参与决定。'],
 dialogue:['写出对方最有道理的顾虑。把争论背景收短，留出位置解释你当时为什么没有想到它。','把下一步回应写出来。你追问了什么、调整了哪个做法，或仍然不同意什么？结尾保留那个具体分歧也可以。'],
 lead:['把头衔和团队成果压成背景。回到一个别人不愿或不能参与的时刻，交代你改变了哪项安排。','把影响落到另一个人的下一次行动上。谁因此开始提议、作决定或承担责任？只写自己看见的变化。'],
 activity:['选一次最需要你作判断的工作。压掉职务介绍，写清当时先做什么、放弃什么，以及代价。','补上决定之后的一次反馈。说明这件事为什么值得你继续投入，即使没有获奖也成立。'],
 challenge:['先指出真正卡住你的一个限制，再解释它为何使原来的办法失效。困难本身可以少写一些。','按照第一次尝试、收到的反馈、再次选择来安排材料。保留还没解决的部分，删掉可以用于任何挫折的感悟。'],
 identity:['把身份标签放到一个家庭或学校里的日常选择中。让读者看见你当时面对的两种期待。','再挑一次你后来独立作的决定。说明原来的生活经验让你更注意哪种差异，避免代替整个群体发言。'],
 creative:['从作品里的一个创作决定切入。交代你试过什么、哪里不满意，以及为什么改了一条规则。','用另一个人的反应或一次试用检验这个决定。删去对创意的概括，让读者自己看见效果。'],
 joy:['把最享受的几秒钟写慢一点。选声音、动作或和别人之间的默契，只留最能让你笑出来的那个细节。','收尾写你为什么会一再回到这件小事。若最后只剩一条大道理，可以停在最能传递乐趣的动作上。'],
 thanks:['让收信人回想起一个具体片段，写出对方当时做了哪件也许自己早已忘记的事。','用你后来的一次选择说明这件事在你身上留下了什么。删掉向招生官解释自己优点的部分。'],
 roommate:['把一个性格词换成能共同经历的日常时刻。室友在哪个时间、哪个角落会发现你的习惯？','补上这件习惯和对方的关系。可以是一项邀请，也可以是尊重对方选择的小安排。删掉像自我介绍简历的内容。'],
 short:['只保留辨识度最高的一个词或物件。如果题目要求列举，检查各项能否让人看到不同侧面。','读一遍，看看能否去掉解释性的前缀，把空间留给最有个人味道的选择。'],
 issue:['把大议题缩小到一个人面临的实际选择。写清两种方案各自保护了什么，又牺牲了什么。','明确目前更支持哪项选择，再给出一条可能让你改主意的证据。'],
 learning:['先挑一次自己安排学习的决定，解释为什么当时愿意放弃另一种选择。','再把这条选择标准带进大学。写清你会怎样组合两次学习经验，又如何判断是否值得继续。'],
 inquiry:['找出第一次答案解释不了的现象。把它放在第二次探索之前，说明你为何还想继续。','保留你亲手检验的一步，说明它排除了哪个想法、又把你引向哪个问题。'],
 project:['把构想缩小为参与者实际完成的第一个任务，交代为什么需要两种不同的知识或经验。','说清希望和谁合作、对方能作什么决定，以及你们如何看出这个设计有没有用。'],
 extended:['从你的设想推出一个最不直观的后果，把它放在开头那个前提之后。','试用一个反例挑战这个前提，写清哪些判断仍成立，哪一点需要重新想。'],
 principle:['先写一件坚持这条原则会付出代价的事。把两种都合理的选择放在一起。','解释你愿意放弃哪部分便利，以及什么事实会让你重新考虑这项原则。'],
 other:['先用一个具体片段让读者看到你的选择。简化时间和背景，腾出位置交代你当时还考虑过哪个办法。','把结尾落在后来的一次判断上。用前后做法的差异解释这段经历留下了什么，删掉重复评价。']
};
function excerpt(l){
 if(!l)return '';
 let sub=l.s.length>66?phrase(l.s):l.s.replace(/[。.!！?？]$/,'');
 if(!l.s.includes(sub)||!sub)sub=l.s;
 if(sub.length>70)sub=sub.slice(0,65)+'…';
 return '第 '+l.p+' 段的“'+sub+'”';
}
const fitTopic=s=>s.match(/\b(?:[A-Z]{2,6}[- ]?\d{2,4}|(?:[A-Z][a-zA-Z-]* ){1,4}(?:[Ll]ab|[Ll]aboratory|[Ss]eminar|[Cc]lub|[Ii]nstitute|[Pp]rogram|Cooperative|Society|Council|Center))\b/)?.[0]||phrase(s);
function discipline(s){
 for(const [rex,advice] of [
  [/statistics|regression|average|sampling|survey|统计学|平均数|抽样/iu,'挑一个统计判断。换一组样本、换个分母或从平均数转向分布，原结论还成立吗？选其中一项说明为什么需要学统计。'],
  [/model|water quality|fluid mechanics|engineering|prototype|模型|工程|原型|水质/iu,'把理论预期和实际观察分开写。哪项约束使原来的预测不可靠？挑一个变量说明你想怎么检验。'],
  [/music|piano|composer|sound|rhythm|音乐|钢琴|节奏|声音/iu,'回到一次声音上的取舍。写清改变了哪项节奏、音色或互动规则，听众或参与者随后有了什么不同的反应。'],
  [/algorithm|computer science|coding|代码|算法|计算机/iu,'选一个原方案处理不好的输入，解释问题出在数据、规则还是评价方式。再说你希望学会哪种改进办法。'],
  [/economics|incentive|economy|经济|激励/iu,'挑一个看似违反直觉的选择。说明你最初以为人会怎么选，又是什么成本或激励让你产生了另一个解释。'],
  [/histor(y|ical)|archive|literature|poetry|历史|档案|文学|诗歌/iu,'挑一处两份材料给出不同解释的地方。说明是谁在叙述、你相信哪一份，以及哪个细节让你迟疑。'],
  [/biology|neuroscience|psychology|生物|心理学|神经科学/iu,'把观察到的现象和你对原因的猜想分开。哪一条现有证据还不足以区分两种解释？用它引出想学的方法。']
 ])if(rex.test(s))return advice;
 return '';
}
export function planRevision(r,raw){
 const {marks,findings}=raw,lines=r.lines,first=lines[0],last=lines.at(-1);
 const pick=(fn,skip)=>lines.filter(l=>l!==skip&&fn(l)).sort((a,b)=>b.val-a.val)[0];
 const start=pick(l=>l.f.act&&!l.f.future&&!l.f.vague)||pick(l=>l.f.concrete&&!l.f.vague)||first;
 const question=pick(l=>l.f.inquiry&&!l.f.vague,start)||pick(l=>l.f.turn,start);
 const cliche=lines.slice().reverse().map(l=>l.s.match(genericRE)?.[0]).find(Boolean);
 const cut=cliche?'先压缩“'+cliche+'”这类概括，把省下的篇幅用来解释自己的选择。':'';
 const stepsOut=[];
 function add(key,title,step){
  const m=marks.find(x=>x.key===key)||marks.find(x=>x.key===raw.priorities[stepsOut.length]?.key)||marks[0];
  stepsOut.push({key:m.key,title,step});
  if(!stepsOut.some((p,i)=>i<stepsOut.length-1&&p.key===m.key))m.direction=title+'。详见修改建议 '+stepsOut.length+'。';
 }
 const content=r.essay;
 if(r.location){
  const site=content.match(/Lake Michigan|Evanston|Chicago|密歇根湖|密西根湖|芝加哥|埃文斯顿/iu)?.[0]||content.match(placeRE)?.[0];
  const water=/water quality|water pollution|fluid mechanics|hydrolog|水质|流体力学/iu.test(content);
  if(site&&water){
   raw.impression='最有潜力的选校理由是你想在“'+site+'”把课堂里的水质问题拿到现场检验。读者已经看到了学科兴趣，接下来最关心的是，住在这里会怎样改变你的观察方式。';
   raw.doubt='如果只能来这里做一次参观，你最想弄清的哪件事就看不出来了？';
   add('access','把“临近水域”写成可以反复观察的条件','保留“'+site+'”和水质这条线。可以从一次降雨前后入手，解释为什么想回到同一个位置，对照两次观察和模型预期。只选一个你真正关心的变化，把它写成想验证的问题。');
   add('personal','补出你为什么在意这个差异',cut+'沿着水质问题往前追一步。是模型里的一项假设让你不放心，还是某次观察解释不通？选真实的一点作开头，接着写为什么在校期间能随时回到现场对你特别有用。');
  }else{
   const ref=site?'“'+site+'”':excerpt(start);
   add('place','选出真正影响你生活的地点','围绕'+ref+'只写一种你想反复做的事。把介绍地标的篇幅换成一个普通上课日的安排，写明从哪里出发、去做什么。');
   add('personal','把地点和个人习惯连起来',cut+'回到'+excerpt(start)+'。写一次你过去想做却受距离、时间或环境限制的事，再说明来到这里会怎样调整。');
  }
 }else if(findings.length){
  const items=findings.flatMap(g=>g.items.map(x=>({...x,kind:g.key})));
  const rank=x=>2*!!x.personal+!!x.action;
  const main=items.sort((a,b)=>rank(b)-rank(a))[0];
  const spare=items.find(x=>x!==main&&!rank(x)&&x.resource!==main.resource);
  if(main){
   const focus='“'+fitTopic(main.resource)+'”';
   const personal=lines.find(x=>main.personal&&x.s.includes(main.personal))||pick(l=>!l.f.future&&!l.f.resource&&!l.f.vague&&(l.f.act||l.f.inquiry));
   const why=personal?'先保留'+excerpt(personal)+'，说明这件事留下了哪个还没解决的问题。':'先补上一个选校前就存在的问题或偏好。即使是一堂课上没弄懂的东西也可以。';
   raw.impression='我会先看'+focus+'。'+(main.personal?'这里能同时找到学校条件和你的个人材料。':'目前最显眼的是学校能提供的东西，你为什么会用到它还不够突出。');
   raw.doubt=main.action?'如果少了'+focus+'，你原来的计划具体要改哪一步？':'接触到'+focus+'之后，你最想亲手尝试的第一件事是什么？';
   add('fit','把自己的问题放到学校条件前面',why+'再引出'+focus+'，指出它提供的哪项条件恰好能让你继续追下去。');
   add('use','把资源名称写成能做的事',(spare?'考虑压缩“'+fitTopic(spare.resource)+'”。如果它只重复了已有的理由，可以把位置留给'+focus+'。':cut)+directions[main.kind]);
   if(r.type==='combined'||r.type==='wharton')add(r.type==='combined'?'method':'judgment','补足选专业或议题的理由',discipline(content)||'暂时拿掉学校名称，从'+excerpt(start)+'解释你为什么想用这个领域的方法继续追问，再接回学院能提供的条件。');
  }else{
   add('motive','先确立自己的选择标准','从'+excerpt(start)+'出发，写清这件事让你选大学时最在乎什么。把这个条件放在校方介绍之前。');
   add('resource','只补一个能改变选择的学校条件',cut+'去学校官网查一项能回应这个需要的安排。若是课程，就查课堂任务。若是社群，就看成员平时一起做什么。只保留真的会影响你选择的那一项。');
  }
 }else{
  const pair=steps[r.type]||steps.other;
  const academic=['major','inquiry','idea','experience','goals'].includes(r.type);
  const targets=raw.priorities.map(p=>marks.find(m=>m.key===p.key));
  const pool=lines.filter(l=>!l.f.vague);
  const left=academic?(question||start):start;
  const right=pick(l=>l.f.method&&!l.f.vague,left)||pool.find(l=>l!==left)||last;
  const firstFocus=r.type==='dialogue'?'把焦点移到分歧中的人':r.type==='roommate'?'让室友看见日常相处':academic?'从真正想弄明白的问题切入':'确定最值得展开的材料';
  const secondFocus=academic?'补出思考是怎样推进的':'说明这一处为什么重要';
  const key1=academic&&marks.some(m=>m.key==='puzzle')?'puzzle':targets[0]?.key;
  const key2=academic&&marks.some(m=>m.key==='method')?'method':targets.find(m=>m?.key!==key1)?.key;
  add(key1,firstFocus,'从'+excerpt(left)+'入手。'+pair[0]);
  add(key2,secondFocus,(cut||'')+(right===left?'接着沿同一件事往下写。':'再看'+excerpt(right)+'。')+(academic&&discipline(content)||pair[1]));
  raw.doubt=academic?'从这次经历到想继续学习这门学科，中间哪一步推理最需要你亲自解释？':(targets[0]?.direction||raw.doubt);
 }
 raw.priorities=stepsOut;
 return raw;
}
