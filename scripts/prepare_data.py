#!/usr/bin/env python3
"""
One-off migration: turns the scraped snapshot of vihome.com.ua (data/raw/*.json)
into data/catalog.json and downloads optimised card images into src/img/p/.

Usage:  python3 scripts/prepare_data.py [--no-images]
"""
import json, re, os, sys, subprocess, concurrent.futures as cf
from io import BytesIO

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'data', 'raw')
ORIGIN = 'https://vihome.com.ua'
IMG_DIR = os.path.join(ROOT, 'src', 'img', 'p')
os.makedirs(IMG_DIR, exist_ok=True)

listings = json.load(open(os.path.join(RAW, 'listings.json')))
details = json.load(open(os.path.join(RAW, 'details.json')))
extra = json.load(open(os.path.join(RAW, 'extra.json')))  # hits, reviews

# ---------------- information architecture ----------------
# (slug, name, h1, parent, short description)
CATS = [
    ('dyvany', 'Дивани', 'Дивани від виробника', None),
    ('g106475899-pryamye-divany', 'Прямі дивани', 'Прямі дивани', 'dyvany'),
    ('g106475900-uglovye-divany', 'Кутові дивани', 'Кутові дивани', 'dyvany'),
    ('g106475905-modulnye-divany', 'П-подібні дивани', 'П-подібні дивани', 'dyvany'),
    ('miaki-krisla', 'М’які крісла', 'М’які крісла', 'dyvany'),
    ('pufy', 'Пуфи', 'Пуфи', 'dyvany'),
    ('podushky', 'Подушки', 'Подушки для дивану', 'dyvany'),
    ('stolyky-do-dyvanu', 'Столики до дивану', 'Столики до дивану', 'dyvany'),

    ('lizhka', 'Ліжка', 'Ліжка від виробника', None),
    ('miaki-lizhka', 'М’які ліжка', 'М’які ліжка', 'lizhka'),
    ('dytiachi-lizhka', 'Дитячі ліжка', 'Дитячі ліжка', 'lizhka'),
    ('prylizhkovi-tumby-ta-stolyky', 'Приліжкові тумби', 'Приліжкові тумби та столики', 'lizhka'),

    ('g96767922-matracy', 'Матраци', 'Матраци', None),
    ('g100232203-pruzhinnye-matrasy-pocket', 'Пружинні Pocket Spring', 'Пружинні матраци Pocket Spring', 'g96767922-matracy'),
    ('g96336381-bespruzhinnye-matrasy', 'Безпружинні', 'Безпружинні матраци', 'g96767922-matracy'),

    ('g82869109-stoly', 'Обідні столи', 'Обідні столи', None),
    ('g82869403-derevyannye-stoly', 'Столи з бука', 'Дерев’яні обідні столи з бука', 'g82869109-stoly'),
    ('dereviani-obidni-stoly-z-yasenia', 'Столи з ясеня', 'Дерев’яні обідні столи з ясеня', 'g82869109-stoly'),
    ('dereviani-obidni-stoly-z-duba', 'Столи з дуба', 'Дерев’яні обідні столи з дуба', 'g82869109-stoly'),
    ('g92265982-stoly-loft', 'На металевих ніжках', 'Обідні столи на металевих ніжках', 'g82869109-stoly'),
    ('zhurnalni-stolyky', 'Журнальні столики', 'Журнальні столики', 'g82869109-stoly'),

    ('g82869163-stulya-kresla', 'Стільці та крісла', 'Стільці та крісла', None),
    ('g82869942-derevyannye-stulya', 'Дерев’яні стільці', 'Дерев’яні стільці', 'g82869163-stulya-kresla'),
    ('g82869952-myagkie-stulya', 'М’які стільці', 'М’які стільці', 'g82869163-stulya-kresla'),
    ('krisla', 'Крісла', 'Крісла', 'g82869163-stulya-kresla'),
    ('barni-stiltsi', 'Барні стільці', 'Барні стільці', 'g82869163-stulya-kresla'),

    ('g100922635-obedennye-komplekty-dereva', 'Обідні комплекти', 'Обідні комплекти', None),

    ('mebli-dlia-kafe', 'Меблі для закладів', 'Меблі для кафе, ресторанів та офісів', None),
    ('dyvany-dlia-zakladiv', 'Дивани для закладів', 'Дивани для закладів', 'mebli-dlia-kafe'),
    ('stoly-dlia-zakladiv', 'Столи для закладів', 'Столи для закладів', 'mebli-dlia-kafe'),
    ('stilnytsi', 'Стільниці', 'Стільниці', 'mebli-dlia-kafe'),
    ('opory-dlia-stoliv-pidstillia', 'Опори для столів', 'Опори для столів (підстілля)', 'mebli-dlia-kafe'),
    ('karkasy-dlia-barnykh-stoliv', 'Каркаси для барних столів', 'Каркаси для барних столів', 'mebli-dlia-kafe'),
    ('karkasy-dlia-stiltsiv', 'Каркаси для стільців', 'Каркаси для стільців', 'mebli-dlia-kafe'),
    ('krisla-dlia-zakladiv', 'Крісла для закладів', 'Крісла для закладів', 'mebli-dlia-kafe'),
]
SPECIAL = ['mebli-v-naiavnosti', 'rozprodazh', 'tkanyny']


