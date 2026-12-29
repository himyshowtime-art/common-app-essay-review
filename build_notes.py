"""Regenerate the reviewer's reference sheets from the live rules without network calls."""
from review import ROOT, SCHOOLS, CARDS, CORPUS
from rubric import D, PROFILES, LEVELS, BANDS, ANCHORS
from pathlib import Path
def write(name, lines):
    (ROOT/'docs'/name).write_text('\n'.join(lines)+'\n',encoding='utf-8')
def limit(x):
    if x.get('target'):return '建议约 '+str(x['target'])+' 词'
    if not x.get('max'):return '按网申'
    return (str(x['min'])+'–' if x.get('min') else '≤ ')+str(x['max'])+(' 字符' if x.get('unit') else ' 词')
s=['# 2026–27 校本题速查','',
'按 [U.S. News 2027 发布信息](https://www.prnewswire.com/news-releases/mit-claims-no-1-spot-in-us-news-2027-best-colleges-rankings-302885278.html) 和 [含并列榜单](https://www.collegekickstart.com/blog/item/u-s-news-world-report-posts-2027-college-rankings) 确定范围。22 所排名不低于第 20 的学校中，排除 MIT、UC Berkeley 与 UCLA。学校只作题目索引，不比较录取难度。',
'','这是 2026 年 12 月整理的公开题面摘要。表中教学判断为内部解释。超出已核读范围的题按通用类型处理。建议长度不算硬限制。各校要求可能更新，请按对应申请季复核。']
for k,x in SCHOOLS.items():
    s.extend(['',f"## {x['name']}　`{k}`",'',f"{x['guide']} [学校链接]({x['url']})",''])
    if x['prompts']:s+=['| 校本题代码 | 题目与来源 | 长度 | 题型 | 评阅重点 |','|---|---|---|---|---|']
    for n,q in x['prompts'].items():
        s.append(f"| {n} | [{q['name']}]({q.get('url',x['url'])}) | {limit(q)} | {q['type']} | {q['guide']} |")
write('schools.md',s)
s=['# 公开案例阅读笔记','',
'以下为独立归纳的评阅要点。编号保留筛选前的索引，因此不连续。同一文章如在不同写作指南重刊，只保留一处。链接指向示例所在页面。教辅文章可能用其他学校或旧题示范，不能据此认定为本校录取稿。只取适合题型的写法和局限。招生办教学例单独标识。','',
'| 编号 | 案例与来源 | 关联题型 | 有效的地方 | 不能据此推出什么 |','|---|---|---|---|---|']
for c in CARDS:s.append(f"| {c['id']} | [{c['topic']}]({CORPUS['sources'][c['source']]}) | {', '.join(c['types'])} | {c['lesson']} | {c['boundary']} |")
write('cases.md',s)
s=['# 给批改老师的评分手册','',
'先把原题拆成动作、对象、限定和文体。并列必答项逐一定位，任选项不要求全写。看完文章先说出在这位学生身上看到什么，再为每项结论找原句。分数用于安排下一稿，不能把它换算成学校录取率。',
'','## 怎样判断 Why Major 写到哪一步','',
'1. 用自己的话复述学生想弄明白的一个问题。只能复述专业名时，先检查问题和动机。真实的日常观察比没有个人判断的课题名称更有用。',
'2. 把文章中的“我们”拆开。学生本人提出、尝试、比较、观察或怀疑了什么？团队成果不能自动证明个人能力。课堂内的一个清晰追问也能得高分。',
'3. 试换相邻专业。若改成经济学、数学或会计仍毫无影响，问学生希望学习何种方法来处理文中的问题。无需明说“为何不选其他专业”。',
'4. 区分想法题、经历题、目标题和结合题。结合题再试换学校，检查资源的功能与个人计划是否接得上。纯专业题不要求学校资源。题面没问，就不强加职业终点。',
'5. 强稿仍可有短板。示范稿里，补记离开的人显示主动性，声称两组记录不同却没有说差在哪，末尾喜欢数字又没接上观察。因此可以同时给个人证据高分、专业选择理由低分。不能因一个空泛句子重复扣掉所有维度。',
'','## 打分与复核','',
'按各维度独立挑选证据等级，单项得分等于该项权重乘等级再除以 100。总分加完后四舍五入取整。每个非零项须能定位本稿原句。漏答、部分回答、超限、材料冲突、占位符与分数分开显示，不能被总分抵消。没有可评分证据、题型错配或无法验证引文就暂停出分。程序能检查引文存在，不能证明引文和分数之间的推断正确。',
'',' / '.join(f'{a} {b}' for a,b in LEVELS.items()),'',' / '.join(f'{a} 分起为{b}' for a,b in BANDS),
'','建议老师先用匿名稿做盲评，再看工具给出的分项和理由。优先复查漏答、事实核实和高分但缺少证据的稿子。两个老师意见不同应回到原句比较，记录采用哪条证据和原因，保留部分未参与调整的稿件作复测。此版本未使用真实学生盲测，不声称已有统计信度。',
'','## 题型与权重','',
'上限或建议值不超过 75 词或 400 字符的非短答题，保留回应原题 28、声音 12、篇幅 15，余下 45 按原比例分到最重的三个实质维度。短答本身沿用专表。','',
'| 题型 | 日常篇幅权重 | 适用边界 |','|---|---|---|']
for k,v in PROFILES.items():s.append(f"| {v['name']} `{k}` | "+'、'.join(D[i]['name']+str(w) for i,w in v['weights'].items())+' | '+v['guide']+' |')
s+=['','## 维度的强弱对照','','| 维度 | 强证据 | 常见缺口 | 追问 |','|---|---|---|---|']
for v in D.values():s.append('| '+' | '.join(v.values())+' |')
s+=['','## 自拟片段练习','','只比较单项，不把片段分数当成整篇分数。','','| 维度 | 较弱 | 较强 | 教学解释 |','|---|---|---|---|']
for k,t in ANCHORS.items():s.append('| '+D[k]['name']+' | '+' | '.join(t)+' |')
write('rubric.md',s)
