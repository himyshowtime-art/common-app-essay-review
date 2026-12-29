// Student copy uses the draft once. Full citations stay in the scoring model.
// Only use small verbatim anchors; a paragraph reference is enough for a long sentence.
const para=l=>'第 '+l.p+' 段';
const line=(r,re)=>r.lines.find(l=>re.test(l.s));
const clean=s=>s.replace(/第 (\d+) 段的这段叙述/g,'第 $1 段').replace(/(?:第 (\d+) 段的)?[“「]([^”」\n]+)[”」]/gu,(full,n,q)=>{
 if(q.length<=40&&q.trim().split(/\s+/).length<=6)return full;
 return n?'第 '+n+' 段':'这处内容';
});
const at=(l,re)=>{const short=l?.s.match(re)?.[0];return short&&short.length<37?'“'+short+'”':l?para(l):'这里';};
const spoken=/\b(?:discuss\w*|negotiat\w*|listened|asked|talked|disagreed|argued|debated|a meeting|met to|sat down)\b|讨论|沟通|分歧|对话|开会|争论|商量|听完|倾听/iu;
const changed=/\b(?:I|we) (?:then |finally |instead |later )?(?:moved|swapped|postponed|cut|rescheduled|rewrote|rearranged|gave up|let|replaced|agreed to|decided to|dropped|changed|revised|tried|split|kept|extended|shortened|asked .{1,45} to)\b|我(?:们)?(?:于是|后来|便|决定|最后|随即|就)?(?:把|取消|改用|改成|挪|重新安排|同意|试着|保留|推迟)/iu;
const result=/\b(?:as a result|the next (?:day|time|meeting|rehearsal)|for the first time|by the end|no longer|managed to|we finished|we completed|we were able to|stopped having to)\b|结果|第二天|下次|下一次|终于|后来|再也没|第一次|顺利完成|不再需要/iu;
const collective=/\b(?:our |the )?(?:team|crew|group|staff|committee|class|club|members|editors|organizers|we)\s+(?:\w+ )?(?:made|drew|prepared|built|wrote|planned|created|developed|produced|drafted|compiled|listed|divided|organized|designed|decided)\b|(?:我们|同学们|团队|小组|制作组).{0,8}(?:列|制作|准备|拟|划分|写|完成|决定)/iu;
const perform=/\b(?:rehears\w*|actors?|actress|full.cast|onstage|cast members|stage manager|playwright|in character|theatre|theater)\b|戏剧|剧组|演员|排练|联排|舞台剧|彩排/iu;
const group=/\b(?:team(?:mates?)?|partners?|crew|members|staff|group|peers|colleagues|actors?|directors?|committee|collaborators?)\b|团队|小组|队友|组员|同伴|演员|同事|导演/iu;
const priority=/\b(?:differ\w*|priorities|clash\w*|conflict\w*|disagreement|oppos\w*|his definition|her definition|their definition|two views)\b|分歧|不同|对立|优先级|优先事项|意见|争议/iu;
export const collaborationTopic=s=>spoken.test(s)&&group.test(s)&&(priority.test(s)||collective.test(s));
export function discussionEvidence(r){
 if(!['teamwork','dialogue','lead','activity','challenge','personal','other'].includes(r.type))return null;
 const talk=line(r,spoken);
 if(!talk)return null;
 const response=/\bI (?:replied|responded|reconsidered|asked (?:her|him|them) why|refused|pushed back|tested|adopted|accepted|rejected|offered|proposed|chose|agreed|suggested)\b|我(?:们)?(?:回应|回答|追问|拒绝|改口|接受|保留|提议|重新|说服|建议)/iu;
 return {talk,reaction:r.lines.find(l=>l.id>=talk.id&&(changed.test(l.s)||response.test(l.s)))};
}
function collaboration(r,add){
 const t=r.essay;
 if(!['dialogue','teamwork','lead','activity','challenge','personal','other'].includes(r.type))return '';
 const talk=line(r,spoken),plan=line(r,collective);
 if(!talk||(!group.test(t)&&r.type!=='dialogue'))return '';
 const decision=discussionEvidence(r)?.reaction;
 const later=r.lines.find(l=>l.id>=(decision||talk).id&&result.test(l.s));
 const paired=line(r,/\b(?:two|both|separate|different) (?:\w+ )?(?:lists|categories|schedules|sets|groups)\b|两(?:份|张|类|组|种|套).{0,5}(?:清单|任务|计划|分工|安排)/iu);
 const stage=perform.test(t);
 const metric=line(r,/\b(?:efficiency|productivity|deadline|output|speed|success)\b|效率|产量|进度|速度|成功标准/iu);
 const artistic=/\b(?:character\w*|acting|portray\w*|role|motivation|dialogue|scene\w*|lines)\b|角色|人物|表演|台词|场次/iu.test(t);
 const opposing=line(r,/\b(?:she|he|they|my [a-z]+|the [a-z]+) (?:said|thought|argued|wanted|suggested|explained|felt|needed|insisted|objected|asked|feared|worried)\b|(?:他|她|同伴|队友|导演|演员)(?:却|们|当时)?(?:说|认为|担心|提出|坚持|希望|觉得)/iu);
 const where=para(talk);
 if(decision){
  add('exchange','让人听见改变你决定的那条意见',where+'写到了讨论，'+para(decision)+'也写了后来的做法。把两处放在一起读，找出你原来准备怎么做。如果只差这一步，用半句交代原计划，再让对方的理由紧挨着你的调整。读者就能判断哪一部分确实是你听完后才改的。',decision);
 }else{
  const who=plan?'在'+where+'，你写了讨论是怎么开始的。'+(paired?'可写到两张清单，主语已经换成了团队。我还没看出哪一步是你定的。':'写到分工时，主语已经换成了集体。'):'读到'+where+'，我知道大家谈过了，但不知道哪句话真的改变了接下来的安排。';
  const move=stage?'挑一场你记得最清楚的排练。原来准备先排哪一场？听完对方的顾虑，你同意把哪一件事往后挪，或者坚持保留了什么？如果决定由别人做，就写你提出的那个问题怎样影响了讨论。':'回到当时最难定的一件事。先用半句说你原来主张什么，再接上对方提出的限制。最后落到你因此改掉或坚持的一项安排。如果拍板的是队友，就写你贡献的判断。';
  add('exchange','从讨论里挑出一个你做的决定',who+move,talk);
 }
 if(paired){
  const tasks=/\b(?:for (?:example|instance)|such as|props?|lighting|costumes?|scenery|blocking|sound check|set design)\b|道具|走位|灯光|服装|例如|比如/iu.test(t);
  add('detail',tasks?'用一项任务解释分工的依据':'从两张清单里各挑一件事',para(paired)+(tasks?'已经有实际的任务了，篇幅不用再花在列举上。挑出最难归类的那件事。':'里最值得展开的是两张清单。现在读者看到了分类，还不一定能想象具体怎么分。')+(stage?'挑一件演员不在也能推进的事，再挑一件必须等大家到齐才能做的事。解释后一件为什么少一个人就试不出来。这样才能看出这次分工给排练腾出了什么时间。':'选一个例子说明两类工作究竟按什么划分。假如把它放进另一张清单，谁会干等，或谁得再做一遍？说明这个后果，读者才看得出你们为什么这样安排。'),paired);
 }else if(!opposing){
  add('perspective','给对方一句有道理的话','在'+where+'的讨论前，替对方把最担心的后果讲明白。可以转述，不必补造对白。比如，照你的办法推进，会让对方失去哪一次机会，或多做哪道工序？写到读者也觉得对方有道理，后面你的选择才有难度。',talk);
 }
 if(metric&&stage&&artistic){
  const term=at(metric,/\befficiency\b|\bproductivity\b|\bspeed\b|\bsuccess\b|\bdeadline\b|效率|产量|进度|速度|成功标准/iu);
  add('thinking','把对排练的两种要求写进同一场戏','我会压短'+para(metric)+'对'+term+'的解释，换成你亲眼看到的一次变化。比如，同一句台词再来一遍，演员改了哪处停顿、动作或语气？你怎么听出角色的意思变了？如果没有这样的瞬间，也可以写你怎么决定一场戏该继续还是该停。前后两次判断的差别，比再解释一遍概念更有说服力。',metric);
 }else if(!later){
  add('effect','收在一个别人也能看见的变化上',stage?'回到下一次排练。谁原来只能在旁边等，后来可以先做什么？如果进度没有变快，也可以写哪一场戏终于有时间再试一次。交代这个变化和前面的安排有什么关系，别替所有人总结收获。':'写完安排后，多留一句给真正受影响的人。比如，下一次碰到同样的问题，谁主动换了做法，或哪件事仍然卡着？只写观察到的结果。即便事情没有解决，读者也看得出你怎样判断这次尝试有没有用。',decision||plan||talk);
 }else{
  add('effect','用结果检验前面的选择',para(later)+'已经交代了后续。把这个变化和争论时最担心的那件事放在一起。解决了什么，哪一方仍然需要让步？保留一个能说明这个差别的动作，删去最后重复概括合作价值的句子。',later);
 }
 if(stage&&metric&&artistic)return '同一场戏再排一遍，究竟是耽误了进度，还是让演员更懂这个角色？这个分歧值得往下写。'+(decision?'我会把你改安排的经过放到这里。':'我想知道，轮到你安排时间时，你怎么选。');
 if(paired)return '两张清单值得留下。分工让人看懂团队怎样做事，接下来要让读者看清你自己做了哪一个判断。';
 return decision?'把笔墨留给你改主意的那一刻。前面的讨论和后来的结果都可以短一点，用来衬托这个转折。':'讨论是个好的切入口。读者最想跟下去的，是哪条意见让你为难，你最后又怎么处理。';
}

