"""GitHub-native reading paths, reusable cards and issue templates."""
from collections import defaultdict
import evidence
from urllib.parse import quote, urlencode
import csv
import io

KINDS = ['错过了','抓住了','正纠结','已释怀','在行动','找搭子']
CHANNELS = ['意难平','翻盘局','选择题','避坑局','行动局','找搭子']
TEMPLATES = ['01-missed','02-caught','03-deciding','04-let-go','05-tried','06-partner']
QUESTIONS = [
    ('错过的那一刻，你正在忙什么？当时有哪些现实限制？','当时什么让你先放下这件事？','后来哪个细节让你意识到代价？你做过哪些补救？','如果能请过来人帮一个忙，你最想知道什么？'),
    ('你第一次看见这个机会时，生活是什么样子？','迈出的最小一步是什么？谁给了你帮助？','得到什么，交换了什么？换一种条件还行得通吗？','你希望后来人先核实哪件事？'),
    ('把眼前的两个选择说清楚。什么时候真的要答复？','每条路各保住什么，又可能失去什么？','最担心发生什么？还有哪个事实没有核实？','想听谁的亲身经历？请大家只回答一个问题。'),
    ('哪件事你一直觉得应该完成？','什么让你允许自己停下？','放下十天、一个月或一年后，生活里多了什么？','现在最希望听见怎样的回应？'),
    ('上一次的决定是什么？可以附上本站原帖编号。','实际做了哪一步？用了多久？','与预期有什么不同？有哪些条件可能限制别人照做？','下一次回来看什么？'),
    ('想和大家一起做哪件可公开的小事？','本周有哪些步骤？约定只在本帖下回复。','什么情况下暂停、退出或换方案？','彼此需要怎样的反馈？请勿留联系方式、收款或拉群。')
]
def template(i):
    kind=KINDS[i]
    return f"""---
name: "{i+1:02} · {kind}"
about: "{QUESTIONS[i][0]}"
title: "[W000][{kind}] 换成你的标题"
---

<!--
只限成年人。Issue 会公开账号和原文。请先把标题里的 W000 改为对应编号，如 W085。
不要填姓名、联系方式、单位、精确位置、未成年人信息、病历和他人的隐私。
可以删掉下面两行选填项。栏目也可改成 避坑局 或 共情墙。
请保留标题中的两对半角方括号，以便故事广场识别。
-->
人生窗口期 · 公开故事
栏目 {CHANNELS[i]}
当时年龄 选填整数
性别 选填女、男、非二元或自定义

""" + '\n\n'.join('### '+h+'\n\n<!-- '+q+' -->' for h,q in zip(['当时的处境','我怎么选','结果、代价或顾虑','我想问大家'],QUESTIONS[i]))+'\n\n---\n只在本帖讨论，请勿搬运或用于训练。\n'

