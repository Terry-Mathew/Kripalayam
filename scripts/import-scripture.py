import xml.etree.ElementTree as E
import json,hashlib,argparse
from pathlib import Path
categories={
'health':[('PSA',46,1,1),('ISA',40,29,29),('2CO',12,9,9),('ROM',8,26,26),('PSA',23,4,4)],
'grief':[('PSA',34,18,18),('MAT',5,4,4),('REV',21,4,4),('PSA',147,3,3),('2CO',1,3,4)],
'peace':[('PHP',4,6,7),('JHN',14,27,27),('MAT',11,28,30),('ISA',26,3,3),('PSA',4,8,8)],
'family':[('1CO',13,4,7),('COL',3,12,14),('EPH',4,32,32),('ROM',12,10,10),('PSA',133,1,1)],
'work':[('COL',3,23,24),('PSA',90,17,17),('GAL',6,9,9),('MAT',6,34,34),('1CO',15,58,58)],
'guidance':[('PRO',3,5,6),('PSA',119,105,105),('JAS',1,5,5),('PSA',32,8,8),('ISA',30,21,21)],
'thanks':[('PSA',107,1,1),('1TH',5,16,18),('PSA',100,4,5),('COL',3,15,17),('JAS',1,17,17)]}
parser=argparse.ArgumentParser(description="Extract the 35 anchor passages from publisher USFX archives; does not confer pastoral approval.")
parser.add_argument("--source-dir", type=Path, required=True, help="Directory containing web-xml/, irv-xml/, web-xml.zip and irv-xml.zip")
parser.add_argument("--output", type=Path, required=True, help="Destination for the 70 licensed excerpt records")
parser.add_argument("--manifest", type=Path, required=True, help="Destination for source archive hashes")
args=parser.parse_args()
records=[]; archives={}
for edition,folder in [('web_en','web'),('irv_ml','irv')]:
 root=E.parse(next((args.source_dir / (folder+'-xml')).glob('*usfx.xml'))).getroot()
 books={b.get('id'):b for b in root.findall('book')}
 for category,refs in categories.items():
  for book,ch,vs,ve in refs:
   b=books[book]; state={'chapter':0,'verse':None}; parts={}
   def text(t):
    if state['chapter']==ch and state['verse'] is not None: parts.setdefault(state['verse'],[]).append(t or '')
   def walk(el):
    if el.tag=='c': state['chapter']=int(el.get('id')); state['verse']=None
    elif el.tag=='v': state['verse']=el.get('id')
    elif el.tag=='ve': state['verse']=None
    elif el.tag in ['f','x','s','d','h','toc','id','ide','cl'] or el.get('sfm','') in ['mt','ms','is','ip','io','iot']: return
    else:
     text(el.text)
     for child in el:
      walk(child); text(child.tail)
   walk(b)
   selected=[]
   for num in range(vs,ve+1):
    if str(num) not in parts: raise ValueError((edition,book,ch,num,parts.keys()))
    selected.append({'number':num,'text':' '.join(''.join(parts[str(num)]).split())})
   wording=' '.join(v['text'] for v in selected)
   name=(b.find('h').text or book).strip()
   ref=f'{name} {ch}:{vs}'+(f'–{ve}' if ve!=vs else '')
   record={'id':f'{edition}_{book}_{ch}_{vs}_{ve}','key':f'{book}_{ch}_{vs}_{ve}','translation':edition,'category':category,'reference':ref,'book':book,'chapter':ch,'verseStart':vs,'verseEnd':ve,'text':wording,'verses':selected,'sourceUrl':f'https://ebible.org/{"eng-web" if folder=="web" else "mal"}/{book}{ch:02d}.htm','sha256':hashlib.sha256(wording.encode()).hexdigest(),'reviewStatus':'pending'}
   records.append(record)
 archives[edition]={'url':f'https://ebible.org/Scriptures/{"eng-web" if folder=="web" else "mal"}_usfx.zip','sha256':hashlib.sha256((args.source_dir / (folder+'-xml.zip')).read_bytes()).hexdigest()}
args.output.write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
args.manifest.write_text(json.dumps(archives,indent=2))
print('Extracted',len(records),'passages; five per category per edition')
for r in records:
 if r['category']=='peace': print(r['reference'],r['text'])
