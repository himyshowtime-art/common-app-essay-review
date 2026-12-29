"""Internal criteria. A criterion has a positive anchor, a common failure, and a coaching question."""
VERSION = "1.0.0"
# id | short title | high evidence | weak evidence | specific revision probe
DATA = """answer|回应原题|逐一回应题干动作、对象和限定，分得清必答与选答|同话题却回避关键子问或写错受众|把题目里的要求分行，哪一行还找不到回答？
detail|个人证据|一个细节能让读者核实作者的判断或理解其处境|细节只是布景，抽掉也不影响论点|圈出一处只有你能说清的动作或观察，它说明了什么？
agency|个人选择|清楚区分自己、同伴与既有条件，能看见本人做的决定|借团队结果或机构名气替代本人作用|如果没有你，哪一个决定会不同？
thinking|思考过程|读得出怎样判断、权衡、困惑或改变了理解|一句“学到很多”跳过原因|哪条新信息让你重新考虑了原来的解释？
voice|个人声音|用词和观察角度具体自然，有自己的喜好、习惯或犹豫|像机构宣传语或可以互换的自我评价|哪句话你不会当面说给同学听？用你自己的话重讲。
economy|篇幅利用|关键解释有空间，句子通顺，删掉一句会少一层信息|重复背景、堆砌形容词或句法妨碍理解|先删哪句重复的概括，能换回多少词？
focus|主线衔接|每一段都推进同一个问题，转折能说清原因|跳换素材，让读者自己推导联系|两个片段中间，缺的是哪个“因为”？
motive|个人动机|写清为什么本人一直在意，近期好奇也成立|从小热爱、家人建议、就业好就停笔|什么具体情形让你在下课后还惦记这个问题？
puzzle|学术问题|读者能复述一个想弄懂的现象、矛盾、作品选择或概念|只有宽泛领域或社会口号|在这个大方向里，哪件事你至今没想通？
explore|主动探索|展示自主追问、比较、阅读、动手或反复试想中的一个关键步骤|只报课程、竞赛、机构或导师，术语替代探索|选一次尝试，你换过什么办法或证据？
method|专业视角|说得出该学科用什么材料、尺度、概念或方法处理自己的问题|把专业等同职业，或名词与问题无关|用这个专业的办法，你会看什么、怎么判断？
choice|选择理由|选择该路径的理由具体，有别于相邻学科，不要求显式比较|任意换个专业目标仍原封不动|换成相邻专业，哪句理由会不再成立？
scope|理解边界|区分观察、推测和证实，技术或概念解释准确，承认不确定性|把个案当定律或声称已解决宏大问题|你能肯定什么，什么还要进一步检验？
next|下一步问题|下一步直接承接已有局限，允许暂不确定职业|从小实验直接跳到改变世界|给你下一个学期，你最想先补哪块能力？
goal|目标落点|交代目标场景、对象与想改变的具体问题|只有职位、头衔或空泛成功|你希望在哪个场景做成什么事？
bridge|所学与所用|解释一项学习内容怎样用于目标中的实际决定|专业、资源与职业愿望并列，没有中间环节|届时你会用学到的哪种工具做哪个判断？
resource|学校依据|选择有辨识度的课程体系、社群、机制或经历，有可核对线索|排名、名城、好教授，或换校仍成立|去掉校名后，还能凭什么认出这所学校？
use|使用方式|具体写到自己准备怎么学、参与或合作，区分愿望与保证|只列专名，默认已获实验室席位|进入后第一步具体做什么，参与资格核对了吗？
fit|个人匹配|本人已有需求与学校条件能一一对上|写完校方介绍仍看不到学生|哪一个真实的困惑会让你用到这个资源？
belong|关系与归属|呈现自己与具体群体的持续关系或有意义的互动|给群体贴标签，困境沦为个人背景板|群体里谁改变过你的做法，怎么改变的？
give|未来贡献|从曾经的做法推到校园里能采取的可信行动|保证改变整个校园或只写获取资源|谁会和你一起做，为什么他们会需要？
receive|受到影响|说明这段经历或社群怎样改变本人眼光、习惯或选择|只讲为别人付出，或只讲抽象多元|对方的哪种习惯或观点影响了你？
effect|影响依据|有可观察的变化、反馈或局限，小范围也成立|堆人数时长，或把愿望当效果|谁的哪一个行为变了，你怎么知道？
perspective|理解另一方|公平呈现对方的理由与合理顾虑|把别人当反派，复述口号|对方最有说服力的理由是什么？
exchange|互动过程|一个具体回应、追问或合作方式推进了交流|只有自己的演说、胜负或事后握手|听完那句话，你下一步实际怎么做？
stakes|处境与约束|说明令这件事困难或重要的具体限制，不靠苦难程度得分|反复写多难，却不知哪里卡住|当时哪些条件使得常规办法行不通？
adapt|应对与调整|有针对障碍的行动、求助或调整，允许仍在解决|靠最后成功倒推坚强|哪种尝试没有用，之后怎样调整？
craft|创作与取舍|展示一次有目的的制作、试错、组合或形式决策|只写作品名、奖项和赞美|你具体改了作品的哪部分，为什么？
context|个人背景|把家庭、文化、环境或身份写成个人生活中的具体情境|把群体直接概括为一种品质|哪次家里的日常对话或选择能让人看到这种影响？
joy|在意之处|用可感知的细节解释本人为何乐在其中|用比赛成绩或公益意义替代快乐|没人打分的时候，你仍愿意反复做哪一步？
recipient|写给对方|按信件对象调整内容与口气，能感觉到真实交流|用信件格式包着一份申请简历|哪句话只有对方才能真正听懂？
thanks|感谢缘由|对方做过的具体小事及其留下的影响|光赞美对方优秀，没写自己受到什么影响|以前没说出口的那一句感谢到底是为了什么？
room|共处画面|以生活习惯、好奇或邀请让人想象如何相处|全篇是获奖列表或单向宣言|未来室友会在哪个时刻真正认识你？
spark|短答辨识度|在极短篇幅内提供鲜明选择和可记住的角度|照抄题面，泛泛表达美好品质|如果只能留下一个名词和一个动作，你选哪两个？
judgment|观点与依据|明确立场、解释理由，能处理一个现实张力|复述新闻或只靠情绪结论|读者最可能质疑哪一步，你能给出什么依据？"""
D = {}
for line in DATA.splitlines():
    key, name, high, weak, ask = line.split("|")
    D[key] = dict(name=name, high=high, weak=weak, ask=ask)

