// One well-developed reason can carry an essay. These are alternative routes, never a points checklist.
export const guides={
 course:{
  labels:['课程或课堂','课堂任务或方法','原来的学术疑问','为什么要这样学','准备拿什么试'],
  test:'点名课号和课程只算定位。找课堂实际要处理的材料、练习或方法。作者在哪一步卡住，为什么这项训练恰好有用？',
  example:'算得出平均候车时间，却不知道弟弟会不会迟到。课上能用逐班到站记录，才有办法比较两条线路迟到的频率。',
  next:['从课程介绍里挑一项学生亲手完成的任务。只写与你的问题有关的材料或方法。','往回找一次原来的办法答不出问题的经历。说清那次还缺什么信息。','把自己原来能算、能做的事和这项课堂任务多教的一步并排写。','指出你准备带进课堂的一份材料，以及希望从中判断什么。']
 },
 research:{
  labels:['实验室或研究项目','研究问题或方法','自己的观察或困难','方法为何有用','想探索的第一步'],
  test:'教授姓名和项目名只算定位。找到团队在研究的现象、材料或方法，以及它能帮学生区分的解释。区分想了解、可申请和已经获准。',
  example:'连续两次水样读数不同。若课题组研究降雨后的时间变化，就能解释你为何想学定时采样，并比较同一点位的记录。',
  next:['查研究组现在在问的一个问题，或实际使用的一种方法。只留能接回你前文的那一个。','写一次让你迟疑的观察。原来的记录或办法为什么不足以判断原因？','说明这个方法比你原来的做法多控制了什么，或能帮你排除哪一种解释。','挑一种你想学会的研究方法。写出第一步准备比较的材料和你希望借此弄清的问题。']
 },
 program:{
  labels:['培养项目或路径','实际培养安排','原先碰到的局限','为何需要这种组合','具体选课或项目选择'],
  test:'查培养环节、先后次序、跨院限制或共同作品。两个领域的名称并列不证明理解了项目。指出第二种训练会改变哪一个决定。',
  example:'一张无障碍地图标得出坡度，却解释不了居民为何绕路。若项目把制图与访谈放进同一门实践课，就能据访谈重画路线。',
  next:['查一项项目特有的安排，例如联合工作坊的成果要求，交代学生究竟要完成什么。','挑一次只靠原来的学科或训练做不好的决定，交代遗漏了谁或什么。','解释第二部分训练会让你修改第一部分的哪个判断，避免只把学科名并列。','按先后顺序写一个选择。先学或调查什么，再用它改变哪份作品或方案？']
 },
 practice:{
  labels:['社团或课外机会','成员平时做什么','相关经验或关切','为什么适合这里','愿意承担的工作'],
  test:'查社团、实习、服务或创作机会具体为谁做什么。学生的旧做法为何适用或需要调整？加入意愿、领导头衔和服务口号都不能替代行动。',
  example:'在校报采访时发现家长看不懂术语。若当地电台有双语节目，你可以先同编辑挑一条入学通知，试录两版听众问答。',
  next:['挑一项普通成员经常做的工作，写明和谁做、给谁用。','回到你曾经参与的一次小事，说明你为什么会注意到这群人的需要。','指出旧经验里能带来的一项做法，也交代在新社群里该先听谁的意见。','写一个可以由你承担、也能由伙伴决定是否采用的小任务。']
 },
 mechanism:{
  labels:['制度、文化或惯例','实际运行方式','我的偏好或取舍','怎样改变选择','会做出的决定'],
  test:'开放、多元、合作等形容词本身不算制度。找得到可观察的运行方式吗？若拿掉这项安排，作者会作出什么不同选择？价值观题允许写关系和选择，不强求执行计划。',
  example:'因为不愿让弟弟冒迟到的风险，平时没法试慢车。若每周有一个固定外出时段，就可以自己走完另一条线路。',
  next:['选一个普通学生真的会经历的场面。制度怎样运行，或同学通常怎样做？','写一次两件都想做、却不得不放弃一件的选择。','用一个对照说明换到普通安排下，原来这项选择会遇到什么限制。','说清你因此会把哪两件事放在一起，或如何改变一周的安排。']
 },
 place:{
  labels:['地点或在地机构','距离或可达条件','我的习惯或问题','位置为何重要','实际使用场景'],
  test:'地点名称只算定位。距离、频率、当地伙伴、环境或生活感受如何改变个人选择？题干列举多个背景并不等于必须逐一回答。',
  example:'两张照片的潮位不同，无法比较岸线。步行能到海边，才有机会按相同潮位反复拍下同一段岸线。',
  next:['交代距离、开放时段、环境或在地伙伴中的一种条件。','挑一件你早就想做、却受距离或环境限制的事。','讲清只能来一次时看不到什么，或者这里的生活节奏为何适合你。','选一个普通上课日，写一次可以实际发生的观察、往来或生活选择。']
 }
};
export const fields=['resource','detail','personal','bridge','action'];
export const guideFor=key=>guides[key];
export function inspect(item){
 const {identified,detail,personal,bridge,action}=item;
 if(!identified&&!detail)return {rank:0,status:'只写了泛称',gap:0};
 if(!detail)return {rank:1,status:'未写具体内容',gap:0};
 if(!personal)return {rank:2,status:'缺个人缘由',gap:1};
 if(!bridge)return {rank:3,status:'关联靠推断',gap:2};
 if(!action)return {rank:4,status:'已解释匹配',gap:3};
 return {rank:5,status:'理由与用法清楚',gap:-1};
}
export function evidenceRows(key,item){
 return fields.map((k,i)=>({key:k,label:guides[key].labels[i],quote:item[k]}));
}
export function routePrompt(route,i){
 const g=guides[route.key];
 return [i+1,route.key,route.name,route.find,g.test,'按 resource、detail、personal、bridge、action 顺序找',g.labels.join(' / '),'容易误判',route.weak,'思路示例，禁止当作学生证据',g.example].join(' ');
}

