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
 comments:[
  {quote:'the average was useless.',comment:'我喜欢你刚算出平均等九分钟，就说这个数没用。',move:'弟弟问的是几点出门才赶得上课。万一今天要等十五分钟呢？有了四点那堂钢琴课，“useless” 这个词就很有分量。'},
  {quote:e,comment:'试着把最后一句盖住，连着读一遍。上一句说想比较两条公交线路，下一段就说每周二下午都能去试坐。',move:'这样读很顺。实验室和自行车合作社在后面都没派上用场，这句可以删掉。'},
  {quote:h,comment:'最后这个疑问值得留。试着先答一半。比如，周二可以掐表量一量从教室走到车站要多久。',move:'多走两分钟，会不会刚好错过周四那班车？这时你得翻出课上的到站记录。写到这里，我就明白那门课和周二下午为什么缺一不可了。'}
 ],
 findings:[
  {key:'course',items:[{resource:'Alderwick’s Transit Planning seminar',identified:true,detail:'students work with arrival records from the buses I ride.',personal:b,bridge:'compare how often two routes with the same average wait would get my brother to piano on time.',action:'I’d use those records to compare how often two routes with the same average wait would get my brother to piano on time.',revision:'保留课堂数据和弟弟四点的约束。读者已经知道你需要这门课的原因，不必再加课号或教授。',analysis:'弟弟赶不赶得上钢琴课，解释了为什么你需要到站记录。你把“等多久”换成了“迟到几次”，课程选择就有了自己的理由。'}]},
  {key:'research',items:[{resource:'the Urban Mobility Lab',identified:true,detail:'',personal:'',bridge:'',action:'',revision:'查这个组究竟研究哪种出行问题。若不能帮你区分周二和周四这两类情况，删掉名字比再加一位教授更好。',analysis:'目前只看得到实验室名称。如果说不出它比课堂数据多提供哪种方法，这个名字可以删。'}]},
  {key:'program',items:[]},
  {key:'practice',items:[{resource:'the student-run Bicycle Cooperative.',identified:true,detail:'',personal:'',bridge:'',action:'',revision:'建议先删。只有成员的日常工作能解决弟弟赶课时遇到的具体困难，才值得为它单开一句。',analysis:'能看出这是学生运营的组织。全文还没有解释，你为什么会从等公交想到参与自行车合作社。'}]},
  {key:'mechanism',items:[{resource:'its Tuesday field block.',identified:true,detail:'The college keeps an afternoon free of classes so students can return to the same site each week.',personal:need,bridge:'',action:g,revision:'把周四不敢试慢车的顾虑放在周二安排之前。解释哪种现场信息可以跨日参考，哪种必须另看周四记录。',analysis:'周二可以试走另一条线，弟弟不用冒迟到的风险。还要说清周二的观察能帮你判断周四的哪一部分。'}]},
  {key:'place',items:[]}
 ],
 marks:[
  ['answer',10,c,'你选这门课有个很实际的理由，想知道该让弟弟几点出门。','保留交通规划课和周二的实地走访。这两处已经足够回答题目。'],
  ['resource',13,c,'到站记录和每周固定的外出时段都很具体，实验室与合作社则只剩名字。','留住到站记录。若实验室和合作社都帮不上这次比较，就删掉这两个名字。'],
  ['motive',15,b,'你每天都坐这趟车，却答不上弟弟一个很简单的问题。这个开头很抓人。','把“周四四点”留在开头。没有这个时间，九分钟是长是短就很难说了。'],
  ['fit',21,d,'你解释了为何需要到站数据。周二去试走的理由成立，两个工作日能否比较还没说清。','说说周二亲自走一遍能量出什么，周四的班次又要查哪份记录。'],
  ['use',12,g,'你写了从放学铃响开始计时。我还想知道，秒表会比公交记录多量出哪一段时间。','把放学铃响到上车的时间算进去。两条线平均等车时间相同，哪条更容易让弟弟赶上四点的课？'],
  ['distinct',7,f,'周四不能拿弟弟的课冒险，这一点我懂。但为什么每周都值得回去走一次？','选一个只去一次就看不出的变化，解释为什么你想连续几个周二都回去。'],
  ['economy',8,h,'我读到第三段才知道你一直不敢在周四试另一条线。这个顾虑出现得有点晚。','把周四不敢试慢车那句挪到第一段末尾，再引出周二的安排。']
 ].map(([key,,,reason,direction])=>({key,reason,direction,checks:evidence[key].map(([points,quote,reason],i)=>({id:i?"b":"a",points,quote,reason}))})),
 impression:'我会围着弟弟那堂四点的钢琴课来改。它解释了你为什么要学交通规划，接下来就写清楚，学校留出的周二下午能帮你解决周四的什么难题。',
 doubt:'从铃响到上车，哪一段时间是光看公交到站记录算不出来的？',
 priorities:[
  {key:'fit',title:'把周四不敢试车的顾虑提前',step:'第一段算出了平均等九分钟，读者可能会想，你每天都坐车，为什么不自己试试另一条线？把第三段那句不敢让弟弟迟到的话挪到这里。你没有拿他的钢琴课冒险，才会格外在意学校每周留出的那个下午。这个顺序更能让人看懂你为什么选这里。'},
  {key:'resource',title:'删去两个名字，交代课上的记录从哪儿来',step:'我会删掉实验室和自行车合作社那句，把字数留给 “the buses I ride”。这门大学课程用的恰好是你家那两条线路的数据吗？如果确实如此，交代学校和你家共用哪套公交系统。如果课程只教分析方法，就写你打算怎样把学到的办法带回家试。'},
  {key:'distinct',title:'最后那个疑问，可以先答一半',step:'周二的车准时，不能保证周四也准时。但从教室走到车站要几分钟，或许可以在几个周二反复量。假如走慢两分钟就会错过一班车，你还得回去查周四的到站记录。选一个你真正想量的环节，写清秒表能回答什么，课上那份记录又能补什么。'}
 ]
};