# Weights are local review policy. Keep the prompt-specific criteria distinct.
PROFILES = {}
def profile(code, name, text, weights):
    weights = dict((s.split(":")[0], int(s.split(":")[1])) for s in weights.split())
    assert set(weights) <= D.keys() and sum(weights.values()) == 100, (code, sum(weights.values()))
    PROFILES[code] = dict(name=name, guide=text, weights=weights)

profile("major", "Why Major · 专业动机", "重在为什么想学这门学科。一次课堂内的追问也算探索。没有科研、童年起源、改观、职业承诺或学校资源不单独扣分。",
        "answer:12 puzzle:12 motive:8 detail:8 agency:8 explore:10 thinking:10 method:12 choice:6 focus:5 voice:5 economy:4")
profile("idea", "Academic interest · 学术兴趣", "聚焦一个想法为什么引人着迷。可以靠一段推理成立，无需解释报考本校或规划职业。",
        "answer:16 puzzle:21 motive:15 detail:12 thinking:15 scope:7 voice:8 economy:6")
profile("experience", "Major experience · 相关经历", "题目指定时间窗口就核查时间，没提时间线列为待确认。着重单次经历和专业关联，避免写成未来规划。",
        "answer:15 detail:15 agency:15 explore:16 thinking:14 method:12 voice:6 economy:7")
profile("goals", "Academic goals · 未来目标", "按题目区分学术、职业和个人目标。说明选择的专业如何帮助自己，不强加过去完整故事。",
        "answer:16 goal:20 motive:10 method:12 bridge:20 next:10 detail:5 voice:3 economy:4")
profile("combined", "Why Major + Why School · 结合题", "专业原因和学校理由两个部分都应出现，并解释两者如何结合。校名代换和专业代换分开检验。",
        "answer:12 puzzle:8 motive:7 detail:8 explore:7 thinking:6 method:10 resource:12 fit:12 use:10 voice:4 economy:4")
profile("school", "Why School · 选校理由", "可写课程、价值观、生活或社群。一个深入连接优于许多名称。题目没问贡献就不强加。",
        "answer:14 resource:22 fit:24 use:13 detail:10 motive:6 voice:6 economy:5")
