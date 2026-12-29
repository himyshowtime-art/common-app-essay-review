// This is a fixed, original teaching example, not a live model response.
export const example={
 prompt:'Why do you want to study your chosen major? (150 words)',
 essay:`I had already outlined “31%” in green marker when I remembered the half days.

In October, our cafeteria threw away 31% less food than it had in September. Our environmental club had put up signs asking students to take only what they would eat, and I was excited to announce that our campaign had worked.

I decided to ask the cafeteria manager how many lunches she had served each month. During exams, students went home before lunch. When I divided the weight of the scraps by the number of lunches served, the two months looked almost identical.

This experience taught me that numbers can tell different stories. I want to study statistics because I love working with data and hope to make a positive impact on my community.`
};
export const exampleReview={
 impression:'如果要把你介绍给一位没读过这篇文书的同事，我会说，你是那个已经拿绿笔描好了“31%”，却还愿意去食堂查一遍午餐份数的学生。你很想让社团的努力得到认可，所以当你亲手算出一个没那么漂亮的结果时，我开始相信，你对数字的好奇能胜过你对好消息的期待。',
 doubt:'我读到“almost identical”时，最想听你接着说，换了分母以后，你还有什么没弄明白？你却用“make a positive impact”收了尾。我相信你做事认真，还没听够你为什么想学统计。把最后两句留给那张告示和你还想做的比较。',
 priorities:[
  {id:8,step:'把公益愿望换成一个统计问题。如果十月没有贴告示，食堂会扔掉多少食物？把这个没法直接称出来的数写进结尾。'},
  {id:7,step:'删去“数字能讲不同故事”的总结，让我看到总量下降和每份剩菜几乎不变，为什么可以同时成立。'},
  {id:3,step:'把社团做了什么和你当时有多想宣布成功拆开写。留住那点兴奋，后面的自我质疑才有分量。'}
 ],
 edits:[
  [1,'green marker','绿笔这个细节值得留','keep','你已经动笔写了，才想起半天课。我一下子想知道你会不会把那个数字写完。开头先不解释它的来历，第二段就会揭晓。'],
  [2,'less food','把比较对象交代清楚','keep','这里有月份、比较对象和变化幅度。我能跟着你检查这个结论。保留“our cafeteria”，它提醒我这里算的是全食堂的总量。'],
  [3,'I was excited','让读者听见你急着报喜','revise','我在意的是你也盼着那个结果是真的。给这份兴奋一句短句，再让我看到你为什么愿意回头检查。','Our environmental club had put up signs asking students to take only what they would eat. I couldn’t wait to tell everyone the signs had worked.'],
  [4,'decided to ask','把决定落到提问上','revise','下一句和计算结果已经说明你去问了。“decided to”多绕了一步，直接写你向谁要了什么数，更能看出你怎么查证。','I asked the cafeteria manager how many lunches she’d served each month.'],
  [5,'During exams','接回第一句的半天课','revise','我在这里才明白半天课为什么重要。把开头的“half days”带回来，学生提前回家和午餐份数减少就连起来了。','On exam half days, students went home before lunch.'],
  [6,'almost identical','这是整篇最关键的一句','keep','你亲手换了分母，才发现两个月很接近。留下“almost”，它比直接断言宣传失败严谨。我们还不知道没有告示时会剩下多少。'],
  [7,'different stories','写出两个数字各自回答什么','revise','“different stories”也适合放在别人的数据故事里。你手上已经有一个更有意思的区别，食堂扔掉的食物少了，每份午餐剩下的却差不多。','The cafeteria had thrown away less food. We were still leaving about as much on each tray.'],
  [8,'make a positive impact','把专业动机落在没解开的疑问上','revise','“make a positive impact”让我离开了食堂，可我还想知道如何判断告示是否有效。用你下一步想学的估计方法回答 Why Major，保留探索语气。','What I couldn’t weigh was the food we’d have thrown away that same October without the signs. I want to study statistics to learn how to estimate that missing number.']
 ].map(([id,anchor,title,action,why,text=''])=>({id,anchor,title,action,why,text})),
 marks:[
  ['answer',78,8,'点明了统计学，结尾给的动机却可以套用到许多专业。'],
  ['puzzle',70,6,'比较口径改变了结论，下一步想追究的问题还藏在故事里。'],
  ['motive',72,3,'期待社团成功和愿意核查之间的张力很真实，专业兴趣的延续写得少。'],
  ['detail',94,1,'绿笔和半天课同时出现，让一次犹豫变得可见。'],
  ['agency',93,4,'主动索取午餐份数是你自己的决定，和社团贴告示的工作分得清楚。'],
  ['explore',88,4,'找到了检验结论需要的另一组实际记录，尚未提出后续的比较方案。'],
  ['thinking',90,6,'能主动检查原本支持自己的证据，并接受不同的结果。'],
  ['method',81,6,'展示了平均数和总量的区别，仍可以追问怎样判断告示的实际效果。'],
  ['choice',63,8,'“love working with data”没有讲清楚你希望从统计学里学到哪种方法。'],
  ['focus',76,7,'前文紧扣同一件事，最后两句突然转向宽泛感慨。'],
  ['voice',81,1,'开头像一个人在回忆自己当时的犹豫，结尾失去了这份个人语气。'],
  ['economy',78,7,'篇幅合规，最后两句仍有空间换成更具体的追问。']
 ].map(([key,rate,id,reason])=>({key,rate,id,reason}))
};
