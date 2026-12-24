import json
from pathlib import Path
from openpyxl import load_workbook
p=Path(__file__).parent / 'data.js'
text=p.read_text(encoding='utf-8')
data=json.loads(text[len('window.SWTI_DATA = '):].rstrip().rstrip(';'))
s=load_workbook(Path(__file__).parent / 'source' / 'Swing类型.xlsx',data_only=True)['Sheet2']
stories={}
for row in range(2,18):
 name=s.cell(row,5).value
 story=s.cell(row,9).value
 if name and story: stories[name]=story
assert len(stories)==12, list(stories)
for r in data['results']:
 assert r['name'] in stories, r['name']
 r['story']=stories[r['name']]
 r['draft']=False
p.write_text('window.SWTI_DATA = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
print('Updated',len(stories),'personas,',len(data['results']),'mappings')
