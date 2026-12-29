// Keep the student's selections distinct from suggestions inferred from the prompt.
import db from './data.mjs?v=13';
import {detect,inferType,limits,geoQuestion,geoLimit,han,words} from './engine.mjs?v=13';

function named(q,alias){
 if(han(alias))return alias.length>1&&q.includes(alias);
 if(alias.length<3)return false;
 const expr=alias.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
 // Short school names are sometimes ordinary English nouns or adjectives.
 if(/^(Brown|Rice|Duke|Northwestern|Chicago|Penn|Columbia|Hopkins|NU)$/i.test(alias)
   &&!new RegExp('(?:\\b(?:why|at|to|attend|attending|about|choose|from|for|on|in|explore|join|how|that)\\s+|^)'+expr+'\\b|\\b'+expr+'(?:[\\x27’]s|\\s+(?:University|College|students?|community|campus|is home))\\b','i').test(q))return false;
 if(/^(rice|brown|duke|northwestern|chicago)$/i.test(alias)&&!q.includes(alias)&&!/\b(?:university|college|why)\b/i.test(q))return false;
 return new RegExp('\\b'+expr+'\\b','i').test(q);
}
const names=Object.entries(db.schools).map(([code,s])=>[code,[...s.name.split(' · '),...s.alias.split(','),code].map(a=>a.trim()).filter(a=>a!=='西北'&&a!=='Chicago'&&a!=='圣母')]);
export function suggestSchool(prompt){
 const matches=names.filter(([,aliases])=>aliases.some(a=>named(prompt,a)));
 return matches.length===1?matches[0][0]:'';
}
export function interpret({prompt='',essay='',school='',type='',preset=''}){
 const q=prompt.trim(),campus=db.schools[school],pr=campus?.prompts[preset],limit=limits(q);
 const geo=geoQuestion(q,school,preset),geoMax=geoLimit(q,school,preset);
 const guess=q?detect(q):inferType(essay),key=geo?'school':pr?.type||type||guess;
 const typed=!!(limit.max||limit.min||limit.target);
 return {guess,key,geo,suggested:!school&&q?suggestSchool(q):'',
  autoName:geo?'地理位置':q||essay?db.profiles[guess].name:'自动识别',
  name:geo?'地理位置':key==='other'?'通用评阅':db.profiles[key].name,
  unit:typed?limit.unit:(pr?.unit||'words'),
  max:typed?(limit.max||0):geoMax||pr?.max||0,
  min:typed?(limit.min||0):(!geo&&pr?.min)||0,
  target:typed?(limit.target||0):pr?.target||0,
  hint:geo?'地理位置题关注具体地点对你的吸引力。'+(geoMax?'西北大学此题少于 200 词。':''):pr?.guide||campus?.guide||''};
}
export function counter(text,unit,max){
 const cn=han(text)>text.length*.22,chars=unit==='characters',n=chars?[...text].length:cn?han(text):words(text);
 const bound=!!max&&(!cn||chars),label=chars?'字符':cn?'个汉字':'词';
 const over=bound&&n>max;
 return {n,over,text:n+(bound?' / '+max:'')+' '+label+(over?' · 超出 '+(n-max)+' '+label:'')};
}
