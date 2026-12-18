"""Build the linked, printable Chinese guide. Provide two static Noto Sans SC TrueType faces."""
from __future__ import annotations
import argparse
import evidence
from collections import defaultdict
from pathlib import Path
import os
os.environ.setdefault('SOURCE_DATE_EPOCH','1797523200')

from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics import renderPDF
from reportlab.graphics.shapes import Drawing

from build import W, S, C, R, T, ROOT, WEB, GH, files, byid

ap=argparse.ArgumentParser()
ap.add_argument('--body',required=True,help='Noto Sans SC 420, static TTF')
ap.add_argument('--bold',required=True,help='Noto Sans SC 700, static TTF')
args=ap.parse_args()
for family,file in [('N',args.body),('B',args.bold)]:
    pdfmetrics.registerFont(TTFont(family,str(Path(file).resolve())))
width,height=A4
out=ROOT/'downloads/LifeWindows.pdf'
p=canvas.Canvas(str(out),pagesize=A4,pageCompression=1,invariant=1)
p.setCreator('Life Windows')
p.setTitle('人生窗口期 · 108 个选择与 45 篇同题故事')
p.setAuthor('人生窗口期项目')
p.setSubject('眼下什么值得先做？读三种不同的选择，给自己的那一种留下一页。')
ink='#103E3A'
slate='#314B48'
muted='#4D635F'
rust='#AC4428'
jade='#137568'
ochre='#845E20'
cream='#FAF4E6'
mint='#E8F3EE'
linecol='#CCDBD5'
white='#FFFFFF'
edge=40
right=width-edge
span=right-edge
W_BY_GROUP={area:[w for w in W if w['area']==area] for area in files}
groups=defaultdict(list)
for s in S:
    groups[s['window']].append(s)
pages={}
n=5
for area,ws in W_BY_GROUP.items():
    pages[area]=n
    for i,w in enumerate(ws):
        pages[w['id']]=n+i//2
    n+=(len(ws)+1)//2
story_start=n
for k in groups:
    pages['s'+k]=n
    n+=1
care_start=n
sheet_start=n+4
ref_start=sheet_start+2
total=ref_start+1
def measure(t,size,font='N'):
    return pdfmetrics.stringWidth(str(t),font,size)
def text(x,y,t,size=11,color=ink,font='N',align='left',limit=None):
    t=str(t)
    l=measure(t,size,font)
    if limit and l>limit:
        raise ValueError((p.getPageNumber(),t,l,limit))
    if align=='right':x-=l
    if align=='center':x-=l/2
    assert x>=-0.1 and x+l<=width+0.1 and 0<y<height, (p.getPageNumber(),t,x,l,y)
    p.setFillColor(HexColor(color))
    p.setFont(font,size)
    p.drawString(x,height-y,t)
def line(x,y,x2,y2,color=linecol,thickness=.65):
    p.setStrokeColor(HexColor(color));p.setLineWidth(thickness)
    p.line(x,height-y,x2,height-y2)
def box(x,y,w,h,c,r=0):
    p.setFillColor(HexColor(c))
    p.roundRect(x,height-y-h,w,h,r,fill=1,stroke=0)
def fitted(t,maxwidth,size=13,font='B'):
    return min(size,maxwidth/max(.001,measure(t,1,font)))
def wrap(t,maxwidth,size=12,font='N'):
    end='，。；？！、：…》”’」』）】％%.,!?'
    start='“《（【‘「『'
    result=[]
    for s in t.split('\n'):
        while s:
            k=0
            while k<len(s) and measure(s[:k+1],size,font)<=maxwidth:
                k+=1
            if k==0:raise ValueError('Paragraph too narrow')
            if k<len(s):
                while k>2 and (s[k] in end or s[k-1] in start):k-=1
                if len(s)-k==1 and k>3:k-=2
            result.append(s[:k].rstrip())
            s=s[k:].lstrip()
    return result
def para(x,y,t,mw=span,size=12,lh=20,color=slate,font='N'):
    for st in wrap(t,mw,size,font):
        text(x,y,st,size,color,font,limit=mw+.05)
        y+=lh
    return y
