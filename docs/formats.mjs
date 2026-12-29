import {evidenceRows,guideFor} from './links.mjs?v=11';
const enc=new TextEncoder(),bytes=s=>enc.encode(s),decode=a=>new TextDecoder('utf8',{fatal:true}).decode(a);
const safe=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const join=xs=>{let a=new Uint8Array(xs.reduce((s,v)=>s+v.length,0)),p=0;for(const v of xs){a.set(v,p);p+=v.length;}return a;};
const crc=a=>{let c=-1;for(let b of a){c^=b;for(let i=0;i<8;i++)c=c&1?(c>>>1)^0xedb88320:c>>>1;}return(c^-1)>>>0;};
const num=(v,n=4)=>Array.from({length:n},(_,i)=>v>>>(8*i)&255);
export function zip(files){
 let local=[],toc=[],off=0;
 for(const [name,str]of Object.entries(files)){
  const a=typeof str==='string'?bytes(str):str,fn=bytes(name),base=[20,0,0,8,0,0,0,0,33,0,...num(crc(a)),...num(a.length),...num(a.length),...num(fn.length,2),0,0];
  const h=new Uint8Array([80,75,3,4,...base]);local.push(h,fn,a);
  toc.push(new Uint8Array([80,75,1,2,20,0,...base,...Array(10).fill(0),...num(off)]),fn);
  off+=h.length+fn.length+a.length;
 }
 const dir=join(toc),n=num(toc.length/2,2);
 return join([...local,dir,new Uint8Array([80,75,5,6,0,0,0,0,...n,...n,...num(dir.length),...num(off),0,0])]);
}
export async function xmlFromZip(a){
 const v=new DataView(a.buffer,a.byteOffset,a.byteLength),u=i=>v.getUint16(i,true),b=i=>v.getUint32(i,true);
 let end=a.length-22;while(end>=0&&b(end)!==0x06054b50)end--;
 if(end<0||u(end+10)>2500)throw Error('请使用普通 Word 文件。');
 let pos=b(end+16);
 for(let i=0;i<u(end+10);i++){
  if(b(pos)!==0x02014b50)break;
  let name=decode(a.slice(pos+46,pos+46+u(pos+28)));
  if(name==='word/document.xml'){
   let j=b(pos+42),start=j+30+u(j+26)+u(j+28),raw=a.slice(start,start+b(pos+20));
   if((u(pos+8)&1)||b(pos+24)>5000000)throw Error('文档过大或已加密。');
   if(u(pos+10)===8){
    const r=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    let chunks=[],n=0;
    for(;;){let {done,value}=await r.read();if(done)break;n+=value.length;if(n>5000000){r.cancel();throw Error('文件内容过大。');}chunks.push(value);}
    raw=join(chunks);
   }
   if(crc(raw)!==b(pos+16))throw Error('Word 文件损坏。');
   return decode(raw);
  }
  pos+=46+u(pos+28)+u(pos+30)+u(pos+32);
 }
 throw Error('无普通正文。');
}
export async function readFile(f){
 if(!f||f.size>5000000)throw Error('请选择 5 MB 以内的 .docx、.txt 或 .md。');
 const data=new Uint8Array(await f.arrayBuffer());
 if(/\.(md|txt)$/i.test(f.name))return decode(data).trim();
 if(!/\.docx$/i.test(f.name))throw Error('请另存为 .docx 或 UTF-8 的 .txt 文件，或直接粘贴文字。');
 const xml=await xmlFromZip(data);
 if(/<!DOCTYPE|<!ENTITY|<w:(?:ins|del|tbl|txbxContent)\b/i.test(xml))throw Error('文档包含表格、文本框或修订。请复制纯文字到页面。');
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 return [...doc.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join('')).filter(Boolean).join('\n').trim();
}
const ink='183B36',green='0B6151',dim='4D665F',gold='8C4A12',fog='EDF5F0';
const widths=[91,50,191,178];
export function reportRows(r){
 const all=[];
 const put=(s,sz=10.5,c=ink,b=false,gap=4,opt={})=>all.push({s,sz,c,b,gap,...opt});
 const subtitle=(s,page=false)=>put(s,15,green,true,6,{head:true,page});
 const row=(cells,header=false)=>put(cells.join('    '),9.5,header?'FFFFFF':ink,header,0,{cells,header});
 const label=e=>e?'第 '+e.p+' 段  '+e.text:'未找到对应原文';
 const evidence=(title,e)=>put(title+'    '+label(e),9.5,e?ink:dim,false,2,{keep:true});
 put('COMMON APP     /     小文书维度评估                                       '+r.score+' / 100',16,green,true,5);
 put(r.name+'     ·     '+r.length+'     ·     '+r.source,9.5,dim,false,6);
 if(r.school!=='通用评阅')put(r.school,10,dim);
 if(r.diagnosis){
  const d=r.diagnosis;
  put((r.reader?'主线判断':'本机初判')+'    /    '+d.verdict,12,green,true,4,{head:true,bg:fog});
  put(d.why);put('值得保留　'+d.keep);put('关键问题　'+d.missing);
 }
 put(r.reader?'模拟招生官总评':'本机快评',12,green,true,4,{head:true});
 put(r.summary,10.5);put('读完还想知道　'+r.doubt,10.5,ink,false,6);
 for(const s of r.warnings)put(s,9.5,gold);
 put('下一稿先改什么',12,green,true,4,{head:true});
 r.priorities.forEach((p,i)=>put((i+1)+'    '+p.title+'　'+p.step,10.5));
 for(let i=0;i<r.metrics.length;i+=3){
  const band=r.metrics.slice(i,i+3).map(m=>m.name+'   '+m.points+' / '+m.weight);
  put(band.join('　　 '),10,green,true,3,{bg:fog});
 }
 if(r.findings.length){
  put('选校理由一览',12,green,true,4,{head:true});
  for(const group of r.findings){
   const status=group.items.map(x=>x.status);
   put(group.name+'　'+(status.length?status.join('、'):'未提及'),10,status.length?ink:dim,false,2);
  }
  put('六类任选，未写到的类别不单独扣分。各项的原文和取舍理由见选校证据页。',9.5,dim);
 }
 if(r.comments?.length){
  subtitle(r.reader?'老师批注':'原文与修改建议',true);
  for(const n of r.comments){
   put(label(n.quote),10,green,true,3,{bg:fog,keep:true});
   put(n.comment,10,ink,false,3,{keep:true});
   put('怎么改　'+n.move,10,ink,false,7);
  }
 }
 subtitle(r.prompt?'题目与文稿':'文书原稿',!r.comments?.length);
 if(r.prompt||r.presetName)put(r.prompt||r.presetName,10.5,green,true,8);
 r.paras.forEach((s,i)=>put('['+(i+1)+']   '+s,10.5,ink,false,6));
 subtitle('维度评分',true);
 row(['评估维度','得分','判断依据','修改方向'],true);
 for(const m of r.metrics)row([m.name,m.points+' / '+m.weight,m.reason+(m.limited?' 本项已按关联证据限制得分。':''),m.direction]);
 put((r.reader?'按各维度得分相加。':'本机按文字线索估分，可能误读上下文。')+'仅供改稿参考，不代表学校评分或录取概率。',9,dim);
 put('本题评分标准',12,green,true,4,{head:true});
 for(const m of r.metrics){
  put(m.name+'　'+m.high+'　常见不足　'+m.weak,9.5,ink,false,4,{bg:fog});
 }
 if(r.findings.length){
  subtitle('学校与我的关联',true);
  put('六种写法可以任选。以下是教学举例，未写到的类别不单独扣分。校方信息和本科生参与资格应查阅官网。',9.5,dim,false,6);
  r.findings.forEach((f,i)=>{
   const g=guideFor(f.key),status=!f.items.length?'未提及':f.items.length===1?f.items[0].status:f.items.length+' 处提及';
   put('0'+(i+1)+'    '+f.name+'     /     '+status,11,green,true,3,{bg:fog,head:true});
   put('怎么判断　'+g.test,10,ink,false,3,{keep:true});
   put('虚构示例　'+g.example,10,dim,false,7);
  });
  if(r.findings.some(f=>f.items.length)){
   subtitle('选校证据与修改建议',true);
   put('以下只摘录文书原文。空缺表示未找到对应文字，判断和建议单独列出。',9.5,dim,false,6);
   for(const f of r.findings)for(const [index,z] of f.items.entries()){
    put(f.name+(f.items.length>1?'  '+(index+1):'')+'     /     '+z.status,11,green,true,3,{head:true,bg:fog,group:true});
    const indexed=evidenceRows(f.key,z);
    for(const field of indexed)if(field.quote)evidence(field.label,field.quote);
    const missing=indexed.filter(x=>!x.quote).map(x=>x.label);
    if(missing.length)put('未找到原文　'+missing.join('、'),9.5,gold,false,2,{keep:true});
    put('判断　'+z.analysis,10,ink,false,3,{keep:true});
    put('取舍与修改　'+z.revision,10,green,false,7);
   }
  }
 }
 subtitle('分项评分与证据',true);
 put('同一维度内的各小项直接相加。引文保留原稿语言，段号对应文书原稿。',9.5,dim,false,6);
 row(['评分项','得分','判断依据','原文摘录'],true);
 for(const m of r.metrics){
  for(const t of m.checks)row([t.label,t.points+' / '+t.weight,t.reason,label(t.quote)]);
 }
 return all;
}
export function makeWord(r){
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',rn='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 function para({s,sz,c,b,gap,head,page,keep,bg}){
  const pr=(head||keep?'<w:keepNext/>':'')+'<w:keepLines/>'+(page?'<w:pageBreakBefore/>':'')+(bg?'<w:shd w:fill="'+bg+'"/>':'');
  const run='<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/>'+(b?'<w:b/>':'')+'<w:color w:val="'+c+'"/><w:sz w:val="'+Math.round(sz*2)+'"/></w:rPr>';
  const lines=s.split('\n').map(line=>'<w:t xml:space="preserve">'+safe(line)+'</w:t>').join('<w:br/>');
  return '<w:p><w:pPr>'+pr+'<w:spacing w:line="'+Math.round(sz*29)+'" w:lineRule="atLeast" w:after="'+(gap*20)+'" w:before="'+(head?70:0)+'"/></w:pPr><w:r>'+run+lines+'</w:r></w:p>';
 }
 const table=rows=>{
  const w=widths.map(x=>x*20);
  return '<w:tbl><w:tblPr><w:tblW w:w="10200" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar>'+['top','left','bottom','right'].map(k=>'<w:'+k+' w:w="90" w:type="dxa"/>').join('')+'</w:tblCellMar></w:tblPr><w:tblGrid>'+w.map(n=>'<w:gridCol w:w="'+n+'"/>').join('')+'</w:tblGrid>'+
   rows.map((a,i)=>'<w:tr><w:trPr><w:cantSplit/>'+(a.header?'<w:tblHeader/>':'')+'</w:trPr>'+a.cells.map((s,j)=>'<w:tc><w:tcPr><w:tcW w:w="'+w[j]+'" w:type="dxa"/><w:shd w:fill="'+(a.header?green:i%2?fog:'FAFBF9')+'"/><w:vAlign w:val="center"/></w:tcPr>'+para({...a,s,b:a.header||j<2,c:a.header?'FFFFFF':j<2?green:ink})+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>';
 };
 const a=reportRows(r);let xml='';
 for(let i=0;i<a.length;){
  if(!a[i].cells){xml+=para(a[i++]);continue;}
  const start=i;while(a[i]?.cells)i++;
  xml+=table(a.slice(start,i));
 }
 return zip({'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
 '_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+rn+'/officeDocument" Target="word/document.xml"/></Relationships>',
 'word/document.xml':'<w:document xmlns:w="'+ns+'"><w:body>'+xml+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="780" w:bottom="760" w:right="850" w:left="850"/></w:sectPr></w:body></w:document>'});
}
// A4 raster layer for portable CJK display plus an invisible, selectable Unicode text layer.
const hex=s=>s.split('').map(c=>c.charCodeAt(0).toString(16).padStart(4,'0')).join('');
export function pdfBytes(pages){
 const objects=[null];
 const add=x=>objects.push(typeof x==='string'?bytes(x):x)-1;
 const stream=(p,raw)=>join([bytes('<< '+p+' /Length '+raw.length+' >>\nstream\n'),raw,bytes('\nendstream')]);
 add('<< /Type /Catalog /Pages 2 0 R >>');add('');
 add('<< /Type /Font /Subtype /Type0 /BaseFont /STSong-Light /Encoding /UniGB-UCS2-H /DescendantFonts [4 0 R] /ToUnicode 5 0 R >>');
 add('<< /Type /Font /Subtype /CIDFontType0 /BaseFont /STSong-Light /CIDSystemInfo << /Registry (Adobe) /Ordering (GB1) /Supplement 4 >> /FontDescriptor 6 0 R /DW 1000 >>');
 add(stream('',bytes('/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def /CMapName /Adobe-Identity-UCS def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange 1 beginbfrange <0000> <FFFF> <0000> endbfrange endcmap CMapName currentdict /CMap defineresource pop end end')));
 add('<< /Type /FontDescriptor /FontName /STSong-Light /Flags 6 /FontBBox [-25 -254 1000 880] /ItalicAngle 0 /Ascent 880 /Descent -120 /CapHeight 880 /StemV 80 >>');
 const nums=[];
 for(const page of pages){
  const image=add(stream('/Type /XObject /Subtype /Image /Width '+page.w+' /Height '+page.h+' /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode',page.raw));
  const code='q 595 0 0 842 0 0 cm /Img Do Q\nBT 3 Tr\n'+page.lines.map(({s,x,y,size,w})=>'/F '+size+' Tf '+Math.max(1,100*w/(s.length*size)).toFixed(3)+' Tz 1 0 0 1 '+x.toFixed(2)+' '+(842-y).toFixed(2)+' Tm <'+hex(s)+'> Tj').join('\n')+'\nET';
  const content=add(stream('',bytes(code)));
  nums.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents '+content+' 0 R /Resources << /Font << /F 3 0 R >> /XObject << /Img '+image+' 0 R >> >> >>'));
 }
 objects[2]=bytes('<< /Type /Pages /Count '+nums.length+' /Kids ['+nums.map(i=>i+' 0 R').join(' ')+'] >>');
 const chunks=[bytes('%PDF-1.5\n%ÐÔÅØ\n')];let pos=chunks[0].length,idx='xref\n0 '+objects.length+'\n0000000000 65535 f \n';
 for(let i=1;i<objects.length;i++){idx+=String(pos).padStart(10,'0')+' 00000 n \n';let a=join([bytes(i+' 0 obj\n'),objects[i],bytes('\nendobj\n')]);pos+=a.length;chunks.push(a);}
 chunks.push(bytes(idx+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF\n'));return join(chunks);
}
export async function makePDF(r){
 const canvas=document.createElement('canvas'),k=2.5;
 canvas.width=Math.round(595*k);canvas.height=842*k;let c=canvas.getContext('2d',{alpha:false});
 c.scale(k,k);const pages=[];let lines=[],y=0;
 function font(s,b){c.font=(b?'bold ':'')+s+'px Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';}
 function paint(s,x,y,sz,color,b=false){font(sz,b);c.fillStyle='#'+color;c.fillText(s,x,y);lines.push({s,x,y,size:sz,w:c.measureText(s).width});}
 function start(){lines=[];y=51;c.fillStyle='white';c.fillRect(0,0,596,843);c.fillStyle='#176d5b';c.fillRect(40,30,515,2.5);}
 async function finish(){
  paint('COMMON APP    /    小文书批改台',40,818,9,dim);paint(String(pages.length+1),535,818,10,dim);
  const blob=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',.96));if(!blob)throw Error('浏览器无法生成 PDF。');
  pages.push({lines,raw:new Uint8Array(await blob.arrayBuffer()),w:canvas.width,h:canvas.height});
 }
 function wrap(s,width,sz,bold){
  font(sz,bold);const lines=[];
  for(const para of s.split('\n')){
   let line='';
   for(const word of para.match(/[a-zA-Z0-9'’.-]{1,32}|\s+|./gu)||[]){
    const tokens=c.measureText(word).width>width?[...word]:[word];
    for(const tok of tokens){
     if(c.measureText(line+tok).width>width&&line.trim()){lines.push(line.trimEnd());line=tok.trimStart();}
     else line+=tok;
    }
   }
   if(line.trim())lines.push(line.trimEnd());
  }
  return lines;
 }
 function tableRow(a){
  const columns=a.cells.map((t,i)=>wrap(t,widths[i]-10,a.sz,a.header||i<2));
  return {...a,columns,h:Math.max(...columns.map(x=>x.length))*14+10};
 }
 const printTable=(a,from=0,to=9999)=>{
  const rows=Math.min(to,Math.max(...a.columns.map(x=>x.length)))-from;
  const h=rows*14+10;
  c.fillStyle='#'+(a.header?green:a.shade?fog:'FAFBF9');c.fillRect(40,y,510,h);
  let x=45;
  a.columns.forEach((col,i)=>{
   col.slice(from,to).forEach((s,j)=>paint(s,x,y+14+j*14,a.sz,a.header?'FFFFFF':i<2?green:ink,a.header||i<2));
   x+=widths[i];
  });
  y+=h;
 };
 const content=reportRows(r).map(a=>{
  if(a.cells)return tableRow(a);
  const text=wrap(a.s,500,a.sz,a.b),ht=a.sz*1.45;
  return {...a,text,ht,h:text.length*ht+a.gap+(a.head?4:0)};
 });
 let th,shade=false;
 start();
 for(const [idx,a] of content.entries()){
  if(a.cells){
   if(a.header){th=a;shade=false;}
   a.shade=shade;shade=!shade;
   if(y+a.h>797&&y>90){await finish();start();if(!a.header)printTable(th);}
   const n=Math.max(...a.columns.map(x=>x.length));let from=0;
   while(from<n){
    const stop=Math.min(n,from+Math.floor((797-y-10)/14));
    if(stop>from)printTable(a,from,stop);
    from=stop;
    if(from<n){await finish();start();printTable(th);}
   }
   continue;
  }
  const {sz,b,c:color,ht}=a;
  let need=a.h,ix=idx;
  while((content[ix]?.head||content[ix]?.keep||content[ix]?.header)&&content[ix+1])need+=content[++ix].h;
  if(a.page||(y+Math.min(need,735)>797&&y>51)){await finish();start();}
  if(a.head)y+=4;
  for(const s of a.text){
   if(y+ht>797){await finish();start();}
   if(a.bg){c.fillStyle='#'+a.bg;c.fillRect(40,y-1,515,ht+1);}
   paint(s,a.bg?46:40,y+sz,sz,color,b);y+=ht;
  }
  y+=a.gap;
 }
 await finish();canvas.width=1;return pdfBytes(pages);
}
