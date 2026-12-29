import base64, csv, io, json, threading, unittest, zipfile
from http.client import HTTPConnection
from unittest.mock import patch
from xml.etree import ElementTree as ET
import app, review, rubric
from app import Problem, demo, normalize, checks, verified, route, read_upload
from report import document, summary_csv, parse_docx, W

class TestDesk(unittest.TestCase):
    def setUp(self):
        self.src,self.j=demo()
        self.p=normalize(self.src)
    def test_scale(self):
        self.assertEqual(len(self.p['weights']),12)
        self.assertEqual(verified(self.p,self.j)['score'],81)
        for typ in rubric.PROFILES:
            for limit,unit in [(0,'words'),(50,'words'),(200,'characters')]:
                weights=rubric.weights_for(typ,limit,unit)
                self.assertEqual(sum(weights.values()),100)
                self.assertIn('answer',weights)
    def test_schools(self):
        self.assertEqual(len(app.SCHOOLS),19)
        for code,sch in app.SCHOOLS.items():
            self.assertEqual(review.school_id(sch['name']),code)
            for preset,x in sch['prompts'].items():
                p=normalize(dict(school=code,preset=preset,essay='I do.',prompt='Question'))
                self.assertEqual(p['type'],x['type'])
                self.assertTrue(review.examples(p))
                self.assertIn('school_read',review.schema(p)['required'])
                self.assertTrue(p['source'].startswith('https://'))
    def test_cornell_rice(self):
        def task(s,k):
            return normalize(dict(school=s,preset=k,prompt='A',essay='B'))
        self.assertEqual(task('Cornell','why')['type'],'major')
        self.assertEqual(task('Cornell','fit')['type'],'school')
        self.assertNotIn('resource',task('Cornell','why')['weights'])
        self.assertIn('resource',task('Rice','major')['weights'])
        self.assertEqual(len(task('Rice','major')['parts']),2)
    def test_general(self):
        for school in ['columbia','harvard','']:
            p=normalize(dict(self.src,school=school,preset=''))
            j={k:v for k,v in self.j.items() if k!='school_read'}
            self.assertIsNone(verified(p,j)['school_read'])
            self.assertIn('通用',review.packet(p))
            self.assertFalse(p['source'])
    def test_limits(self):
        for c,k,v,n in [('yale','short','a '*101,1),('northwestern','project','a '*200,1),('vanderbilt','growth','a '*254,0)]:
            p=normalize(dict(school=c,preset=k,essay=v,prompt='Question'))
            self.assertEqual(len(checks(p)['hard']),n)
        self.assertIsNone(checks(normalize(dict(self.src,essay='这是一篇中文文书，请在翻译后检查。')))['count'])
        self.assertEqual(checks(self.p)['count'],93)
        self.assertEqual(checks(normalize(dict(self.src,essay="I've tried self-study.")))['count'],3)
    def test_invalid_quotes(self):
        for section in ('tasks','coverage','scores','keep','school_read'):
            j=demo()[1]
            target=j[section]
            if type(target)==list:target=target[0]
            if section=='scores':target=target['method']
            target['quote']='No such words.'
            self.assertRaises(Problem,verified,self.p,j)
    def test_format(self):
        self.j['scores']['agency']['rate']=99
        self.assertRaises(Problem,verified,self.p,self.j)
        self.j=demo()[1];self.j['scores'].pop('voice')
        self.assertRaises(Problem,verified,self.p,self.j)
    def test_mandatory(self):
        self.j['coverage'].pop()
        self.assertRaises(Problem,verified,self.p,self.j)
    def test_blockers(self):
        self.j['coverage'][1].update(state='缺失',quote='')
        for item in self.j['scores'].values():item['rate']=100
        p=normalize(dict(self.src,max=90))
        r=verified(p,self.j)
        self.assertEqual(r['score'],100)
        self.assertEqual(r['status'],'先解决硬性问题')
        self.assertEqual(len(r['blockers']),2)
    def test_revision(self):
        self.j['revision']='有改善'
        self.assertRaises(Problem,verified,self.p,self.j)
        p=normalize(dict(self.src,previous='This was my previous essay.'))
        self.assertEqual(verified(p,self.j)['revision'],'有改善')
        self.j['tasks'][0]['quote']='previous essay'
        self.assertRaises(Problem,verified,p,self.j)
    def test_input(self):
        raw=(app.ROOT/'examples/upload-template.txt').read_bytes()
        d=read_upload(dict(data=app.b64(raw),name='x.txt'))
        self.assertEqual(d['max'],250)
        self.assertEqual(d['school'],'washu')
        self.assertRaises(Problem,parse_docx,b'nothing')
        b=io.BytesIO()
        with zipfile.ZipFile(b,'w') as z:
            z.writestr('word/document.xml',f'<w:document xmlns:w="{W}"><w:body><w:p><w:r><w:t>My essay.</w:t></w:r></w:p></w:body></w:document>')
        self.assertEqual(parse_docx(b.getvalue()),'My essay.')
    def test_docx(self):
        p=normalize(dict(self.src,essay=self.src['essay']+' <one & two>'))
        with zipfile.ZipFile(io.BytesIO(document(p,verified(p,self.j)))) as z:
            for name in z.namelist():ET.fromstring(z.read(name))
            self.assertEqual(len(ET.fromstring(z.read('word/comments.xml'))),3)
            self.assertIn(b'&lt;one &amp; two&gt;',z.read('word/document.xml'))
    def test_bundle(self):
        item=dict(draft=dict(self.src,id='=2+1'),judgment=self.j)
        with zipfile.ZipFile(io.BytesIO(app.bundle([item,item]))) as z:
            self.assertEqual(len(set(z.namelist())),3)
            rows=list(csv.reader(io.StringIO(z.read('teacher/summary.csv').decode('utf-8-sig'))))
            self.assertEqual(len(rows),3)
            self.assertTrue(rows[1][0].startswith("'"))
            self.assertEqual(len(rows[1]),len(rows[0]))
    def test_consent(self):
        with patch('app.request_review') as mock:
            self.assertRaises(Problem,route,'grade',dict(draft=self.src))
            mock.assert_not_called()
    def test_response(self):
        with patch('app.request.build_opener') as op:
            op.return_value.open.return_value.__enter__.return_value.read.return_value=app.encode(dict(status='completed',output=[dict(type='message',content=[dict(type='output_text',text=json.dumps(self.j))])]))
            x=route('grade',dict(draft=self.src,consent=True,key='mock-key'))
            self.assertEqual(x['result']['score'],81)
            req=op.return_value.open.call_args[0][0]
            d=json.loads(req.data)
            self.assertIs(d['store'],False)
            self.assertNotIn('S014',d['input'])
            self.assertNotIn('mock-key',d['input'])
            self.assertTrue(d['text']['format']['strict'])
            self.assertIn('school_read',d['text']['format']['schema']['properties'])
    def test_http(self):
        with app.ThreadingHTTPServer(('127.0.0.1',0),app.Handler) as srv:
            srv.host='127.0.0.1:'+str(srv.server_port);srv.token='test'
            threading.Thread(target=srv.serve_forever,daemon=True).start()
            try:
                def call(path,body=None,token='test'):
                    conn=HTTPConnection(srv.host,timeout=5)
                    conn.request('GET' if body is None else 'POST',path,None if body is None else app.encode(body),{'Origin':'http://'+srv.host,'X-Review':token})
                    response=conn.getresponse()
                    return response.status,response.read()
                for page in ('/','/app.js','/style.css','/config'):self.assertEqual(call(page)[0],200)
                self.assertEqual(call('/preview',{},'wrong')[0],403)
                self.assertEqual(call('/precheck',dict(draft={}))[0],422)
                self.assertEqual(call('/packet',dict(draft=self.src))[0],200)
                code,result=call('/complete',dict(draft=self.src,judgment=self.j))
                self.assertEqual(code,200)
                self.assertEqual(json.loads(result)['result']['score'],81)
            finally:srv.shutdown()
if __name__=='__main__':unittest.main()
