"""One source of truth for evidence and published accounts, kept apart from reader posts."""
from datetime import date
from html import escape as esc
from pathlib import Path
from urllib.parse import urlsplit
import json
import re

ROOT = Path(__file__).resolve().parents[1]
PAIRS = json.loads((ROOT / 'content/evidence.json').read_text(encoding='utf8'))
TYPES = {
    'experiment': ('实验研究', 'Experiment', 'research'),
    'rule': ('法律法规', 'Law or regulation', 'law'),
    'review': ('系统综述', 'Systematic review', 'research'),
    'trial': ('随机试验', 'Randomized trial', 'research'),
    'survey': ('调查研究', 'Survey study', 'research'),
    'field': ('现场研究', 'Field study', 'research'),
    'cohort': ('追踪研究', 'Longitudinal study', 'research'),
    'interview': ('访谈研究', 'Interview study', 'research'),
    'guide': ('专业指引', 'Guidance', 'guidance'),
    'notice': ('历史公告', 'Dated notice', 'dates')
}
def validate(ids):
    assert [x['id'] for x in PAIRS] == [f'E{i:02d}' for i in range(1,len(PAIRS)+1)]
    assert len({x['account']['url'] for x in PAIRS}) == len(PAIRS), 'Account already in use'
    for x in PAIRS:
        assert x['kind'] in TYPES and x['windows'] and set(x['windows'])<=set(ids)
        assert len(set(x['windows'])) == len(x['windows'])
        assert date.fromisoformat(x['checked']).isoformat() == x['checked']
        assert x['account']['url'] != x['source']['url']
        for ref in (x['source'],x['account']):
            u=urlsplit(ref['url'])
            assert u.scheme=='https' and u.hostname and not u.username and not u.password
            assert not re.search(r'[\s<>()[\]]|utm_|token=',ref['url'])
        if 'rates' in x:
            plot=x['rates']
            assert len(plot['percent'])==2 and all(0<=n<=100 for n in plot['percent'])
            if 'denominators' in plot:
                assert plot['percent']==[round(100*a/b,1) for a,b in plot['denominators']]
            assert len(plot['zh'])==len(plot['en'])==3
        for lang in ('zh','en'):
            assert set(x[lang]) == {'title','finding','limit','story','ask'}
            texts = [*x[lang].values(),x['source'][lang],x['account'][lang]]
            assert all(t.strip()==t and t and not re.search(r'[\r\n<>\[\]]',t) for t in texts)
            assert x[lang]['ask'].endswith('?' if lang=='en' else '？')
            if lang=='en':
                assert not re.search(r'[\u3400-\u9fff]', ''.join(texts)),x['id']
    assert set(TYPES[k][2] for k in (x['kind'] for x in PAIRS))=={'dates','research','guidance','law'}
    assert {k for x in PAIRS for k in x['windows']} == set(ids), 'Every topic needs an attributable pair'

def records(en=False):
    lang='en' if en else 'zh'
    return [dict(id=x['id'],windows=x['windows'],kind=TYPES[x['kind']][int(en)],
                 group=TYPES[x['kind']][2],checked=x['checked'],
                 sourceName=x['source'][lang],sourceURL=x['source']['url'],
                 caseName=x['account'][lang],caseURL=x['account']['url'],
                 plot={'labels':x['rates'][lang], 'values':x['rates']['percent']} if 'rates' in x else None,
                 **x[lang]) for x in PAIRS]

def related(k,en=False):
    return [x for x in records(en) if k in x['windows']]

def count():
    return len(PAIRS),len({k for x in PAIRS for k in x['windows']})

def topic_markdown(k,en=False):
    rows=[]
    for x in related(k,en):
        lead='Evidence and experience' if en else '查依据，读亲历'
        story='Published account' if en else '公开案例'
        limit='What this can tell us' if en else '适用边界'
        rows.extend([f"**[{lead} · {x['id']}](../evidence.md#{x['id'].lower()})　{x['title']}**",
            f"**{x['kind']}**　{x['finding']} [{x['sourceName']}]({x['sourceURL']})",
            f"**{limit}**　{x['limit']}",
            f"**{story}**　{x['story']} [{x['caseName']}]({x['caseURL']})",
            f"> {x['ask']}"])
    if not rows:
        rows.append('Editorial prompt. No source and account pair has been added here yet.' if en else '这是一条编辑提醒，暂未配对收录相关依据和公开案例。')
    return '\n\n'.join(rows)

