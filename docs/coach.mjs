import {inspect,guideFor} from './links.mjs?v=11';
// Local planning aids use only fragments found in the draft. Suggestions are questions, never biographical claims.
import {phrase,genericRE,placeRE} from './editor.mjs?v=7';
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
 const stepsOut=[];raw.comments=[];
 function decide(verdict,why,keep,missing){raw.diagnosis={verdict,why,keep,missing};}
 function note(l,comment,move){
  if(!l||l.s.length>450||raw.comments.length>=3||raw.comments.some(c=>c.quote===l.s)||!r.paras[l.p-1]?.includes(l.s))return;
  raw.comments.push({quote:l.s,comment,move});
 }
 function add(key,title,step){
  const m=marks.find(x=>x.key===key)||marks.find(x=>x.key===raw.priorities[stepsOut.length]?.key)||marks[0];
  stepsOut.push({key:m.key,title,step});
  if(!stepsOut.some((p,i)=>i<stepsOut.length-1&&p.key===m.key))m.direction=title+'。'+(step.length<=70?step:'详见修改建议 '+stepsOut.length+'。');
 }
 const content=r.essay;
 if(r.location){
  const site=content.match(/Lake Michigan|Evanston|Chicago|密歇根湖|密西根湖|芝加哥|埃文斯顿/iu)?.[0]||content.match(placeRE)?.[0];
  const water=/water quality|water pollution|fluid mechanics|hydrolog|sediment|turbidity|water samples?|水样|水质|流体力学|浑浊|泥沙/iu.test(content);
  const back=pick(l=>/return to|revisit|back to (?:the )?(?:same|lake|shore)|repeatedly|several times|every (?:afternoon|morning|hour)|反复|回到同|多次|每隔|每次回/iu.test(l.s));
  const time=pick(l=>/(?:minutes?|hours?|天|小时|分钟).{0,40}(?:after|降雨|暴雨|雨后)|(?:storm|rain|雨后).{0,60}(?:minutes?|hours?|小时|分钟)/iu.test(l.s));
  const trace=pick(l=>/(?:monitor|measur|compar|sample|track|record|test|observ|测量|观察|对照|记录|追踪|比较|采样)/iu.test(l.s)&&/(?:sediment|turbidity|clarity|nitrate|cloudiness|changes? in|temperature|oxygen|concentration|pH\b|浑浊|水温|含氧|浓度|泥沙|透明度)/iu.test(l.s)&&/(?:would|could|I.d|plan|will|hope|want|我会|就能|我想|打算|可以)/iu.test(l.s));
  if(site&&water&&back){
   const spot=excerpt(back);
   decide(trace?'保留主线':'调整重心',trace?'你已说明为什么要反复到现场，也提出了要观察的具体变化。地理位置确实影响了你的做法。':'地点和返回现场的安排已经有了。最需要解释的是，为什么一次观察还不够。',time?excerpt(time)+'提供了值得追问的时间差。把它和回到现场的安排接在一起。':spot+'让读者看得见距离对你的实际影响。',trace?'如果前后比较的条件已经说清楚，就让观察本身收尾，不用再扩大到整个学科的意义。':'还看不出回到同一处的两次记录能帮你分清什么。选一个会随时间变化的观察对象即可。');
   raw.impression='我会记住你想多次回到“'+site+'”的做法。'+(time?'前面对记录时间的留意，让这个安排有了个人来由。':'这比地段好或交通方便更能说明你会怎样使用这个位置。');
   raw.doubt=trace?'如果只能到湖边一次，哪一项判断会最不可靠？':'下次回到同一个位置时，你会先看哪一项和上一次不同的记录？';
   add('access',trace?'保留已有的观察设计':'把返回现场的原因说透',(time?'从'+excerpt(time)+'接到':'把')+spot+'。'+(trace?'保留'+excerpt(trace)+'这项具体观察。只检查相同地点、不同时间能说明什么，不用再塞入新的研究项目。':'可以设想，雨后间隔不同会不会使两次观测很难直接比较。挑一个你真想观察的变化，例如水的浑浊程度，说明重访能多知道什么。'));
   add('economy','用现场细节收尾',cut+'留下步行回到现场的动作。写到下一次准备先记录什么就可以停下，不必逐个介绍附近的城市。');
  }else if(site&&water){
   decide('调整重心','水质问题可以继续写。眼下读者能看出你想学什么，还很难判断为什么在“'+site+'”附近上学会改变你的做法。','保留水质和现场观察之间的联系，把对学校环境的整体评价压短。','缺的是一个受距离影响的具体决定。例如，临时下雨时能否回到同一地点，和提前预约一次参观会有何不同？');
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
  const items=findings.flatMap(g=>g.items.map(x=>({...x,kind:g.key,...inspect(x)})));
  const main=items.sort((a,b)=>b.rank-a.rank||+!!b.personal-+!!a.personal||+!!b.action-+!!a.action)[0];
  const spare=items.find(x=>x!==main&&x.rank<2&&x.resource!==main.resource);
  const detail=s=>'“'+(s.length<=70?s:fitTopic(s).slice(0,62)+'…')+'”';
  if(main){
   const focus=detail(main.resource),g=guideFor(main.kind);
   const personal=lines.find(x=>main.personal&&x.s.includes(main.personal))||pick(l=>!l.f.future&&!l.f.resource&&!l.f.vague&&(l.f.act||l.f.inquiry));
   const previous=personal?excerpt(personal):'一件在选校前就困扰你的事';
   const part=s=>lines.find(l=>s&&l.s.includes(s));
   const usable=main.rank>=4;
   const why=usable?'最有说服力的地方在于，你解释了自己为什么需要'+focus+'。'+(spare?'后面再报其他名字，反而把这条理由冲淡了。':'这条理由值得作为全文的中心。'):main.rank===3?'你已经分别写了自己的经历和'+focus+'提供的内容。两处材料都有，但还要读者替你解释它们为什么有关。':main.rank===2?'读者能从'+focus+'看出学校提供什么。现在更像在介绍机会，没看出哪段个人经历让你尤其需要它。':main.rank===1?'我记住了'+focus+'的名字，却说不出你看中它的哪项具体安排。'+(items.length>1?'继续增加名字也回答不了这个问题。':''):'文中有对学校的好感，却还看不出是哪一种机会或做法吸引了你。';
   const keep=main.personal?excerpt(part(main.personal))+'是你自己的选择依据，值得放在学校介绍之前。':main.detail?'保留'+excerpt(part(main.detail))+'。它给出了判断这项机会适不适合你的具体条件。':personal?'先从'+previous+'找出你对学习环境的要求。':'把'+focus+'当作备选。查清它具体提供什么，再决定要不要占用篇幅。';
   const missing=main.rank===5?spare?'读者还不知道'+detail(spare.resource)+'能补上主线中哪一步。它如果只是第二个名字，可以删掉。':'目前能对照出一条完整关系。只要这项任务确实可供本科生参与，原有材料就够用。':main.rank===4?'匹配理由已经说得通。如果题目还问如何参与，才需要展开“'+g.labels[4]+'”。':main.analysis;
   decide(usable?'保留主线':main.rank===0&&!personal?'材料不足':'调整重心',why,keep,missing);
   raw.impression=main.personal?'能看出你关心'+detail(main.personal)+'。'+(main.bridge?'你把这个关切带到了选校决定里。':'读者要到学校资源部分，才有机会弄清这个关切和选校的关系。'):'读完记得的是'+focus+'。换一位也想来读书的同学，眼下很难看出你们选择它的理由会有什么不同。';
   raw.doubt=usable?'如果少了'+focus+'，你原来的计划具体要改哪一步？':main.rank<2?focus+'里哪项安排值得你专门写进有限的篇幅？':'从'+previous+'到选择'+focus+'，你是怎样作出这个决定的？';
   if(!main.detail){
    add('resource','先查清一项真正会用到的内容','把'+focus+'单独留下。'+g.next[0]+'若查到的内容和你想做的事无关，就换掉这项材料。');
    add('fit',main.personal?'让学校条件回应原来的问题':'说明你自己为什么会用到它','先写'+previous+'。'+(main.personal?g.next[2]:g.next[1])+'再引出'+focus+'，让读者先知道你在找什么。');
    note(part(main.resource),main.analysis,main.revision);
   }else if(!main.personal){
    add('motive','先交代选校前就存在的需要','保留'+focus+'里已经写到的具体内容。'+g.next[1]+'把它放在学校安排前面，让这项资源成为你的选择。');
    add('fit','回答这项条件能改变什么','把'+detail(main.detail)+'和原来遇到的限制放在一起看。'+g.next[2]);
    note(part(main.detail),main.analysis,main.revision);
   }else if(!main.bridge){
    add('fit','把两边已有的材料接起来','让'+previous+'直接引出'+focus+'。'+g.next[2]);
    add(main.action?'distinct':'use',main.action?'用现有行动检验这个理由':'落到你自己的下一步',main.action?'保留'+detail(main.action)+'。若换一种更常见的安排也能这样做，就把篇幅留给真正影响你选择的那个条件。':g.next[3]);
    note(part(main.detail),main.analysis,main.revision);
   }else{
    add('fit','保住已经讲清楚的选校理由','保留'+focus+'和'+previous+'之间的联系。把'+detail(main.bridge)+'放在这两处材料附近，读者就不会把它们当成两件无关的事。');
    if(!main.action)add('use','按题意决定是否继续展开','如果原题追问参与方式，'+g.next[3]+'只问选择理由时，写到你为什么看重这项条件就可以。');
   }
   if(spare&&stepsOut.length<3){
    const advice='试着删掉'+detail(spare.resource)+'。如果'+focus+'已经能解释你的选择，省下这句就好。若要保留，'+spare.revision;
    add('economy','给第二项资源做一次取舍',advice);
    note(part(spare.resource),'这一处新名称没有带来与前文不同的选择理由。读者的注意力被分到了另一项资源上。',advice);
   }
   if((r.type==='combined'||r.type==='wharton')&&stepsOut.length<3)add(r.type==='combined'?'method':'judgment','核对专业或议题的理由',discipline(content)||'从'+excerpt(start)+'解释你为什么想用这个领域的方法继续追问，再接回学院能提供的条件。');
  }else{
   decide('材料不足','文中暂未识别出能定位的校方安排。读者还无法依此判断你为何选择这里。','先看'+excerpt(start)+'能不能说明你挑选一所学校时真正介意的条件。','只需要一条说得通的关系。先确定个人需要，再查一项与它有关的具体安排。');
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
 if(!raw.diagnosis){
  const deed=pick(l=>l.f.self&&l.f.act&&!l.f.vague&&!l.f.future);
  const changed=pick(l=>l.f.turn&&!l.f.vague&&l!==deed);
  const puzzle=pick(l=>!l.f.vague&&/\?|？|\b(?:wonder(?:ed)?|why|whether|couldn.t explain|puzzled|contradict\w*|expected|how (?:can|could|does|did))\b|为什么|能否|为何|困惑|解释不了|出乎意料|原以为|没想到|与预期/iu.test(l.s));
  const specific=pick(l=>l.f.concrete&&!l.f.vague);
  if(r.type==='major'){
   const core=puzzle||deed||specific;
   const reason=!core?'目前最清楚的是你对专业的态度，读者还看不到哪一件事使你愿意继续学下去。':!puzzle?'读者看到了你接触这个领域的经历，最能体现专业兴趣的那个疑问还不够鲜明。':!deed?'你提出了值得追问的问题，接下来我更想看到你自己已经做过哪一步。':changed?'稿子里能找到疑问、行动和想法发生变化的地方。值得沿着这次探索往下写。':'有问题也有行动，但做完这件事让你改变或保留什么判断，读者还很难说清。';
   decide(!core?'材料不足':puzzle&&deed?'保留主线':'调整重心',reason,core?'先留住'+excerpt(core)+'。这是可以继续追问的具体材料。':'先保留你选定的专业方向，再从真实经历中挑一个让你停下来琢磨的时刻。',!puzzle?'哪一个现象和你原本的解释对不上？用它代替对兴趣程度的形容。':!deed?'从读过的内容、试过的办法或一次讨论里选一项，说明你为什么先做这件事。':!changed?'把你做之前的预期和后来的发现放在一起，指出原来的解释哪里不再够用。':'检查专业方法是否确实帮助解释了前面的疑问。若已经成立，结尾可以停在仍想弄清的那一点。');
   if(puzzle&&deed){
    stepsOut.length=0;
    add('explore','把这次尝试放回问题旁边','先保留'+excerpt(puzzle)+'。'+(puzzle===deed?'把这次尝试的动机和结果分清楚。':'接上'+excerpt(deed)+'，让读者看出选择这一步的理由。')+'删去不影响判断的活动名称。');
    add(changed?'method':'thinking',changed?'解释这个判断为何指向这门学科':'说清尝试改变了什么',changed?'保留'+excerpt(changed)+'。用这次判断解释为什么需要专业训练。'+discipline(content):'从'+excerpt(deed)+'继续。选一条尝试前没有预料到的结果，说明它排除了什么、又引出了哪个学科问题。');
   }
  }else if(r.type==='short'||r.mini){
   decide('保留主线','短答优先看选择有没有辨识度，以及篇幅是否给了最重要的词。','先保留'+excerpt(start)+'中最能表现个人偏好的部分。','短答无需硬加完整故事。删去重复题干的铺垫后，检查最有意思的选择还在不在。');
  }else if(r.location){
   const onSite=pick(l=>l.f.place&&l.f.visit&&!l.f.vague);
   decide(onSite?'保留主线':'调整重心',onSite?'这篇已经写到一个具体环境，读者想知道它会让你怎样安排日常生活。':'地点的特点要能说明你自己的偏好，单靠介绍周围有什么，选校的理由就会很薄。','把'+excerpt(onSite||start)+'里对你最有影响的条件留下，不必把周边地点写全。',raw.doubt);
  }else{
   const core=deed||specific;
   decide(!core?'材料不足':changed?'保留主线':'调整重心',!core?'这版更多是在概括经历和感受，我还没看到一个可以据此认识你的细节。':changed?'能读到具体经历和前后变化。把笔墨集中在两者之间的原因上。':'有一处值得展开的材料。读者还需要知道你当时为何这样选择。',core?'值得留的是'+excerpt(core)+'。这里比概括自己的性格更能让人认识你。':'从'+excerpt(start)+'选一个你能具体回忆的瞬间。',raw.priorities[0]?.step||raw.doubt);
  }
 }
 const vague=lines.find(l=>/world.class|renowned|countless opportunities|unique blend|perfect balance|prestigious|leading researchers|名师云集|一流|丰富的机会/iu.test(l.s));
 if(vague&&!findings.length)note(vague,'这段把注意力转到名气或机会的多少。读者看不到这个条件会让你做出什么不同的选择。',r.location?'先删掉这层赞美。如果保留地点，就写出只有在这里生活才方便进行的那件小事。':'试着拿掉评价词，看看还剩哪一项与你亲身经历有关的事实。没有就把这段篇幅还给'+excerpt(start)+'。');
 if(last!==first&&genericRE.test(last.s)&&last!==vague){
  const before=lines.slice(0,-1).reverse().find(l=>!l.f.vague&&(l.f.act||l.f.concrete||l.f.visit));
  note(last,'结尾的“'+last.s.match(genericRE)[0]+'”把个人经历扩大成了一个很多人都能说的愿望。'+(before?'前面的动作反而更容易被记住。':''),before?'先去掉这句，试着收在'+excerpt(before)+'。若还需要一句，就交代下一次遇到同样情形时，你会做什么不同的决定。':'删去这层概括，回到开头最想弄清的问题，写你现在仍想做的一件小事。');
 }
 // A second pass may have displaced the original priority. Only refer to visible steps.
 for(const m of marks){
  const step=stepsOut.find(x=>x.key===m.key);
  if(!step&&m.direction.includes('详见修改建议'))m.direction=raw.diagnosis.missing;
 }
 raw.priorities=stepsOut;
 return raw;
}