def hot(x,y,w,h,key):
    rect=(x,height-y-h,x+w,height-y)
    if key.startswith('https://'):p.linkURL(key,rect,relative=0,thickness=0)
    else:p.linkRect('',key,rect,relative=0,thickness=0)
def button(x,y,label,key,size=10,color=jade,font='B'):
    text(x,y,label,size,color,font)
    a=measure(label,size,font)
    hot(x-1,y-size-3,a+3,size+8,key)
    return x+a+15
def bookmark(key,title=None):
    p.bookmarkPage(key)
    if title:p.addOutlineEntry(title,key,level=0)
def head(key,cap,title=None):
    bookmark(key,title)
    text(edge,39,'人生窗口期',14,ink,'B')
    line(edge+85,27,edge+85,41)
    text(edge+98,39,cap,10,muted)
    text(right,39,'LIFE WINDOWS    /    01',9,jade,'B','right')
    line(edge,54,right,54)
def foot():
    line(edge,790,right,790)
    button(edge,811,'回到目录','menu',9)
    button(edge+72,811,'按处境找','situation',9)
    button(edge+144,811,'同题故事','stories',9)
    text(right,811,f'{p.getPageNumber():02}    /    {total:02}',9,muted,'B','right')
    p.showPage()
def qr(x,y,url,size):
    q=QrCodeWidget(url,barLevel='M',barBorder=4,barFillColor=HexColor(ink))
    l,b,r,t=q.getBounds()
    g=Drawing(size,size,transform=[size/(r-l),0,0,size/(t-b),0,0])
    g.add(q);renderPDF.draw(g,p,x,height-y-size)
    hot(x,y,size,size,url)
def section(y,tag,title,desc):
    text(edge,y,tag,11,rust,'B')
    text(edge,y+37,title,24,ink,'B')
    return para(edge,y+65,desc,span,11.5,18,muted)
def lines(y,n=3,step=25):
    for k in range(n):line(edge,y+k*step,right,y+k*step,'#A6BBB4',.55)
    return y+step*n
def check(num):
    assert p.getPageNumber()==num,(num,p.getPageNumber())

# Cover
bookmark('cover','人生窗口期')
box(0,0,width,height,cream)
p.drawImage(str(ROOT/'assets/cover.jpg'),0,height-width/2,width,width/2)
text(edge,355,'现在，什么值得先做？',30,ink,'B')
text(edge,395,'108 个窗口    /    22 种处境    /    45 篇同题故事',14,rust,'B')
para(edge,455,'找一张旧照片。下次和家人打电话，问一句',span,14,23)
text(edge,494,'“拍照那天，站在镜头后面的是谁？”',20,ink,'B')
para(edge,539,'有些问题，花五分钟就能问。有些答案，后来要找很多年。',span,13,23)
line(edge,607,right,607,'#C7CCB8')
qr(right-92,644,WEB,92)
text(edge,666,'选一件眼下的事，给自己的选择留一页。',15,ink,'B')
button(edge,702,'翻到目录','menu',12)
button(edge+98,702,'打开互动版',WEB,12)
text(edge,733,'pkuhanchao-lgtm.github.io/LifeWindows/',10,muted)
text(edge,797,'人生窗口期项目    /    中文手册    /    2026.12',10,muted)
p.showPage()

head('menu','使用方法','目录与使用方法')
section(91,'01    /    阅读路线','从一个具体问题开始','点击以下目录可跳转。纸上阅读请看右边的页码。每一页底部都能回到目录。')
entries=[('situation','查一查　22 种正在发生的事',3),('stories','看故事　同一件事的三种选择',4)]
entries += [(files[k],k.replace('/','与')+'　'+str(len(ws))+' 个窗口',pages[k]) for k,ws in W_BY_GROUP.items()]
entries += [('care','重养自己　自我照顾和 28 天练习',care_start),('decide','写下来　两条路与 30 天后的回访',sheet_start),('sources','适用范围与核查资料',ref_start)]
for i,(key,label,num) in enumerate(entries):
    y=209+i*36
    text(edge,y,f'{i+1:02}',10,rust,'B');text(edge+35,y,label,12.8,ink,'B')
    text(right,y,f'{num:02}',11,jade,'B','right')
    line(edge,y+11,right,y+11)
    hot(edge,y-19,span,30,key)
