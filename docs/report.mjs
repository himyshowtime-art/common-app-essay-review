import {paths} from './paths.mjs?v=21';
import {describe,dimensionName} from './feedback.mjs?v=21';
import {discussionEvidence} from './guidance.mjs?v=19';
import {words} from './engine.mjs?v=19';

const cues={
 interaction:/\b(ask(?:ed)?|told|said|refused|objected|replied|insisted|suggested|disagree\w*|interrupted|whispered|explained|wanted me to)\b|[“”"]|(?:她|他|队友|同学|有人|妈妈|父亲)(?:说|问|提|不同意|坚持|让)|争论|反对/iu,
 need:/\b(but|yet|instead|trouble|despite|problem|failed|missing|couldn.t|never|could not|lack\w*|unless|struggled)\b|但是|问题|缺少|没法|遇到|困难|无法|却|一直没/iu,
 choice:/\b(kept|changed|chose|instead|gave up|rather than|decided|cut|turned down|replaced|refused|asked|let|tried|invited|revised)\b|宁可|选择|决定|改成|最后|换了|坚持|放弃|重新|留下|我让|改了/iu,
 question:/\b(how come|why|whether|even though|despite|but|only one|yet|contradicted|expected|surprised|unexpected|puzzled|wondered|instead|twice)\b|[?？]|但|却|疑惑|意外|反而|原以为|居然|为什么|好奇|明明|没想到/iu,
 setback:/\b(failed|wrong|broke|rejected|couldn.t|despite|lost|missed|unsuccessful|mistake|stuck|until|quit)\b|失败|拒绝|来不及|出错|受伤|困难|受阻|错过|失去|意外|没能|没想到/iu,
 detail:/\b(every|each|night|sunday|morning|after|before|whenever|again|smell|sound|taste|still)\b|\d|每[天周次当晚]|早上|晚上|第一次|总是|习惯|一遍|声音|味道/iu,
 place:/\b(walk\w*|near|shore\w*|lake|river|minutes|distance|nearby|train|bus|rain\w*|neighborhood)\b|路上|走路|步行|分钟|旁边|岸|湖|街区|雨后/iu,
 work:/\bI (?:helped|taught|organized|planned|built|checked|asked|fixed|took|wrote|made|began|called|proposed|prepared|changed|tested|tried|spent|sorted|designed|measured|noticed|ran|read|worked|decided)\b|我(?:会|每天|试着|把|发现|提出|做|设计|负责|主动|改|决定|开始|试了)/iu
};
const sign={interaction:['exchange','others'],need:['trouble','inquiry'],choice:['act','turn'],question:['inquiry','turn','trouble'],setback:['trouble','turn'],detail:['concrete','feeling'],place:['place','visit'],work:['act','method']};
const generic=/\b(?:taught me (?:the )?(?:power|importance|value)|learned (?:a lot|the (?:value|importance)|about the (?:value|importance))|made me a better|world.class|prestigious|truly inspired|limitless opportunities|always been passionate|make a difference|bright future|perfect place|broaden my horizons)\b|让我明白了.{0,8}重要性|让我受益匪浅|开阔.{0,4}眼界|意义非凡|宝贵.{0,4}经历|更加坚定|无限可能|世界一流/iu;
const broad=l=>l.f.vague||generic.test(l.s);
const quantity=/\d|\b(?:one|two|three|four|five|six|seven|eight|nine|ten) (?:minutes?|times?|hours?|days?|weeks?)\b/iu;
const sharp=l=>quantity.test(l.s)||l.f.concrete||l.f.effect||l.f.trouble||cues.choice.test(l.s)||cues.detail.test(l.s);
const compact=s=>[...s].length<=42&&s.split(/\s+/).length<=7;
const locate=(r,l)=>r.paras.length===1?'第 '+l.id+' 句':'第 '+l.p+' 段'+(r.lines.filter(a=>a.p===l.p).length>1?'第 '+l.n+' 句':'');
const find=(r,q)=>q&&r.lines.find(l=>l.p===q.p&&(l.s.includes(q.text)||q.text.includes(l.s)));
const by=(r,target,except=[])=>{
 const value=l=>{
  const self=l.f.self||/\b(?:I|my|we|our)\b|我/iu.test(l.s);
  return 8*Number(cues[target].test(l.s))+sign[target].reduce((a,k)=>a+3*Number(!!l.f[k]),0)+2*Number(sharp(l))+Number(self)+Number(l.s.length>14)-13*Number(broad(l))-3*Number(!!l.f.future&&target!=='place')-3*Number(words(l.s)>45);
 };
 return r.lines.filter(l=>!except.includes(l)).sort((a,b)=>value(b)-value(a))[0];
};
// Choose a literal clause or a run of consecutive words. Never synthesize a quote.
function snippet(s,focus,preferred=''){
 const phrase=preferred&&s.includes(preferred)?preferred.trim():'';
 const raw=(phrase||s).trim();
 if(compact(raw))return raw;
 const match=focus&&raw.match(cues[focus]);
 const zh=/[\u3400-\u9fff]/.test(raw);
 const pieces=raw.split(/[。；！？，,;!?—]/u).map(x=>x.trim()).filter(x=>zh?x.length>=3:words(x)>=3);
 const clause=pieces.find(a=>match&&a.includes(match[0]))||pieces.find(a=>quantity.test(a))||pieces.find(a=>compact(a))||pieces.at(-1)||raw;
 if(compact(clause))return clause;
 if(zh){
  const phrases=clause.split(/(?=可是|后来|因此|结果|然后|但我|才发现|于是|所以|这时|原来|我却|反而|因为|却没)/u);
  const wanted=phrases.find(a=>match&&a.includes(match[0]))||phrases.find(a=>a.length>=5&&a.length<=18)||phrases.at(-1);
  return [...wanted].slice(-22).join('').trim();
 }
 const tokens=[...clause.matchAll(/\S+/gu)];
 if(!tokens.length)return '';
 // End at a natural boundary, favoring the clause containing the prompt cue.
 const link=/^(a|an|the|for|at|to|my|your|his|her|their|its|our|by|this|that|me|and|or|but|in|on|of|with|as|how|when|because|was|were|is|are|would|could|had|have|very|so|more|from|then|who|which|let|little|down|up|want|hope|love|like|wish|excited)$/iu;
 const unit=clause.match(quantity)||clause.match(cues[focus]);
 const target=unit?tokens.findIndex(t=>t.index+t[0].length>unit.index):-1;
 let best='',score=-Infinity;
 for(let j=tokens.length-1;j>=0;j--){
  const end=tokens[j].index+tokens[j][0].length;
  for(let i=j;i>=Math.max(0,j-7);i--){
   const value=clause.slice(tokens[i].index,end);
   if(value.length>50&&j>i)break;
   const natural=j===tokens.length-1||/^(?:and|but|because|when|where|while|after|before|that|which|with|to)$/iu.test(tokens[j+1][0]);
   const rank=Number(natural)*7+Number(i===0)*2+Number(j===tokens.length-1)*1.8+Number(i<=target&&j>=target)*7
    +Number(i===0||!link.test(tokens[i][0])||/^(the|my|our|a|an|their)$/iu.test(tokens[i][0]))*2
    -Number(link.test(tokens[j][0]))*7-Math.abs(5-(j-i+1))*0.8;
   if(rank>score){score=rank;best=value;}
  }
 }
 return [...best].slice(0,50).join('').trim();
}
const how={
 course:'从课上选一次作业或一种材料，说明你要拿它处理什么问题。',
 research:'查清研究组正在比较什么，再写你想学它的哪种方法。别预设已经能进组。',
 practice:'选一次成员真的会做的事，解释你想在其中接哪部分工作。',
 program:'从培养安排中只留一个具体环节，写它怎样接住你现在的学习难题。',
 mechanism:'把制度放进一周或一个学期。交代它让你多了哪个选择。',
 place:'说清楚这个地方能让你多做什么，以及为什么单次参观还不够。'
};
function context(r){
 const id=r.location?'location':r.type;
 const path=paths[id]||paths.other;
 const [focus]=path;
 const options=(r.findings||[]).flatMap(g=>g.items.map(t=>({...t,key:g.key}))).sort((a,b)=>b.rank-a.rank||Number(b.identified)-Number(a.identified));
 const resource=options[0],alternate=options.find(x=>x!==resource&&x.rank<2);
 const rs=find(r,resource?.resource),own=find(r,resource?.personal),unused=find(r,alternate?.resource);
 const last=r.lines.at(-1),longest=r.lines.reduce((a,b)=>words(a.s)>words(b.s)?a:b);
 const cut=r.lines.filter(broad).at(-1);
 const talk=discussionEvidence(r);
 const moment=by(r,focus);
 const anchor=own&&!broad(own)?own:rs&&moment===rs&&r.lines.some(a=>a!==rs&&!broad(a)&&sharp(a))?by(r,focus,[rs]):moment;
 const loc=l=>locate(r,l),ref=q=>{const l=find(r,q);return l?loc(l):q?'第 '+q.p+' 段':'';};
 const tiny=(r.mini||['short','joy','roommate','thanks'].includes(id))&&r.lines.length<=2;
 const spare=l=>!r.zh&&r.unit==='words'&&words(l.s)>2?'这句共 '+words(l.s)+' 词。先试着压成半句，留位置补上读者还看不见的一步。':'试着拿掉这层概括，把空出来的位置给更能说明你选择的细节。';
 const approach=resource?.key==='research'&&!resource.identified?'把实验室的泛称换成你真想做的一项研究。写明团队用什么材料或方法，你想用它弄懂什么。':how[resource?.key]||how.program;
 return {id,path,focus,anchor,cut,rs,resource,alternate,unused,tiny,how:approach,last,longest,loc,ref,spare,...talk};
}
const remarks={
 interaction:['这里有机会让读者听到另一个人的声音。','选对方说过或做过的一件事，紧接着写你当时怎么接下去。'],
 need:['这句适合用来解释你为什么还需要别的条件。','停在你一个人做不到的地方。下一句只引出一项能补上它的机会。'],
 choice:['我会在这里放慢一点，让人看见你有别的选择。','只补一个当时也合理的选项，说明它为什么最终排在后面。'],
 question:['这里可以让读者和你一起猜一次答案。','先交代你以为结果会怎样，再让读者看到使你起疑的那条事实。'],
 setback:['写到这里，读者需要知道原来的办法为什么行不通。','别急着写最后的收获。先交代你靠什么信号发现该换方法了。'],
 detail:['我会留下这里最像你自己的细节。','把解释它有多重要的话先遮住，看看光凭这个细节能不能想象当时的你。'],
 place:['这个地方值得展开的部分，是你能在那里做的事。','加上时间或距离以后，计划的哪一步才真的可行？把那一步放在地名旁。'],
 work:['在这里讲清你承担的那一步，读者就能把你和团队分开。','把动词落到具体对象上，接着写你当时要顾及谁、避开什么问题。']
};
const twist={
 community:['回到下一次你们见面的场景。','那次互动之后，谁先开口或动手？从这个变化里写自己的归属感。'],
 activity:['把活动名称暂时遮住。','如果只读这句还不知道别人为什么要找你，就补一个你经常要处理的具体请求。'],
 identity:['这段经历对今天的你还有什么影响？','挑一个现在仍会做的动作，解释哪部分来自家里，哪部分是你自己后来挑的。'],
 lead:['把结果写到团队里另一个人身上。','如果你缺席一次，对方已经能独立处理什么？用实际发生过的变化回答。'],
 teamwork:['把共同完成的事分清归属。','谁先提办法，你补了哪条限制，最后谁来定？只保留影响决定的那一轮。'],
 dialogue:['这件事不必以双方达成一致收尾。','保留一个你仍不同意的地方。说说听过对方后，你会怎样更准确地表达它。'],
 challenge:['这句可以和最初的应对放在一起读。','两次之间只写一个调整，读者更容易知道你从挫折里带走了什么。'],
 major:['试着把专业名称换成相近的另一门。','如果这句话仍然成立，写出你想用本专业的什么方法分辨哪两种解释。'],
 school:['把这句话放进下一周的日程试试。','写一件你会亲手做的事，再看其中哪一步必须借助这所学校的条件。'],
 roommate:['给将来的室友留一句可以接的话。','把对自己的评价换成一句邀请，或者说清你会怎样照顾彼此的习惯。']
};
function localText(r,x){
 const {path:[focus,why,route,fallback],anchor,cut,rs,resource,tiny,id,loc}=x;
 const located=l=>loc(l)+'的“'+snippet(l.s,focus).replace(/[，,.。]$/u,'')+'”';
 const hasSignal=!broad(anchor)&&(sharp(anchor)||cues[focus].test(anchor.s)||sign[focus].some(k=>anchor.f[k]));
 let lead=hasSignal?'我会先保留'+located(anchor)+'。':'我会先把'+located(anchor)+'写得更实。';
 let opening=why,plan=route;
 let end=fallback;
 if(cut&&cut!==anchor&&id!=='short'){
  lead+=!r.zh&&words(cut.s)>=12?loc(cut)+'的概括占了 '+words(cut.s)+' 词，试着把一半篇幅留给这个细节。':'试着压缩'+loc(cut)+'的概括。';
 }
 if(rs&&id==='school'){
  const name=snippet(rs.s,'work',resource.resource.text).replace(/[.,。]$/u,'');
  const personal=find(r,resource.personal)||anchor;
  const tie=personal!==rs&&!broad(personal)?'把'+loc(personal)+'和'+loc(rs)+'放在一起写。':'先交代一个你现在还解决不了的问题。';
  plan=tie+(resource.identified?'就拿“'+name+'”来说。':'')+x.how;
  if(resource.detail&&resource.personal&&resource.action){
   const next=find(r,resource.action);
   plan=tie+'用“'+name+'”说明你打算怎么接着做。'+(next&&next!==rs?'再读'+loc(next)+'，':'再读一次你的计划，')+'读者能看出你想试什么。再往前想一步，哪种结果会让你改变原来的判断？';
  }
  if(x.unused&&resource.personal&&resource.detail&&x.unused!==rs){
   const other=snippet(x.unused.s,'work',x.alternate.resource.text).replace(/[.,。]$/u,'');
   opening='跟“'+name+'”相比，“'+other+'”目前还像名单上的一个名字。删掉它，读者依然明白你为什么选这里。我会把篇幅留给前者。';
   end='如果你其实更看重“'+other+'”，可以反过来写。先找出它和你原来的问题最接近的一件事，写清你想参与哪一步，再把“'+name+'”缩到一句。';
  }
 }
 if(id==='school'&&!resource)opening='我还难从这些话里认出你看中的具体条件。写到专业兴趣之后，留出位置回答为什么要在这里继续。';
 const before=r.lines.filter(l=>l.id<anchor.id&&!broad(l)).at(-1);
 const after=r.lines.find(l=>l.id>anchor.id&&!broad(l));
 if(before&&['community','mutual','thanks','identity','contribution'].includes(id)&&cues.interaction.test(anchor.s)){
  plan='把'+loc(before)+'的“'+snippet(before.s,'detail').replace(/[，,.。]$/u,'')+'”和'+loc(anchor)+'放在一起。'+(id==='thanks'?'写对方做这件事以前，你习惯怎样应付。信的落点可以是对方后来没看见的那个变化。':(after?'再看'+loc(after)+'，这一处有没有让人看到你随后的选择？':'先别急着总结。')+'写你照旧做了什么、哪一步交给了别人，或你为什么改了做法。这样读者就知道这次交流怎样影响了你。');
 }
 if(before&&['major','idea','inquiry','combined','learning','experience'].includes(id)&&cues.question.test(anchor.s)){
  plan='我会从'+loc(anchor)+'写起，再回到'+loc(before)+'交代你怎么发现这件事。'+(id==='combined'?'指出一次观察还分不清的两种解释。用学校的一门课或一项研究说明你想怎样分辨它们。':'把你最初的解释和它说不通的地方写在一起。再选一个你愿意亲手做的比较，写出什么结果会让你改口。')+(id==='major'?'这样才能看出你为什么要学这门专业。':'');
 }
 if(['activity','lead','project','teamwork'].includes(id)){
  const group=r.lines.find(l=>/\b(?:we|our team|our group)\s+(?:made|built|prepared|won|created|started|organized|finished|completed|collected)|我们(?:完成|做了|赢得|组织|准备|得到|启动)/iu.test(l.s));
  const own=r.lines.find(l=>l!==group&&cues.work.test(l.s)&&!broad(l));
  if(group&&own)plan='把'+loc(own)+'里你亲自做的事接到'+loc(group)+'的集体成果上。中间留一句，写谁接手了你的工作，或谁指出了你没考虑到的限制。读者才能分清你决定了哪一步，哪一步是大家一起完成的。';
 }
 if(id==='challenge'&&after&&cues.setback.test(anchor.s)){
  plan='把'+loc(anchor)+'的受阻和'+loc(after)+'放在一起。补一次你判断旧办法哪里出了问题的过程，再写你据此改了哪一步。哪怕结果仍不理想，读者也能看见你学会了什么。';
 }
 // These branches reuse evidence-specific coaching from the scanner, not sample scores.
 const specific=r.plan?.items.find(a=>/两张清单|两种要求|能听出来|两种读法|一次意外|在同一片水域|同一个地点/.test(a.title));
 if(specific&&!tiny)plan=r.paras.length===1?specific.step.replace(/^第 1 段里/u,'文中'):specific.step;
 if(x.talk&&['dialogue','teamwork','lead'].includes(id)){
  lead='我会从'+loc(x.talk)+'的交流写起。';
  opening=x.reaction?'把'+loc(x.reaction)+'里你的回应和对方的顾虑放在一起。这样读者才能看出你改了主意，还是听完仍有理由坚持。':'分歧已经出现了。接下来我想看的是哪条意见改变了谁的决定，哪条没有被采纳，以及你为什么这样取舍。';
  if(specific)end=route;
 }
 if(tiny){
  lead='先读“'+snippet(anchor.s,focus)+'”这部分。';
  end='';
 }
 if(id==='other'&&r.lines.length===1&&!r.prompt&&!r.presetName){
  lead='目前只有一句，我会先定下最想让人记住的那件事。';opening='如果这是极短答，具体的选择本身就可以成立。';
  plan='如果还有展开空间，紧接这句话补一个亲身经历的瞬间，让读者看见这个答案为什么属于你。';end='';
 }
 const notes=[],taken=new Set();
 const insert=(l,comment,move,pref='')=>{
  if(!l||taken.has(l.id)||notes.length>=(tiny?1:3))return;
  const quote=snippet(l.s,focus,pref);
  if(!quote||!r.paras[l.p-1].includes(quote)||notes.some(n=>n.quote===quote))return;
  taken.add(l.id);notes.push({p:l.p,index:l.id,locator:loc(l),quote,comment,move});
 };
 const primary=remarks[focus];
 const pro=r.plan?.items?.find(a=>a.title.includes('两种要求'));
 if(pro){
  const l=r.lines.find(l=>/efficiency|效率|productivity/iu.test(l.s));
  insert(l,'写两个标准的差别时，用一次具体的排练就能讲清。','挑一场进度不快的戏，交代演员多弄懂了什么，以及你会依据什么判断该不该再排一遍。');
 }
 if(x.talk&&['teamwork','lead','dialogue'].includes(id))insert(x.talk,'讨论是谁发起的，和决定是谁做的，要分开读。','只选一条后来真的影响安排的意见，把当时你怎样回应补在这里。');
 if(x.unused&&x.unused!==rs){
  const editor=r.comments.find(c=>find(r,c.quote)===x.unused&&c.comment.length+c.move.length<135);
  insert(x.unused,editor?.comment||'这个名字出现了，还看不出它会改变你前面说的计划。',editor?.move||'先试着拿掉。只有能讲清它单独解决什么问题，才值得留下一句。',x.alternate.resource.text);
 }
 if(rs){
  const editorial=r.comments.find(c=>find(r,c.quote)===rs&&c.comment.length+c.move.length<126);
  if(editorial)insert(rs,editorial.comment,editorial.move,editorial.quote.text);
  else insert(rs,resource.detail?'你已经写到这项机会里实际在做什么。':'读者在这里遇到了一个机会，还不知道你看中了它的哪一部分。',resource.personal?'把它与最初遇到的困难并排读。留下有助于解决困难的做法，压短其他介绍。':'补一件你做过或想过的事，让读者知道你为什么会特意停在这里。',resource.resource.text);
 }
 if(id==='school'&&resource?.action&&resource?.personal&&anchor!==rs)insert(anchor,'这里的个人经历能解释你为什么会留意后面那项机会。','先不要跳到学校。读者还需要知道你靠自己已经能做到什么，卡在哪里。');
 else if(!broad(anchor))insert(anchor,...primary);
 if(cut&&cut!==anchor)insert(cut,'试着暂时盖住这句。若前面的内容已经说明了它，这里的概括就可以省。',x.spare(cut));
 const second=by(r,['question','work'].includes(focus)?'choice':'work',[anchor,rs,cut].filter(Boolean));
 if(second&&!broad(second))insert(second,...(twist[id]||['让这里的材料接上前面最值得写的一点。','如果拿掉这一处读者仍然能理解你的选择，就压短它。否则补一句解释它怎样影响了你。']));
 if(!notes.length)insert(anchor,'这处意思还可以落得更实。',route);
 return {intro:[lead+opening,plan],closing:end,notes:notes.sort((a,b)=>a.index-b.index)};
}
function guidedText(r,x){
 const items=r.priorities||[];
 const notes=(r.comments||[]).map(c=>{
  const l=find(r,c.quote)||r.lines.find(a=>a.p===c.quote.p);
  const quote=snippet(c.quote.text,x.focus);
  return {p:c.quote.p,index:l.id,locator:x.loc(l),quote,comment:c.comment,move:c.move,example:c.example||''};
 }).sort((a,b)=>a.index-b.index);
 const intro=[r.summary,items[0]?.step].filter(Boolean);
 if(!notes.length)notes.push(...localText(r,x).notes.slice(0,1));
 return {intro,notes,closing:items.slice(1).map(a=>a.step).join('')};
}
// Web, Word and PDF read the same data. Retain scores and raw quotes in the
// original record for audit and jump-to-text, never rebuild scores from prose.
export function reportView(r){
 const x=context(r);
 const seen=new Map();
 const metrics=r.metrics.map(m=>{
  const row={...m,label:dimensionName(r,m),...(r.reader?{action:m.direction}:describe(r,m,x))};
  if(!r.reader)row.reason=row.reason.replace(/^第 \d+ (?:段第 \d+ 句|段|句)，/u,prefix=>{
   seen.set(prefix,(seen.get(prefix)||0)+1);return seen.get(prefix)>2?'':prefix;
  });
  return row;
 });
 const text=r.reader?guidedText(r,x):localText(r,x);
 for(const n of text.notes){
  const line=r.lines.find(l=>l.id===n.index);
  n.start=line&&line.s.includes(n.quote)?line.start+line.s.indexOf(n.quote):r.paras[n.p-1].indexOf(n.quote);
 }
 return {...text,metrics,guided:!!r.reader,score:r.score,title:r.name,meta:[r.school==='通用评阅'?'':r.school,r.length,r.source].filter(Boolean).join('    '),warnings:r.warnings||[]};
}
