"""Local-only short-answer review service and headless batch entry point."""
import argparse, base64, binascii, csv, io, json, os, re, secrets, socket, sys, tempfile, threading, time, webbrowser, zipfile
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib import request, error
from review import SCHOOLS, school_id, ROOT, SYSTEM, PROFILES, VERSION, CARDS, Problem, clean, normalize, checks, schema, payload, packet, verified
from report import parse_docx, document, summary_csv
DEFAULT_MODEL='gpt-5.4-mini'
ENDPOINT='https://api.openai.com/v1/responses'
MAX_BYTES=8_000_000
DOCX='application/vnd.openxmlformats-officedocument.wordprocessingml.document'

def encode(o):return json.dumps(o,ensure_ascii=False).encode('utf-8')
def b64(b):return base64.b64encode(b).decode('ascii')
def read_json(file):return json.loads(Path(file).read_text(encoding='utf-8-sig'))
def demo():
    return (read_json(ROOT/'examples/desk.json'),read_json(ROOT/'examples/judgment.json'))
def safe_name(name):
    return (re.sub(r'[^\w-]+','_',name)[:45].strip('_') or 'review')+'_review.docx'

class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        return None
def request_review(p,key,model,feedback=''):
    if not key:raise Problem("未配置 OpenAI API 密钥。可以先预览示例或导出评阅任务。")
    if not key.isascii() or re.search(r'\s',key):raise Problem("密钥格式异常")
    if not re.fullmatch(r'[A-Za-z0-9_\-\.]{1,80}',model):raise Problem("模型名称格式异常")
    data=dict(model=model,store=False,instructions=SYSTEM+feedback,
              input=json.dumps(payload(p),ensure_ascii=False),max_output_tokens=9000,
              text={"format":{"type":"json_schema","name":"essay_review","strict":True,"schema":schema(p)}})
    req=request.Request(ENDPOINT,encode(data),{'Authorization':'Bearer '+key,'Content-Type':'application/json'})
    try:
        with request.build_opener(NoRedirect()).open(req,timeout=155) as res:
            resp=json.loads(res.read(3_000_000))
    except error.HTTPError as e:
        label={400:'请求或模型配置不兼容，请确认模型支持 Responses 结构化输出',401:'API 密钥未通过验证',403:'此密钥无权使用该服务或模型',404:'此模型不可用',429:'请求受限或余额不足，请检查 API 额度'}.get(e.code,'服务暂不可用，请稍后单篇重试')
        raise Problem(f'{label}（HTTP {e.code}）') from None
    except (TimeoutError,error.URLError,ValueError,OSError):
        raise Problem('网络超时或接口异常，未取得评分。为防重复计费，请确认后再试。') from None
    if not isinstance(resp,dict) or resp.get('status')!='completed':raise Problem('评阅未完成，未生成分数')
    texts=[c['text'] for item in resp.get('output',[]) if item.get('type')=='message'
           for c in item.get('content',[]) if c.get('type')=='output_text' and isinstance(c.get('text'),str)]
    if len(texts)!=1: raise Problem('模型未返回可用结果，未生成分数')
    try:return json.loads(texts[0])
    except ValueError:raise Problem('模型结果不是合法 JSON') from None

def grade(p,key,model):
    # One request by default. Never automatically re-bill on a failed call.
    j=request_review(p,key,model)
    verified(p,j)
    return j

