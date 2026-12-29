import {inspect,guideFor,nextComparison} from './links.mjs?v=13';
// Local planning aids use only fragments found in the draft. Suggestions are questions, never biographical claims.
import {genericRE,placeRE} from './editor.mjs?v=7';
const steps={
 teamwork:['把一次真正改变工作方向的互动写清。交代同伴给了哪条信息、你原来准备怎么做，随后决定怎样调整。','让读者分得清哪一步由你承担，哪一步依赖同伴。保留一个合作前后能看出差别的结果，不必把自己写成队长。'],
 personal:['试着划掉自我评价。挑一个别人当时也有可能做出不同选择的瞬间，把你实际做的事写清楚。','如果写的是另一个人，把对方的背景缩短，补上后来没人提醒时你自己作过的一次决定。若写的是习惯，就说明它怎样影响了一次相处。'],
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
 const sub=l.s.replace(/[。.!！?？]$/,'');
 return sub.length>132?'第 '+l.p+' 段的这段叙述':'第 '+l.p+' 段的“'+sub+'”';
}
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
   decide(trace?'保留主线':'调整重心',trace?'你已经写了想观察什么。读到这里，我能明白住得近为什么对你有用。':'但我还想知道，你觉得只去一次会漏掉什么？',time?excerpt(time)+'里，最值得留下的是时间。换个时间再观察一次，对你来说到底有多重要，就从这里写起。':spot+'让读者看得见距离对你的实际影响。',trace?'如果前后比较的条件已经说清楚，就让观察本身收尾，不用再扩大到整个学科的意义。':'在写到能走回去的那句话后面，补一个你真想比较的变化。');
   raw.impression='写到能反复回到“'+site+'”时，'+(time?'我想起了你前面记下的时间。你把这两处放在一起，选校理由就清楚多了。':'我才想象得出你下课后会去哪里、做些什么。');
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
  const detail=s=>s.length<=134?'“'+s+'”':'第 '+(lines.find(l=>l.s.includes(s))?.p||1)+' 段的这处材料';
  if(main){
   const focus=detail(main.resource),g=guideFor(main.kind),specific=nextComparison(main,main.kind);
   const personal=lines.find(x=>main.personal&&x.s.includes(main.personal))||pick(l=>!l.f.future&&!l.f.resource&&!l.f.vague&&(l.f.act||l.f.inquiry));
   const previous=personal?excerpt(personal):'一件在选校前就困扰你的事';
   const part=s=>lines.find(l=>s&&l.s.includes(s));
   const usable=main.rank>=4;
   const why=usable?'这部分已经够具体了。'+(spare?'后来又提到'+detail(spare.resource)+'，我倒有点分心，想知道你为什么突然写到它。':'我会顺着这一个理由往下写。'):main.rank===3?'你已经分别写了自己的经历和'+focus+'提供的内容。两处材料都有，但还要读者替你解释它们为什么有关。':main.rank===2?'读者能从'+focus+'看出学校提供什么。现在更像在介绍机会，没看出哪段个人经历让你尤其需要它。':main.rank===1?'我记住了'+focus+'的名字，却说不出你看中它的哪项具体安排。'+(items.length>1?'继续增加名字也回答不了这个问题。':''):'文中有对学校的好感，却还看不出是哪一种机会或做法吸引了你。';
   const keep=main.personal?'把你自己的经历放在介绍'+focus+'之前。先让人知道你遇到了什么，再写学校能帮你做什么。':main.detail?'保留'+excerpt(part(main.detail))+'。它给出了判断这项机会适不适合你的具体条件。':personal?'先从'+previous+'找出你对学习环境的要求。':'把'+focus+'当作备选。查清它具体提供什么，再决定要不要占用篇幅。';
   const missing=main.rank===5?spare?'先删掉提到'+detail(spare.resource)+'的那一句，再连起来读一遍。如果没少掉一个非写不可的理由，就不用加回去。':'这一点不用再展开了。最后看一下学校官网，核对本科生能不能参加你写的这项活动。':main.rank===4?'匹配理由已经说得通。如果题目还问如何参与，才需要展开“'+g.labels[4]+'”。':main.analysis;
   decide(usable?'保留主线':main.rank===0&&!personal?'材料不足':'调整重心',why,keep,missing);
   raw.impression=main.personal?'把'+detail(main.personal.replace(/[.。]$/u,''))+'和'+focus+'放在一起读，'+(main.bridge?'我就知道你为什么会留意到它了。':'我会想问，你最初是怎么想到把这两件事联系起来的？'):'你写了'+focus+'。我很好奇，同样看过学校介绍的人里，是什么让你格外在意它？';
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
    add('fit','把两边已有的材料接起来',specific?'在第 '+part(main.personal).p+' 段写到的问题和'+focus+'之间补一步。'+specific.step:'让'+previous+'直接引出'+focus+'。'+g.next[2]);
    add(main.action?'distinct':'use',main.action?'用现有行动检验这个理由':'落到你自己的下一步',main.action?'保留'+detail(main.action)+'。若换一种更常见的安排也能这样做，就把篇幅留给真正影响你选择的那个条件。':specific?.action||g.next[3]);
    note(part(main.detail),main.analysis,specific?.action||main.revision);
   }else{
    add('fit','保住已经讲清楚的选校理由','保留'+focus+'和'+previous+'之间的联系。'+(main.bridge===main.action?'写到自己想做的那件事时，已经解释了为什么看重这里。可以停在这一步。':'把'+detail(main.bridge)+'放在这两处材料附近。'));
    if(!main.action)add('use','按题意决定是否继续展开','如果原题追问参与方式，'+g.next[3]+'只问选择理由时，写到你为什么看重这项条件就可以。');
   }
   if(spare&&stepsOut.length<3){
    const target=part(spare.resource);
    const peers=items.filter(x=>x!==main&&x.rank<2&&target?.s.includes(x.resource));
    const list=peers.length>1;
    if(target&&!target.s.includes(main.resource)&&main.detail){
     const clause=list?'这些名字':'这个名字';
     const next=lines[lines.indexOf(target)+1];
     const adjacent=target!==first&&next&&next.p>target.p?'从上一句直接读到下一段':'把前后文连起来读';
     const cue=list&&peers.length===2&&peers.every(x=>x.resource.length<45)?peers.map(x=>detail(x.resource)).join('和'):list?'并排出现的这几个名字':detail(spare.resource);
     add('economy','把篇幅留给你最想做的事','先试着删掉'+cue+'。如果'+focus+'已经解释了你为什么想来，就不必再添名字。');
     note(target,'试着遮住这句，'+adjacent+'。少了'+clause+'，你想在'+focus+'做的事还说得清吗？',list?'如果读起来更顺，这句就可以删。要是其中有一项能帮你解决前面没解决的问题，只留下那一项，写清它能帮上哪一步。':'如果没有少掉一个重要理由，就把这句删掉。若想留下它，'+spare.revision);
    }else if(target){
     const advice='先挑出最想用的一项。'+g.next[0]+'其余名称如果说不出用途，可以省掉。';
     add('economy','给这句话留一个重点',advice);
     note(target,'读完这句，我还不知道你会先选哪一个。',advice);
    }
   }
   if((r.type==='combined'||r.type==='wharton')&&stepsOut.length<3)add(r.type==='combined'?'method':'judgment','核对专业或议题的理由',discipline(content)||'从'+excerpt(start)+'解释你为什么想用这个领域的方法继续追问，再接回学院能提供的条件。');
  }else{
   decide('材料不足','可以从你挑学校时最不愿意放弃的一个条件讲起，再说这所学校怎样满足了它。','先看'+excerpt(start)+'能不能说明你挑选一所学校时真正介意的条件。','只需要一条说得通的关系。先确定个人需要，再查一项与它有关的具体安排。');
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
  const focusNames={teamwork:['写出一次互相调整','分清各自的贡献'],lead:['让读者看到谁需要帮助','用队友后来的行动说明影响'],personal:['从动作读出个性','把落点留给你自己'],challenge:['解释原来的办法为何失效','让反馈推动下一次尝试'],activity:['找一个必须由你判断的时刻','解释这份责任的意义'],community:['让读者看见群体的日常','找出这段关系留下的习惯'],joy:['留下真正快乐的瞬间','停在你最想重来的那一刻'],short:['把位置留给最有辨识度的回答','按要求核对形式和数量'],idea:['聚焦让你停下来的想法','解释它为什么让你着迷']};
  const firstFocus=focusNames[r.type]?.[0]||(r.type==='dialogue'?'把焦点移到分歧中的人':r.type==='roommate'?'让室友看见日常相处':academic?'从那个让你好奇的问题讲起':'把这一处写细一点');
  const secondFocus=focusNames[r.type]?.[1]||(academic?'补出思考是怎样推进的':'写写这件事后来怎样影响了你');
  const key1=academic&&marks.some(m=>m.key==='puzzle')?'puzzle':targets[0]?.key;
  const key2=academic&&marks.some(m=>m.key==='method')?'method':targets.find(m=>m?.key!==key1)?.key;
  add(key1,firstFocus,'从'+excerpt(left)+'入手。'+pair[0]);
  add(key2,secondFocus,(cut||'')+(right===left?'接着沿同一件事往下写。':'再看'+excerpt(right)+'。')+(academic&&discipline(content)||pair[1]));
  raw.doubt=r.type==='idea'?'如果只能把这个想法讲给朋友听一分钟，你最迫不及待想解释的是哪一点？':academic?'做完这件事以后，你最想接着弄懂什么？':(targets[0]?.direction||raw.doubt);
 }
 if(!raw.diagnosis){
  const deed=pick(l=>l.f.self&&l.f.act&&!l.f.vague&&!l.f.future);
  const changed=pick(l=>l.f.turn&&!l.f.vague&&l!==deed);
  const puzzle=pick(l=>!l.f.vague&&/\?|？|\b(?:wonder(?:ed)?|why|whether|couldn.t explain|puzzled|contradict\w*|expected|how (?:can|could|does|did))\b|为什么|能否|为何|困惑|解释不了|出乎意料|原以为|没想到|与预期/iu.test(l.s));
  const specific=pick(l=>l.f.concrete&&!l.f.vague);
  if(r.type==='major'){
   const core=puzzle||deed||specific;
   const reason=!core?'我知道你喜欢这个专业了。可你第一次想把它学下去，是碰上了哪件事？':!puzzle?'你讲了自己是怎么接触到这个领域的。我读完还想知道，哪一个问题让你后来又花时间去查、去试？':!deed?'你提出了值得追问的问题，接下来我更想看到你自己已经做过哪一步。':changed?'你写了自己怎么试，也写了试完之后想法怎么变了。这段经过就能解释你为什么想继续学。':'有问题也有行动，但做完这件事让你改变或保留什么判断，读者还很难说清。';
   decide(!core?'材料不足':puzzle&&deed?'保留主线':'调整重心',reason,core?'留住'+excerpt(core)+'。把当时遇到的难题放在这里，后面写你为什么选这个专业就顺了。':'先保留你选定的专业方向，再从真实经历中挑一个让你停下来琢磨的时刻。',!puzzle?'哪一个现象和你原本的解释对不上？用它代替对兴趣程度的形容。':!deed?'从读过的内容、试过的办法或一次讨论里选一项，说明你为什么先做这件事。':!changed?'把你做之前的预期和后来的发现放在一起，指出原来的解释哪里不再够用。':'检查专业方法是否确实帮助解释了前面的疑问。若已经成立，结尾可以停在仍想弄清的那一点。');
   if(puzzle&&deed){
    stepsOut.length=0;
    add('explore','把这次尝试放回问题旁边','先保留'+excerpt(puzzle)+'。'+(puzzle===deed?'把这次尝试的动机和结果分清楚。':'接上'+excerpt(deed)+'，让读者看出选择这一步的理由。')+'删去不影响判断的活动名称。');
    add(changed?'method':'thinking',changed?'解释这个判断为何指向这门学科':'说清尝试改变了什么',changed?'保留'+excerpt(changed)+'。用这次判断解释为什么需要专业训练。'+discipline(content):'从'+excerpt(deed)+'继续。选一条尝试前没有预料到的结果，说明它排除了什么、又引出了哪个学科问题。');
   }
  }else if(['teamwork','personal','activity','lead','challenge','dialogue','community','idea','joy'].includes(r.type)){
   const own=pick(l=>l.f.act&&!l.f.vague&&/\bI\b|我(?!们)/iu.test(l.s));
   const partner=pick(l=>/\b(?:she|he|they|partner|teammate|classmate|colleague)\b|同伴|队友|同学|他们|她|他/iu.test(l.s)&&/said|suggest|argu|propos|want|pointed|told|ask|thought|began|started|decided|notic|showed|解释|指出|发现|说|想|提出|主张|决定|建议|开始|问/iu.test(l.s));
   const adjust=pick(l=>/instead|changed|revised|rebuilt|redid|we decided|tried again|the next time|switched|next week|重新|后来|改成|改了|于是|下一次|从那以后/iu.test(l.s));
   const mood=pick(l=>l.f.feeling&&!l.f.vague);
   const scene=own||specific;
   const tests={
    teamwork:[[own,'你亲自承担的那一步','把一次“我们做了”拆开。究竟哪份材料或哪次判断是你提供的？'],[partner,'同伴的具体意见','保留自己的行动，再写出一个同伴提出的不同做法。对方带来了你原来没注意到的什么？'],[adjust,'互相调整的过程','各自的意见都有了。把两种办法落实到最后一次修改中，指出你们保留了谁的哪一部分。']],
    personal:[[scene,'能辨认出个性的细节','不使用自我评价词，你做过哪件让熟悉你的人一看就知道是你的事？'],[own,'作者自己的选择','如果人物介绍占了主要篇幅，把后面一次由你自己作出的决定写出来。']],
    activity:[[own,'你亲手做的工作','这段经历里，有什么事如果你没到场，就必须由另一个人接手？'],[specific,'工作的现场细节','回想一个寻常班次或一次家庭分工。写清你面对谁、怎么判断先做哪件事。'],[changed||mood,'投入的个人意义','找一件做久了才会留意的事。它如何改变了你理解这份责任的方式？']],
    lead:[[own,'本人作出的决定','如果抹掉职位名称，哪项具体安排还能让人看出你的作用？'],[partner,'成员后来的行动','选一个成员，写清你的安排怎样改变了他能作出的决定。对方还没有反馈时，直接交代目前做到哪一步。']],
    challenge:[[pick(l=>l.f.trouble),'真正的限制','哪件事让你原来的做法行不通？只给出能解释下一步决定的背景。'],[own,'你尝试过的办法','写一次你自己选的应对方式，交代那时为什么觉得它可能有效。'],[adjust,'调整的依据','第一次尝试后你得到什么反馈？它让你下次改变了什么，或为何仍坚持原来的做法？']],
    dialogue:[[partner,'对方的合理顾虑','如果让对方读这段，他会认得自己的立场吗？先把他最在意的后果写清楚。'],[own,'你如何回应','从自己说过的话或做过的调整中，挑一处确实回应了对方顾虑的内容。'],[changed,'交流留下的认识','即使仍然不同意，哪条信息会让你下次换个方式谈这件事？']],
    community:[[specific,'圈内人熟悉的日常','从一次反复发生的小事写起，说明为什么这群人会把它看得很重。'],[partner||mood,'你与群体的关系','谁的一个举动让你觉得自己属于这里，或开始重新理解这群人？']],
    idea:[[puzzle||specific,'值得追问的现象','挑一个和直觉打架的现象，把让你忍不住想下去的地方说清楚。'],[changed||mood,'好奇心从哪里来','解释哪种看似合理的理解突然不够用了，或这个想法为什么让你觉得好玩。']],
    joy:[[specific||own,'快乐发生的瞬间','用一个动作、一种声音或一个只有当事人懂的细节，让人知道你最期待哪一刻。'],[mood,'你自己的乐趣','这件事里哪个部分让你宁愿多来一次？停在那里就够了。']]
   };
   const checks=tests[r.type],found=checks.filter(c=>c[0]),gap=checks.find(c=>!c[0]);
   const anchor=found[0]?.[0]||specific||first;
   const focus=found.map(c=>c[1]).join('、');
   const keep=found.length?'留住'+excerpt(anchor)+'。这里能读到'+found[0][1]+'。':'回到'+excerpt(anchor)+'，先找一处你可以准确回忆的具体情形。';
   decide(!found.length?'材料不足':gap?'调整重心':'保留主线',found.length?'这篇里我已经读到了'+focus+'。'+(gap?'接下来我更想知道'+gap[1]+'。':'这几处连起来，已经能讲清事情的经过。'):'读到这里，我还不清楚'+checks[0][1]+'。',keep,gap?gap[2]:'目前没有明显的必补环节。若需要压缩，先删掉重复概括，保留能证明'+found.at(-1)[1]+'的原文。');
   if(gap){
    raw.doubt=gap[2];
    if(stepsOut.length){stepsOut[0].step='从'+excerpt(anchor)+'入手。'+gap[2];stepsOut[0].title='写清'+gap[1];}
   }else{
    stepsOut.splice(1);
    stepsOut[0].title='保留最有用的材料';
    stepsOut[0].step='把'+excerpt(anchor)+'留在主线上。'+(found.at(-1)[0]!==anchor?'再核对'+excerpt(found.at(-1)[0])+'能否接上前一处。':'')+'如果已经连贯，不必为提高分数再凑一段经历。';
   }
   if(r.max&&r.max<=75)stepsOut.splice(1);
  }else if(r.type==='short'||r.mini){
   decide('保留主线','短答优先看选择有没有辨识度，以及篇幅是否给了最重要的词。','先保留'+excerpt(start)+'中最能表现个人偏好的部分。','短答无需硬加完整故事。删去重复题干的铺垫后，检查最有意思的选择还在不在。');
  }else if(r.location){
   const onSite=pick(l=>l.f.place&&l.f.visit&&!l.f.vague);
   decide(onSite?'保留主线':'调整重心',onSite?'这篇已经写到一个具体环境，读者想知道它会让你怎样安排日常生活。':'地点的特点要能说明你自己的偏好，单靠介绍周围有什么，选校的理由就会很薄。','把'+excerpt(onSite||start)+'里对你最有影响的条件留下，不必把周边地点写全。',raw.doubt);
  }else{
   const core=deed||specific;
   decide(!core?'材料不足':changed?'保留主线':'调整重心',!core?'这版更多是在概括经历和感受，我还没看到一个可以据此认识你的细节。':changed?'能读到具体经历和前后变化。把笔墨集中在两者之间的原因上。':'我能跟上事情的经过，但还不明白你当时为什么这么选。',core?''+excerpt(core)+'可以留下。写到你自己的做法，我才更容易想象出当时的情形。':'从'+excerpt(start)+'选一个你能具体回忆的瞬间。',raw.priorities[0]?.step||raw.doubt);
  }
 }
 // When the opening already quotes this line, avoid quoting it a second time.
 const keepLine=[...lines].find(l=>excerpt(l).includes('“')&&raw.diagnosis.keep.includes(excerpt(l)));
 if(keepLine&&raw.impression.startsWith('读到'+excerpt(keepLine))){
  raw.diagnosis.keep=raw.diagnosis.keep.replace(excerpt(keepLine),'开头提到的这句话');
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
  if(step)m.direction=step.step.length<=90?step.step:step.title+'。详见修改建议 '+(stepsOut.indexOf(step)+1)+'。';
  else if(m.direction.includes('详见修改建议'))m.direction=raw.diagnosis.missing;
 }
 raw.priorities=stepsOut;
 return raw;
}
