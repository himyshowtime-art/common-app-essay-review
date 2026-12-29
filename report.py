"""A native Word report assembled with OOXML. No network or Office installation required."""
import io, csv, re, zipfile
from xml.sax.saxutils import escape
from xml.etree import ElementTree as ET
from rubric import PROFILES
from review import Problem
W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
INK='183446'; GREEN='08695F'; MUTED='496271'; ALERT='A14228'; PAPER='E9F4F1'
def parse_docx(raw):
    if len(raw)>5_000_000: raise Problem("Word 文件过大，请导出纯文字稿")
    try:
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            info=z.getinfo('word/document.xml')
            if info.file_size>6_000_000 or info.flag_bits&1:raise Problem('请使用不加密的普通文书')
            xml=z.read(info)
            if b'<!DOCTYPE' in xml.upper() or b'<!ENTITY' in xml.upper():raise Problem('不支持带实体声明的文档')
            root=ET.fromstring(xml)
        ns={'w':W}
        if root.find('.//w:ins',ns) is not None or root.find('.//w:del',ns) is not None:
            raise Problem("Word 包含未处理的修订，请先接受或拒绝修订")
        if root.find('.//w:tbl',ns) is not None or root.find('.//w:txbxContent',ns) is not None:
            raise Problem("表格或文本框可能混入题目，请复制出正文或使用普通段落")
        paras=[]
        for p in root.findall('./w:body/w:p',ns):
            t=''.join((n.text or '') if n.tag=='{'+W+'}t' else ' ' if n.tag in ('{'+W+'}tab','{'+W+'}br') else '' for n in p.iter())
            if t.strip():paras.append(t.strip())
        if not paras:raise Problem('文档无普通正文，请粘贴可选中的文字')
        return '\n'.join(paras)
    except (zipfile.BadZipFile,KeyError,ET.ParseError,RuntimeError,NotImplementedError,ValueError) as e:
        if isinstance(e,Problem):raise
        raise Problem("无法读取，请用普通 DOCX 或 UTF-8 TXT 文件") from e

def run(s,b=False,color=INK,size=21,shade=None):
    props=f'<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei"/><w:color w:val="{color}"/><w:sz w:val="{size}"/>'
    if b:props+='<w:b/>'
    if shade:props+=f'<w:shd w:fill="{shade}"/>'
    return f'<w:r><w:rPr>{props}</w:rPr><w:t xml:space="preserve">{escape(str(s))}</w:t></w:r>'
def para(x,before=0,after=60,line=315,keep=False,br=False):
    props=('<w:keepNext/>' if keep else '')+('<w:pageBreakBefore/>' if br else '')
    props+=f'<w:spacing w:before="{before}" w:after="{after}" w:line="{line}" w:lineRule="atLeast"/>'
    return '<w:p><w:pPr>'+props+'</w:pPr>'+x+'</w:p>'
def cell(s,w,fill):
    return f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/><w:shd w:fill="{fill}"/><w:vAlign w:val="center"/></w:tcPr>{s}</w:tc>'
def grid(rows,widths):
    box=''.join(f'<w:{side} w:w="{size}" w:type="dxa"/>' for side,size in [('top',58),('bottom',58),('left',125),('right',125)])
    style=f'<w:tblW w:w="{sum(widths)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar>{box}</w:tblCellMar>'
    gridcols=''.join(f'<w:gridCol w:w="{n}"/>' for n in widths)
    out=f'<w:tbl><w:tblPr>{style}</w:tblPr><w:tblGrid>{gridcols}</w:tblGrid>'
    for row in rows:
        out+='<w:tr><w:trPr><w:cantSplit/></w:trPr>'+''.join(cell(c,w,f) for (c,f),w in zip(row,widths))+'</w:tr>'
    return out+'</w:tbl>'
def h(s,br=False):
    return para(run(s,True,GREEN,24),before=0 if br else 168,after=66,keep=True,br=br)
def brief(s,n):
    return s if len(s)<=n else s[:n-1]+'…'
def fmt(n):return f'{n:.2f}'.rstrip('0').rstrip('.')