def read_upload(d):
    try: raw=base64.b64decode(d['data'],validate=True)
    except (KeyError,TypeError,binascii.Error):raise Problem("文件编码失败")
    name=clean(d.get('name',''),350,'文件名')
    if name.lower().endswith('.docx'): text=parse_docx(raw)
    elif name.lower().endswith(('.txt','.md')):
        try:text=raw.decode('utf-8-sig')
        except UnicodeError: raise Problem("TXT 请用 UTF-8 保存")
    else:raise Problem("请选择 DOCX、TXT 或 MD")
    # Optional leading metadata, never infer the essay from an arbitrary question mark.
    text=text.replace('\r\n','\n').replace('\r','\n').strip()
    parts=re.split(r'(?im)^\s*(?:essay|response|正文|文书)\s*[:：]\s*',text,maxsplit=1)
    meta={}
    if len(parts)==2 and re.search(r'(?im)^(?:prompt|题目|原题)\s*[:：]',parts[0]):
        fields={'专业':'program','校本题':'preset','题目':'prompt','原题':'prompt','学校':'school','编号':'id','上限':'max','题型':'type','单位':'unit','下限':'min','建议':'target'}
        for ln in parts[0].splitlines():
            pair=re.split('[:：]',ln,maxsplit=1)
            k=fields.get(pair[0].strip(),pair[0].strip().lower())
            if len(pair)!=2 or k not in ('school','preset','program','id','prompt','max','min','target','unit','type'):raise Problem("表头有误，原题需放在一行。也可直接粘贴正文")
            meta[k]=pair[1].strip()
        text=parts[1]
    if meta.get('school'):
        code=school_id(meta['school'])
        if not code:raise Problem('未识别学校，请用学校代号或留空选通用题型')
        meta['school']=code
    if meta.get('preset'):
        item=SCHOOLS.get(meta.get('school'),{}).get('prompts',{}).get(meta['preset'])
        if not item:raise Problem('校本题号不匹配')
        meta={**{k:v for k,v in item.items() if k in ('type','min','max','unit','target')},**meta}
    if 'type' in meta and meta['type'] not in PROFILES:raise Problem('未知题型代号，参阅批量模板')
    if 'unit' in meta and meta['unit'] not in ('words','characters'):raise Problem('单位填 words 或 characters')
    meta['essay']=clean(text,16000,'文书')
    return meta

def generate(src,j,example=False):
    p=normalize(src)
    r=verified(p,j)
    return {'result':r,'file':b64(document(p,r,example)),'name':safe_name(p['id']),'judgment':j}

