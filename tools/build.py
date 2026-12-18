#!/usr/bin/env python3
"""Build the website and portable reader from authorable files. Python 3.10+, no third-party packages."""
import base64, hashlib, json, re, sys
from pathlib import Path
from io import BytesIO
from zipfile import ZipFile, ZipInfo, ZIP_STORED
import os

ROOT = Path(__file__).resolve().parents[1]
WEB = 'https://pkuhanchao-lgtm.github.io/LifeWindows/'
GH = 'https://github.com/pkuhanchao-lgtm/LifeWindows'
def read(p):
    return (ROOT/p).read_text(encoding='utf-8')
def write(p, s):
    if isinstance(s,str):s=s.encode('utf-8')
    dest = ROOT/p
    dest.parent.mkdir(exist_ok=True, parents=True)
    if '--check' in sys.argv:
        if not dest.exists() or dest.read_bytes()!=s:
            raise SystemExit(f'Stale build: {p}')
    else:
        dest.write_bytes(s)
def load():
    return {n:json.loads(read('content/'+n+'.json')) for n in ('windows','stories','situations','care','references')}
data = load()
W,S,T,C,R = data.values()
byid = {w['id']:w for w in W}
areas = list(dict.fromkeys(w['area'] for w in W))
files = dict(zip(areas,['01-learning','02-work','03-money','04-health','05-family']))
def validate():
    assert [w['id'] for w in W]==[f'W{n:03}' for n in range(1,109)]
    assert len(files)==len(areas)==5
    for k in ['original','title','step','cost','signal','question','repair']:
        assert len({w[k].strip() for w in W})==len(W) and all(w[k].strip() for w in W)
    assert len({s['id'] for s in S})==len(S)==45 and len(set(s['title'] for s in S))==len(S)
    for w in W:
        assert 0<=w['lo']<=w['hi']<=100 and 0<=w['weight']<=100 and w['minutes'] in {5,10,15}
        assert w['tags'] and set(w['tags'])<=set(t['id'] for t in T)
    for t in T:
        assert all(t['id'] in byid[w]['tags'] for w in t['focus'])
    assert len(T)==len(set(t['id'] for t in T))==22
    assert all(s['window'] in byid and 18<=s['age']<=100 and len(s['scene'])>18 and len(s['after'])>16 for s in S)
    for key in {s['window'] for s in S}:
        assert sorted([s['kind'] for s in S if s['window']==key])==sorted(['错过了','抓住了','正纠结'])
    assert len(C['week'])==7 and len(C['rounds'])==4 and len(C['emergency'])==8 and len(C['moods'])==5 and len(C['wounds'])==6
    for r in R:
        assert r['url'].startswith('https://') and set(r['windows'])<=byid.keys()

def build_site():
    qr=json.loads(read('assets/qr.json'))
    assert qr['base']==WEB and set(qr['codes'])==set(byid)|{s['id'] for s in S}|{'care'}
    packed=json.dumps({**data,'qr':qr['codes']},ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    html=read('app/template.html').replace('/* STYLE */',read('app/ui.css')).replace('/* DATA */',packed)
    for tag,part in [('ENGINE','engine.js'),('APP','app.js')]:
        js=read('app/'+part)
        assert '</script' not in js.lower()
        html=html.replace('/* '+tag+' */',js)
    assert '%%COVER%%' in html
    img=base64.b64encode((ROOT/'assets/cover.jpg').read_bytes()).decode()
    # The copy in the standalone file is embedded so the reader can move one file anywhere.
    offline=html.replace('%%COVER%%','data:image/jpeg;base64,'+img).replace('<!-- MANIFEST -->','')
    site=html.replace('%%COVER%%','./assets/cover.jpg').replace('<!-- MANIFEST -->','<link rel="manifest" href="./manifest.webmanifest">')
    def secure(s):
        js=re.findall(r'<script>(.*?)</script>',s,flags=re.S)
        assert len(js)==2
        hashes=["'sha256-"+base64.b64encode(hashlib.sha256(code.encode('utf-8')).digest()).decode()+"'" for code in js]
        return s.replace('%%SCRIPT_HASHES%%',' '.join(hashes))
    site,offline=secure(site),secure(offline)
    write('index.html',site)
    write('downloads/LifeWindows.html',offline)
    # A raw HTML link can show source text in browsers. Ship the same file in a
    # deterministic one-file archive so the offline reader has a download target.
    package=BytesIO()
    entry=ZipInfo('LifeWindows.html',(2026,12,18,0,0,0))
    entry.create_system=3
    entry.external_attr=0o100644 << 16
    entry.compress_type=ZIP_STORED
    with ZipFile(package,'w') as z:
        z.writestr(entry,offline.encode('utf-8'))
    write('downloads/LifeWindows-offline.zip',package.getvalue())
    rev=hashlib.sha256((offline+site+read('app/sw.template.js')+read('manifest.webmanifest')+read('assets/icon.svg')).encode()).hexdigest()[:16]
    write('sw.js',read('app/sw.template.js').replace('@@REV@@',rev))

if __name__=='__main__':
    validate()
    build_site()
    write('skills/life-windows/scripts/engine.cjs', read('app/engine.js'))
    write('skills/life-windows/assets/guide.json',json.dumps({k:v for k,v in data.items() if k!='care'},ensure_ascii=False,separators=(',',':'))+'\n')
    from readers import make
    make(data,files,write,WEB,GH)
    from ebook import make as ebook
    write('downloads/LifeWindows.epub',ebook())
    print(f'{len(W)} windows · {len(T)} situations · {len(S)} example stories')
