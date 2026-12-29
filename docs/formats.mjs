import {current,changes,draftParas,lengthNote,position} from './editor.mjs?v=3';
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
const caveat='分数按原稿估算。改句供讨论，采用前请核对个人经历、学校信息和语气。';
const ink='183B36',green='0A705D',dim='496761',gold='97531B';
const kind=l=>l.custom!==undefined?'手动编辑':l.kind;
function commentText(l){
 const proposed=l.proposal===l.s?'':l.proposal?'建议改为 “'+l.proposal+'”':'建议删除这一句。';
 return [position(l),l.title,l.why,proposed,l.custom!==undefined?'个人修改 '+(current(l)||'已删去'):''].filter(Boolean).join('  ');
}
export function reportRows(r,clean=false){
 const a=[],put=(s,sz=11,c=ink,b=false,gap=4,more={})=>a.push({s,sz,c,b,gap,...more}),heading=s=>put(s,14,green,true,6,{head:true});
 if(clean){for(const t of draftParas(r))put(t,12,ink,false,10);return a;}
 put('小文书全文精批',21,ink,true,5);
 put(r.school+'    /    '+r.name+'    /    '+(r.source||'本地逐句评阅'),10,dim,false,10);
 put(r.score+' / 100      原稿 '+r.length,16,green,true,7,{bg:'E4F3ED'});
 put('共 '+r.paras.length+' 段 · '+r.lines.length+' 句    提供 '+r.lines.filter(l=>l.s!==l.proposal).length+' 处改法    当前修订 '+changes(r).length+' 处',10,dim);
 put(r.summary,11,ink,true);
 for(let s of r.warnings)put(s,10,gold);
 heading('分项得分');
 for(let i=0;i<r.metrics.length;i+=3)put(r.metrics.slice(i,i+3).map(t=>t.name+'  '+t.points+'/'+t.weight).join('       '),10,ink,false,2,{bg:'F0F6F3'});
 heading('题目与写作重点');
 put(r.prompt,11);put(r.focus,10,green);
 if(r.parts.length)put('逐项核对    '+r.parts.join('   /   '),10,gold);
 if(r.example)put('案例启发    '+r.example,10,dim);
 heading('优先处理');
 const top=r.lines.filter(x=>x.rank>0).sort((a,b)=>b.rank-a.rank||a.id-b.id).slice(0,3);
 for(const l of top.length?top:[r.lines[0]]){
  put(position(l)+'   '+l.title,11,green,true,2,{head:true});
  if(l.proposal!==l.s)put(l.proposal||'建议整句删去。',10,ink,false,5);
  else put(l.why,10,ink,false,5);
 }
 put(caveat,9,dim);
 put('完整修订稿',17,ink,true,8,{page:true});
 put(lengthNote(r).label+'    /    '+changes(r).length+' 处变动',11,green,true,6);
 for(const t of draftParas(r))put(t,11,ink,false,9);
 heading('原文与 Word 批注');
 r.paras.forEach((s,i)=>{
  const notes=r.lines.filter(t=>t.p===i+1);
  put('第 '+(i+1)+' 段',10,dim,true,3,{head:true});
  put(s,11,ink,false,8,{notes});
 });
 put('逐句修改意见',17,ink,true,8,{page:true});
 for(const l of r.lines){
  put(position(l)+'   '+kind(l)+' · '+l.title,11,green,true,3,{head:true,group:true});
  put('原句    '+l.s,10,dim,false,3,{bg:'F2F5F4'});
  if(l.proposal!==l.s)put(('建议    ')+(l.proposal||'删去这一句'),11,green,false,4,{bg:'E7F6EF'});
  put(l.why,10,ink,false,4);
  if(l.custom!==undefined)put('手动修改    '+(current(l)||'已删去'),10,green,false,3);
  else if(l.proposal!==l.s)put(l.accept?'修订稿已使用这条改法':'修订稿保留原句',9,l.accept?green:gold,false,5);
 }
 heading('原稿评分依据');
 for(let t of r.metrics)put(t.name+'  '+t.points+'/'+t.weight+'    '+t.reason,10,ink,false,5);
 put(caveat,9,dim);
 return a;
}
export function makeWord(r,clean=false){
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',rn='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 let comments=[];
 function paragraph(a){
  const {s,sz,c,b,gap,notes=[],head,page,bg}=a;
  const run=(text,hi)=>'<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/>'+(b?'<w:b/>':'')+'<w:color w:val="'+c+'"/><w:sz w:val="'+Math.round(sz*2)+'"/>'+(hi?'<w:shd w:fill="FCE8B8"/>':'')+'</w:rPr><w:t xml:space="preserve">'+safe(text)+'</w:t></w:r>';
  const marks=notes.map(t=>({...t,i:t.start}));
  for(let t of marks)comments.push('<w:comment w:id="'+t.id+'" w:author="Review"><w:p>'+run(commentText(t),false)+'</w:p></w:comment>');
  const cut=[...new Set([0,s.length,...marks.flatMap(t=>[t.i,t.end])])].sort((a,b)=>a-b);let text='';
  for(let j=0;j<cut.length-1;j++){let i=cut[j],end=cut[j+1];
   for(let t of marks)if(t.i===i)text+='<w:commentRangeStart w:id="'+t.id+'"/>';
   text+=run(s.slice(i,end),marks.some(t=>t.i<=i&&end<=t.end&&(t.proposal!==t.s||t.kind==='补事实')));
   for(let t of marks.slice().reverse())if(t.end===end)text+='<w:commentRangeEnd w:id="'+t.id+'"/><w:r><w:commentReference w:id="'+t.id+'"/></w:r>';
  }
  return '<w:p><w:pPr>'+(head?'<w:keepNext/>':'')+(page?'<w:pageBreakBefore/>':'')+(bg?'<w:shd w:fill="'+bg+'"/>':'')+'<w:spacing w:line="287" w:lineRule="auto" w:after="'+(gap*20)+'" w:before="'+(head?60:0)+'"/></w:pPr>'+text+'</w:p>';
 }
 const xml=reportRows(r,clean).map(paragraph).join(''),rel=(k,to)=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+rn+'/'+k+'" Target="'+to+'"/></Relationships>';
 return zip({'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/></Types>',
  '_rels/.rels':rel('officeDocument','word/document.xml'),'word/_rels/document.xml.rels':rel('comments','comments.xml'),
  'word/document.xml':'<w:document xmlns:w="'+ns+'"><w:body>'+xml+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="790" w:bottom="790" w:right="920" w:left="920"/></w:sectPr></w:body></w:document>',
  'word/comments.xml':'<w:comments xmlns:w="'+ns+'">'+comments.join('')+'</w:comments>'});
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
 start();
 for(const a of reportRows(r)){
  const {sz,b,c:color}=a,ht=sz*1.52;
  if(a.page||(a.head&&y+ht+(a.group?118:42)>797)){await finish();start();}
  if(a.head)y+=4;
  font(sz,b);
  const wrap=[];
  for(const para of a.s.split('\n')){
   let line='';for(const tok of para.match(/[a-zA-Z0-9'’.-]{1,36}|\s+|./gu)||[]){
    if(c.measureText(line+tok).width>496&&line.trim()){wrap.push(line.trimEnd());line=tok.trimStart();}
    else line+=tok;
   }if(line.trim())wrap.push(line.trimEnd());
  }
  if(!a.head&&wrap.length*ht<210&&y+wrap.length*ht>797){await finish();start();}
  for(let line of wrap){
   if(y+ht>797){await finish();start();}
   if(a.bg){c.fillStyle='#'+a.bg;c.fillRect(40,y-1,515,ht+1);}
   paint(line,a.bg?46:40,y+sz,sz,color,b);y+=ht;
  }
  y+=a.gap;
 }
 await finish();canvas.width=1;return pdfBytes(pages);
}