box(edge,590,span,165,mint,12)
text(edge+18,620,'这本手册怎样理解“窗口”？',14,ink,'B')
para(edge+18,650,'年龄区间沿用《重养日记》1.0 的选题索引，只供查阅。即使过了这个年龄，也请看“换条路”。实际的报名、办理和答复日期，请核实当期原文。',span-36,11.5,19)
para(edge+18,715,'与身体、法律或钱有关的决定，请向相应的专业人士核实。故事均为虚构示范。公开投稿会显示 GitHub 账号，日记和练习请私下保留。',span-36,11.5,19)
foot()
head('situation','从处境出发','22 种处境')
section(88,'02    /    处境索引','这阵子，哪件事占着你的心？','先找最接近你的那一行，点右边的题目或按页码翻阅。在线版可以组合最多三种处境。')
for i,t in enumerate(T):
    y=201+i*25.2
    k=t['focus'][0]
    if i%2==0:box(edge-5,y-16,span+10,25.2,'#F1F6F2',3)
    text(edge+4,y,t['title'],11.3,slate)
    text(edge+178,y,k,9.4,jade,'B')
    text(edge+225,y,byid[k]['title'],11.3,ink,'B')
    text(right-5,y,f'{pages[k]:02}',10,rust,'B','right')
    hot(edge,y-15,span,23,k)
button(edge,770,'我想按年龄和性别再看一眼',WEB,10)
foot()
head('stories','一件事，三种选择','15 组故事索引')
section(88,'03    /    虚构示范','你会站在岔路的哪一边？','每组都有错过、抓住和还在纠结的三个人。读的时候，找一处他们的现实条件和你不同的地方。')
for i,(k,a) in enumerate(groups.items()):
    y=205+36.3*i
    text(edge,y,k,10,rust,'B')
    text(edge+46,y,byid[k]['title'],fitted(byid[k]['title'],188,11.6),ink,'B')
    text(edge+248,y,a[2]['title'],fitted(a[2]['title'],222,10.4,'N'),muted)
    text(right,y,f'{pages["s"+k]:02}',10,jade,'B','right')
    line(edge,y+12,right,y+12)
    hot(edge,y-17,span,30,'s'+k)
button(edge,760,'写自己的经历',WEB+'#stories',11)
button(edge+135,760,'去读 GitHub 公开投稿',GH+'/issues',11)
foot()


# Two decisions per sheet. Entries open at a stable page anchor in any PDF reader.
def window_item(w,y):
    k=w['id']
    bookmark(k)
    box(edge,y,45,23,ink,4);text(edge+22.5,y+15,k,10.2,white,'B','center')
    text(edge+58,y+18,w['title'],18,ink,'B',limit=span-130)
    range_text=('以当期公告为准' if k in ('W004','W100') else '按实际需要评估') if w.get('byNeed') else f"参考 {w['lo']}–{w['hi']} 岁"
    text(edge,y+44,f"{range_text}    /    原题《{w['original']}》",10.2,muted)
    text(edge,y+76,w['signal'],13.3,ink,'B',limit=span)
    def row(pos,label,content,em=False):
        if em:box(edge-3,y+pos-19,span+6,47,mint,7)
        text(edge+7,y+pos,label,11.1,jade if em else rust,'B')
        q=para(edge+91,y+pos,content,span-100,12,18,ink if em else slate)
        assert q<=y+pos+37,(k,label)
    row(110,'再等等',w['cost'])
    row(156,'先用 '+str(w['minutes'])+' 分钟',w['step'],True)
    row(210,'换条路',w['repair'])
    row(256,'想问问你',w['question'])
    x=button(edge+7,y+304,'打开互动版',WEB+'#'+k)
    x=button(x,y+304,'去读投稿',WEB+'#stories/'+k)
    paired=evidence.related(k)
    if paired:x=button(x,y+304,'依据和案例',WEB+'#evidence/'+paired[0]['id'])
    else:x=button(x,y+304,'记录两种选择','decide')
    x=button(x,y+304,'帮这条挑错',WEB+'#review/'+k)
    if k in groups:button(x,y+304,'三篇同题故事    '+str(pages['s'+k])+' 页','s'+k,10,rust)
    else:button(x,y+304,'写一篇经历',WEB+'#write/'+k+'/2')