profile("community", "Community · 社群与归属", "具体关系和社群为何重要是重点，不要求创办组织或统计影响。",
        "answer:15 belong:23 receive:16 detail:12 agency:9 thinking:10 voice:9 economy:6")
profile("contribution", "Contribution · 校园贡献", "从已有经验到未来参与。双向问题要写自己会带来什么、又会被怎样影响。",
        "answer:14 give:20 context:12 detail:12 agency:12 fit:10 thinking:10 voice:5 economy:5")
profile("mutual", "Community fit · 双向社群", "既评估学校如何影响学生，也评估学生打算怎样参与。二者要有真实交点。",
        "answer:14 give:18 receive:18 fit:14 detail:12 use:10 voice:8 economy:6")
profile("dialogue", "Dialogue · 不同观点与合作", "理解他人、如何回应和个人所得分开。达成共识、说服对方或获胜不是必要条件。",
        "answer:16 perspective:17 exchange:21 thinking:16 detail:10 receive:9 voice:6 economy:5")
profile("activity", "Activity · 活动与责任", "家庭责任、打工与正式社团同等看待。按题意写职责、意义或影响，不奖赏头衔本身。",
        "answer:16 detail:16 agency:20 motive:12 thinking:13 focus:8 voice:8 economy:7")
profile("lead", "Leadership · 带队与服务", "关注如何回应实际需要和处理阻力，影响有边界。小范围服务也成立。",
        "answer:14 agency:18 exchange:12 stakes:10 effect:18 detail:10 thinking:8 voice:5 economy:5")
profile("teamwork", "Teamwork · 团队合作", "看共同任务中双方的具体投入和相互调整。没有领导职位也能充分作答。",
        "answer:14 perspective:12 agency:15 exchange:22 effect:12 thinking:10 detail:8 voice:4 economy:3")
profile("personal", "Personal traits · 个人特质与重要影响", "关注能体现性格、偏好或关系的真实选择。写到影响自己的人时，仍能看到学生本人。",
        "answer:15 detail:20 agency:15 thinking:14 motive:10 voice:15 focus:6 economy:5")
profile("challenge", "Challenge · 应对困难", "关注本人采取的措施及反思，不按逆境严重程度或是否克服计分。",
        "answer:15 stakes:12 adapt:23 agency:12 thinking:16 detail:10 voice:7 economy:5")
profile("identity", "Background · 身份与经历", "聚焦个人怎样理解一段经历。无需代表整个群体，不要求披露创伤。",
        "answer:15 context:20 detail:17 thinking:18 agency:8 focus:6 voice:10 economy:6")
profile("creative", "Creativity · 创作过程", "允许非线性和实验结构，理解创作者的选择及回响。题目要求独特形式时优先看形式。",
        "answer:15 craft:22 detail:16 thinking:13 agency:12 motive:6 voice:10 economy:6")
profile("joy", "Joy · 快乐与日常", "捕捉具体的乐趣，可小而私密，不强求社会价值或学术升华。",
        "answer:16 joy:28 detail:20 voice:16 motive:10 economy:10")
profile("thanks", "Thank-you note · 感谢信", "像写给那个人的短信，说明感谢缘由。题面建议分享不等于必须已寄出。",
        "answer:15 recipient:22 thanks:25 detail:16 voice:12 economy:10")
profile("roommate", "Roommate · 室友信", "让未来室友认识本人，有生活质感。无需反思转折、学校资源或职业目标。",
        "answer:14 recipient:18 room:25 detail:16 voice:17 economy:10")
profile("short", "Short take · 极短答", "尊重题目的词数或字符数和形式，可用片语或清单。三词题不能强求解释、例证或完整句。",
        "answer:35 spark:30 voice:15 economy:20")
profile("issue", "Issue · 议题与观点", "看立场、成因与取舍，题目要求个人行动时才追问方案。避免按立场偏好评分。",
        "answer:18 judgment:24 scope:15 thinking:13 detail:12 motive:8 voice:5 economy:5")
profile("other", "其他校本补充题", "严格跟随原题，体裁和可选条件优先。不要套用专业、成长或选校公式。",
        "answer:30 detail:18 thinking:17 focus:12 voice:13 economy:10")

