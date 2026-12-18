"""English EPUB chapters. Packaging, table of contents and file checks are shared."""
from collections import defaultdict
import evidence
from html import escape as esc
from english import meta
from english_readers import section_names

def chapters(data,files,entry,link,web,gh,toc):
    W,S,T,C,R=data.values()
    sections=section_names(W,files)
    byid={w['id']:w for w in W}
    titles=meta['title']
    def to(k):
        w=byid[k]
        return link('b'+sections[w['area']][0]+'.xhtml#'+k,w['title'])
    def links(*items):
        return '<p>'+' · '.join(items)+'</p>'
    entry('start',titles,
          '<img alt="Two paths to the sea viewed through a window" src="cover.jpg"/><h1>'+esc(titles)+'</h1><p>'+esc(meta['subtitle'])+'</p>'
          '<p>Start with one decision and ask what a week of waiting might cost. Choose the smallest step that will help you learn something.</p>'
          '<p>All 45 stories are fictional examples. Age ranges are editorial suggestions from the original iPhone guide. Check real deadlines and eligibility separately.</p>'+
          links(link('nav.xhtml','Contents'),link('situation.xhtml','Find my situation'),link(web,'Interactive guide')))
    entry('situation','22 situations','<h1>What’s going on in your life?</h1>'+''.join('<h2>'+esc(t['title'])+'</h2>'+links(*(to(k) for k in t['focus'])) for t in T))
    stories=defaultdict(list)
    for s in S:
        stories[s['window']].append(s)
    for area,(fn,name) in sections.items():
        subset=[w for w in W if w['area']==area]
        sub=[(w['id'],w['id']+' · '+w['title']) for w in subset]
        body=['<h1>'+esc(name)+'</h1><ul>'+''.join('<li>'+link('#'+k,b)+'</li>' for k,b in sub)+'</ul>']
        for w in subset:
            k=w['id']
            range_text=('Check the current notice' if k in ('W004','W100') else 'Based on need') if w.get('byNeed') else f'Suggested ages {w["lo"]}–{w["hi"]}'
            body.append(f'<section id="{k}"><h2>{k} · {esc(w["title"])}</h2><p><small>Original topic “{esc(w["original"])}” · {range_text}</small></p><blockquote>{esc(w["signal"])}</blockquote>')
            for label,field in [('What could waiting cost?','cost'),(f'Try this in {w["minutes"]} minutes','step'),('Another way forward','repair'),('A question for readers','question')]:
                body.append(f'<h3>{label}</h3><p>{esc(w[field])}</p>')
            body.append(evidence.epub(k,True))
            if k in stories:
                body.append(links(link('s'+k+'.xhtml','Three fictional accounts')))
            refs=[link('sources.xhtml#r'+str(i),r['title']) for i,r in enumerate(R) if k in r['windows']]
            body.append(links(link(web+'#'+k,'Plan my next step'),link(web+'#stories/'+k,'Reader posts'),link(web+'#review/'+k,'Suggest an edit'),link('situation.xhtml','Back to situations'),*refs)+'</section>')
        entry('b'+fn,name,''.join(body),sub)
    for k,subset in stories.items():
        name=byid[k]['title']
        body=['<h1>'+esc(name)+'</h1><p>One decision, three fictional accounts.</p>']
        for s in subset:
            body.append('<h2 id="'+s['id']+'">'+s['kind']+' · '+esc(s['title'])+'</h2><p><small>Age '+str(s['age'])+' · '+s['gender']+' · Fictional example</small></p>')
            body.extend('<p>'+esc(s[f])+'</p>' for f in ('scene','choice','after'))
            body.append('<blockquote>'+esc(s['ask'])+'</blockquote>')
        body.append(links(to(k),link(web+'#stories/'+k,'Reader posts'),link(web+'#write/'+k+'/2','Tell your story')))
        entry('s'+k,'Three stories · '+name,''.join(body))
    body=['<h1>Take a moment for yourself</h1><p>Keep your responses private. Stop if you feel uncomfortable. Seek professional support if needed. In immediate danger, contact local emergency services or a trusted person nearby.</p>']
    for x in C['emergency']:
        body.append('<h2>'+esc(x['name'])+'</h2><p>'+esc(' '.join(x[f] for f in ('here','now','next')))+'</p>')
    for x in C['wounds']:
        body.append('<h2>'+esc(x['name'])+'</h2><blockquote>'+esc(x['example'])+'</blockquote><p>'+esc(x['new']+' '+x['comfort'])+'</p><p>One possible reply · “'+esc(x['reply'])+'”</p><p>'+esc(x['act']+' '+x['wish'])+'</p>')
    for i,r in enumerate(C['rounds']):
        body.append(f'<section id="week{i}"><h2>Week {i+1} · {esc(r)}</h2><p>{esc(C["deepen"][i])}</p>')
        for j,x in enumerate(C['week']):
            body.append(f'<h3>Day {i*7+j+1} · {esc(x["title"])}</h3><p>{esc(x["prompt"])}</p><p>{esc(x["actions"][i%len(x["actions"])])}</p>')
        body.append('</section>')
    entry('care','Self-care and the 28-day notebook',''.join(body),[('week'+str(i),x) for i,x in enumerate(C['rounds'])])
    entry('sources','Sources and further reading','<h1>Sources and further reading</h1><p>Use these for context. They cannot establish your personal deadlines or validate the editorial age ranges. Check local rules and speak to qualified professionals about personal health, financial and legal questions.</p>'+''.join(f'<h2 id="r{i}">'+link(r['url'],r['org']+' · '+r['title'])+'</h2><p>'+esc(r['scope'])+'</p>' for i,r in enumerate(R)))
    entry('community','What happened next?','<h1>What happened next?</h1><p>Where were you when you had to choose? What did you give up, gain or still wonder about? Ask one specific question. Come back in a month to say what changed.</p><p>Public sharing is for adults. GitHub shows your username and words. Remove identifying details. Keep private notes separate.</p>'+links(link(gh+'/blob/main/en/participate.md','Participation guide'),link(web+'#stories','Stories'),link(web+'transfer.html','Three questions for a manager'),link(gh+'/issues/4','Feedback'),link(gh+'/discussions/3','Vote')))
    entry('nav','Contents','<nav epub:type="toc" id="toc"><h1>Contents</h1><ol>'+''.join(toc)+'</ol></nav>')
