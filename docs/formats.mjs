import {reportView} from './report.mjs?v=21';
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
const ink='1D2E42',title='132B4A',accent='224B9A',dim='52657C',gold='864410',rule='D3DDEA';
const columns=[75,53,181,201];
function visual(a,i,k=0){
 if(a.annot)return i===0?(k?{c:accent,b:true,mark:true}:{c:dim,b:true}):{b:false,c:k?accent:ink};
 return {c:a.header||!i?title:i===1?accent:ink,b:!!a.header||i<2};
}
function splitLead(s){
 const ix=s.search(/[。！？]/u)+1;
 return ix&&ix<=42&&ix<s.length?[s.slice(0,ix),s.slice(ix)]:['',s];
}
export function reportRows(r,{includeDraft=false}={}){
 const v=reportView(r),all=[];
 const put=(s,sz=11,c=ink,b=false,gap=5,opt={})=>all.push({s,sz,c,b,gap,...opt});
 const grid=(cells,opt={})=>put(cells.join('   '),10.5,ink,false,0,{cells,widths:columns,...opt});
 const total=v.score+' / 100';
 put(v.title+'\t总分 '+total,18,title,true,3,{score:total,keep:true});
 put(v.meta,10,dim,false,7,{keep:true});
 for(const s of v.intro)put(s,11.5,ink,false,6,{advice:true});
 for(const s of v.warnings)put(s,9.5,/超过|超出|低于/.test(s)?gold:dim,false,4);
 grid(['评分维度','得分','为什么这样评','下一稿怎么改'],{first:true,header:true});
 for(const m of v.metrics)grid([m.label,m.points+' / '+m.weight,m.reason,m.action],{dimension:m.key});
 if(v.notes.length)put('原文旁批',13,title,true,3,{head:true});
 for(const [i,n] of v.notes.entries()){
  const body=n.comment+n.move;
  grid([n.locator+'\n'+n.quote,body+(n.example?'\n'+n.example:'')],{widths:[144,366],annot:n,commentId:i,cols:[[n.locator,n.quote],[body,n.example].filter(Boolean)]});
 }
 if(v.closing)put(v.closing,11,ink,false,3,{closing:true,advice:true});
 if(!includeDraft)return all;
 put('文书原稿',16,title,true,7,{head:true,page:true});
 if(r.prompt||r.presetName)put(r.prompt||r.presetName,11,dim,false,10,{keep:true});
 for(const [p,s] of r.paras.entries()){
  const spans=[];
  for(const n of v.notes.filter(x=>x.p===p+1)){
   const i=n.start??s.indexOf(n.quote);if(i>=0)spans.push([i,i+n.quote.length]);
  }
  spans.sort((a,b)=>a[0]-b[0]);
  put(s,12,ink,false,11,{spans:spans.filter((x,i)=>!i||x[0]>=spans[i-1][1])});
 }
 return all;
}
export function makeWord(r,options){
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',rn='http://schemas.openxmlformats.org/officeDocument/2006/relationships',rels='http://schemas.openxmlformats.org/package/2006/relationships';
 const comments=[];
 const run=(s,sz,c,b=false,mark=false)=>s?'<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/>'+(b?'<w:b/><w:bCs/>':'')+'<w:color w:val="'+c+'"/><w:sz w:val="'+Math.round(sz*2)+'"/>'+(mark?'<w:u w:val="single" w:color="7892C7"/>':'')+'</w:rPr><w:t xml:space="preserve">'+safe(s).split('\n').join('</w:t><w:br/><w:t xml:space="preserve">')+'</w:t></w:r>':'';
 function para({s,sz,c,b,gap,head,page,keep,score,spans,advice,closing}){
  const pr=(head||keep?'<w:keepNext/>':'')+(s.length<680?'<w:keepLines/>':'')+(page?'<w:pageBreakBefore/>':'')+
   (score?'<w:tabs><w:tab w:val="right" w:pos="10180"/></w:tabs>':'');
  const content=score?s.split('\t')[0]:s;
  let body='',offset=0;
  for(const [start,end] of spans||[]){
   body+=run(content.slice(offset,start),sz,c,b)+run(content.slice(start,end),sz,accent,false,true);offset=end;
  }
  if(advice){
   const [first,rest]=splitLead(content);
   body=run(first,sz,title,true)+run(rest,sz,c);
  }else body+=run(content.slice(offset),sz,c,b);
  if(score)body+='<w:r><w:tab/></w:r>'+run('总分  ',11,dim)+run(score,18,accent,true);
  return '<w:p><w:pPr>'+pr+'<w:spacing w:line="'+Math.round(sz*29)+'" w:lineRule="exact" w:after="'+gap*20+'" w:before="'+(head||closing?140:0)+'"/></w:pPr>'+body+'</w:p>';
 }
 function cell(a,i){
  const texts=a.cols?.[i]||[a.cells[i]];
  return texts.map((s,k)=>{
   const {c,b,mark}=visual(a,i,k);
   let body=run(s,a.sz,c,b,mark);
   if(mark){
    const n=a.annot,id=a.commentId;
    comments.push('<w:comment w:id="'+id+'" w:author="文书批注" w:initials="批"><w:p>'+run(n.comment+n.move,10.5,ink)+'</w:p>'+(n.example?'<w:p>'+run(n.example,10.5,accent)+'</w:p>':'')+'</w:comment>');
    body='<w:commentRangeStart w:id="'+id+'"/>'+body+'<w:commentRangeEnd w:id="'+id+'"/><w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:commentReference w:id="'+id+'"/></w:r>';
   }
   return '<w:p><w:pPr>'+(a.header?'<w:keepNext/>':'')+'<w:spacing w:line="287" w:lineRule="exact" w:before="'+(k?25:0)+'" w:after="0"/>'+(!a.annot&&i===1?'<w:jc w:val="center"/>':'')+'</w:pPr>'+body+'</w:p>';
  }).join('');
 }
 function table(rows){
  const w=rows[0].widths.map(x=>x*20);
  const pad=k=>'<w:'+k+' w:w="'+(['top','bottom'].includes(k)?61:90)+'" w:type="dxa"/>';
  const grid=w.map(n=>'<w:gridCol w:w="'+n+'"/>').join('');
  const body=rows.map(a=>'<w:tr><w:trPr>'+(a.s.length<700?'<w:cantSplit/>':'')+(a.header?'<w:tblHeader/>':'')+'</w:trPr>'+a.cells.map((s,j)=>'<w:tc><w:tcPr><w:tcW w:w="'+w[j]+'" w:type="dxa"/>'+(a.header?'<w:shd w:val="clear" w:fill="EBF0F8"/>':'')+'<w:vAlign w:val="top"/></w:tcPr>'+cell(a,j)+'</w:tc>').join('')+'</w:tr>').join('');
  return '<w:tbl><w:tblPr><w:tblW w:w="10200" w:type="dxa"/><w:tblBorders><w:bottom w:val="single" w:sz="6" w:color="'+rule+'"/><w:insideH w:val="single" w:sz="5" w:color="'+rule+'"/></w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar>'+['top','left','bottom','right'].map(pad).join('')+'</w:tblCellMar></w:tblPr><w:tblGrid>'+grid+'</w:tblGrid>'+body+'</w:tbl>';
 }
 const rows=reportRows(r,options);let xml='';
 for(let i=0;i<rows.length;){
  if(!rows[i].cells){xml+=para(rows[i++]);continue;}
  const start=i;while(rows[i]?.cells)i++;
  xml+=table(rows.slice(start,i));
 }
 const types='application/vnd.openxmlformats-officedocument.wordprocessingml.';
 const relationship=(type,target)=>'<Relationships xmlns="'+rels+'"><Relationship Id="rId1" Type="'+rn+'/'+type+'" Target="'+target+'"/></Relationships>';
 const files={
  '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="'+types+'document.main+xml"/>'+(comments.length?'<Override PartName="/word/comments.xml" ContentType="'+types+'comments+xml"/>':'')+'</Types>',
  '_rels/.rels':relationship('officeDocument','word/document.xml'),
  'word/document.xml':'<w:document xmlns:w="'+ns+'"><w:body>'+xml+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="760" w:bottom="750" w:right="850" w:left="850"/></w:sectPr></w:body></w:document>'
 };
 if(comments.length){
  files['word/comments.xml']='<w:comments xmlns:w="'+ns+'">'+comments.join('')+'</w:comments>';
  files['word/_rels/document.xml.rels']=relationship('comments','comments.xml');
 }
 return zip(files);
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
export async function makePDF(r,options){
 const canvas=document.createElement('canvas'),k=2.5;
 canvas.width=Math.round(595*k);canvas.height=842*k;let c=canvas.getContext('2d',{alpha:false});
 c.scale(k,k);const pages=[];let lines=[],y=0;
 function font(s,b){c.font=(b?'bold ':'')+s+'px Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';}
 function paint(s,x,y,sz,color,b=false){font(sz,b);c.fillStyle='#'+color;c.fillText(s,x,y);lines.push({s,x,y,size:sz,w:c.measureText(s).width});}
 function start(){lines=[];y=top;c.fillStyle='white';c.fillRect(0,0,596,843);}
 async function finish(){
  if(pages.length)paint(String(pages.length+1),538,822,9,dim);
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
     if(c.measureText(line+tok).width>width&&line.trim()){
      // Keep closing punctuation with the preceding Chinese phrase.
      const tail=/[，。！？、：；）】》”’]/u.test(tok)?line.match(/[\p{Script=Han}]{1,2}$/u)?.[0]:null;
      if(tail&&line.length>tail.length){
       lines.push(line.slice(0,-tail.length).trimEnd());line=tail+tok;
      }else{lines.push(line.trimEnd());line=tok.trimStart();}
     }
     else line+=tok;
    }
   }
   if(line.trim())lines.push(line.trimEnd());
  }
  return lines;
 }
 const lineStep=14.9,cellPad=7,top=38,bottom=805;
 function tableRow(a){
  const columns=a.cells.map((t,i)=>(a.cols?.[i]||[t]).flatMap((s,k)=>{
   const style=visual(a,i,k);
   return wrap(s,a.widths[i]-10,a.sz,style.b).map(s=>({s,...style}));
  }));
  const n=Math.max(1,...columns.map(x=>x.length));
  return {...a,columns,n,h:n*lineStep+cellPad};
 }
 function printTable(a,from=0,to=a.n){
  const h=(to-from)*lineStep+cellPad;
  if(a.header){c.fillStyle='#EBF0F8';c.fillRect(40,y,510,h);}
  c.fillStyle='#'+rule;c.fillRect(40,y+h-.7,510,.7);
  let x=40;
  a.columns.forEach((col,i)=>{
   col.slice(from,to).forEach(({s,b,c:color,mark},j)=>{
    const baseline=y+15+j*lineStep;
    font(a.sz,b);
    const w=c.measureText(s).width,x0=i===1&&!a.annot?x+(a.widths[i]-w)/2:x+5;
    paint(s,x0,baseline,a.sz,color,b);
    if(mark){c.fillStyle='#7892C7';c.fillRect(x0,baseline+2,w,.6);}
   });
   x+=a.widths[i];
  });
  y+=h;
 }
 // Wrap using the actual bold lead so a line cannot run into the score or margins.
 function prose(a){
  const s=a.score?a.s.split('\t')[0]:a.s;
  const [lead]=a.advice?splitLead(s):[''];
  const lines=wrap(s,a.score?361:507,a.sz,a.b||!!lead);
  const ht=a.sz*1.48,before=a.head||a.closing?6:0;
  return {...a,text:lines,lead,ht,before,h:lines.length*ht+a.gap+before};
 }
 const content=reportRows(r,options).map(a=>a.cells?tableRow(a):prose(a));
 const gridHead=content.find(a=>a.header);
 const next=async()=>{await finish();start();};
 start();
 for(const [idx,a] of content.entries()){
  let need=a.h,ix=idx;
  while((content[ix]?.head||content[ix]?.keep||content[ix]?.header)&&content[ix+1])need+=content[++ix].h;
  if(a.annot&&content[idx+1]?.closing)need+=content[idx+1].h;
  if(a.page||(y+Math.min(need,bottom-top)>bottom&&y>top)){
   await next();
   if(a.dimension&&gridHead)printTable(gridHead);
  }
  if(a.cells){
   // Ordinary rows move intact. A single very long imported note can continue.
   for(let from=0;from<a.n;){
    const to=Math.min(a.n,from+Math.max(0,Math.floor((bottom-y-cellPad)/lineStep)));
    if(to>from)printTable(a,from,to);
    from=to;
    if(from<a.n){await next();if(a.dimension&&gridHead)printTable(gridHead);}
   }
   continue;
  }
  const {sz,b,c:color,ht}=a;
  y+=a.before;
  if(a.score){
   font(sz,true);
   const x=550-c.measureText(a.score).width;
   paint(a.score,x,y+sz,sz,accent,true);paint('总分',x-32,y+sz,11,dim);
  }
  let offset=0;
  for(const s of a.text){
   if(y+ht>bottom)await next();
   const pos=a.s.indexOf(s,offset),prefix=pos>=0?s.slice(0,Math.max(0,a.lead.length-pos)):'';
   let x=40;
   if(prefix){paint(prefix,x,y+sz,sz,title,true);x+=c.measureText(prefix).width;}
   if(prefix.length<s.length)paint(s.slice(prefix.length),x,y+sz,sz,color,b);
   if(pos>=0){
    for(const [lo,hi] of a.spans||[]){
     const first=Math.max(0,lo-pos),last=Math.min(s.length,hi-pos);
     if(first>=last)continue;
     const startX=c.measureText(s.slice(0,first)).width;
     c.fillStyle='#879FCC';c.fillRect(40+startX,y+sz+2,c.measureText(s.slice(first,last)).width,.75);
    }
    offset=pos+s.length;
   }
   y+=ht;
  }
  y+=a.gap;
 }
 await finish();canvas.width=1;return pdfBytes(pages);
}
