#!/usr/bin/env python3
"""Lấy bài khóa, ngữ pháp, từ mới từ index.html sang the-gioi/bai-khoa-N.json cho Thị trấn Hán ngữ.
Chạy lại mỗi khi sửa giáo trình trong index.html:  python3 tools/the-gioi/tao-bai-khoa.py"""
import json, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
html = open(os.path.join(ROOT, 'index.html'), encoding='utf8').read()
get = lambda i: json.loads(re.search(r'<script id="%s" type="application/json">(.*?)</script>' % i, html, re.S)[1])
han = re.compile(r'[\u4e00-\u9fff]')
texts, ext = get('texts'), get('ext')
books = {1: get('data1'), 2: get('data'), 3: get('data3'), 4: get('data4')}
byid = {w['id']: w for ls in books.values() for L in ls for w in L['words']}
def syl(pairs, zh):
    """mỗi chữ Hán một âm tiết, theo đúng thứ tự trong câu"""
    out = []
    for c, p in pairs:
        n = len(han.findall(c))
        if c == '儿' and not p and out:              # nhi hóa: diǎnr → diǎn r, để mỗi chữ có một âm tiết
            out[-1] = out[-1][:-1] if out[-1].endswith('r') else out[-1]; out.append('r')
        elif n: out += [p or '?'] if n == 1 else (p.split() if len(p.split()) == n else ['?'] * n)
    return ' '.join(out) if len(out) == len(han.findall(zh)) and '?' not in out else ''
miss = 0
for n, ls in books.items():
    res = []
    for L in ls:
        key = 'hsk%d-%d' % (n, L['n']); ids = [i for t in L.get('themes', []) for i in t['ids']] or [w['id'] for w in L['words']]
        T = []
        for t in texts.get(key, []):
            lines = []
            for l in t['lines']:
                p = syl(l['p'], l['zh']); miss += not p
                lines.append([l.get('sp') or '', l['zh'], p, l['vi']])
            T.append(dict(k=t['k'], zh=t['zh'], vi=t['vi'], l=lines))
        res.append(dict(n=L['n'], zh=L['zh'], vi=L['vi'], g=[[g['pt'], g['note'], g['ex'], g.get('exv', '')] for g in L.get('grammar', [])],
                        w=[[byid[i]['h'], byid[i]['p'], byid[i]['v'], i] for i in dict.fromkeys(ids) if i in byid], t=T))
    f = os.path.join(ROOT, 'the-gioi', 'bai-khoa-%d.json' % n)
    json.dump(res, open(f, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':')); print(f, len(res), os.path.getsize(f) // 1024, 'KB')
print('câu thiếu pinyin:', miss)