def weights_for(code, cap, unit):
    base = PROFILES[code]["weights"]
    if not cap or code=="short" or cap > (75 if unit=="words" else 400):
        return base.copy()
    # In a very short response prioritise the request, its subject and distinctiveness.
    import math
    taken = sorted((k for k in base if k not in ("answer","voice","economy")),
                   key=lambda k:-base[k])[:3]
    out = {"answer":28,"voice":12,"economy":15}
    parts = [45 * base[k] / sum(base[j] for j in taken) for k in taken]
    for k, share in zip(taken, parts):
        out[k] = math.floor(share)
    for j in sorted(range(len(parts)), key=lambda j:-(parts[j]%1))[:100-sum(out.values())]:
        out[taken[j]]+=1
    return out

LEVELS = {0:"完全未呈现或无关", 40:"只有断言、明显误读或与证据矛盾", 60:"碰到主题但主要是罗列", 70:"基本成立，关键解释需读者补全", 80:"具体且有逻辑，仍有一处明显缺口",85:"证据充分，仅局部需要补强",90:"充分、精确、有个人辨识度",95:"信息密度高，证据与表达很难替换",100:"在该字数内几乎无法更好地完成本项，需明确说明"}
BANDS = [(95,"卓越"),(90,"优秀"),(85,"良好"),(80,"基本合格"),(70,"待提升"),(60,"需重构"),(0,"重选素材")]


profile("learning","Learning · 大学学习方式","由个人标准或习惯解释自己将怎样作出学习选择，按题面评估，不强求确定职业。",
        "answer:22 thinking:22 motive:14 detail:12 agency:10 next:10 voice:5 economy:5")
profile("inquiry","Inquiry · 持续探究","让问题、追索过程与尚未解决之处分开计分。",
        "answer:15 puzzle:15 motive:10 explore:20 thinking:15 next:10 detail:5 voice:5 economy:5")
profile("project","Project · 课程或项目设想","看内容能否想象、目标和选择是否相连。仅题面问合作时才要求。",
        "answer:24 craft:18 detail:16 motive:10 thinking:12 focus:5 voice:8 economy:7")
profile("wharton","议题与学院匹配","具体的个人关切如何与学院的学习方式相关。以所选学校和项目为准。",
        "answer:14 judgment:14 motive:14 resource:13 fit:14 use:9 thinking:8 detail:6 voice:4 economy:4")
profile("extended","开放命题 · 推演","允许荒诞、讽刺、分析、对话等形式。读者应能跟上设定的变化并读出作者自己的思路。",
        "answer:18 thinking:24 craft:16 detail:12 focus:12 voice:12 economy:6")
profile("principle","Values · 价值选择","看个人标准和具体决定的关联，不用学校资源数目评价。",
        "answer:21 judgment:18 motive:16 detail:12 thinking:13 voice:12 economy:8")

# Original teaching contrasts. These are criterion anchors, not student scores.
ANCHORS = {
 "method":["I want to study physics because I enjoy solving problems.","I timed the same swing twice. Why did starting the clock at the bottom make my measurements agree more often?","40 只有喜好；90 在测量选择中提出学科问题，不要求术语。"],
 "choice":["Literature lets me hear many voices.","I read the last page again without the narrator’s asides. By then I trusted the brother. I want to know how a narrator borrows that much authority.","40 换成历史也成立；95 对叙述手法的试读让学科理由有证据。"],
 "explore":["Our team won a design prize.","I cut a second handle into the box after watching my brother turn it sideways at the door.","40 团队结果；85 有观察和个人取舍，效果未说明。"],
 "fit":["Your many seminars would help me grow.","I keep deleting objections from my drafts. In a seminar where another student opens by challenging my reading, I’d have to sit with one.","40 空泛；85 有个人需求和使用方法，学校是否有此机制另查。"],
 "exchange":["We respected each other’s opinions.","I handed her my route map. She circled the two crossings I’d never tried with a stroller.","40 只有结论；90 双方动作使另一种视角具体可见。"],
 "give":["I will bring diversity.","At home I leave the last page of our recipe book blank for corrections. I’d take the same book to the dorm kitchen.","40 抽象表态；85 经历延伸到共同活动，还可交代他人怎样参与。"],
 "voice":["I am curious and observant.","I keep a list of colors the paint store ought to name. Today’s entry is wet sidewalk at four.","40 自我定性；90 从用词和具体习惯认识其人，不要求幽默。"],
 "thinking":["I learned to stay open-minded.","I’d called our survey anonymous. Then a classmate pointed out there was only one ninth grader in the orchestra.","40 套话；85 能看出推翻原有判断的理由。"]
}
