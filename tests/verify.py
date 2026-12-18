"""Check internal Markdown links, anchors, build hashes, migration baseline and portable files."""
from pathlib import Path
from urllib.parse import urlsplit, unquote, parse_qs
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import base64, hashlib, json, re
import posixpath

root=Path(__file__).resolve().parents[1]
def read(p):
    return (root/p).read_text(encoding='utf8')
def load(n):
    return json.loads(read('content/'+n+'.json'))
W,S,T=map(load,['windows','stories','situations'])
native_fields=['id','original','lo','hi','area','weight','difficulty']
baseline=[{k:w[k] for k in native_fields} for w in W]
digest=hashlib.sha256(json.dumps(baseline,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
assert digest=='19bcdc47675cf6fca55c778c47ed988e80331baa76492da46cfcdc2ab534e4a8', 'Native window fields changed; inspect the baseline and method'
pages=[p for p in root.rglob('*.md') if not {'.git','node_modules','dist','.venv','__pycache__'}&set(p.parts)]
anchors={}
for p in pages:
    s=p.read_text(encoding='utf8')
    anchors[p]=set(re.findall(r'<a id="([^"]+)">',s))
    anchors[p].update(re.sub(r'[^\w\- ]','',t.lower()).strip().replace(' ','-') for t in re.findall(r'^#+ (.*)$',s,flags=re.M))
links=0
online='https://pkuhanchao-lgtm.github.io/LifeWindows/'
valid={w['id'] for w in W}
for p in pages:
    source=p.read_text(encoding='utf8')
    columns=None
    for line in source.splitlines():
        if line.startswith('| ') and line.endswith(' |'):
            columns=columns or line.count('|')
            assert line.count('|')==columns,(p,line)
        else:
            columns=None
    for href in re.findall(r'\]\(([^()\s]+)\)',source):
        links+=1
        u=urlsplit(href)
        if u.scheme:
            assert u.scheme=='https',href
            assert '/raw/refs/heads/main/downloads/LifeWindows.html' not in href,'Raw HTML shows code in browsers'
            if href.startswith(online):
                if href.startswith(online+'downloads/'):
                    assert (root/'downloads'/Path(u.path).name).is_file(),href
                f=u.fragment.split('/')
                assert not f[0] or f[0] in valid or f[0] in {'guide','home','me','write','results','explore','action','stories','quiz','pair','care','review'} or any(s['id']==f[0] for s in S),href
                if f[0]=='review':assert len(f)==1 or len(f)==2 and f[1] in valid,href
                if f[0] in ['write','pair','stories'] and len(f)>1:assert f[1] in valid or f[1]=='wall',href
            if 'LifeWindows/issues/new?' in href:
                q=parse_qs(u.query)
                for file in q.get('template',[]):
                    assert (root/'.github/ISSUE_TEMPLATE'/file).is_file(),file
                if 'title' in q:assert q['title'][0][1:5] in valid,q
            continue
        dest=(p.parent/unquote(u.path)).resolve() if u.path else p
        assert dest.is_relative_to(root) and dest.exists(),(p,href)
        if u.fragment:
            assert unquote(u.fragment) in anchors.get(dest,set()),(p,href)
book='\n'.join(read(p) for p in sorted((root/'book').glob('0*.md')))
assert set(re.findall(r'<a id="(w\d{3})"',book))=={k.lower() for k in valid}
assert len(re.findall(r'^\| \d+ \|',read('book/age.md'),re.M))==101
for s in S:
    stext=read('stories/'+s['window']+'.md')
    assert s['scene'] in stext and s['ask'] in stext and '虚构示范' in stext
for p in ('index.html','downloads/LifeWindows.html'):
    html=read(p)
    assert '%%' not in html
    assert 'http-equiv="Content-Security-Policy"' in html
    blocks=re.findall(r'<script>(.*?)</script>',html,re.S)
    assert len(blocks)==2 and 'script src=' not in html
    for code in blocks:
        expected=base64.b64encode(hashlib.sha256(code.encode()).digest()).decode()
        assert "'sha256-"+expected+"'" in html
    content=json.loads(re.search(r'<script id="data" type="application/json">(.*?)</script>',html,re.S).group(1))
    assert content['windows']==W and content['stories']==S and content['situations']==T
    if 'downloads' in p:
        assert '<link rel="manifest"' not in html
        assert '<img src="data:image/jpeg;base64,' in html
        assert './assets/cover.jpg' not in html
    else:
        assert '<img src="./assets/cover.jpg"' in html
for f in json.loads(read('manifest.webmanifest'))['icons']:
    assert (root/f['src']).is_file()
with ZipFile(root/'downloads/LifeWindows-offline.zip') as z:
    assert z.namelist()==['LifeWindows.html'] and z.testzip() is None
    assert z.read('LifeWindows.html')==(root/'downloads/LifeWindows.html').read_bytes()
with ZipFile(root/'downloads/LifeWindows.epub') as z:
    assert not z.testzip()
    assert z.namelist()[0]=='mimetype' and z.infolist()[0].compress_type==0
    assert z.read('mimetype')==b'application/epub+zip'
    docs={name:ET.fromstring(z.read(name)) for name in z.namelist() if name.endswith(('.xml','.xhtml','.opf'))}
    epubids={name:{e.get('id') for e in doc.iter() if e.get('id')} for name,doc in docs.items()}
    for name,doc in docs.items():
        for element in doc.iter():
            ref=element.get('href',element.get('src',''))
            if not ref or ref.startswith('https://'):continue
            path,_,aid=ref.partition('#')
            dest=posixpath.normpath(posixpath.join(posixpath.dirname(name),path)) if path else name
            assert dest in z.namelist(),(name,ref)
            if aid:assert aid in epubids[dest],(name,ref)
    allids=set.union(*epubids.values())
    assert valid<=allids
    assert sum(k.startswith('EPUB/sW') for k in docs)==15
    for s in S:assert s['title'] in z.read('EPUB/s'+s['window']+'.xhtml').decode()
tsv=[x.split('\t') for x in read('downloads/LifeWindows.tsv').splitlines() if not x.startswith('#')]
assert len(tsv)==len(W)
for w,row in zip(W,tsv):
    assert len(row)==3 and row[0].startswith(w['id']) and w['repair'] in row[1]
    assert not any(field.startswith(('=','+','-','@')) for field in row)
pdf=(root/'downloads/LifeWindows.pdf').read_bytes()
assert pdf.startswith(b'%PDF') and len(re.findall(rb'/Type\s*/Page\b',pdf))==82
assert b'/JavaScript' not in pdf
print(f'{len(pages)} Markdown files · {links} links · {len(docs)} EPUB documents · 82 print pages · {len(tsv)} study cards')