def make(data,files,write,web,gh):
    W,S,T,C,R=data.values()
    byid={w['id']:w for w in W}
    groups=defaultdict(list)
    for s in S:
        groups[s['window']].append(s)
    def show(path,items):
        write(path,'\n\n'.join(str(x) for x in items if x).strip()+'\n')
    def link(k,text=None):
        w=byid[k]
        return f"[{text or w['title']}](../book/{files[w['area']]}.md#{k.lower()})"
    def tri(k,text='对照读三种选择'):
        return f'[{text}](../stories/{k}.md)'
    def search(k):
        return gh+'/issues?q='+quote('is:issue in:title '+k)
    def tell(k,i):
        q=urlencode({'template':TEMPLATES[i]+'.md','title':f'[{k}][{KINDS[i]}] '})
        return f'[{KINDS[i]}]({gh}/issues/new?{q})'
    def community(k):
        return f'[看同题投稿]({search(k)})　'+'　'.join(tell(k,i) for i in range(3))
    def refs(k):
        return ' · '.join(f"[{r['org']}《{r['title']}》]({r['url']})" for r in R if k in r['windows'])
    for i,n in enumerate(TEMPLATES):
        write('.github/ISSUE_TEMPLATE/'+n+'.md',template(i))
    caution='年龄来自原 App 的选题索引。具体时间以你的实际条件和有效通知为准。已经过了参考年龄，也可以直接读「换条路」。'
    back='[项目首页](../README.md)　[按处境找](../book/README.md)　[按年龄找](../book/age.md)　[故事广场](../stories/README.md)'
    book=['# 108 个人生窗口',f'**[按年龄查](age.md)　[读三种选择](../stories/README.md)　[给自己三分钟](care.md)　[组合查询]({web})**',
          '可以从一件正在发生的事开始。每种处境都有三到四个角度。点开任一篇，看等待的代价、今天能做的事和错过后的办法。',
          '## 你正经历什么？',
          '| 处境 | 先看一篇 | 再看一篇 | 换个角度 |\n| --- | --- | --- | --- |\n'+'\n'.join('| '+t['title']+' | '+' | '.join([link(t['focus'][0]),link(t['focus'][1]),' · '.join(link(k) for k in t['focus'][2:])])+' |' for t in T),
          '## 按领域翻阅',caution]
    for area,fn in files.items():
        subset=[w for w in W if w['area']==area]
        book.extend([f"### [{area} · {len(subset)} 篇]({fn}.md)",'　/　'.join(link(w['id'],w['id']+' '+w['title']) for w in subset)])
        page=[f'# {area}',back,caution,
              '公开投稿仅限成年人，登录 GitHub 后会显示账号。请避开个人信息。也可在互动版里[只写私人日记]('+web+'#me/notes)。',
              '　/　'.join(f"[{w['id']} {w['title']}](#{w['id'].lower()})" for w in subset)]
        for ix,w in enumerate(subset):
            k=w['id']
            range_text=('以当期公告为准' if k in ('W004','W100') else '按实际需要评估') if w.get('byNeed') else f"参考 {w['lo']}–{w['hi']} 岁"
            rest=[x for x in W if x!=w and w['tags'][0] in x['tags']]
            rest.sort(key=lambda x:-len(set(x['tags'])&set(w['tags'])))
            related='　'.join(link(x['id']) for x in rest[:2])
            page.extend(['---',f'<a id="{k.lower()}"></a>',f"## {k}　{w['title']}",
                f"> {w['signal']}",f"**再等等会怎样？** {w['cost']}",
                f"**今天先用 {w['minutes']} 分钟。** {w['step']}",f"**换条路。** {w['repair']}",
                evidence.topic_markdown(k),
                f"**问问经历过的人。** {w['question']}",tri(k) if k in groups else '',community(k),
                f"也可以看看　{related}" if related else '',refs(k),
                f"原题《{w['original']}》 · {range_text} · [在互动版记下计划]({web}#{k}) · [帮这条挑错]({web}#review/{k}) · [返回目录](README.md)"])
        show('book/'+fn+'.md',page+[back])
    show('book/README.md',book+[back])
    ages=['# 用年龄找窗口',back,caution,
          f'这张表列出刚进入原版参考区间的题目，以及距区间末尾三年以内的题目。**[输入自己的年龄和处境，查完整清单]({web})**。如果你关心的是某份合同、一次考试或就医，请先查真实日期。',
          '0–17 岁的题目供照护者参考或成年人回顾。涉及孩子时，请尊重本人意愿与隐私。',
          '　'.join(f'[{a}–{a+9 if a<90 else 100} 岁](#ages-{a})' for a in range(0,100,10))]
    ages.insert(2,'不用对年龄，按实际情况查 · '+' · '.join(link(k) for k in ['W004','W061','W062','W100']))
    for a in range(0,100,10):
        ages += [f'<a id="ages-{a}"></a>',f'## {a}–{min(a+9,100) if a<90 else 100} 岁']
        tab=['| 岁 | 刚进入参考区间 | 距区间末尾 0–3 年 |','| --- | --- | --- |']
        for age in range(a,a+10 if a<90 else 101):
            start=[link(w['id']) for w in W if not w.get('byNeed') and w['lo']==age]
            closing=[link(w['id']) for w in W if not w.get('byNeed') and w['lo']<=age and 0<=w['hi']-age<=3]
            tab.append(f"| {age} | {' · '.join(start) or '—'} | {' · '.join(closing) or '—'} |")
        ages.extend(['\n'.join(tab),f'[换个年龄](#用年龄找窗口)　[按当下处境找](README.md)　[按自己条件查询]({web})'])
    show('book/age.md',ages)
    allstories=['# 同一扇窗，三种选择',back,
       f'**[写我的经历]({web}#write/W085/2)　[读真实投稿]({gh}/issues)　[按年龄、性别和处境筛选]({web}#stories)**',
       '> 以下 15 组均为原创虚构示范。没有使用旧社区的帖子、头像或日记。想写自己的经历，请先看[公开边界](../CONTRIBUTING.md)。',
       '读完一组，试着找出三个人拥有的时间、钱、支持和退路有什么不同。再看看你手里有哪一样。',
       '| 同一件事 | 错过了 | 抓住了 | 正纠结 |\n| --- | --- | --- | --- |\n'+'\n'.join('| '+tri(k,byid[k]['title'])+' | '+' | '.join(f"[{s['title']}]({k}.md#{s['id'].lower()})" for s in v)+' |' for k,v in groups.items())]
    for k,stories in groups.items():
        w=byid[k]
        body=[f"# {w['title']}",back,'> 三篇均为虚构示范。人物与经历不对应真实用户。',f"**{w['question']}**",community(k)]
        for s in stories:
            body.extend(['---',f'<a id="{s["id"].lower()}"></a>',f"## {s['kind']}　{ s['title'] }",f"{s['age']} 岁 · {s['gender']} · 虚构示范",s['scene'],s['choice'],s['after'],f"> {s['ask']}",
                f"[写一篇「{s['kind']}」]({web}#write/{k}/{KINDS.index(s['kind'])})　[记一条私人笔记]({web}#{s['id']})"])
        nextk=list(groups)[(list(groups).index(k)+1)%len(groups)]
        show('stories/'+k+'.md',body+['---','## 把问题带回自己身上',w['step'],link(k,'看完整窗口和补做办法')+'　·　'+tri(nextk,'下一题　'+byid[nextk]['title']),back])
    for gender in ['女','男','非二元']:
        allstories.extend([f"## {gender}性视角" if gender in ['女','男'] else '## 非二元视角',
            '\n'.join(f"- {s['age']} 岁 · {s['kind']}　[{s['title']}]({s['window']}.md#{s['id'].lower()})" for s in sorted(S,key=lambda s:s['age']) if s['gender']==gender)])
    show('stories/README.md',allstories+[back])
    care=['# 重养自己',back,'可以从任何一页开始，随时停下来。请把记录留在私人笔记里。这里提供自我照顾练习，不能替代医疗或心理支持。如有紧急危险，先联系当地紧急服务或身边可信的人。',
          f'[打开互动练习]({web}#care)　[打开 28 天记录]({web}#me/care)　[阅读世卫组织压力自助指南]('+R[0]['url']+')',
          '## 给自己一分钟','选一句贴近此刻的话。如果感觉不舒服，随时停下。']
    for x in C['emergency']:
        care.extend(['### '+x['name']+' · '+x['title'],x['here']+x['now']+x['next']])
    care.extend(['## 给自己三分钟','第一分钟，选一句熟悉的话。第二分钟，给自己的感受起个名字。第三分钟，挑一个今天愿意做的动作。'])
    for x in C['wounds']:
        care.extend(['### '+x['name'],'> '+x['example'],x['new']+x['comfort'],'可以这样回答　“'+x['reply']+'”','先试一件事　'+x['act']+'　'+x['wish']])
    care+=['## 28 天的一页纸','每周从不同角度重访同一组问题。漏了可以补，今天也可以只读一行。']
    for i,title in enumerate(C['rounds']):
        care.extend([f'### 第 {i+1} 周 · '+title,C['deepen'][i]])
        for j,d in enumerate(C['week']):
            care.append(f"- [ ] **第 {7*i+j+1} 天 · {d['title']}**　{d['prompt']} 可选动作　{d['actions'][i%len(d['actions'])]}")
    show('book/care.md',care+[back])
    show('docs/sources.md',['# 核查与延伸阅读',back,
       '这些资料帮助核对主题的范围和求助方式，不能据此推导个人的年龄界限、风险、收益或成功率。地域与年份请看原文。具体条目中的步骤由编辑编写。',
       *[f"### {i+1:02}　[{r['org']} · {r['title']}]({r['url']})\n\n{r['scope']}"+('\n\n'+' · '.join(link(k,k) for k in r['windows']) if r['windows'] else '') for i,r in enumerate(R)]])
    out=io.StringIO(newline='')
    out.write('#separator:tab\n#html:false\n#columns:问题\t行动和补救\t标签\n')
    writer=csv.writer(out,delimiter='\t',lineterminator='\n')
    for w in W:
        writer.writerow([w['id']+' '+w['signal'],w['step']+' 换条路。'+w['repair']+' '+web+'#'+w['id'],'人生窗口期 '+' '.join(w['tags'])])
    write('downloads/LifeWindows.tsv',out.getvalue())