// Use both sides of the same resource. Do not import a clue from an unrelated paragraph.
export function nextComparison(item,key){
 if(!item.detail||!item.personal||item.bridge)return null;
 const pair=item.personal+' '+item.detail;
 const both=re=>re.test(item.personal)&&re.test(item.detail);
 const result=(why,step,action)=>({why,step,action});
 if(both(/\b(?:rain(?:fall)?|storm|runoff|nitrate|water quality|creek|turbidity|sediment)\b|水质|硝酸盐|降雨|取样|浑浊|泥沙/iu)&&/rain|storm|降雨|雨后/iu.test(pair)){
  const measure=pair.match(/\b(?:nitrate|turbidity|sediment|oxygen|pH)\b|硝酸盐|浑浊度|泥沙|溶解氧/iu)?.[0];
  const unit=measure?({nitrate:'硝酸盐浓度',turbidity:'浑浊度',sediment:'泥沙含量',oxygen:'含氧量',ph:'pH 值'})[measure.toLowerCase()]||measure:'读数';
  if(/(?:two|both|2|两).{0,20}(?:readings|samples|measurements|次|份|水样)/iu.test(item.personal)){
   return result('从两次记录可以看出'+unit+'有差异，还不能判断是不是降雨造成的。文中提到了雨后变化的研究，却还没说它能帮你解决哪一步。',
    '先说清两次记录各在雨后多久取得。若当时没有记下时间，就把这点写成原来做法的局限。这样再引出学校对雨后变化的研究，读者才知道你为什么关心它。',
    '选一个想学会的比较办法。例如，在同一地点按固定时间间隔记录'+unit+'，看变化持续多久。把它写成想检验的设想，别提前把降雨写成确定的原因。');
  }
  return result('两个段落都涉及降雨，但读者还看不出你原来的观察少了哪一项比较。','回到你记录的'+unit+'。原来没法区分的是降雨前后的变化，还是不同地点之间的差异？只保留与你的经历相符的那个疑问。','写清下一次准备固定地点还是固定观察时间，解释它能帮你看出以前看不出的什么。');
 }
 if(/\b(?:average|mean|median)\b|平均|中位数/iu.test(pair)&&/route|wait|delay|bus|travel time|commut|迟到|候车|公交|通勤/iu.test(pair)){
  return result('统计量和实际出行需要都出现了。读者还得自己猜，你到底想根据这些记录作什么决定。','举一个平均时间看起来一样，实际却会让你作出不同选择的情况。只有前文真的有到达期限时，才需要谈迟到的风险。','指出你会从记录里另算什么，例如超过可接受时间的次数，再说这个结果会不会使你改选路线。');
 }
 if(/\b(?:model|classifier|recognition|algorithm|accuracy|prediction)\b|模型|识别|准确率|分类器|算法/iu.test(pair)&&/fail|error|missed|wrong|misclass|bias|false |inaccura|漏检|偏差|误判|错误|失效/iu.test(item.personal)){
  return result('有一次模型没做好的经历，也有相关校内机会。现在缺少的是哪一类错误值得你专门来这里研究。','先挑一个模型判断错的输入，说明错误造成的具体后果。再看文中这项训练能帮你检查数据、模型还是衡量标准，三者只写最相关的一个。','可以设想，把这个输入和一个判断正确的相近输入放在一起比较。写出想观察的差别，不用预告准确率会提高。');
 }
 if(/archiv|oral histor|manuscript|newspaper|档案|口述史|报纸|手稿/iu.test(pair)&&/source|account|record|histor|interview|报道|记载|采访|史料/iu.test(pair)){
  return result('提到了两边的材料，读者仍不知道你打算用一份材料追查另一份的哪处遗漏。','挑前文一个尚无把握的事实或措辞，说明原来的记录是谁留下的，哪种声音没有被记下。','从这项资源中选一类文本或访谈，说明如果两种叙述不一致，你还会去核对什么。');
 }
 if(/music|piano|rhythm|compose|声音|音乐|节奏|钢琴/iu.test(pair)&&/perform|audience|listen|particip|gesture|player|ensemble|演奏|合奏|手势|听众|参与/iu.test(pair)){
  return result('你写了音乐经历和可用的机会，还没说清这次演奏或创作中，哪一个决定值得带到新环境里再试。','从一次有分歧的节奏、进入时机或互动方式中选一个真实的决定。指出这项机会会让谁来尝试改变它。','交代下一次想听到哪种不同的回应，以及你会根据那个回应保留或调整什么。');
 }
 if(key==='research')return result('读者看到了你的困惑，也能读到研究组的方向。现在要说清自己缺的是一份可比较的材料、一种观察办法，还是一种解释。','挑出原记录里使你拿不准的一点。再回到研究组的具体问题，指出它能把你原来混在一起的哪两种可能分开。','如果原题追问行动，可以写你想先读哪一类结果或尝试哪一步观察。研究机会尚未落实时，用探索的语气就够了。');
 return null;
}