// Build a compact coaching page. Match the kind of missing explanation, not just the topic.
function study(r,add){
 const school=r.findings.flatMap(f=>f.items.map(x=>({...x,kind:f.key}))).sort((a,b)=>b.rank-a.rank);
 const best=school[0],t=r.essay;
 const short=best?.resource.text;
 const name=short&&short.length<=36?'“'+short+'”':'这项安排';
 const lab=best?.kind==='research';
 const task=lab?'研究组用什么材料或方法检验一个问题':best?.kind==='practice'?'一个普通成员每周真正要做的工作':best?.kind==='mechanism'?'这个安排具体允许你怎样分配时间或选择课程':'学生在课上实际会完成的一项任务';
 if(best){
  const loose=school.find(x=>x.rank<2&&x.resource.text!==short);
  if(!best.detail){
   add('resource','把一个名字写到能看见具体的事','我在'+para(best.resource)+'看到了'+name+'。先查校方介绍，找出'+task+'。只摘对你有用的那个动作，再回到自己的经历，写清上次做同类事情时，哪一步恰好卡住了。'+(lab?'如果还没有确定能进组，可以从想读懂的一个研究结果写起。':'如果看完介绍仍然说不出这一点，换一个你真正用得上的机会。'),best.resource);
  }else if(!best.personal){
   add('motive','把选校理由往前追一次',para(best.resource)+'已经能说明'+name+'提供什么。我还不知道你为什么特别在乎它。先想一次你在别处试过、却受到限制的经历。比如缺反馈、接触不到资料，或没法反复试。只写真正遇到的那一项。把它放在校方介绍前，再读一遍，看看这项安排有没有回答它。',best.resource);
  }else if(!best.bridge){
   add('fit','补出从个人经历到学校的那一步',para(best.personal)+'的经历和'+para(best.resource)+'的'+name+'都值得留。把原来的难处接到你想学的做法上。'+best.revision+'把“感兴趣”那类表态先拿掉，读者还能不能看出为什么你用得上这个机会？',best.resource);
  }else if(!best.action){
   add('use','把喜欢的理由落到一次使用上','你已经说清为什么想选'+name+'。如果题目还问你准备怎样参与，就在'+para(best.resource)+'末尾留一句。设想第一次参与时，你带着什么问题去，想从哪一份材料或哪次反馈里找到答案？只问兴趣时，这一处可以收住。',best.resource);
  }else{
   add('fit','从最有说服力的地方往回检查','我会保留'+para(best.resource)+'的'+name+'，尤其是你写到具体用法的地方。再看一眼这句话里的主语。学校明确提供的内容可以直接说，你自己想拿来做的尝试，留给“我”来讲。这样既有计划，也不会把自己的设想写成课程承诺。',best.resource);
  }
  if(loose) add('economy','减掉没派上用场的名字','把'+para(loose.resource)+'里'+(loose.resource.text.length<38?'“'+loose.resource.text+'”':'另一项资源')+'那句遮住，直接读前后两句。如果仍能看懂你打算怎么做，就删掉这句。若想保留，试着说出它能补上前一项做不到的哪一步。不要给两个名字各添一句赞美。',loose.resource);
  const secondary=school.find(s=>s!==best&&s.rank>=2&&s.rank<4&&s.resource.p!==best.resource.p);
  if(secondary) add('distinct','解释另一个机会为什么值得写',para(secondary.resource)+'还有一项条件。'+secondary.analysis+secondary.revision,secondary.resource);
  if(!loose&&!secondary){
   add('distinct','试着把校名遮住一次','不看校名，读一遍你写的计划。换到另一所也有类似机会的学校，哪一步会变难？可能是参与时间、能接触的材料，或收到反馈的方式。只写真的会改变你决定的那一点。如果这件事已经讲清，删掉结尾的泛泛夸奖就够了。',best.resource);
  }
  return best.rank>=4?'你最有说服力的选校理由已经在文中了。下一稿围绕'+name+'取舍，优先留住和你过去的经历、接下来想试的办法有直接关系的句子。':'这篇先把'+name+'写透。读者要能看出，你带着什么问题来，为什么这里有机会让你往前走一步。';
 }
 if(r.location&&/lake|shore|river|water|湖|水样|湖岸/iu.test(t)){
  const lake=line(r,/lake|shore|river|湖|水样|湖岸/iu);
  const again=line(r,/return|again|several times|revisit|回到|多次|反复/iu);
  const observed=line(r,/sampl|storm|rain|sediment|浑浊|降雨|采样/iu);
  if(observed){
   add('personal','让选地点的理由紧挨着你碰到的问题',para(observed)+'里写到的观察值得慢一点讲。你当时以为什么会发生，记录又让你怀疑了哪一点？把这个疑问紧接到你为什么想离水边近一些。中间如果夹着城市介绍，先删掉读一遍，看看前后是不是更顺。',observed);
  }
  if(/test|measure|observ|water quality|sampl|sediment|model|模型|水质|观察|采样/iu.test(t))add('access',again?'第二次回去，能多看见什么':'把离水边近写成一次可行的观察',(again?para(again)+'已经说了可以再回去。':'从'+para(lake)+'写到的地点出发，')+'挑一种真想追踪的变化。比如，如果你关心雨后的水质，在同一处隔一段时间再观察，和去两个地点各看一次，能回答的问题有什么不同？把你要比较的对象和时间写清楚，不用预告实验结果。',again||lake);
  if(observed)return '我会把开头的观察和你选择这个地点的原因放近一点。读完你遇到的难题，就该知道住得近能让你怎样再试一次。';
 }
 return '';
}
const prompts=[
 [/nonresponse|response rate|missing data|survey|sampling|问卷|抽样|缺失值/iu,'留下最让你拿不准的一组数据','如果有人没有回答问卷，你最担心漏掉的是哪种人？只写你实际遇到的情况。把原来怎么处理、换一种处理会不会改变结论连在一起，再引出你想学的统计方法。'],
 [/model|classifier|prediction|algorithm|accuracy|算法|模型|准确率/iu,'别让一次意外只剩一个结果','挑一次你觉得模型应该算对、却偏偏出错的情况。你先怀疑数据、假设还是判断好坏的标准？写一个你真正检查过的地方，再交代核对以后，原来的解释还剩多少说服力。'],
 [/archive|translation|memoir|oral histor|翻译|史料|档案|口述史/iu,'把两种读法放在同一个细节上','从材料里挑一个对不上号的称呼、时间或说法。先交代你原来相信哪一种，后来哪条记录让你犹豫。最后再说下一份想看的材料能帮你判别什么。'],
 [/music|piano|rhythm|composer|sound|音乐|作曲|节奏|声音/iu,'写一处能听出来的取舍','从一次试奏里选几秒钟。你原来想让听众听见什么，实际听见的又是什么？写出你动过的一个地方，例如换了进入的时机，随后再说听感怎么变。只用真实试过的细节。']
];
function academic(r,add){
 if(!['major','idea','inquiry','experience','learning','combined','creative','project'].includes(r.type))return '';
 const mode=prompts.find(([re])=>re.test(r.essay));
 const question=line(r,/wonder|why (?!I (?:want|chose))|whether|puzzl|expected|instead|yet |but |困惑|为什么|好奇|却|但|原以为/iu);
 const work=r.lines.find(l=>l.f.act&&!l.f.vague&&!l.f.future);
 const anchor=question||work||r.lines[0];
 if(mode){
  const w=line(r,mode[0]);
  add('thinking',mode[1],'回到'+para(w)+'。'+mode[2],w);
 }else{
  add('puzzle','把兴趣缩小到一个还想追下去的问题',para(anchor)+'可以试着从一处意外写起。'+(question?'先保留你觉得奇怪的地方。':'回想当时哪件事和你原来的预想不一样。')+'先给读者一个看似说得通的解释，再写出它解释不了的那一处。这样下一步查资料、动手试或找人讨论，读者就明白你为什么要去做。',anchor);
 }
 const onlyInterest=r.type==='idea'||r.type==='inquiry'||r.type==='creative';
 add(onlyInterest?'explore':'method',onlyInterest?'保留你主动多走的那一步':'让读者看见你为什么要学这个专业',(work?'从'+para(work)+'里选一次你亲手做的尝试。':'想一件没人要求你做、你却自己去查过的事。')+(onlyInterest?'你读到或试出了什么，才决定继续？删去一项对思路没有影响的履历，给这个转折留两句。如果到现在还没想通，也可以收在那个更准确的新问题上。':'如果换个相近专业也能解决同一个问题，你为什么偏要学这一门？挑一种它特有的提问或验证办法，解释它能分清前面哪两种可能。还没学过的内容，用打算探索的语气就够了。'),work||anchor);
 return '我会从'+para(anchor)+'往下挖。读者最想看到你碰上一个解释不通的地方，随后自己做了什么，为什么还想继续。';
}
function compactFallback(r,add){
 const last=r.lines.at(-1);
 const vague=r.lines.find(l=>l.f.vague);
 const work=r.lines.find(l=>l.f.self&&l.f.act&&!l.f.vague);
 const group=r.lines.find(l=>l.f.others&&l.f.exchange&&!l.f.vague);
 if(['community','identity','contribution','mutual','personal'].includes(r.type)){
  const a=group||work||r.lines[0];
  add('context','从一个只有熟人才懂的习惯写起','我会回到'+para(a)+'。挑一件你在这个群体里反复做、刚来的人却未必知道怎么做的事。第一次是谁带你做的？后来你又在哪一次自己做了不同的选择？写出这个变化，读者就能看出这段经历怎样留在你身上。',a);
  if(['contribution','mutual'].includes(r.type))add('give','把想带到校园的做法缩小一点','先写你过去怎样知道别人需要帮忙，再选一件到了新环境还做得到的小事。设想对方和你原先遇到的人想法不同，你会先听谁的意见、怎么调整？这比预告整个社群会因此改变更可信。',last);
 }
 if(['activity','lead','challenge'].includes(r.type)){
  const a=work||group||r.lines[0];
  add('agency','从做过的事情里挑一次取舍',para(a)+'是可以停下来多写一句的地方。当时另一个也合理的办法是什么？把你没有选它的原因写出来。若是时间不够，写清你为了保住哪件事，主动推迟了哪件事。读者才知道这次选择的难处。',a);
  add('effect','用下一次行动检验这次经验','把结尾留给后来一次相似的处境。你提前做了什么，或有哪件以前会做的事这次刻意没做？若没有第二次经历，回到现场，写一个让你决定继续或叫停的具体反馈。',last);
 }
 if(['roommate','short','joy','thanks'].includes(r.type)){
  const guide={roommate:'想象一个普通的周三晚上。你会邀请室友一起做什么，又会怎样照顾对方想安静一会儿的需要？只选一件你平时真会做的小事。',short:'读者已经知道题目了。把重述题目的词划掉，再看留下的名词或动作，能否让熟悉你的人一下认出你。题目只要几个词时，不用再补一句人生感悟。',joy:'把最舍不得结束的那几秒写慢。你会停下来再听一遍、忍不住多试一次，还是立刻拉个人来看？挑一个符合你的动作。快乐写到这里，可以不用再解释它让你学到了什么。',thanks:'把这段念给收信人听。对方会记得你说的是哪一天、哪一句话吗？用一个只有你们知道的细节定位那件事，再告诉对方，今天你还保留着哪个受他影响的习惯。'};
  add('voice','把字数留给最像你的地方',guide[r.type],work||last);
 }
 for(const p of r.priorities){
  if(add.size()>=2)break;
  let move=clean(p.step);
  const l=r.lines.find(x=>p.step.includes('第 '+x.p+' 段'))||work||last;
  if(move.length<65&&!r.mini)move+=add.size()?'改完后看看这部分有没有给读者一条前面还不知道的信息。只重复自己的感受时，就停在前面那个细节上。':'先在草稿旁写下当时另一个也合理的选择。比较这两种做法，读者才知道你出于什么考虑。';
  add(p.key,p.title,move,l);
 }
 if(vague&&!r.mini&&add.size()<3){
  const a=at(vague,/a difference|real.world|world.class|passion|impact|invaluable|opportunities|steward|成长|受益匪浅|世界一流|机会|改变世界/iu);
  add('economy','从最容易移到别篇的那句腾字数','先把'+a+'所在的概括删掉，再连着读前后两句。少掉的是一条新信息，还是对上一句的评价？如果只是评价，省下的字数刚好可以换成一个当时的反应或决定。',vague);
 }
}
export function revisionPlan(r){
 if(r.plan)return r.plan;
 const items=[];
 const add=(key,title,step,l)=>{
  if(items.length>=(r.mini?1:3)||!step||items.some(x=>x.title===title||x.step===step))return;
  items.push({key,title,step,p:l?.p});
 };
 add.size=()=>items.length;
 if(r.reader){
  for(const p of r.priorities)add(p.key,p.title,clean(p.step));
  return {brief:r.summary,items};
 }
 let brief=collaboration(r,add);
 if(!items.length)brief=study(r,add);
 if(!items.length)brief=academic(r,add);
 if(!items.length)compactFallback(r,add);
 if(!r.mini&&items.length===1){const p=r.priorities.find(x=>x.key!==items[0].key);if(p)add(p.key,p.title,clean(p.step));}
 if(!brief)brief=clean(r.diagnosis?.why||r.summary);
 return {brief,items};
}
