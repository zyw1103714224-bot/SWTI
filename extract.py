import json, re
from pathlib import Path
from docx import Document
from openpyxl import load_workbook

root = Path(__file__).parent
doc = Document(root / 'source' / '摇摆舞MBTI测试题库.docx')
lines = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
questions = []
for i, line in enumerate(lines):
    match = re.match(r'第\s*(\d+)\s*题\s*[（(]优先级\s*(P\d)[）)]', line)
    if not match:
        continue
    opts = []
    count = 5 if int(match.group(1)) == 8 else 4
    for n, text in enumerate(lines[i + 2:i + 2 + count]):
        opt = re.match(r'^(?:([A-E])\.\s*)?(.*?)\s*[（(](Se|Si|Ne|Ni|Te|Ti|Fe|Fi|中立)[）)]\s*$', text)
        if not opt:
            raise ValueError(text)
        letter = opt.group(1) or chr(ord('A') + n)
        if letter != chr(ord('A') + n):
            raise ValueError(text)
        opts.append({'letter': letter, 'text': opt.group(2), 'function': None if opt.group(3) == '中立' else opt.group(3)})
    questions.append({'number': int(match.group(1)), 'priority': int(match.group(2)[1:]), 'text': lines[i+1], 'options': opts})
assert len(questions) == 14 and [q['number'] for q in questions] == list(range(1, 15))

book = load_workbook(root / 'source' / 'Swing类型.xlsx', data_only=True)
sheet = book['Sheet2']
rows = []
drafts = {
    '鸡排哥': '一首歌刚结束，你已经和下一位舞伴对上眼神。舞池里的节奏、空位和朋友们的动向，你好像都能顺手照顾到。转身再来一曲，这一晚还有很多人等着一起跳。',
    'xpert大佬': '一个熟悉的步子，你愿意放慢速度多跳几遍，留意重心落下的瞬间。那些一点点打磨出来的细节，最后都藏在一支舒服又顺畅的舞里。',
    'nurse暖宝宝': '有人第一次来到舞会，你会记得给 TA 留一个微笑；老朋友说过的喜好，也悄悄被你放在心上。舞池里的温柔，因为你多了一点点。',
    'witch女巫': '音乐刚拐了个弯，你的脑海里已经冒出了好几个新点子。熟悉的舞步到了你这里，总能拆开、重组，变成舞伴意想不到的小惊喜。',
    'fairy精灵': '你带着好奇心走进舞池，看到新鲜的节奏和有趣的舞步，就忍不住想试一试。一个点子接着一个点子，连身边的人也跟着开心起来。',
    'hot nerd': '你喜欢把一个动作拆开看看，琢磨它为什么顺、还可以怎么变化。平时安静观察，音乐一响，却总能拿出让舞伴眼前一亮的小巧思。',
    'dreamer绘梦师': '你会记住一首歌里的小细节，也珍惜那些不必多说的共舞瞬间。跟着自己喜欢的节奏走，把想象和心情悄悄跳进每一段音乐。',
    'Boss霸总': '有人说想约练习、想办舞会，你已经开始想什么时候集合。你喜欢把好点子变成真正发生的事情，也乐于邀请大家一起加入。',
}
for row in range(2, 18):
    values = [sheet.cell(row, col).value for col in range(1, 10)]
    for index in range(4, 9):
      if not values[index]:
        for merged in sheet.merged_cells.ranges:
            if merged.min_col <= index + 1 <= merged.max_col and merged.min_row <= row <= merged.max_row:
                values[index] = sheet.cell(merged.min_row, merged.min_col).value
                break
    result = dict(zip(['dominant','auxiliary','mbti','description','name','summary','tags','partner','story'], values))
    result['draft'] = not bool(result['story'])
    if result['draft']:
        result['story'] = drafts[result['name']]
    rows.append(result)
assert len(rows) == 16 and len({r['name'] for r in rows}) == 12
for name in {r['name'] for r in rows}:
    group = [r for r in rows if r['name'] == name]
    assert len({tuple(r[k] for k in ['summary','tags','partner','story']) for r in group}) == 1, name
content = 'window.SWTI_DATA = ' + json.dumps({'questions': questions, 'results': rows}, ensure_ascii=False, indent=2) + ';\n'
(root / 'data.js').write_text(content, encoding='utf-8')
print(f'Extracted {len(questions)} questions, {len(rows)} mappings, {len(set(r["name"] for r in rows))} results')

