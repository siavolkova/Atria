#!/usr/bin/env python3
"""Builds index.html: the Atria chart builder (RU/EN) as one static page. No server, no outside requests.

    python3 build.py
"""
import base64, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'i18n'))
import jsx
from pre import pre
from cities_en import CITIES as CEN, COUNTRIES as COEN

BACK = {'en': 'https://designportfoliov2-pink.vercel.app/atria.html', 'ru': 'https://designportfoliov2-pink.vercel.app/ru/atria.html'}
R = lambda *p: open(os.path.join(ROOT, *p), encoding='utf-8').read()
safe = lambda js: js.replace('</script', '<\\/script')
TR = json.load(open(os.path.join(ROOT, 'i18n', 'en.json'), encoding='utf-8'))
stars = base64.b64encode(open(os.path.join(ROOT, 'data', 'stars.jpg'), 'rb').read()).decode()
X = json.loads(R('data', 'extra.json'))

# cities: same order and coordinates in both languages
CRU = X['CITIES']
names = CEN.split('|'); cs = sorted(set(c[3] for c in CRU)); cmap = dict(zip(cs, COEN.split('|')))
assert len(names) == len(CRU)
CITY_EN = [[names[i], c[1], c[2], cmap[c[3]]] for i, c in enumerate(CRU)]

def tr_obj(o):
    if isinstance(o, str): return TR.get(o, o)
    if isinstance(o, list): return [tr_obj(x) for x in o]
    if isinstance(o, dict): return {TR.get(k, k): tr_obj(v) for k, v in o.items()}
    return o
X_EN = {k: tr_obj(v) for k, v in X.items() if k != 'CITIES'}; X_EN['CITIES'] = CITY_EN

def tr_body(html):
    html = re.sub(r'>([^<]+)<', lambda m: '>' + m.group(1).replace(m.group(1).strip(), TR[m.group(1).strip()]) + '<' if m.group(1).strip() in TR else m.group(0), html)
    return re.sub(r'(aria-label|title|placeholder|alt)="([^"]*)"', lambda m: f'{m.group(1)}="{TR.get(m.group(2), m.group(2))}"', html)

SRC = ['astro', 'matrix', 'wheel', 'dict', 'forecast', 'texts']
def en_js(src, is_texts=False):
    out, miss = jsx.apply(pre(src) if is_texts else src, TR)
    if miss: print('untranslated:', len(miss), miss[:5])
    return out

def part(lang):
    body = R('template', 'body.html'); year = R('template', 'year.js'); globe = R('template', 'globe.js'); app = R('src', 'app.js')
    src = [R('src', f + '.js') for f in SRC]; x = X
    if lang == 'en':
        q = lambda t: t.replace('«', '“').replace('»', '”')
        body = q(tr_body(body)); src = [q(en_js(s, f == 'texts')) for s, f in zip(src, SRC)]
        year, globe, app = q(en_js(year)).replace('textContent=`${y} year`', 'textContent=`${y}`'), q(en_js(globe)), q(en_js(app)); x = X_EN
    js = f'<script>var ATRIA_X={json.dumps(x, ensure_ascii=False)};</script>\n' + '\n'.join(f'<script>{safe(s)}</script>' for s in src + [year, globe])
    return {'body': body + '\n', 'js': js + '\n', 'app': f'<script>{safe(app)}</script>\n'}

HEAD = ('<!DOCTYPE html>\n<html lang="__LANG__">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        '<title>Atria</title>\n<link rel="stylesheet" href="__FONTCSS__">\n<style>' + R('template', 'app.css').replace('__STARS__', stars) + '</style>\n</head>\n<body data-pg="profile">\n')
LIBS = '\n'.join(f'<script>{safe(R("data", f))}</script>' for f in ['astronomy.browser.min.js', 'd3slim.min.js', 'topojson-client.min.js']) + \
       '\n<script>var CHIRON_DATA=' + R('data', 'chiron.json') + ';\nvar ATRIA_WORLD=' + R('data', 'world.json') + ';</script>\n'

J = lambda o: json.dumps(o, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--')
g = R('src', 'portfolio_ui.html')
g = g.replace("$('back').href=lang==='ru'?'ru/atria.html':'atria.html';", f"$('back').href=lang==='ru'?'{BACK['ru']}':'{BACK['en']}';")
g = g.replace('href="atria.html" data-t="back"', f'href="{BACK["en"]}" data-t="back"')
for k, v in {'__STARS__': stars, '__TZJS__': safe(R('data', 'tz.js')), '__CITIES_RU__': J(CRU), '__CITIES_EN__': J(CITY_EN),
             '__HEAD__': J(HEAD), '__LIBS__': J(LIBS), '__PART_RU__': J(part('ru')), '__PART_EN__': J(part('en'))}.items():
    assert k in g, k; g = g.replace(k, v)
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(g)
print('index.html', len(g) // 1024, 'KB')