def price_num(s):
    if not s: return 0
    d = re.sub(r'[^\d]', '', s.split('грн')[0])
    return int(d) if d else 0


def slug_of(path):
    return path.strip('/').replace('/', '-')


def resize_url(path, size):
    # /content/images/46/480x320l85nn0/file.webp -> /content/images/46/<size>/file.webp
    return re.sub(r'/content/images/(\d+)/[^/]+/', lambda m: f'/content/images/{m.group(1)}/{size}/', path)


# ---------------- products ----------------
products = {}
order = []
for cslug, data in listings.items():
    if cslug == 'tkanyny':
        continue
    for it in data['items']:
        if not it.get('url'):
            continue
        u = it['url']
        if u not in products:
            products[u] = {'cats': [], 'listing': it}
            order.append(u)
        if cslug not in products[u]['cats']:
            products[u]['cats'].append(cslug)

cat_slugs = {c[0] for c in CATS}
hits = extra.get('hits', [])
out_products = []
for pos, u in enumerate(order):
    rec = products[u]
    it = rec['listing']
    d = details.get(u, {})
    sku = (d.get('sku') or '').replace('Артикул', '').strip()
    desc = []
    seen = set()
    for t, tx in d.get('descBlocks', []):
        if tx in seen: continue
        seen.add(tx)
        desc.append([t, tx])
    opts = []
    for g in d.get('mods', []):
        options = []
        for k, o in enumerate(g.get('options', [])):
            t = o.get('t') or ''
            if not t and not o.get('img'): continue
            options.append({'t': t or f'Варіант {k + 1}', 'a': bool(o.get('a')), 'img': o.get('img')})
        if options and g.get('title'):
            opts.append({'title': g['title'].replace(' ', ' ').strip(), 'options': options})
    vids = []
    for v in d.get('videos', []):
        m = re.search(r'(?:embed/|watch\?v=|youtu\.be/)([\w-]{11})', v or '')
        if m and m.group(1) not in vids: vids.append(m.group(1))
    crumbs = [c for c in d.get('crumbs', []) if 'filter' not in (c[1] or '')]
    primary = None
    for name, href in crumbs[1:]:
        s = href.replace(ORIGIN, '').strip('/')
        if s in cat_slugs: primary = s
    if not primary:
        # deepest listing membership
        sub = [c for c in rec['cats'] if c in cat_slugs and dict((x[0], x[3]) for x in CATS).get(c)]
        primary = sub[0] if sub else (rec['cats'][0] if rec['cats'] else 'dyvany')
    gal = []
    for g in d.get('gal', []):
        if g not in gal: gal.append(g)
    old = price_num(d.get('old') or it.get('oldPrice'))
    pr = price_num(it.get('price')) or price_num(d.get('price'))
    p = {
        'id': it.get('id') or str(pos),
        'slug': slug_of(u),
        'src': u,
        'name': it['name'],
        'price': pr,
        'old': old if old > pr else 0,
        'stock': (it.get('avail') or d.get('avail') or '').strip().startswith('В наявності'),
        'avail': (it.get('avail') or '').strip(),
        'hit': u in hits,
        'video': bool(vids) or any('__video' in s for s in it.get('stickers', [])),
        'videos': vids,
        'sku': sku,
        'cardSrc': it.get('img'),
        'gallery': [g for g in gal][:12],
        'desc': desc,
        'specs': d.get('feats', []),
        'opts': opts,
        'cats': [c for c in rec['cats'] if c in cat_slugs or c in SPECIAL],
        'primary': primary,
        'md': (d.get('md') or ''),
        'sale': 'rozprodazh' in rec['cats'],
        'pos': pos,
    }
    out_products.append(p)

