from importlib.machinery import SourceFileLoader
from pathlib import Path
import json,re
m=SourceFileLoader('reference','scripts/import-reading-reference.py').load_module()
out={}
for t in (3,4):
 html=Path(f'/Users/user/Downloads/icy-listening-reference-21-{t}.html').read_text(errors='replace').replace('ielts-listening','ielts-reading').replace('ielts_listening_answer','ielts_reading_answer')
 parser=m.Parser();parser.feed(html);root=parser.root;m.parentize(root)
 ss=root.find(lambda n:'ielts-reading-question-section' in n.attrs.get('class','').split())
 fields={};cards={}
 for panel in root.find(lambda n:'dnd-panel' in n.attrs.get('class','').split()):
  cards[panel.attrs.get('data-dnd-group')]=[{'value':n.attrs['data-value'],'label':re.sub(r'\s+',' ',n.text()).strip()} for n in panel.find(lambda n:'dnd-card' in n.attrs.get('class','').split())]
 for s in ss:
  for n in s.find(lambda n:n.tag=='input' and n.attrs.get('name','').startswith('ielts_reading_answer_')):fields[n.attrs['name']]=m.question_numbers(n)
 parts=[]
 for s in ss:
  groups=[]
  for n in s.children:
   if isinstance(n,str):continue
   if n.tag=='h2':
    h=re.search(r'Questions\s+(\d+)\s*[-–]\s*(\d+)',n.text())
    if not h:raise ValueError(n.text())
    groups.append({'from':int(h[1])-1,'to':int(h[2]),'heading':h[0],'content':[]})
   else:groups[-1]['content'].append(m.convert(n,cards,fields))
  parts.append({'passage':None,'groups':groups})
 nums=set(n for a in fields.values() for n in a)
 assert len(parts)==4 and nums==set(range(1,41)),(t,nums)
 out[f'21-{t}']=parts
 print('Listening',t, '4 parts /40 answers')
Path('listening-rich-data.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
