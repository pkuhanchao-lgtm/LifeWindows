"""Compile the English reader from the shared program and editorial sources.
Only authored literals go through this build step. Nothing entered by a reader does.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
def load(key):
    return json.loads((ROOT / 'content/en' / (key+'.json')).read_text(encoding='utf-8'))

ui,meta = load('ui'),load('meta')
phrase = re.compile(r'[A-Za-z0-9\u3400-\u9fff\u3000-\u303f\u2013-\u2026\uff01-\uff60\s·↑↓→↗＋‹›✓×]+')
han = re.compile(r'[\u3400-\u9fff]')
def translate(data):
    windows,stories,topics,care,refs = [load(k) for k in data]
    for localized,original,key in [(windows,data['windows'],'id'),(stories,data['stories'],'id'),(topics,data['situations'],'id'),(refs,data['references'],'url')]:
        assert set(localized)=={x[key] for x in original}, f'English {key} list differs from source'
    assert all(set(w)=={'original','title','signal','cost','step','repair','question'} for w in windows.values())
    assert all(set(s)=={'title','scene','choice','after','ask'} for s in stories.values())
    result={
        'windows':[{**w, **windows[w['id']], 'tags':[ui[k] for k in w['tags']],
                    'area':'/'.join(ui[k] for k in w['area'].split('/')), 'difficulty':ui[w['difficulty']]} for w in data['windows']],
        'stories':[{**s,**stories[s['id']],**{k:ui[s[k]] for k in ('gender','kind','channel')}} for s in data['stories']],
        'situations':[{**t,'id':ui[t['id']], 'title':topics[t['id']]} for t in data['situations']],
        'care':care, 'references':[{**r, **refs[r['url']]} for r in data['references']]
    }
    assert not han.search(json.dumps(result, ensure_ascii=False))
    return result

def portable_labels(data):
    fields={t['id'] for t in data['situations']}|set('未透露 女 男 非二元 自定义 目标 已达成 已释怀 留下遗憾 错过了 抓住了 正纠结 在行动 找搭子 意难平 翻盘局 选择题 避坑局 行动局 共情墙'.split())
    labels={ui[k]:k for k in sorted(fields)}
    assert len(fields)==len(labels)
    return json.dumps(labels,ensure_ascii=False,separators=(',',':'))

def substitute(m):
    value=m.group()
    key=value.strip()
    if not han.search(key):
        return value
    if key not in ui:
        raise ValueError('Missing English text for '+repr(key))
    translation=ui[key]
    if re.search(r"""['"`\\<>]""",translation):
        raise ValueError('Unsafe UI token '+key)
    return value.replace(key,translation)

def compile_text(source,labels,web):
    lines=[]
    bilingual=False
    for line in source.split('\n'):
        if '// BEGIN WIRE' in line:bilingual=True
        if bilingual or '微信号' in line or "text=en?'中文'" in line or 'window.confirm(en?' in line:
            lines.append(line)
            if '// END WIRE' in line:bilingual=False
            continue
        line=phrase.sub(substitute,line)
        line=line.translate(str.maketrans({'。':'.','，':', ','？':'?','、':', ','《':'“','》':'”','（':' (','）':')','　':' ','：':': ','！':'!'}))
        lines.append(line)
    text='\n'.join(lines)
    text=(text.replace('/* LABEL_MAP */{}',labels)
          .replace('lang="zh-CN"','lang="en"')
          .replace(" WEB='"+web+"'"," WEB='"+web+"en/'")
          .replace('${WEB}downloads/',web+'downloads/')
          .replace('/assets/cover.jpg','/assets/cover-en.jpg')
          .replace(web+'five-years.html', web+'five-years-en.html')
          .replace(web+'which-first.html', web+'which-first-en.html')
          .replace('/tree/main/book','/tree/main/en/book')
          .replace('/blob/main/docs/method.md','/blob/main/en/method.md')
          .replace('/blob/main/CONTRIBUTING.md','/blob/main/en/participate.md')
          .replace('/blob/main/CHANGELOG.md','/blob/main/en/participate.md#edits')
          .replace('//Guide//ZH','//Guide//EN')
          .replace('or<a href','or <a href')
          .replace('const aliases = {',"""const aliases = {
    'first':[4,24,28,38], 'apply':[4,100], 'hiring':[24,28,38,101], 'housing':[43,103,49], 'home':[43,103,49], 'house':[43,103,49], 'buying':[43,103,49], 'property':[43,103,49],
    'career-change':[22,27,28,35,36], 'change':[22,27,28,35,36], 'changing':[22,27,28,35,36],
    'switching':[22,27,28,35,36], 'unemployed':[36,44,53,102], 'laid':[36,101,102,44], 'off':[36,101,102,44],
    'layoffs':[36,101,102,44], 'redundancy':[36,101,102,44], 'fired':[36,101,102,44], 'burnout':[64,78,101],
    'relocate':[103,43], 'moving':[103,43,82], 'kids':[61,62,84,90,95,106], 'child':[61,62,84,90,95,106], 'children':[61,62,66,84,90,95,106], 'vision':[62,79],
    'mom':[85,86,87], 'mum':[85,86,87], 'dad':[85,86,87], 'photos':[85], 'elderly':[85,87,99],
    'retire':[40,54,87,99], 'retirement':[40,54,87,99], 'pregnancy':[66,84,90], 'college':[4,21,9],
    'university':[4,21,9], 'couples':[81,82,89], 'dating':[81,82,105], 'moving-in':[82,89], 'partner':[81,82,89],""")
          .replace("'childfree':[66,106],","")
          .replace("'divorce':[92,88,81],'dating':[81,82,105]","'divorce':[92,88,81]")
          .replace("'applications':[4]","'applications':[4,100]")
          .replace("'career':[22,17,28]","'career':[22,17,28,27,35,36]")
          .replace("'job':[22,31,28]","'job':[4,24,28,38,22,31,36,101,102]")
          .replace("'Your deadline is in '+due+' days'","'Your deadline is in '+due+(due===1?' day':' days')"))
    # English sentence boundaries often cross template expressions in the shared reader.
    joins=[
        ('Day ${i+1} days','Day ${i+1}'),
        ('Day ${i+1} steps','Step ${i+1}'),
        ("'Day '+(i+1)+' steps'","'Step '+(i+1)"),
        ("'Day '+(r+1)+' week  / '","'Week '+(r+1)+' / '"),
        ("'Recorded day '+kit+' days'","'Saved day '+kit"),
        ("'In '+diff+' days'","'In '+diff+(diff===1?' day':' days')"),
        ('At ${p.age} years old.', 'Your age is ${p.age}.'),
        ('${p.deadline.date}for','${p.deadline.date} for'),
        ("h(f[0].w.title)+'.'+h(f[0].w.cost)","h(f[0].w.title)+' · '+h(f[0].w.cost)"),
        ("possible.'+w.repair","possible. '+w.repair"),
        ("changes.'+w.step","changes. '+w.step"),
        ('min.${w.step}', 'min. ${w.step}'),
        ("['signal','My situation']","['signal','Opening description']"),
        ('${w.hi} yrs`:key','${w.hi}`:key'),
        ('${h(dueLabel(w))}, ${h(r.reasons[0])}.${btn', '${h(dueLabel(w))} · ${h(r.reasons[0])} ${btn'),
        ("matching public stories.'+","matching public stories. '+"),
        ('separately.${f.window','separately. ${f.window'),
        ('device.${real','device. ${real'),
        ("focus.'}${w.question}", "focus.'} ${w.question}"),
        ('first.${btn','first. ${btn'), ('account.${out','account. ${out'),
        ('entries,${','entries, ${'),('drafts,${','drafts, ${'),
        ('}Sign in to GitHub','} Sign in to GitHub'),
        ('＋','+')]
    for before,after in joins:
        text=text.replace(before,after)
    return text
