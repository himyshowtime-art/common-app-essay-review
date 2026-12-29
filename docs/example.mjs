// Invented teaching example. Neither the school nor its offerings represent a real institution.
const a='I took the same bus home every afternoon and still couldn’t tell my little brother when to meet me at the stop.';
const b='My spreadsheet said the average wait was nine minutes. On Thursdays, when he had piano at four, the average was useless.';
const c='In Alderwick’s Transit Planning seminar, students work with arrival records from the buses I ride.';
const d='I’d use those records to compare how often two routes with the same average wait would get my brother to piano on time.';
const e='I’m also excited about the Urban Mobility Lab and the student-run Bicycle Cooperative.';
const f='What sold me on Alderwick was its Tuesday field block. The college keeps an afternoon free of classes so students can return to the same site each week.';
const need='On Thursdays I can’t risk trying the slower route and making my brother late.';
const g='I’d spend mine riding the two routes with a stopwatch, starting at the school bell.';
const h='Of course, I’d have to figure out whether Tuesdays could tell me anything about Thursdays.';
export const example={prompt:'Why do you want to attend Alderwick University? (200 words)',essay:[a+' '+b,c+' '+d+' '+e,f+' '+need+' '+g+' '+h].join('\n\n')};
const evidence={
 answer:[[5,'In Alderwick’s Transit Planning seminar','交通规划课直接回应选校原因。'],[5,'The college keeps an afternoon free of classes','校历又补充了课堂外的学习条件。']],
 resource:[[7,'students work with arrival records from the buses I ride.','课程名称和可用材料都能辨认。'],[6,'The college keeps an afternoon free of classes','说明了外出时段的用法，另两处只提到名称。']],
 motive:[[7,'when to meet me at the stop','接弟弟的日常需求让选材有了个人来由。'],[8,'On Thursdays, when he had piano at four, the average was useless.','要紧的是四点前能否赶到，平均等车时间帮不上忙。']],
 fit:[[11,'On Thursdays, when he had piano at four, the average was useless.','周四的时间限制解释了为什么要研究班次。'],[10,'would get my brother to piano on time.','能解释为何要查记录，周二和周四怎样互证还待说明。']],
 use:[[7,'with a stopwatch, starting at the school bell.','带秒表、从放学铃响计时，行动容易想象。'],[5,'whether Tuesdays could tell me anything about Thursdays.','注意到了日期偏差，还没说如何处理。']],
 distinct:[[5,'What sold me on Alderwick was its Tuesday field block.','固定外出时段是这所学校可辨认的安排。'],[2,'I can’t risk trying the slower route','解释了为何避开周四，但其他空闲下午似乎也能完成。']],
 economy:[[4,'the Urban Mobility Lab and the student-run Bicycle Cooperative.','两个新机构把读者的注意力从公交问题上带开了。'],[4,'whether Tuesdays could tell me anything about Thursdays.','最后的自问很像本人说话，后面还可以留一点推理。']]
};
export const exampleReview={
 diagnosis:{verdict:'保留主线',why:'弟弟的钢琴课把选校理由和生活里的一个判断连在一起。读者能看懂为什么这门课对你有用。',keep:'九分钟和四点这两个数字都保留。它们分别代表统计结果和弟弟真正的需要。',missing:'尚未交代自己坐车计时会补上公交到站记录里没有的哪段信息。'},
 comments:[{quote:e,comment:'刚读到两条线路的比较，读者正想知道你会怎样试。这里一下子多了两个机构，后文也没有再用到。',move:'先删去这两项。如果实验室确实能帮你处理两个工作日的差异，再把具体方法接回去。'},{quote:h,comment:'最后这个自问说明你已经意识到两个工作日不能直接等同。它比前面的机构名称更能说明你的思考。',move:'保留问题，往前补一层判断。哪些信息可以靠实地走访获得，哪些需要另看周四的记录？'}],
 findings:[
  {key:'course',items:[{resource:'Alderwick’s Transit Planning seminar',identified:true,detail:'students work with arrival records from the buses I ride.',personal:b,bridge:'compare how often two routes with the same average wait would get my brother to piano on time.',action:'I’d use those records to compare how often two routes with the same average wait would get my brother to piano on time.',revision:'保留课堂数据和弟弟四点的约束。读者已经知道你需要这门课的原因，不必再加课号或教授。',analysis:'弟弟赶不赶得上钢琴课，解释了为什么你需要到站记录。你把“等多久”换成了“迟到几次”，课程选择就有了自己的理由。'}]},
  {key:'research',items:[{resource:'the Urban Mobility Lab',identified:true,detail:'',personal:'',bridge:'',action:'',revision:'查这个组究竟研究哪种出行问题。若不能帮你区分周二和周四这两类情况，删掉名字比再加一位教授更好。',analysis:'目前只看得到实验室名称。如果说不出它比课堂数据多提供哪种方法，这个名字可以删。'}]},
  {key:'program',items:[]},
  {key:'practice',items:[{resource:'the student-run Bicycle Cooperative.',identified:true,detail:'',personal:'',bridge:'',action:'',revision:'建议先删。只有成员的日常工作能解决弟弟赶课时遇到的具体困难，才值得为它单开一句。',analysis:'能看出这是学生运营的组织。全文还没有解释，你为什么会从等公交想到参与自行车合作社。'}]},
  {key:'mechanism',items:[{resource:'its Tuesday field block.',identified:true,detail:'The college keeps an afternoon free of classes so students can return to the same site each week.',personal:need,bridge:'',action:g,revision:'把周四不敢试慢车的顾虑放在周二安排之前。解释哪种现场信息可以跨日参考，哪种必须另看周四记录。',analysis:'周二可以试走另一条线，弟弟不用冒迟到的风险。还要说清周二的观察能帮你判断周四的哪一部分。'}]},
  {key:'place',items:[]}
 ],
 marks:[
  ['answer',10,c,'从选课到安排周二下午，你写出了自己为什么愿意在这里读书。','保留这两次选择，足以回答原题。'],
  ['resource',13,c,'到站记录和每周固定的外出时段都很具体，实验室与合作社则只剩名字。','把篇幅留给能改变研究办法的资源。'],
  ['motive',15,b,'九分钟的平均值算得出来，弟弟会不会迟到却答不出来。我能记住你为何在意这件事。','保留周四四点这个约束，它让问题有了后果。'],
  ['fit',21,d,'你解释了为何需要到站数据。周二去试走的理由成立，两个工作日能否比较还没说清。','区分现场观察能弄清的事和必须靠历史记录才能比较的事。'],
  ['use',12,g,'你有明确的出发时间和比较对象，但还没解释在车上计时能为已有记录补什么。','先选一个到站记录看不到、自己坐车才能观察的环节。'],
  ['distinct',7,f,'固定的周二让人认得出这所学校，但读者还不知道为什么值得每周回同一个站。','交代一次走访看不到什么，让固定时段成为选校理由。'],
  ['economy',8,h,'末尾的自问保留了你的幽默和谨慎。中间突然出现的两个名称打断了这条思路。','压缩资源清单，给最后那个疑问留一点回答的空间。']
 ].map(([key,,,reason,direction])=>({key,reason,direction,checks:evidence[key].map(([points,quote,reason],i)=>({id:i?"b":"a",points,quote,reason}))})),
 impression:'我会记住一个给弟弟算公交时间的人。你已经会算平均数，也知道它回答不了家里真正关心的问题。读到这里，我相信你会带着自己的问题走进交通规划课。',
 doubt:'周二实地坐车，能为周四赶课的判断补上什么？这个问题决定了我会把固定外出时段看作真正的选校理由，还是一个有趣的巧合。',
 priorities:[
  {key:'fit',step:'先分清两份材料各能回答什么。回到弟弟赶课这件事，看看到站记录漏掉了哪段时间，再判断周二实地观察能不能补上它。'},
  {key:'distinct',step:'给实验室和自行车合作社做一次取舍。如果它们都不能推进前面的问题，就把篇幅还给每周回到同一站点的理由。'}
 ]
};
