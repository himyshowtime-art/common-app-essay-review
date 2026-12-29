// Original fictional draft. One live GPT assessment, then editorial review of the reasoning and feedback.
export const draft={
 "prompt": "Northwestern sits on Lake Michigan, near Evanston and Chicago. What about this location appeals to you, and why? (fewer than 200 words)",
 "essay": "Our creek was clearest the morning my model said it would be muddiest. I had used rainfall totals to predict how much sediment would wash downstream. I wrote “bad data” in the margin of my notebook and moved on. A week later, I noticed the time stamps. I had compared a sample taken seven hours after a storm with one taken twenty minutes after it.\n\nAt Northwestern, I would love to study environmental engineering on the shores of Lake Michigan. Chicago offers countless opportunities to gain real-world experience, and Evanston has the perfect balance of a college town and a big city. I am also excited by the prospect of collaborating with leading researchers across disciplines.\n\nWith the lake just a short walk away, I could return to the same stretch of shore several times in one afternoon. I hope to become a responsible steward of our planet."
};
export const feedback={
 "diagnosis": {
  "verdict": "调整重心",
  "why": "可我还在琢磨这两次采样能不能放在一起比，第二段已经开始介绍芝加哥了。读到最后你说，住在湖边，一下午就能往返好几次，我才又想起开头那本笔记。",
  "keep": "别删掉你在页边写下的“bad data”。有了这个有点草率的判断，一周后翻回去看时间戳的动作才有意思。",
  "missing": "把最后一段那句写湖岸的话挪到第一段后面。我想马上知道，那次误判让你下次到水边时想换个什么做法。"
 },
 "comments": [
  {
   "quote": "I wrote “bad data” in the margin of my notebook and moved on.",
   "comment": "“bad data” 这两个字我舍不得删。你当时已经给这件事下了结论，过了一周却又翻回那一页。",
   "move": "如果还记得是什么让你起了疑心，就在核对时间之前写一句。"
  },
  {
   "quote": "Chicago offers countless opportunities to gain real-world experience, and Evanston has the perfect balance of a college town and a big city.",
   "comment": "刚读到两次采样差了好几个小时，我正等你说下回打算怎么取样。这里突然开始介绍城市，我有点跟不上了。",
   "move": "试着把这一段拿掉，直接接上那句一下午能走回湖边好几次的话。"
  },
  {
   "quote": "I hope to become a responsible steward of our planet.",
   "comment": "我更喜欢你刚才写的那个来回走了好几趟的人。写到保护地球，反而看不见他了。",
   "move": "结尾可以回到那本笔记上。如果两次读数又对不上，这回你会先看哪里？"
  }
 ],
 "findings": [],
 "marks": [
  {
   "key": "answer",
   "checks": [
    {
     "id": "a",
     "points": 10,
     "quote": "study environmental engineering on the shores of Lake Michigan.",
     "reason": "点出湖边与专业方向，确实回应题目关心的地点。"
    },
    {
     "id": "b",
     "points": 8,
     "quote": "Chicago offers countless opportunities to gain real-world experience",
     "reason": "原因分散在首尾两段，中间没有把它们接起来。"
    }
   ],
   "reason": "地点选得对。读者知道你想在湖边学环境工程，还需要更早看到这个选择的原因。",
   "direction": "让样本的时间差直接引出你看重的地理条件。"
  },
  {
   "key": "place",
   "checks": [
    {
     "id": "a",
     "points": 8,
     "quote": "study environmental engineering on the shores of Lake Michigan.",
     "reason": "能清楚看出具体地点是密歇根湖岸，地点辨识明确。"
    },
    {
     "id": "b",
     "points": 7,
     "quote": "With the lake just a short walk away",
     "reason": "步行可达很具体，写到城市时又停在笼统的比较。"
    }
   ],
   "reason": "湖岸的步行距离很有用。两座城市的优点和你的问题没有形成同样的联系。",
   "direction": "集中写能在同一天下午多次抵达同一地点这件事。"
  },
  {
   "key": "personal",
   "checks": [
    {
     "id": "a",
     "points": 9,
     "quote": "Our creek was clearest the morning my model said it would be muddiest.",
     "reason": "模型预期和实际观察碰撞，兴趣有了可信的来由。"
    },
    {
     "id": "b",
     "points": 8,
     "quote": "I could return to the same stretch of shore several times in one afternoon.",
     "reason": "能看出你重视反复观察，但还未完全说明这种吸引力为何属于你。"
    }
   ],
   "reason": "你先写下“bad data”，一周后才想到核对采样时间。这段经历很有意思，却和选校原因隔了一整段。",
   "direction": "交代为什么一次参观或一份静态记录回答不了你的疑问。"
  },
  {
   "key": "access",
   "checks": [
    {
     "id": "a",
     "points": 6,
     "quote": "With the lake just a short walk away, I could return to the same stretch of shore",
     "reason": "短距离支持反复观察，这一选择还可接回时间差。"
    },
    {
     "id": "b",
     "points": 6,
     "quote": "I could return to the same stretch of shore several times in one afternoon.",
     "reason": "已经有地点和频率，比较哪一种变化还不清楚。"
    }
   ],
   "reason": "反复回到湖岸已经是清楚的行动。还欠一个观察对象，以及为什么要隔一段时间再看。",
   "direction": "选一个想追踪的变化，写清连续观察和只看一次的差别。"
  },
  {
   "key": "voice",
   "checks": [
    {
     "id": "a",
     "points": 4,
     "quote": "I wrote “bad data” in the margin of my notebook and moved on.",
     "reason": "有个人化的小动作和反思，能区分于通用模板。"
    },
    {
     "id": "b",
     "points": 4,
     "quote": "I hope to become a responsible steward of our planet.",
     "reason": "结尾语气略偏宣传化，但整体仍像学生本人在陈述经历。"
    }
   ],
   "reason": "在页边写下两个词很自然。结尾忽然变成每位环保爱好者都能说的口号。",
   "direction": "保留笔记本里的动作，结尾回到你的记录习惯。"
  },
  {
   "key": "economy",
   "checks": [
    {
     "id": "a",
     "points": 4,
     "quote": "Evanston has the perfect balance of a college town and a big city.",
     "reason": "篇幅大致合理，但这类概括占了本可用于具体说明的空间。"
    },
    {
     "id": "b",
     "points": 3,
     "quote": "collaborating with leading researchers across disciplines.",
     "reason": "表达清楚，但与前后内容连接偏松，略显套话。"
    }
   ],
   "reason": "篇幅合规。中间的名师和城市挤开了最有意思的发现。",
   "direction": "把这部分留给误判发生后你想如何改进观察。"
  }
 ],
 "impression": "雨后 20 分钟和 7 小时的两份水样，是你想住在湖边最有说服力的理由。把末段那句能走回湖岸好几次的话接到这里，第二段的城市介绍就可以删了。",
 "doubt": "如果同一场雨过后，你能回到同一段湖岸三次，你最想记下什么？",
 "priorities": [
  {
   "key":"personal","title":"在两次采样的时间后面，停一下",
   "step":"你写了“20 分钟”和“7 小时”，却没告诉我这一眼让你对哪个判断起了疑心。是模型漏掉了雨停后的时间，还是两次采样本来就不能直接比？选你当时真正在想的那个问题写下来。即便还没找到答案，我也知道你下次为什么想再去看。"
  },
  {
   "key":"access","title":"用一个下午写清住得近的好处",
   "step":"把末段那句可以走回同一段湖岸好几次的话接到开头。你已经写了能去几趟，接下来写第二趟比第一趟能多知道什么。比如，如果你关心雨后水体的变化，可以说想在同一段湖岸反复看水什么时候变浑、什么时候又变清。只挑你真想追踪的变化。"
  },
  {
   "key":"economy","title":"删掉城市介绍，结尾回到那本笔记",
   "step":"题目让你挑最吸引你的地方，单写湖岸就能答好。芝加哥机会多、埃文斯顿生活方便和可以接触名师这几句，删掉都不影响你的选择。结尾也可以不谈保护地球。假如下次读数又和预测相反，你会先在笔记本上多记下什么？这个小动作就够了。"
  }
 ]
};