def bundle(items):
    if not isinstance(items,list) or not 1<=len(items)<=100:raise Problem('一次打包 1 至 100 篇')
    buf=io.BytesIO(); rows=[]
    with zipfile.ZipFile(buf,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for idx,item in enumerate(items,1):
            p=normalize(item['draft']);j=item['judgment'];r=verified(p,j)
            z.writestr('students/%03d_'%idx+safe_name(p['id']),document(p,r))
            rows.append((p,r))
        z.writestr('teacher/summary.csv',summary_csv(rows))
    return buf.getvalue()

def route(op,d):
    if not isinstance(d,dict):raise Problem("数据格式错误")
    if op=='parse':return read_upload(d)
    if op=='preview':
        src,j=demo()
        return dict(draft=src,**generate(src,j,True))
    if op=='bundle':return {'file':b64(bundle(d.get('items')))}
    src=d.get('draft')
    p=normalize(src)
    if op=='precheck':return dict(**checks(p),weights=p['weights'])
    if op=='packet':return {'packet':packet(p)}
    if op=='complete':return generate(src,d['judgment'])
    if op=='grade':
        if d.get('consent') is not True:raise Problem('请确认已获授权，允许将本次去标识化内容发送给 OpenAI')
        key=clean(d.get('key',''),512,'密钥',False) or os.environ.get('OPENAI_API_KEY','')
        model=clean(d.get('model',''),80,'模型',False) or os.getenv('ESSAY_MODEL',DEFAULT_MODEL)
        return generate(src,grade(p,key,model))
    raise Problem("不支持的操作")

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def send_data(self,body,code=200,mime='application/json; charset=utf-8'):
        self.send_response(code);self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
        self.send_header('Content-Length',str(len(body))); self.end_headers()
        self.wfile.write(body)
    def host_ok(self):return self.headers.get('Host')==self.server.host
    def do_GET(self):
        if not self.host_ok():return self.send_data(b'{}',403)
        if self.path=='/config':
            return self.send_data(encode(dict(token=self.server.token,profiles=PROFILES,schools=SCHOOLS,version=VERSION,
                 model=os.getenv('ESSAY_MODEL',DEFAULT_MODEL),key=bool(os.getenv('OPENAI_API_KEY')),cases=len(CARDS))))
        if self.path in ('/','/app.js','/style.css'):
            fn=self.path[1:] or 'index.html'
            mime={'index.html':'text/html','app.js':'text/javascript','style.css':'text/css'}[fn]
            return self.send_data((ROOT/'ui'/fn).read_bytes(),mime=mime+'; charset=utf-8')
        self.send_data(b'{}',404)
    def do_POST(self):
        if not self.host_ok() or self.headers.get('Origin')!='http://'+self.server.host or self.headers.get('X-Review')!=self.server.token:
            return self.send_data(b'{}',403)
        try:
            n=int(self.headers.get('Content-Length','-1'))
            if not 0<n<=MAX_BYTES:raise Problem('请求过大，请分批或减小文件')
            body=json.loads(self.rfile.read(n))
            response=encode(route(self.path.lstrip('/'),body))
        except Problem as e:return self.send_data(encode(dict(error=str(e))),422)
        except (ValueError,KeyError,TypeError,IndexError,AttributeError):
            return self.send_data(encode(dict(error='文件或评阅 JSON 格式错误，请核对输入')),400)
        except Exception:
            return self.send_data(encode(dict(error='处理未完成，请检查此篇。未发出其他请求。')),500)
        self.send_data(response)

def serve(port=0,launch=True):
    httpd=ThreadingHTTPServer(('127.0.0.1',port),Handler)
    httpd.token=secrets.token_urlsafe(24)
    httpd.host='127.0.0.1:'+str(httpd.server_port)
    url='http://'+httpd.host+'/'
    print('本地批改台  '+url+'  ·  按 Ctrl+C 关闭',flush=True)
    if launch:threading.Timer(.45,webbrowser.open,args=(url,)).start()
    try:httpd.serve_forever()
    except KeyboardInterrupt:pass
    finally:httpd.server_close()

def batch(path,out):
    data=read_json(path); jobs=data if isinstance(data,list) else [data]
    if not 1<=len(jobs)<=100:raise Problem('每批 1 至 100 份')
    out.mkdir(parents=True,exist_ok=False)
    rows=[]; failures=[]
    for i,raw in enumerate(jobs,1):
        try:
            p=normalize(raw)
            j=grade(p,os.getenv('OPENAI_API_KEY',''),os.getenv('ESSAY_MODEL',DEFAULT_MODEL))
            r=verified(p,j)
            (out/('%03d_'%i+safe_name(p['id']))).write_bytes(document(p,r))
            rows.append((p,r))
        except Problem as e:failures.append(f'{i}  {e}')
    (out/'summary.csv').write_bytes(summary_csv(rows))
    if failures:(out/'errors.txt').write_text('\n'.join(failures),encoding='utf8')
    print(f'成功 {len(rows)}，需重试 {len(failures)}')
    return bool(failures)

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--port',type=int,default=0);ap.add_argument('--no-browser',action='store_true')
    ap.add_argument('--batch',type=Path);ap.add_argument('--send-to-openai',action='store_true')
    ap.add_argument('--packet',type=Path);ap.add_argument('--complete',type=Path,nargs=2)
    ap.add_argument('--out',type=Path);ap.add_argument('--demo',action='store_true')
    a=ap.parse_args()
    try:
        if sum(bool(x) for x in [a.demo,a.batch,a.packet,a.complete])>1:raise Problem('每次只选一种模式')
        if a.demo or a.complete:
            src,j=demo() if a.demo else map(read_json,a.complete)
            data=generate(src,j,a.demo)
            with (a.out or Path('review.docx')).open('xb') as f:f.write(base64.b64decode(data['file']))
            print(data['result']['score'])
        elif a.batch:
            if not a.send_to_openai or not os.getenv('OPENAI_API_KEY'):raise Problem('批量接口需 OPENAI_API_KEY 与 --send-to-openai')
            sys.exit(int(batch(a.batch,a.out or Path('reviews'))))
        elif a.packet:
            with (a.out or Path('task.txt')).open('x',encoding='utf8') as f:f.write(packet(normalize(read_json(a.packet))))
        else:serve(a.port,not a.no_browser)
    except (Problem,FileExistsError,FileNotFoundError,json.JSONDecodeError) as e:sys.exit(str(e))