for area,ws in W_BY_GROUP.items():
    check(pages[area])
    for i in range(0,len(ws),2):
        head(files[area] if not i else 'page'+str(p.getPageNumber()),area.replace('/','与')+'    /    年龄只供查阅',area if not i else None)
        window_item(ws[i],83)
        line(edge,426,right,426,ink,1)
        if i+1<len(ws):
            window_item(ws[i+1],455)
        else:
            text(edge,486,'这件事，什么条件下可以等？',16,ink,'B')
            para(edge,522,'留下一条会让你改变主意的信息，再写下可以去哪里核实它。')
            lines(566,6,33)
        foot()
for k,posts in groups.items():
    check(pages['s'+k])
    head('s'+k,k+'    /    三种选择 · 虚构示范','同题故事' if k==next(iter(groups)) else None)
    text(edge,92,byid[k]['title'],21,ink,'B')
    button(right-85,90,'回到窗口    '+str(pages[k]),k)
    for i,s in enumerate(posts):
        y=119+i*211
        color=[rust,jade,ochre][i]
        box(edge,y,54,23,color,5)
        text(edge+27,y+15,s['kind'],10.2,white,'B','center')
        text(edge+68,y+17,s['title'],fitted(s['title'],365,14.4),ink,'B')
        text(right,y+16,f"{s['age']} 岁 · {s['gender']}",10,muted,'N','right')
        pos=y+46
        for field in ['scene','choice','after','ask']:
            pos=para(edge,pos,s[field],span,11.65,17.3,color if field=='ask' else slate,'B' if field=='ask' else 'N')+2.5
        assert pos<=y+210,(k,s['id'],pos-y)
        if i<2:line(edge,y+194,right,y+194)
    button(edge,767,'读真实投稿与评论',WEB+'#stories/'+k,10)
    button(edge+135,767,'换成我，会怎么选？','decide')
    button(edge+278,767,'我也想写',WEB+'#write/'+k+'/2')
    foot()

check(care_start)
head('care','重养自己    /    给自己一分钟','重养自己')
section(92,'04    /    自我照顾','先给此刻的自己一分钟','找一句最贴近现在的话。你可以随时停下。遇到即时危险，请先联系当地紧急服务或身边可信的人。')
for i,x in enumerate(C['emergency']):
    y=211+68*i
    text(edge,y,x['name'],12,ink,'B')
    pos=para(edge+116,y,x['here']+x['now']+x['next'],span-116,11.5,17.5)
    assert pos<y+56,(i,pos-y)
    line(edge,y+45,right,y+45)
button(edge,768,'打开 60 秒练习',WEB+'#care')
button(edge+120,768,'压力自助指南',R[0]['url'])
foot()
head('three','重养自己    /    给自己三分钟')
section(92,'05    /    让旧话有新回答','哪一句话，听起来很熟悉？','选一句熟悉的话。试着用自己平常的语气读出回应，再挑一件愿意为自己做的事。')
for i,x in enumerate(C['wounds']):
    y=211+94*i
    text(edge,y,x['name'],12.6,ink,'B')
    text(edge+109,y,'“'+x['example']+'”',11.5,rust,'B')
    pos=para(edge,y+24,x['new']+' '+x['reply'],span,11.5,17.5)
    assert pos<=y+60
    text(edge,y+63,x['act'],11,jade,'B')
    line(edge,y+75,right,y+75)
