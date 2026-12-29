// Original fictional draft. One live GPT assessment, then editorial review of the reasoning and feedback.
export const draft={
 "prompt": "Northwestern sits on Lake Michigan, near Evanston and Chicago. What about this location appeals to you, and why? (fewer than 200 words)",
 "essay": "Our creek was clearest the morning my model said it would be muddiest. I had used rainfall totals to predict how much sediment would wash downstream. I wrote “bad data” in the margin of my notebook and moved on. A week later, I noticed the time stamps. I had compared a sample taken seven hours after a storm with one taken twenty minutes after it.\n\nAt Northwestern, I would love to study environmental engineering on the shores of Lake Michigan. Chicago offers countless opportunities to gain real-world experience, and Evanston has the perfect balance of a college town and a big city. I am also excited by the prospect of collaborating with leading researchers across disciplines.\n\nWith the lake just a short walk away, I could return to the same stretch of shore several times in one afternoon. I hope to become a responsible steward of our planet."
};
export const feedback={
 "diagnosis": {
  "verdict": "调整重心",
  "why": "选材值得保留。开头讲自己怎样误判数据，结尾讲住得近很方便。中间去介绍两座城市，把这两件原本相关的事隔开了。",
  "keep": "把“bad data”和雨后 20 分钟、7 小时的差别留在一起。读者能看到你愿意重新检查自己做出的判断。",
  "missing": "还差一步推理。两次观察离降雨的时间不同，光凭那两份记录就很难判断模型究竟错在哪里。能多次回到湖边，恰好让你有机会观察这个时间差。"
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
   "reason": "原来对数据的误判很有个人辨识度。你还没说清由此多了哪一种选校需求。",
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
 "impression": "我会记住那个在笔记本边上写下“bad data”、一周后又回头看时间戳的学生。读完第二段，我却几乎忘了第一段留下的问题。写到可以在一下午重返同一段湖岸时，你才把我带回来。",
 "doubt": "你发现两次采样的时间不同以后，为什么会希望下一次能在同一个下午回去好几趟？",
 "priorities": [
  {
   "key": "personal",
   "step": "第一段写到 20 分钟和 7 小时之后，先解释这让你开始怀疑什么。模型可能漏了变量，两次观察也可能根本无法直接比较。保留这种不确定性，不要声称已经找到了误差的原因。"
  },
  {
   "key": "access",
   "step": "把末段步行回湖边的画面提到这一步之后。可以写你想在一次降雨后的不同时间回到同一处，观察水的浑浊程度如何变化。溪流和湖泊的条件不同，带到大学的是你新学会的提问方式。"
  },
  {
   "key": "economy",
   "step": "先拿掉第二段的城市赞美和名师合作，再读一遍。如果现在更容易理解你为什么想住在湖边，就不用把它们加回来。结尾停在你下一次会怎样记录时间，比环保宣言更能让人记住你。"
  }
 ]
};