# fabrics
fabrics = []
for it in listings['tkanyny']['items']:
    if not it.get('url'): continue
    d = details.get(it['url'], {})
    fabrics.append({
        'id': it['id'], 'slug': slug_of(it['url']), 'src': it['url'], 'name': it['name'],
        'cardSrc': it.get('img'), 'gallery': d.get('gal', [])[:12], 'desc': d.get('descBlocks', []),
        'specs': d.get('feats', []), 'stock': (it.get('avail') or '').startswith('В наявності'),
        'videos': [], 'opts': [], 'price': 0, 'old': 0, 'cats': ['tkanyny'], 'primary': 'tkanyny', 'hit': False,
        'video': False, 'sku': (d.get('sku') or '').replace('Артикул', '').strip(), 'sale': False, 'pos': 0, 'avail': it.get('avail', ''),
    })

# ---------------- categories ----------------
cats_out = []
for slug, name, h1, parent in CATS:
    meta = (listings.get(slug) or {}).get('meta') or {}
    ids = [p['id'] for p in out_products if slug in p['cats']]
    cats_out.append({'slug': slug, 'name': name, 'h1': h1, 'parent': parent, 'seo': meta.get('desc') or '', 'ids': ids})
# parents aggregate children (e.g. mebli-dlia-kafe lists only sub-categories on the original)
by = {c['slug']: c for c in cats_out}
for c in cats_out:
    kids = [k for k in cats_out if k['parent'] == c['slug']]
    c['children'] = [k['slug'] for k in kids]
    if c['children']:
        agg = list(c['ids'])
        for k in kids:
            for i in k['ids']:
                if i not in agg: agg.append(i)
        c['ids'] = agg

# ---------------- images ----------------
def fetch(url):
    r = subprocess.run(['curl', '-s', '-f', '--retry', '3', url], capture_output=True)
    return r.stdout if r.returncode == 0 else None


def save_img(url, dst, w, h, q=78, mode='fit'):
    if os.path.exists(dst): return True
    from PIL import Image
    b = fetch(url)
    if not b: return False
    try:
        im = Image.open(BytesIO(b))
        if im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA')
            bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
            bg.alpha_composite(im)
            im = bg
        im = im.convert('RGB')
    except Exception:
        return False
    if mode == 'fit':
        im.thumbnail((w, h), Image.LANCZOS)
    else:  # cover
        r = max(w / im.width, h / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        l, t = (im.width - w) // 2, (im.height - h) // 2
        im = im.crop((l, t, l + w, t + h))
    im.save(dst, 'WEBP', quality=q, method=6)
    return True


def job(p):
    res = {}
    if p.get('cardSrc'):
        ok = save_img(ORIGIN + resize_url(p['cardSrc'], '900x900l90nn0'), os.path.join(IMG_DIR, f"{p['id']}.webp"), 640, 480)
        if ok: res['img'] = f"img/p/{p['id']}.webp"
    if len(p['gallery']) > 1:
        ok = save_img(ORIGIN + resize_url(p['gallery'][1], '900x900l90nn0'), os.path.join(IMG_DIR, f"{p['id']}-2.webp"), 640, 480, mode='cover')
        if ok: res['alt'] = f"img/p/{p['id']}-2.webp"
    return p['id'], res


if '--no-images' not in sys.argv:
    allp = out_products + fabrics
    with cf.ThreadPoolExecutor(12) as ex:
        for pid, res in ex.map(job, allp):
            for p in allp:
                if p['id'] == pid: p.update(res)
else:
    for p in out_products + fabrics:
        if os.path.exists(os.path.join(IMG_DIR, f"{p['id']}.webp")): p['img'] = f"img/p/{p['id']}.webp"
        if os.path.exists(os.path.join(IMG_DIR, f"{p['id']}-2.webp")): p['alt'] = f"img/p/{p['id']}-2.webp"

out = {'categories': cats_out, 'products': out_products, 'fabrics': fabrics,
       'hits': hits, 'reviews': extra.get('reviews', []), 'rating': extra.get('rating')}
json.dump(out, open(os.path.join(ROOT, 'data', 'catalog.json'), 'w'), ensure_ascii=False, indent=0)
print('products', len(out_products), 'fabrics', len(fabrics), 'with img', sum(1 for p in out_products if p.get('img')))

# flatten light studio backgrounds (idempotent)
if '--no-images' not in sys.argv:
    subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'normalize_bg.py'), os.path.join(IMG_DIR, '*.webp')])
