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
 diagnosis:{verdict:'保留主线',why:'这就解释了你为什么想上那门交通规划课。可我刚想看你会怎么比较两条路线，你就写到了实验室和自行车合作社。读到这里，我还在惦记弟弟那趟车。',keep:'最后一句先别删。你自己也怀疑，周二试坐的结果能不能用在周四。这是全文最值得往下写的地方。',missing:'你特意写了从放学铃响就按下秒表。这个细节很好，可惜你刚写到这里就收笔了。'},
 comments:[{quote:e,comment:'这句里的两个名字，下文都没再出现。我试着跳过这句，发现下一段讲周二去坐车，恰好接得上前面的路线比较。',move:'我会先删掉这句。要是实验室恰好有办法帮你比较不同工作日的班次，可以只留这一项，写清你想借用什么方法。'},{quote:h,comment:'我喜欢你在最后犹豫了一下。弟弟周四才上课，你也知道周二跑一趟不能替他打包票。',move:'往前补一句，写一个你觉得换了日期也能比较的细节。剩下还拿不准的部分，留给最后这个问句就好。'}],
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
  ['resource',13,c,'到站记录和每周固定的外出时段都很具体，实验室与合作社则只剩名字。','先删掉合作社。留住你真打算拿来比较两条路线的到站记录。'],
  ['motive',15,b,'九分钟的平均值算得出来，弟弟会不会迟到却答不出来。我能记住你为何在意这件事。','把“周四四点”留在开头。没有这个时间，九分钟是长是短就很难说了。'],
  ['fit',21,d,'你解释了为何需要到站数据。周二去试走的理由成立，两个工作日能否比较还没说清。','说说周二亲自走一遍能量出什么，周四的班次又要查哪份记录。'],
  ['use',12,g,'你有明确的出发时间和比较对象，但还没解释在车上计时能为已有记录补什么。','先选一个到站记录看不到、自己坐车才能观察的环节。'],
  ['distinct',7,f,'周四不能拿弟弟的课冒险，这一点我懂。但为什么每周都值得回去走一次？','选一个只去一次就看不出的变化，解释为什么你想连续几个周二都回去。'],
  ['economy',8,h,'末尾的自问保留了你的幽默和谨慎。中间突然出现的两个名称打断了这条思路。','第二段末尾可以省掉一句，给结尾的疑问留一点回答的空间。']
 ].map(([key,,,reason,direction])=>({key,reason,direction,checks:evidence[key].map(([points,quote,reason],i)=>({id:i?"b":"a",points,quote,reason}))})),
 impression:'读到“平均等九分钟”，我以为你在找最快的路线。写到弟弟周四四点要上钢琴课，我才明白，你担心的是他会不会迟到。',
 doubt:'从铃响到上车，哪一段时间是光看公交到站记录算不出来的？',
 priorities:[
  {key:'fit',title:'把秒表和到站记录放在一起写',step:'比如，你想计时的是从教室走到车站这段路吗？如果是，写清多走几分钟会不会刚好错过一班车。这样我就明白，手里已经有了公交数据，你为什么还想自己跑一趟。'},
  {key:'distinct',title:'删掉第二段末尾的两个名字，给周二多留一句',step:'先把实验室和自行车合作社那句拿掉。用省下来的篇幅交代，哪件事你可以在周二反复试，哪件事还得去查周四的记录。这样最后的疑问就有了着落。'}
 ]
};