def document(p,r,demo=False):
    pieces=[]
    add=pieces.append
    add(para(run('小文书批改单',True,INK,35)+run('    '+('示范稿 · 模拟评分' if demo else '学生修改版'),True,GREEN,20),after=94))
    add(para(run(brief(p['id'],24)+'   /   '+brief(p['school'] or '校本补充题',26)+'   /   '+PROFILES[p['type']]['name'],True,MUTED,19),after=100))
    add(grid([[ (para(run(str(r['score']),True,'FFFFFF',45)+run(' / 100',True,'CFE6E2',20),after=0),'0B5B55'),
                (para(run(r['band']+'   ·   '+r['status'],True,INK,24),after=0)+para(run(r['length']+'   （本地估算）',False,MUTED,18),after=0),PAPER) ]],[2300,7640]))
    add(para(run(r['summary'],False,INK,22),before=120,after=68))
    notices=r['blockers'] or r['pending']
    if notices:add(para(run('先核对   ',True,ALERT,19)+run(brief(notices[0],75)+('   其余见后页' if len(notices)>1 else ''),False,ALERT,19),after=55))
    add(h('分项得分'))
    rows=[]
    for i in range(0,len(r['rows']),3):
        row=[]
        for a in r['rows'][i:i+3]:
            cr=ALERT if a['rate']<80 else GREEN
            row.append((para(run(a['title']+'  ',False,INK,19)+run(fmt(a['points'])+'/'+str(a['weight']),True,cr,20),after=0,line=270),'F1F5F7' if len(rows)%2==0 else 'E9EFF2'))
        rows.append(row+[(para('',after=0),'FFFFFF')]*(3-len(row)))
    add(grid(rows,[3313,3313,3314]))
    keep=r['keep']
    add(h('值得保留'))
    add(para(run('第 %d 段   '%keep['line'],True,GREEN,18)+run('“'+brief(keep['quote'],72)+'”',False,INK,20),after=30))
    add(para(run(keep['why'],False,MUTED,20)))
    add(h('按这个顺序改'))
    for i,t in enumerate(r['tasks'],1):
        add(para(run(f'{i:02d}   第 {t["line"]} 段   ',True,GREEN,20)+run(brief(t['issue'],36),True,INK,21),before=58,after=28,keep=True))
        add(para(run(t['action'],False,INK,20),after=21,keep=True))
        add(para(run('想一想   ',True,MUTED,18)+run(t['question'],False,MUTED,19),after=78))
    add(para(run("分数用于修改，不能预测录取。改完后请对照网申原题与字数，再请老师复核。",False,MUTED,17),before=86))
    add(h('原文定位与批注',True))
    add(para(run('本次原题   ',True,GREEN,19)+run(p['prompt'],False,MUTED,19)))
    if r['school_read']:
        sr=r['school_read']
        add(para(run('本题重点   ',True,GREEN,19)+run(r['lens'],size=20)))
        add(para(run('读到这里   ',True,GREEN,19)+run('“'+sr['quote']+'”  '+sr['comment'],size=20)))
    else:add(para(run('通用评阅   仅依据原题与题型，不推测学校偏好。',False,MUTED,18)))
    if r['revision']:add(para(run('与上一稿相比   ',True,GREEN,19)+run(r['revision'],False,MUTED,20)))
    comments=[]
    for n,line in enumerate(p['paragraphs'],1):
        items=[(idx,t) for idx,t in enumerate(r['tasks'],1) if t['line']==n]
        marks=[]
        for idx,t in items:
            start=line.index(t['quote']);end=start+len(t['quote'])
            marks.append((start,end,idx))
            comments.append(f'<w:comment w:id="{idx}" w:author="Review">'+para(run(str(idx)+'. '+t['issue'],True))+para(run(t['action']))+para(run(t['question']))+'</w:comment>')
        body=run(f'{n:02d}   ',True,GREEN,18)
        cuts=sorted({0,len(line)}|{a for a,b,j in marks}|{b for a,b,j in marks})
        for a,b in zip(cuts,cuts[1:]):
            for start,end,j in marks:
                if start==a:body+=f'<w:commentRangeStart w:id="{j}"/>'
            active=any(start<=a and b<=end for start,end,_ in marks)
            body+=run(line[a:b],size=22,shade='FDEAC6' if active else None)
            for start,end,j in reversed(marks):
                if end==b:body+=f'<w:commentRangeEnd w:id="{j}"/><w:r><w:commentReference w:id="{j}"/></w:r>'
        add(para(body,after=100,line=345))
        for idx,t in items:
            add(para(run(f'修改 {idx}    ',True,ALERT,19)+run(t['issue']+'   '+t['action'],False,MUTED,19),after=116))
    add(h('逐问检查'))
    for x in r['coverage']:
        add(para(run(x['state']+'   ',True,GREEN if x['state']=='完整' else ALERT,20)+run(x['ask'],True,size=20)
                 +run(('   “'+x['quote']+'”') if x['quote'] else '   尚无对应原文',False,MUTED,19)))
    if r['pending'] or r['blockers']:
        add(h('提交前请核实'))
        for a in r['blockers']+r['pending']:add(para(run('□  '+a,False,ALERT,20)))
    add(para(run('原题、校方资源与个人经历请按实际材料确认。本次未联网核实事实。',False,MUTED,18),before=70))
    sect='<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="960" w:right="983" w:bottom="920" w:left="983" w:header="360" w:footer="350" w:gutter="0"/></w:sectPr>'
    rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
    def relationships(kind,to):
        return '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+f'<Relationship Id="rId1" Type="{rel}/{kind}" Target="{to}"/></Relationships>'
    obj={'word/document.xml':f'<w:document xmlns:w="{W}"><w:body>'+''.join(pieces)+sect+'</w:body></w:document>',
         'word/comments.xml':f'<w:comments xmlns:w="{W}">'+''.join(comments)+'</w:comments>',
         '_rels/.rels':relationships('officeDocument','word/document.xml'),
         'word/_rels/document.xml.rels':relationships('comments','comments.xml'),
         '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/></Types>'}
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for k,v in obj.items():z.writestr(k,(HEADER+v).encode('utf-8'))
    return buf.getvalue()

def safe(s):
    s=str(s)
    return "'"+s if re.match(r'^[\s\x00-\x1f]*[=+@\-＝＋－＠]',s) else s

def summary_csv(reviews):
    buf=io.StringIO(newline='');w=csv.writer(buf)
    w.writerow(['编号','院校与专业','题型','长度','分数','等级','处理建议','优先任务','需解决','待核查','对比上一稿','版本','参照案例','校本检查','依据链接','各维度得分与依据'])
    for p,r in reviews:
        w.writerow(list(map(safe,[p['id'],p['school'],PROFILES[p['type']]['name'],r['length'],r['score'],r['band'],r['status'],
            r['tasks'][0]['action'],' / '.join(r['blockers']),' / '.join(r['pending']),r['revision'],r['version'],','.join(r['examples']),(r.get('school_read') or {}).get('comment','通用评阅'),r['source'],
            '\n'.join(f"{a['title']} {fmt(a['points'])}/{a['weight']} · {a['reason']} [{a['quote']}]" for a in r['rows'])])))
    return buf.getvalue().encode('utf-8-sig')
