from html.parser import HTMLParser
from pathlib import Path
import json,re,collections
class Node:
 def __init__(self,tag='',attrs=None):self.tag=tag;self.attrs=dict(attrs or []);self.children=[]
 def text(self):return ''.join(c if isinstance(c,str) else c.text() for c in self.children)
 def find(self,p):
  out=[self] if p(self) else []
  for c in self.children:
   if isinstance(c,Node):out+=c.find(p)
  return out
class Parser(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.root=Node();self.stack=[self.root]
 def handle_starttag(self,t,a):
  n=Node(t,a);self.stack[-1].children.append(n)
  if t not in ('area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'):self.stack.append(n)
 def handle_startendtag(self,t,a):self.handle_starttag(t,a);self.handle_endtag(t)
 def handle_endtag(self,t):
  for i in range(len(self.stack)-1,0,-1):
   if self.stack[i].tag==t:self.stack=self.stack[:i];break
 def handle_data(self,d):self.stack[-1].children.append(d)
def load(p):
 s=p.read_bytes().decode('utf-8',errors='replace');parser=Parser();parser.feed(s);return parser.root
if __name__=='__main__':
 for y in (20,21):
  for t in range(1,5):
   p=Path(f'/Users/user/Downloads/icy-reference-{y}-{t}.html') if (y,t)!=(21,2) else Path('/Users/user/Downloads/:tmp:icy21-2.html')
   root=load(p)
   sections=root.find(lambda n:'ielts-reading-question-section' in n.attrs.get('class','').split())
   passages=root.find(lambda n:'ielts-reading-transcript' in n.attrs.get('class','').split())
   print(y,t,'passages',len(passages),'groups',len(sections))
   for s in sections:
    print(' ',re.sub(r'\s+',' ',s.text())[:80], 'inputs',[(n.attrs.get('type'),n.attrs.get('name'),n.attrs.get('value')) for n in s.find(lambda n:n.tag=='input')][:3])
   print('  images',[(n.attrs.get('src'),n.attrs.get('style')) for s in sections+passages for n in s.find(lambda n:n.tag=='img')])

# Keep only exam content and inert structural markup. No site scripts, links or tracking.
def number(n):
 return [int(re.search(r'number-(\d+)',a.attrs['id']).group(1)) for a in n.find(lambda a:bool(re.search(r'question-number-\d+$',a.attrs.get('id',''))))]
def parentize(n,parent=None):
 n.parent=parent
 for c in n.children:
  if isinstance(c,Node):parentize(c,n)
def question_numbers(n):
 a=n.parent
 while a:
  if 'ielts-reading-question-item' in a.attrs.get('class','').split() or a.tag=='tr':
   nums=number(a)
   if nums:return nums
  a=a.parent
 return []
ALLOWED={'p','div','span','strong','b','em','i','u','sup','sub','br','ul','ol','li','table','thead','tbody','tr','th','td','h2','h3','h4','blockquote','hr'}
def convert(n,cards,fields):
 if isinstance(n,str):return re.sub(r'\s+',' ',n)
 a=n.attrs;cl=a.get('class','').split();tag=n.tag
 if tag in ('script','style','a','button'):return None
 if 'dnd-panel-instruction' in cl:return None
 if 'dnd-drop-placeholder' in cl or 'dnd-drop-value' in cl:return None
 if tag=='input':
  if not a.get('name','').startswith('ielts_reading_answer_'):return None
  nums=fields.get(a['name'],[])
  if not nums:raise ValueError(('unmapped',a))
  props={'q':nums,'kind':a.get('type','text'),'value':a.get('value','')}
  if a.get('type')=='hidden':
   anc=n.parent
   while anc and not anc.attrs.get('data-dnd-group'):anc=anc.parent
   group=anc.attrs.get('data-dnd-group') if anc else None
   props['options']=cards.get(group,[]);props['kind']='select';props['group']=group
   if not props['options']:raise ValueError(('missing options',a))
  return {'tag':'answer','attrs':props,'children':[]}
 if tag=='label':tag='label'
 elif tag not in ALLOWED:return [v for c in n.children if (v:=convert(c,cards,fields)) is not None]
 props={}
 for key in ('colspan','rowspan'):
  if key in a:props[key]=a[key]
 if tag=='label' and a.get('for'):props['for']=a['for']
 if 'id' in a and re.search(r'question-number-\d+$',a['id']):props['number']=int(re.search(r'(\d+)$',a['id']).group(1))
 keep=[c for c in cl if c in ('ielts-reading-option','ielts-reading-question-item','ielts-reading-questions','ielts-reading-question-section-content','ielts-reading-section-content-wrapper','ielts-reading-option-letter','dnd-card','dnd-cards-container','dnd-label','dnd-text','ielts-reading-passage-subhead')]
 if keep:props['class']=' '.join(keep)
 if 'dnd-card' in cl:
  props['value']=a.get('data-value','')
  anc=n.parent
  while anc and not anc.attrs.get('data-dnd-group'):anc=anc.parent
  props['group']=anc.attrs.get('data-dnd-group') if anc else None
 children=n.children
 # The source contains a plain fallback word bank as well as interactive cards.
 # Keep the interactive bank once instead of showing the fallback a second time.
 if tag=='p':
  labels={re.sub(r'\s+',' ',o['label']).strip() for bank in cards.values() for o in bank}
  clean=[]
  for c in children:
   text=re.sub(r'\s+',' ',c if isinstance(c,str) else c.text()).strip()
   if text in labels:
    if clean and isinstance(clean[-1],Node) and clean[-1].tag=='br':clean.pop()
    continue
   clean.append(c)
  children=clean
 return {'tag':tag,'attrs':props,'children':[v for c in children if (v:=convert(c,cards,fields)) is not None]}
def export():
 output={}
 for y in (20,21):
  for t in range(1,5):
   path=Path(f'/Users/user/Downloads/icy-reference-{y}-{t}.html') if (y,t)!=(21,2) else Path('/Users/user/Downloads/:tmp:icy21-2.html')
   root=load(path);parentize(root)
   ps=root.find(lambda n:'ielts-reading-transcript' in n.attrs.get('class','').split())
   ss=root.find(lambda n:'ielts-reading-question-section' in n.attrs.get('class','').split())
   cards={}
   for panel in root.find(lambda n:'dnd-panel' in n.attrs.get('class','').split()):
    cards[panel.attrs.get('data-dnd-group')]=[{'value':n.attrs['data-value'],'label':re.sub(r'\s+',' ',n.text()).strip()} for n in panel.find(lambda n:'dnd-card' in n.attrs.get('class','').split())]
   fields={}
   for s in ps+ss:
    for n in s.find(lambda n:n.tag=='input' and n.attrs.get('name','').startswith('ielts_reading_answer_')):
     fields[n.attrs['name']]=question_numbers(n)
   data=[]
   for p,s in zip(ps,ss):
    groups=[]
    for n in s.children:
     if isinstance(n,str):continue
     if n.tag=='h2':
      h=re.search(r'Questions\s+(\d+)\s*[-–]\s*(\d+)',n.text())
      if not h:raise ValueError(n.text())
      groups.append({'from':int(h[1])-1,'to':int(h[2]),'heading':h[0],'content':[]})
     else:groups[-1]['content'].append(convert(n,cards,fields))
    data.append({'passage':convert(p,cards,fields),'groups':groups})
   nums=set(n for a in fields.values() for n in a)
   if nums!=set(range(1,41)):raise ValueError((y,t,'bad question coverage',nums))
   output[f'{y}-{t}']=data
 Path('reading-rich-data.json').write_text(json.dumps(output,ensure_ascii=False,separators=(',',':'))+'\n')
 print('EXPORTED',len(output),'tests')
if __name__=='__main__':export()
