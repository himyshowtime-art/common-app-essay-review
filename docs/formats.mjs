import {revisionPlan} from './guidance.mjs?v=19';
import {annotatedDraft,scoringView} from './clarity.mjs?v=19';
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
const ink='1B2434',title='142443',accent='244CBA',dim='4B596E',gold='864410',rule='D4DAE5';
const widths=[174,81,174,81];
const cellInk=(a,i)=>i%2?accent:ink;
export function reportRows(r,{includeDraft=false}={}){
 const all=[];
 const put=(s,sz=11.5,c=ink,b=false,gap=6,opt={})=>all.push({s,sz,c,b,gap,...opt});
 const subtitle=(s,page=false)=>put(s,16,title,true,8,{head:true,page});
 const {metrics}=scoringView(r),{brief,items}=revisionPlan(r);
 const total=r.score+' / 100';
 const meta=[r.school!=='通用评阅'?r.school:'',r.length,r.source].filter(Boolean).join('   ·   ');
 put(r.name+'\t'+total,17,title,true,3,{score:total,keep:true});
 put(meta,10.5,dim,false,8,{keep:true});
 if(brief)put(brief,12,title,false,12,{keep:true});
 for(const s of r.warnings)put(s,10,gold,false,5,{keep:true});
 for(const item of items){
  put(item.title,13,accent,true,4,{head:true});
  put(item.step,12,ink,false,11,{advice:true});
 }
 put('维度评分',12.5,title,true,5,{head:true});
 const pair=m=>m?[m.name,m.points+' / '+m.weight]:['',''];
 for(let i=0;i<metrics.length;i+=2){
  const cells=[...pair(metrics[i]),...pair(metrics[i+1])];
  put(cells.join('   '),10.5,ink,false,0,{cells,widths,first:i===0});
 }
 if(!includeDraft)return all;
 const draft=annotatedDraft(r);
 subtitle(draft.some(x=>x.note)?'原文批注':'文书原稿',true);
 if(r.prompt||r.presetName)put(r.prompt||r.presetName,11,dim,false,14,{keep:true});
 for(const {text,note,spans} of draft){
  put(text,13,title,false,note?9:18,{spans,keep:!!note&&text.length+note.length<900});
  if(note)put(note,12,ink,false,20,{note:true});
 }
 return all;
}
export function makeWord(r,options){
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',rn='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 function para({s,sz,c,b,gap,head,page,keep,score,spans,note}){
  const pr=(head||keep?'<w:keepNext/>':'')+(s.length<1000?'<w:keepLines/>':'')+(page?'<w:pageBreakBefore/>':'')+
   (note?'<w:pBdr><w:left w:val="single" w:sz="12" w:space="7" w:color="879FCC"/></w:pBdr>':'')+
   (score?'<w:tabs><w:tab w:val="right" w:pos="10200"/></w:tabs>':'');
  const run=(bold,color,mark=false)=>'<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/>'+(bold?'<w:b/><w:bCs/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+Math.round(sz*2)+'"/>'+(mark?'<w:u w:val="single" w:color="879FCC"/>':'')+'</w:rPr>';
  const tail=score?'<w:r>'+run(true,accent)+'<w:tab/><w:t>'+safe(score)+'</w:t></w:r>':'';
  const content=score?s.split('\t')[0]:s;
  const part=(t,mark=false)=>t?'<w:r>'+run(b,c,mark)+'<w:t xml:space="preserve">'+safe(t).split('\n').join('</w:t><w:br/><w:t xml:space="preserve">')+'</w:t></w:r>':'';
  let body='',offset=0;
  for(const [start,end] of spans||[]){
   body+=part(content.slice(offset,start))+part(content.slice(start,end),true);
   offset=end;
  }
  body+=part(content.slice(offset));
  const indent=note?'<w:ind w:left="240" w:right="100"/>':'';
  return '<w:p><w:pPr>'+pr+'<w:spacing w:line="'+Math.round(sz*(note||spans?31:29))+'" w:lineRule="atLeast" w:after="'+(gap*20)+'" w:before="'+(head?70:0)+'"/>'+indent+'</w:pPr>'+body+tail+'</w:p>';
 }
 const table=rows=>{
  const w=rows[0].widths.map(x=>x*20);
  return '<w:tbl><w:tblPr><w:tblW w:w="10200" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="9" w:color="'+accent+'"/><w:bottom w:val="single" w:sz="6" w:color="'+rule+'"/><w:insideH w:val="single" w:sz="5" w:color="'+rule+'"/></w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar>'+['top','left','bottom','right'].map(k=>'<w:'+k+' w:w="90" w:type="dxa"/>').join('')+'</w:tblCellMar></w:tblPr><w:tblGrid>'+w.map(n=>'<w:gridCol w:w="'+n+'"/>').join('')+'</w:tblGrid>'+
   rows.map(a=>'<w:tr><w:trPr><w:cantSplit/>'+(a.header?'<w:tblHeader/>':'')+'</w:trPr>'+a.cells.map((s,j)=>'<w:tc><w:tcPr><w:tcW w:w="'+w[j]+'" w:type="dxa"/><w:vAlign w:val="top"/></w:tcPr>'+para({...a,s,b:j%2===1,c:cellInk(a,j)})+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>';
 };
 const a=reportRows(r,options);let xml='';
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
export async function makePDF(r,options){
 const canvas=document.createElement('canvas'),k=2.5;
 canvas.width=Math.round(595*k);canvas.height=842*k;let c=canvas.getContext('2d',{alpha:false});
 c.scale(k,k);const pages=[];let lines=[],y=0;
 function font(s,b){c.font=(b?'bold ':'')+s+'px Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';}
 function paint(s,x,y,sz,color,b=false){font(sz,b);c.fillStyle='#'+color;c.fillText(s,x,y);lines.push({s,x,y,size:sz,w:c.measureText(s).width});}
 function start(){lines=[];y=51;c.fillStyle='white';c.fillRect(0,0,596,843);c.fillStyle='#'+accent;c.fillRect(40,30,36,2.5);}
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
 const lineStep=15.5,cellPad=7;
 function tableRow(a){
  const columns=a.cells.map((t,i)=>wrap(t,a.widths[i]-10,a.sz,i%2===1));
  return {...a,columns,h:Math.max(...columns.map(x=>x.length))*lineStep+cellPad};
 }
 const printTable=(a,from=0,to=9999)=>{
  const rows=Math.min(to,Math.max(...a.columns.map(x=>x.length)))-from;
  const h=rows*lineStep+cellPad;
  if(a.first){c.fillStyle='#'+accent;c.fillRect(40,y,510,1.2);}
  c.fillStyle='#'+rule;c.fillRect(40,y+h-.75,510,.75);
  let x=45;
  a.columns.forEach((col,i)=>{
   col.slice(from,to).forEach((s,j)=>paint(s,x,y+15+j*lineStep,a.sz,cellInk(a,i),i%2===1));
   x+=a.widths[i];
  });
  y+=h;
 };
 const content=reportRows(r,options).map(a=>{
  if(a.cells)return tableRow(a);
  const text=wrap(a.score?a.s.split('\t')[0]:a.s,a.score?397:a.note?484:500,a.sz,a.b),ht=a.sz*1.5;
  return {...a,text,ht,h:text.length*ht+a.gap+(a.head?4:0)};
 });
 start();
 for(const [idx,a] of content.entries()){
  if(a.cells){
   if(y+a.h>797&&y>90){await finish();start();}
   const n=Math.max(...a.columns.map(x=>x.length));let from=0;
   while(from<n){
    const stop=Math.min(n,from+Math.floor((797-y-cellPad)/lineStep));
    if(stop>from)printTable(a,from,stop);
    from=stop;
    if(from<n){await finish();start();}
   }
   continue;
  }
  const {sz,b,c:color,ht}=a;
  let need=a.h,ix=idx;
  while((content[ix]?.head||content[ix]?.keep||content[ix]?.header)&&content[ix+1])need+=content[++ix].h;
  if(a.page||(y+Math.min(need,735)>797&&y>51)){await finish();start();}
  if(a.head)y+=4;
  if(a.score){
   font(sz,true);
   paint(a.score,550-c.measureText(a.score).width,y+sz,sz,accent,true);
  }
  let offset=0;
  for(const s of a.text){
   if(y+ht>797){await finish();start();}
   if(a.note){c.fillStyle='#879FCC';c.fillRect(40,y,1.6,ht+.1);}
   paint(s,a.note?52:40,y+sz,sz,color,b);
   if(a.spans?.length){
    const start=a.s.indexOf(s,offset);
    if(start>=0){
     for(const [lo,hi] of a.spans){
      const first=Math.max(0,lo-start),last=Math.min(s.length,hi-start);
      if(first>=last)continue;
      const x=c.measureText(s.slice(0,first)).width;
      c.fillStyle='#879FCC';c.fillRect(40+x,y+sz+2,c.measureText(s.slice(0,last)).width-x,.75);
     }
     offset=start+s.length;
    }
   }
   y+=ht;
  }
  y+=a.gap;
 }
 await finish();canvas.width=1;return pdfBytes(pages);
}
