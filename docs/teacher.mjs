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
   "comment": "这句值得留。先把问题归给数据，后来又去翻记录，读者才看得到你改变了判断。删掉这次草率的决定，开头就只剩一次顺利的发现。",
   "move": "保留这句和后面的时间戳。省下解释自己“严谨”的篇幅，让读者从前后对照里得出结论。"
  },
  {
   "quote": "Chicago offers countless opportunities to gain real-world experience, and Evanston has the perfect balance of a college town and a big city.",
   "comment": "上一段刚发现两个样本不能轻易放在一起比，我在等你说下一次会怎样取样。这里转去介绍城市，最值得追问的线索断了。",
   "move": "删去这层概括。原题让你挑最吸引自己的地方，单写湖岸就足够。除非两座城市能改变你观察水体的办法，否则不用分别补写。"
  },
  {
   "quote": "I hope to become a responsible steward of our planet.",
   "comment": "前一句让我看见你一下午几次走回湖边。这句把一个有具体习惯的人写成了任何想保护环境的申请者。",
   "move": "收在一次可想象的观察上。可以呼应开头的笔记本，想清楚下一次你会在写下“bad data”以前先核对哪一项。"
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
   "key": "personal",
   "title": "先说你对哪一个判断起了疑心",
   "step": "在“20 分钟”和“7 小时”后面补一句。你当时开始怀疑模型漏掉了什么，还是觉得这两次采样本来就不能直接比？写你当时真正在想的那个问题。"
  },
  {
   "key": "access",
   "title": "把湖边那句提前",
   "step": "写清楚能走回湖边几趟对你有什么用。比如，你想看看同一场雨过后，水会在多久之后变浑、又在多久之后变清吗？只选你真想观察的变化。"
  },
  {
   "key": "economy",
   "title": "试着拿掉第二段，连起来读一遍",
   "step": "如果从笔记本直接读到湖岸更顺，就不用把两座城市和名师合作再加回来。结尾可以落在笔记本上。下一次，你会在水样旁边多记下什么？"
  }
 ]
};
