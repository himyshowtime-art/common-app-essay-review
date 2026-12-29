"""Rebuild embedded, public rubric data after changing editorial rules."""
import json
from rubric import D,PROFILES
from review import SCHOOLS,CARDS,ROOT
def generate(path=ROOT/'docs'):
    data=dict(schools=SCHOOLS,profiles=PROFILES,criteria=D,cards=CARDS,example=json.loads((ROOT/'examples/desk.json').read_text()))
    (path/'data.mjs').write_text('export default '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
if __name__=='__main__':generate()