foot()
for start in [0,2]:
    head('week'+str(start+1),'28 天重养计划    /    可以跳天，可以补做')
    for j in range(2):
        i=start+j
        y=93+355*j
        text(edge,y,'第 '+str(i+1)+' 周    /    '+C['rounds'][i],17.5,ink,'B')
        text(edge,y+26,C['deepen'][i],11.5,rust)
        for m,x in enumerate(C['week']):
            pos=y+63+39*m
            p.setStrokeColor(HexColor(jade));p.setLineWidth(.75);p.rect(edge,height-pos-2,11,11,fill=0,stroke=1)
            text(edge+22,pos,'%02d'%(7*i+m+1),10,rust,'B')
            text(edge+50,pos,x['title'],10.8,ink,'B',limit=140)
            text(edge+190,pos,x['prompt'],fitted(x['prompt'],span-190,10.6,'N'),slate)
            line(edge+50,pos+19,right,pos+19)
    foot()

check(sheet_start)
head('decide','写给自己    /    选择练习','选择与回访记录')
section(92,'06    /    今天的选择','把两条路放在同一张纸上','窗口编号 ___________　　日期 ___________　　如果有真实期限，写下日期和核实人。')
for i,question in enumerate(['当时发生了什么？如果暂时不选，会失去哪个机会？','选择甲　我能保住什么？代价由谁承担？','选择乙　我能得到什么？哪些部分很难撤回？','有没有更小的第三条路，让我先试一回？','哪条信息会改变我的判断？我准备何时回来核对？']):
    y=223+111*i
    text(edge,y,question,13,ink,'B')
    lines(y+31,3,25)
button(edge,770,'30 天后，回来看看','later')
foot()
head('later','写给自己    /    复盘练习')
section(92,'07    /    写下后来','当初最担心的事，发生了吗？','对照上一次留下的问题。先记录事实，再写新的想法。这张纸只给你自己。')
for i,q in enumerate(['实际做了什么？哪一步花的力气出乎意料？','改变了什么？还有什么遗憾？','当时依赖了哪些条件？少了哪个条件，结果可能不同？','如果再给自己一个月，愿意保留、放弃或暂停哪一步？']):
    y=211+111*i
    text(edge,y,q,13,ink,'B');lines(y+31,3,25)
box(edge,645,span,123,mint,9)
text(edge+16,673,'想把这件事留给后来的人？',14,ink,'B')
para(edge+16,700,'请另写一份公开版本，隐去姓名、联系方式、精确地点、未成年人及其他人的私事。GitHub 会显示账号。公开互动限成年人。',span-140,11,17)
button(edge+16,751,'投稿与撤回说明',GH+'/blob/main/CONTRIBUTING.md')
qr(right-101,662,WEB+'#stories',84)
foot()

check(ref_start)
for i,part in enumerate([R[:10],R[10:]]):
    head('sources' if not i else 'more-sources','核查与延伸阅读    /    '+str(i+1)+' / 2','核查与延伸阅读' if not i else None)
    text(edge,96,'把这类问题再核实一遍',19,ink,'B')
    para(edge,123,'点击标题查看资料。以下内容不能证明单个窗口的年龄界限和个人结果，年份和地区以原文为准。',span,10.7,17,muted)
    for j,r in enumerate(part):
        y=182+j*58
        text(edge,y,'%02d'%(i*10+j+1),10,rust,'B')
        button(edge+30,y,r['org']+' · '+r['title'],r['url'],12.2)
        text(edge+30,y+23,r['scope'],fitted(r['scope'],span-30,10.7,'N'),slate)
        line(edge,y+36,right,y+36)
    if i:
        text(edge,733,'项目与版本',10,rust,'B')
        button(edge+90,733,'GitHub',GH)
        button(edge+168,733,'《重养日记》', 'https://apps.apple.com/cn/app/id6767187881')
        text(edge,762,'字体使用 Noto Sans SC，随项目提供 SIL Open Font License 1.1。',9.5,muted)
    foot()
p.save()
print(f'{total} pages, {len(W)} windows, {len(S)} fictional stories, {len(R)} references')
