"""Generate GitHub reading paths and the tab-separated English study deck."""
import csv
import io
from collections import defaultdict
import evidence
from urllib.parse import quote

CATEGORIES=['Learning and skills','Work and careers','Money and housing','Health and everyday habits','Relationships and family']
KINDS=['Missed it','Went for it','Still deciding','Let go','Trying it','Find a buddy']
def section_names(items,files):
    areas=list(dict.fromkeys(w['area'] for w in items))
    assert len(areas)==len(CATEGORIES)==len(files)
    return {key:(f,title) for key,f,title in zip(areas,files.values(),CATEGORIES)}

def make(data,files,write,web,gh):
    W,S,T,C,R=data.values()
    byid={w['id']:w for w in W}
    sections=section_names(W,files)
    groups=defaultdict(list)
    for s in S:
        groups[s['window']].append(s)
    def md(path,items):
        write('en/'+path,'\n\n'.join(item for item in items if item).strip()+'\n')
    def link(k,label='',folder='../book/'):
        w=byid[k]
        return f"[{label or w['title']}]({folder}{sections[w['area']][0]}.md#{k.lower()})"
    def show(k,tag='Compare three stories'):
        return f'[{tag}](../stories/{k}.md)'
    def replies(k):
        q=quote('is:issue in:title '+k)
        return f'[Public posts]({gh}/issues?q={q}) · '+ ' · '.join(f'[{name}]({web}#write/{k}/{i})' for i,name in enumerate(KINDS[:3]))
    top='[Is Now the Right Time?](../../README.en.md) · [Situations](../book/README.md) · [Ages](../book/age.md) · [Stories](../stories/README.md)'
    caveat='Age ranges are editorial suggestions. Check real dates and eligibility for yourself. You can try the alternative at any age.'
    privacy='Adults can post on GitHub. Your username and your words will be public. Omit identifying details. [Posting and privacy](../participate.md)'
    index=['# A guide to 108 life decisions',top,
           f'[Find my next steps]({web}) · [Take the quiz]({web}#quiz) · [Take a moment for yourself](care.md) · [简体中文](../../book/README.md)',
           'Choose one thing that is happening today. Open any topic to consider the cost of waiting, a small first step and a way back if the moment has passed.',
           '## What’s going on in your life?',
           '| Situation | Start here | Also consider |\n| --- | --- | --- |\n'+'\n'.join('| '+t['title']+' | '+link(t['focus'][0])+' | '+' · '.join(link(k) for k in t['focus'][1:])+' |' for t in T),
           '## All five sections',caveat]
    for area,(fn,title) in sections.items():
        subset=[w for w in W if w['area']==area]
        index+=[f'### [{title} · {len(subset)} topics]({fn}.md)','\n'.join('- '+link(w['id'],w['id']+' '+w['title']) for w in subset)]
        page=['# '+title,top,caveat,privacy,
              '\n'.join(f"- [{w['id']} {w['title']}](#{w['id'].lower()})" for w in subset)]
        for w in subset:
            k=w['id']
            range_text=('Check the current notice' if k in ('W004','W100') else 'Based on need') if w.get('byNeed') else f"Suggested ages {w['lo']}–{w['hi']}"
            related=[x for x in W if x!=w and w['tags'][0] in x['tags']]
            related.sort(key=lambda x:-len(set(w['tags']) & set(x['tags'])))
            refs=[f"[{r['org']} · {r['title']}]({r['url']})" for r in R if k in r['windows']]
            page+=['---',f'<a id="{k.lower()}"></a>',f"## {k} · {w['title']}",f"> {w['signal']}",
                  f"**What could waiting cost?** {w['cost']}",
                  f"**Try this in {w['minutes']} minutes.** {w['step']}",
                  f"**Another way forward.** {w['repair']}",
                  evidence.topic_markdown(k,True),
                  f"**A question for readers.** {w['question']}",
                  show(k,'Read three fictional accounts') if k in groups else '',replies(k),
                  'Related reading · '+' · '.join(link(x['id']) for x in related[:2]) if related else '',
                  'Further reading · '+' · '.join(refs) if refs else '',
                  f"Original topic “{w['original']}” · {range_text} · [Plan my next step]({web}#{k}) · [Suggest an edit]({web}#review/{k}) · [中文](../../book/{fn}.md#{k.lower()})"]
        md('book/'+fn+'.md',page+[top])
    md('book/README.md',index+[top])
    ages=['# Browse by age',top,caveat,
          f'Find topics that enter the index at your age, or reach the end of their range within three years. [See topics throughout the full range]({web}). The entries for ages below 18 are for caregivers and adults looking back.',
          ' · '.join(f'[{a}–{a+9 if a<90 else 100}](#ages-{a})' for a in range(0,100,10))]
    ages.insert(2,'Check the situation at any age · '+' · '.join(link(k) for k in ['W004','W061','W062','W100']))
    for a in range(0,100,10):
        ages+=[f'<a id="ages-{a}"></a>',f'## Ages {a}–{a+9 if a<90 else 100}']
        rows=['| Age | Entering range | Within three years of the end |','| --- | --- | --- |']
        for age in range(a,a+10 if a<90 else 101):
            start=[link(w['id']) for w in W if not w.get('byNeed') and w['lo']==age]
            near=[link(w['id']) for w in W if not w.get('byNeed') and w['lo']<=age and 0<=w['hi']-age<=3]
            rows.append(f"| {age} | {' · '.join(start) or '—'} | {' · '.join(near) or '—'} |")
        ages+=['\n'.join(rows),f'[Choose another age](#browse-by-age) · [Browse by situation](README.md) · [Personalize]({web})']
    md('book/age.md',ages)
    story_index=['# One decision, three stories',top,
        f'[Write your story]({web}#write/W085/2) · [Public posts]({gh}/issues) · [Filter by age, gender and situation]({web}#stories) · [简体中文](../../stories/README.md)',
        '> All 45 stories below are fiction. They illustrate how time, money, help and the option of changing course can shape the same choice. We did not use private journals or earlier community posts.',
        privacy,'| Decision | Missed it | Went for it | Still deciding |\n| --- | --- | --- | --- |\n'+'\n'.join('| '+show(k,byid[k]['title'])+' | '+' | '.join(f"[{s['title']}]({k}.md#{s['id'].lower()})" for s in group)+' |' for k,group in groups.items())]
    for n,(k,group) in enumerate(groups.items()):
        w=byid[k]
        assert [s['kind'] for s in group]==KINDS[:3]
        page=['# '+w['title'],top,'> Three fictional accounts. The characters and events are invented.',f"**{w['question']}**",replies(k),privacy]
        for i,s in enumerate(group):
            sid=s['id'].lower()
            page+=['---',f'<a id="{sid}"></a>',f"## {s['kind']} · {s['title']}",f"Age {s['age']} · {s['gender']} · Fictional example",
                   s['scene'],s['choice'],s['after'],f"> {s['ask']}",
                   f"[Write about a similar experience]({web}#write/{k}/{i}) · [Reflect privately]({web}#{s['id']}) · [中文](../../stories/{k}.md#{sid})"]
        nxt=list(groups)[(n+1)%len(groups)]
        md('stories/'+k+'.md',page+['---','## One thing to try',w['step'],link(k,'Read the full guide')+' · '+show(nxt,'Next decision · '+byid[nxt]['title']),top])
    for gender in ['Woman','Man','Nonbinary']:
        stories=[s for s in S if s['gender']==gender]
        if stories:
            story_index+=['## '+{'Woman':'Women','Man':'Men','Nonbinary':'Nonbinary people'}[gender],
                '\n'.join(f"- Age {s['age']} · {s['kind']} · [{s['title']}]({s['window']}.md#{s['id'].lower()})" for s in sorted(stories,key=lambda s:s['age']))]
    md('stories/README.md',story_index+[top])
    care=['# A moment for yourself',top,
          'You can start anywhere, skip a prompt or stop at any time. Keep these answers private. Consult a qualified professional for health concerns. If you are in danger, contact local emergency services or a trusted person nearby.',
          f"[Open the exercises]({web}#care) · [My self-care log]({web}#me/care) · [WHO guide to stress]({R[0]['url']})",
          '## One minute','Choose a feeling that comes close. If a suggestion feels uncomfortable, stop.']
    for x in C['emergency']:
        care+=['### '+x['name']+' · '+x['title'],' '.join(x[k] for k in ('here','now','next'))]
    care+=['## Three minutes','First, pick a phrase you recognize. Next, name the feeling. Finally, choose one small action.']
    for x in C['wounds']:
        care+=['### '+x['name'],'> '+x['example'],x['new']+' '+x['comfort'],'A possible reply · “'+x['reply']+'”',x['act']+' '+x['wish']]
    care+=['## A 28-day notebook','Try the same seven prompts from four different angles. You can skip days.']
    for i,r in enumerate(C['rounds']):
        care+=[f'### Week {i+1} · {r}',C['deepen'][i]]
        for j,d in enumerate(C['week']):
            care.append(f"- [ ] **Day {7*i+j+1} · {d['title']}** {d['prompt']} {d['actions'][i%len(d['actions'])]}")
    md('book/care.md',care+[top])
    md('sources.md',['# Sources and further reading','[English home](../README.en.md) · [Topics](book/README.md) · [How the guide works](method.md)',
        'These sources provide background, support options or examples of local rules. They do not validate the age ranges, estimate your odds or establish a deadline for you. Check the publication date and region. Suggested actions are editorial.',
        *[f"### {i+1:02} · [{r['org']} · {r['title']}]({r['url']})\n\n{r['scope']}"+('\n\n'+' · '.join(link(k,k,'book/') for k in r['windows']) if r['windows'] else '') for i,r in enumerate(R)]])
    out=io.StringIO(newline='')
    out.write('#separator:tab\n#html:false\n#columns:Question\tStep and alternative\tTags\n')
    writer=csv.writer(out,delimiter='\t',lineterminator='\n')
    for w in W:
        writer.writerow([w['id']+' '+w['signal'],w['step']+' Another option. '+w['repair']+' '+web+'#'+w['id'],'RightTime '+' '.join(w['tags'])])
    write('downloads/LifeWindows-en.tsv',out.getvalue())