def epub(k,en=False):
    blocks=[]
    for x in related(k,en):
        def ref(name,url):
            return f'<a href="{esc(x[url])}">{esc(x[name])}</a>'
        blocks.append(f'<h3>{x["id"]} · {esc(x["title"])}</h3>'
                      f'<p><strong>{x["kind"]}</strong> · {esc(x["finding"])} {ref("sourceName","sourceURL")}</p>'
                      f'<p><strong>{"Limits" if en else "适用边界"}</strong> · {esc(x["limit"])}</p>'
                      f'<p><strong>{"Published account" if en else "公开案例"}</strong> · {esc(x["story"])} {ref("caseName","caseURL")}</p>'
                      f'<blockquote>{esc(x["ask"])}</blockquote><p><small>{"Checked" if en else "核对日期"} {x["checked"]}</small></p>')
    if not blocks:
        blocks.append('<p><small>'+('Editorial prompt. No source and account pair yet.' if en else '编辑提醒，暂未配对收录依据和公开案例。')+'</small></p>')
    return ''.join(blocks)

def library(windows,write,web,en=False):
    titles={w['id']:w['title'] for w in windows}
    n,m=count()
    lib=records(en)
    research,guide,rule,notice=[sum(x['group']==k for x in lib) for k in ('research','guidance','law','dates')]
    if en:
        heading='Evidence and real stories'
        root='../README.en.md'
        switch='../evidence.md'
        menu=[f'# {heading}',f'[Home]({root}) · [中文]({switch}) · [Search these pairs]({web}#evidence)',
             f'**{n} pairs cover all {m} topics.** Sources include {research} studies or reviews, {guide} guidance documents, {rule} laws or regulations and {notice} notices for past cycles.',
             'Start with a decision. Read what was actually measured and where the evidence stops. Then meet someone who had to choose. The people in the stories are usually different from the study participants.',
             'Ages are editorial prompts. A study population does not set a personal deadline. A posted deadline applies to that cycle and place. Check the current notice. Seek qualified advice for individual health, financial or legal decisions.',
             'We summarize public accounts and link to the originals. Some come from service providers. A single account cannot establish cause or predict your outcome. These are separate from the 45 fictional examples and voluntary GitHub posts.',
             '[Flag a source or suggest a correction](https://github.com/pkuhanchao-lgtm/LifeWindows/issues/new?template=08-fix.yml) · Include the E number and a public source. Keep private records and details of children out of public posts.']
    else:
        heading='查依据，读亲历'
        root='README.md'
        switch='en/evidence.md'
        menu=[f'# {heading}',f'[首页]({root}) · [English]({switch}) · [按关键词筛选]({web}#evidence)',
             f'**{n} 组对照，覆盖全部 {m} 个窗口。** 其中研究 {research} 组、专业指引 {guide} 组、法律法规 {rule} 组、特定批次的公告 {notice} 组。',
             '先看研究实际测量了什么、结论到哪里为止，再读有人在怎样的条件下作了选择。案例与研究取自不同来源。',
             '年龄区间只作编辑提醒。研究纳入的年龄不代表个人的行动期限。具体报名、办理时间请按当地当期公告核实。涉及个人医疗、财务、法律决定，请咨询专业人士。',
             '案例根据公开的本人自述、访谈或机构记录转述，并链接到原文。部分由服务提供方发表。一个人的经历不能证明因果，也无法预测你的结果。这里与 45 篇虚构示范、GitHub 读者投稿分开。',
             '[指出资料问题或补充来源](https://github.com/pkuhanchao-lgtm/LifeWindows/issues/new?template=08-fix.yml) · 请写 E 编号及公开出处，勿公开病历、孩子信息和私人记录。']
    menu += ['<a id="index"></a>', '## '+('Contents' if en else '按问题读'),
             '\n'.join(f"- [{x['id']} · {x['title']}](#{x['id'].lower()})　{x['kind']}" for x in lib)]
    for x in lib:
        label='Published account' if en else '公开案例'
        checked='Checked' if en else '核对日期'
        limits='Limits' if en else '适用边界'
        links=' · '.join(f"[{k} {titles[k]}]({web}#{k})" for k in x['windows'])
        menu += ['---',f'<a id="{x["id"].lower()}"></a>',f"## {x['id']}　{x['title']}",links,
                 f"**{x['kind']}**　{x['finding']} [{x['sourceName']}]({x['sourceURL']})",
                 f"**{limits}**　{x['limit']}",
                 f"**{label}**　{x['story']} [{x['caseName']}]({x['caseURL']})",f"> {x['ask']}",
                 f"{checked} {x['checked']} · [{'Share a decision' if en else '写我的选择'}]({web}#write/{x['windows'][0]}/2) · [{'View pair' if en else '对照阅读'}]({web}#evidence/{x['id']}) · [{'中文' if en else 'English'}]({switch}#{x['id'].lower()}) · [{'Back to contents' if en else '回目录'}](#index)"]
    write(('en/' if en else '')+'evidence.md','\n\n'.join(menu)+'\n')
