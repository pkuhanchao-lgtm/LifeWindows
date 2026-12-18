"""Build an EPUB 3 book with reflowable text and a full navigation tree."""
from collections import defaultdict
import evidence
from html import escape as esc
from io import BytesIO
from xml.etree import ElementTree as ET
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED, ZIP_STORED
from build import ROOT, WEB, GH, W, T, C, S, R, byid, files

def make(edition=None):
    en=edition is not None
    lang='en' if en else 'zh-Hans'
    buf=BytesIO()
    z=ZipFile(buf,'w')
    def add(path,b,store=False):
        if isinstance(b,str):
            b=b.encode('utf8')
        if path.endswith(('.xhtml','.xml','.opf')):
            ET.fromstring(b)
        info=ZipInfo(path,(2026,12,18,0,0,0))
        info.compress_type=ZIP_STORED if store else ZIP_DEFLATED
        info.external_attr=0o644<<16
        z.writestr(info,b)
    add('mimetype','application/epub+zip',True)
    add('META-INF/container.xml','''<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="EPUB/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>''')
    add('EPUB/cover.jpg',(ROOT/('assets/cover-en.jpg' if en else 'assets/cover.jpg')).read_bytes())
    add('EPUB/style.css','''body{margin:5%;font-family:serif;line-height:1.8}
h1,h2,h3{line-height:1.45;font-weight:bold;margin:1.4em 0 .6em;break-after:avoid}
h1{font-size:1.65em}h2{font-size:1.3em}h3{font-size:1.1em}
p{margin:.6em 0;orphans:2;widows:2}a{text-decoration:underline}
img{display:block;width:100%;height:auto}section{break-before:page;page-break-before:always}
blockquote{border-left:.2em solid #c77945;margin:1em 0;padding:0 0 0 1em}
small{font-family:sans-serif;font-size:.78em}li{margin-bottom:.5em}
aside{padding:.5em 1em;border:1px solid #81928c;margin:1em 0}''')
    manifest=['<item id="img" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>','<item id="css" href="style.css" media-type="text/css"/>']
    spine=[];toc=[]
    link=lambda url,title:f'<a href="{esc(url)}">{esc(title)}</a>'
    def entry(slug,title,body,sub=()):
        n=slug=='nav'
        props=' properties="nav"' if n else ''
        manifest.append(f'<item id="{slug}" href="{slug}.xhtml" media-type="application/xhtml+xml"{props}/>')
        spine.append(f'<itemref idref="{slug}"/>')
        if not n:
            children='<ol>'+''.join('<li>'+link(slug+'.xhtml#'+a,b)+'</li>' for a,b in sub)+'</ol>' if sub else ''
            toc.append('<li>'+link(slug+'.xhtml',title)+children+'</li>')
        add('EPUB/'+slug+'.xhtml',f'''<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="{lang}" lang="{lang}">
<head><title>{esc(title)}</title><link rel="stylesheet" href="style.css" type="text/css"/></head>
<body>{body}</body></html>''')
    def to(k):
        w=byid[k]
        return link('b'+files[w['area']]+'.xhtml#'+k,w['title'])
    if en:
        from english_ebook import chapters
        chapters(edition,files,entry,link,WEB+'en/',GH,toc)
    else:
        entry('start','人生窗口期','<img alt="海边一扇打开的窗" src="cover.jpg"/><h1>人生窗口期</h1><p>现在，什么值得先做？</p><p>从一个处境开始，读一个问题，再找一件今天做得了的事。年龄和难度沿用《重养日记》选题索引，不能推断个人机会、诊断或收益。先核对自己的条件和真实期限。</p><p>本书 15 组故事均为原创虚构示范。书中没有收录读者的私人记录或真实投稿。</p><p>'+link('nav.xhtml','打开目录')+'　'+link('situation.xhtml','按处境找')+'　'+link(WEB,'互动查询')+'</p>')
        entry('situation','从你正在经历的事开始','<h1>22 种处境</h1>'+''.join('<h2>'+esc(t['title'])+'</h2><p>'+'　·　'.join(to(k) for k in t['focus'])+'</p>' for t in T))
        stories=defaultdict(list)
        for s in S:
            stories[s['window']].append(s)
        for area,fn in files.items():
            subset=[w for w in W if w['area']==area]
            sub=[(w['id'],w['id']+' '+w['title']) for w in subset]
            body=['<h1>'+esc(area)+'</h1><ul>'+''.join('<li>'+link('#'+a,b)+'</li>' for a,b in sub)+'</ul>']
            for w in subset:
                k=w['id']
                range_text=('以当期公告为准' if k in ('W004','W100') else '按实际需要评估') if w.get('byNeed') else f'参考 {w["lo"]}–{w["hi"]} 岁'
                body.append(f'<section id="{k}"><h2>{k}　{esc(w["title"])}</h2><p><small>原题《{esc(w["original"])}》 · {range_text}</small></p><blockquote>{esc(w["signal"])}</blockquote>')
                for label,key in [('再等等会怎样？','cost'),(f'先用 {w["minutes"]} 分钟','step'),('还可以怎么做？','repair'),('想听你说','question')]:
                    body.append(f'<h3>{label}</h3><p>{esc(w[key])}</p>')
                body.append(evidence.epub(k,False))
                if k in stories:
                    body.append('<p>'+link('s'+k+'.xhtml','同一扇窗，三种选择')+'</p>')
                refs=[link('sources.xhtml#r'+str(i),r['title']) for i,r in enumerate(R) if k in r['windows']]
                body.append('<p>'+' · '.join([link(WEB+'#'+k,'打开互动版'),link(WEB+'#stories/'+k,'看投稿'),link(WEB+'#review/'+k,'帮这条挑错'),link('situation.xhtml','回到处境')]+refs)+'</p></section>')
            entry('b'+fn,area,''.join(body),sub)
        for k,subset in stories.items():
            name=byid[k]['title']
            body=['<h1>'+esc(name)+'</h1><p>同题故事 · 虚构示范</p>']
            for s in subset:
                body.append('<h2>'+s['kind']+'　'+esc(s['title'])+'</h2><small>'+str(s['age'])+' 岁 · '+s['gender']+'</small>')
                body.extend('<p>'+esc(s[x])+'</p>' for x in ('scene','choice','after'))
                body.append('<blockquote>'+esc(s['ask'])+'</blockquote>')
            body.append('<p>'+to(k)+'　'+link(WEB+'#stories/'+k,'读者投稿')+'</p>')
            entry('s'+k,'三种选择 · '+name,''.join(body))
        body=['<h1>重养自己</h1><p>这组练习用于自我记录，可以随时停下。需要时请寻求专业支持。如遇紧急危险，先联系当地紧急服务或身边可信的人。</p>']
        for x in C['emergency']:
            body.append('<h2>'+esc(x['name'])+'</h2><p>'+esc(x['here']+x['now']+x['next'])+'</p>')
        for i,c in enumerate(C['rounds']):
            body.append(f'<section id="week{i}"><h2>第 {i+1} 周 · {esc(c)}</h2><p>{esc(C["deepen"][i])}</p>')
            for j,x in enumerate(C['week']):
                body.append(f'<h3>第 {i*7+j+1} 天 · {esc(x["title"])}</h3><p>{esc(x["prompt"])}</p><p>{esc(x["actions"][i%len(x["actions"])])}</p>')
            body.append('</section>')
        entry('care','重养自己与 28 天计划',''.join(body),[('week'+str(i),x) for i,x in enumerate(C['rounds'])])
        entry('sources','核查与延伸阅读','<h1>核查与延伸阅读</h1><p>资料解释相关问题，不能证实具体的年龄区间。涉及个人医疗、财务、法律问题，请向有资质的专业人士核实。</p>'+''.join(f'<h2 id="r{i}">'+link(r['url'],r['org']+' · '+r['title'])+'</h2><p>'+esc(r['scope'])+'</p>' for i,r in enumerate(R)))
        entry('community','把你的经历留给后来的人','<h1>把你的经历留给后来的人</h1><p>写一件发生过的事。你当时有哪些选择？付出了什么，换回了什么？现在最想问读者哪一个问题？一个月后，你可以回来补上一段后来。</p><p>成年人可以选择公开投稿，GitHub 会显示账号。务必隐去个人信息和第三方隐私。私人记录请单独保存。</p><p>'+link(GH,'人生窗口期 · GitHub')+'　'+link(GH+'/blob/main/CONTRIBUTING.md','参与守则')+'　'+link(WEB+'#stories','故事广场')+'</p>')
        entry('nav','目录','<nav epub:type="toc" id="toc"><h1>目录</h1><ol>'+''.join(toc)+'</ol></nav>')
    spine.insert(1,spine.pop())
    package=('''<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="zh-Hans">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">urn:uuid:06e07a8d-5e75-4bc7-94ff-aac9c4f1118c</dc:identifier>
<dc:title>人生窗口期</dc:title><dc:language>zh-Hans</dc:language><dc:creator>人生窗口期项目</dc:creator>
<meta property="dcterms:modified">2026-12-18T00:00:00Z</meta></metadata>
<manifest>'''+''.join(manifest)+'</manifest><spine>'+''.join(spine)+'</spine></package>')
    if en:
        from english import meta
        package=(package.replace('zh-Hans','en').replace('06e07a8d-5e75-4bc7-94ff-aac9c4f1118c','5db6b32e-31a6-4143-843b-a75486184990')
                 .replace('人生窗口期项目','Is Now the Right Time? editorial team').replace('人生窗口期',esc(meta['title'])))
    add('EPUB/package.opf',package)
    z.close()
    return buf.getvalue()
