"""Build the searchable English A4 edition with ReportLab. No external calls or user data."""
import os
import evidence
from collections import defaultdict
os.environ.setdefault('SOURCE_DATE_EPOCH','1797523200')
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics import renderPDF
from reportlab.graphics.shapes import Drawing
from build import data, files, ROOT, WEB, GH
from english import meta,translate
from english_readers import section_names

W,S,T,C,R=translate(data).values()
web=WEB+'en/'
sections=section_names(W,files)
where={w['id']:w for w in W}
groups=defaultdict(list)
for s in S:
    groups[s['window']].append(s)
out=ROOT/'downloads/LifeWindows-en.pdf'
width,height=A4
p=Canvas(str(out),pagesize=A4,pageCompression=1,invariant=1)
p.setTitle(meta['title'])
p.setAuthor('Is Now the Right Time? editorial team')
p.setSubject(meta['subtitle'])
p.setCreator('LifeWindows')
ink='#103d39'
sub='#314d49'
mute='#4c6560'
light='#cdded8'
cream='#fcf5e8'
mint='#eaf4ee'
rust='#a23d20'
sea='#076b5b'
gold='#f8d7a1'
white='#ffffff'
x=40
r=width-x
span=r-x
regular='Helvetica'
bold='Helvetica-Bold'
serif='Times-Bold'
textface='Times-Roman'
pages={}
sets=[]
n=5
for area,(_,topic) in sections.items():
    block=[w for w in W if w['area']==area]
    sets.append((topic,block,n))
    for i,w in enumerate(block):
        pages[w['id']]=n+i//2
    n+=(len(block)+1)//2
for k in groups:
    pages['s'+k]=n
    n+=1
assert n==75
def length(t,size,font):
    return stringWidth(str(t),font,size)
def rule(y,xx=x,end=r,color=light):
    p.setStrokeColor(HexColor(color))
    p.setLineWidth(.7)
    p.line(xx,y,end,y)
def block(xx,top,w,h,color,rad=0):
    p.setFillColor(HexColor(color))
    p.roundRect(xx,top-h,w,h,rad,stroke=0,fill=1)
def draw(t,y,size=11,face=regular,c=ink,xx=x,limit=None,right=False):
    t=str(t)
    if limit:
        size=min(size,size*limit/max(1,length(t,size,face)))
    l=length(t,size,face)
    if right:xx-=l
    assert 0<y<height and 0<=xx<=width-l+.02 and size>=8,(p.getPageNumber(),t,xx,y,size)
    p.setFont(face,size)
    p.setFillColor(HexColor(c))
    p.drawString(xx,y,t)
    return l
def lines(t,w,size,font):
    result=[]
    for word in t.split():
        if result and length(result[-1]+' '+word,size,font)<=w:
            result[-1]+=' '+word
        else:
            result.append(word)
    return result
def para(t,y,size=11.5,face=regular,c=sub,xx=x,w=span,lead=0):
    for ln in lines(t,w,size,face):
        draw(ln,y,size,face,c,xx)
        y-=lead or size*1.33
    return y
def target(dest,box):
    if isinstance(dest,int):
        p.linkRect('',f'p{dest}',box,relative=0,thickness=0)
    else:
        assert dest.startswith('https://')
        p.linkURL(dest,box,relative=0,thickness=0)
def link(text,y,dest,xx=x,size=10,c=sea,limit=None):
    w=draw(text,y,size,bold,c,xx,limit)
    rule(y-2,xx,xx+w,c)
    target(dest,(xx,y-4,xx+w,y+size))
    return xx+w+16
def qr(url,xx,yy,w):
    code=QrCodeWidget(url,barLevel='M')
    a,b,u,v=code.getBounds()
    d=Drawing(w,w,transform=[w/(u-a),0,0,w/(v-b),0,0])
    d.add(code)
    renderPDF.draw(d,p,xx,yy)
    target(url,(xx,yy,xx+w,yy+w))
def start(section,mark=None):
    current=p.getPageNumber()
    p.bookmarkPage('p'+str(current))
    if mark:
        p.addOutlineEntry(mark,'p'+str(current),level=0)
    if current==1:return
    draw(meta['title'],height-35,14,serif)
    draw(section.upper(),height-34,9,bold,rust,r,300,True)
    rule(height-47)
    rule(54)
    a=link('Contents',32,2)
    a=link('22 situations',32,3,a)
    a=link('Stories',32,4,a)
    a=link('Interactive guide',32,web,a)
    draw(f'{current:02}   /   82',32,10,bold,mute,r,right=True)
def section_title(t,desc):
    draw(t,753,28,serif,ink,x,span)
    return para(desc,726,11.5,regular,mute)
def prompt(title,t,y):
    draw(title,y,10.5,bold,rust)
    return para(t,y-21,12,regular,sub)-10
def write_space(label,y,count=3):
    draw(label,y,15,serif,ink,x,span)
    for j in range(count):
        y-=29
        rule(y)
    return y-35

start('Cover',meta['title'])
block(0,height,width,height,cream)
p.drawImage(str(ROOT/'assets/cover-en.jpg'),0,height-width/2,width,width/2)
draw('A FIELD GUIDE  /  ENGLISH EDITION',496,10,bold,rust)
draw('108 life decisions',443,40,serif)
para('What can you try today? What can wait? And what can you still do if you’ve missed your chance?',406,19,textface,sub,x,456,25)
rule(327)
draw('Find a question you recognize.',284,22,serif)
para('Choose your situation, compare three fictional accounts of the same choice or take a worksheet into a conversation. There is room to change your mind.',252,12,regular,sub,x,354,17)
qr(web,r-113,179,113)
a=link('Open the contents',142,2)
a=link('Find my situation',142,3,a)
link('Read three stories',142,4,a)
block(0,97,width,97,ink)
draw('Is Now the Right Time?',57,18,serif,white)
link('pkuhanchao-lgtm.github.io/LifeWindows/en/',34,web,x,10,gold)
draw('18 DEC 2026',36,10,bold,white,r,right=True)
p.showPage()
start('Contents','Contents')
section_title('Start where you are','Choose a situation, a topic or a story. Select any heading below to jump to that page.')
entries=[(3,'Find your situation','22 starting points'),(4,'One decision, three stories','15 sets of fictional accounts')]
entries+=[(n,title,str(len(ws))+' topics') for title,ws,n in sets]
entries+=[(60,'What happened next?','45 fictional accounts'),(75,'A 28-day notebook','Four weeks at your pace'),(79,'Three questions for a manager','A transfer decision'),(80,'My decision and a check-in','Private worksheet'),(81,'Sources and further reading','Scope and links')]
for j,(num,name,info) in enumerate(entries):
    y=683-j*35.5
    draw(f'{num:02}',y,11,bold,rust)
    draw(name,y,14.2,serif,ink,x+39,284)
    draw(info,y,10,regular,mute,r,right=True)
    rule(y-11)
    target(num,(x,y-9,r,y+15))
block(x,254,span,178,mint,12)
draw('What an age range can tell you',224,18,serif,ink,x+16)
bottom=para('The original iPhone journal used age ranges to organize topics. Treat them as a place to start. Check any real deadline with the organization involved. Get qualified advice for personal health, financial and legal matters.',199,11.5,regular,sub,x+16,span-32)
bottom=para('The interactive reader also considers your situation and goals. Gender is optional. It affects the order of stories only. Private notes stay in the browser by default.',bottom-7,11.5,regular,sub,x+16,span-32)
assert bottom>95,bottom
link('See the full method',95,GH+'/blob/main/en/method.md',x+16)
p.showPage()
start('22 situations','Choose a situation')
section_title('What’s happening in your life?','Start with the first suggestion or follow another number. Each link opens a topic in this book.')
for i,t in enumerate(T):
    y=682-i*26.1
    k=t['focus'][0]
    draw(t['title'],y,10,bold,ink,x,124)
    draw(where[k]['title'],y,10.5,regular,sub,x+132,262)
    target(pages[k],(x,y-5,x+395,y+13))
    for j,other in enumerate(t['focus']):
        a=x+400+30*j
        link(other,y,pages[other],a,8.7,sea if j else rust)
    rule(y-8)
link('Search across situations and ages online',85,web)
p.showPage()
start('Story index','Story index')
section_title('One decision, three stories','These stories are fiction. Each group follows a missed chance, a chance someone took and a choice still in progress.')
for i,k in enumerate(groups):
    y=654-i*34.7
    draw(k,y,10,bold,rust)
    draw(where[k]['title'],y,14,serif,ink,x+47,399)
    draw(str(pages['s'+k]),y,11,bold,sea,r,right=True)
    target(pages['s'+k],(x,y-8,r,y+14))
    rule(y-11)
para('As you read, compare what each person could afford to risk. What would change if they had one more week, one less bill or someone to cover a shift?',119,12,textface,sub)
link('Read public posts on GitHub',76,GH+'/issues')
p.showPage()
for topic,items,first in sets:
    for i in range(0,len(items),2):
        start(topic,topic if not i else None)
        for pos in range(2):
            top=775-360*pos
            if i+pos>=len(items):
                block(x,top,span,306,cream,12)
                draw('One thing worth checking',top-38,22,serif,ink,x+16)
                for z,line in enumerate(['What would change your answer?','Who could help you check?','When will you revisit this?']):
                    draw(line,top-83-z*76,12,bold,sub,x+16)
                    rule(top-120-z*76,x+16,r-16)
                continue
            w=items[i+pos]
            k=w['id']
            assert pages[k]==p.getPageNumber()
            draw(k,top-6,11,bold,rust)
            range_text=('Check the current notice' if k in ('W004','W100') else 'Based on need') if w.get('byNeed') else f"Suggested ages {w['lo']}–{w['hi']}"
            draw(f"{range_text}   /   {w['original']}",top-6,10,regular,mute,r,422,True)
            draw(w['title'],top-36,21.5,serif,ink,x,span)
            y=para(w['signal'],top-59,12,textface,sub,lead=15)-7
            for label,txt in [('If you wait',w['cost']),(str(w['minutes'])+' min to start',w['step']),('A way back',w['repair']),('Ask a reader',w['question'])]:
                draw(label,y,10,bold,rust if 'min' in label else sea)
                y=para(txt,y,11.1,regular,ink,x+96,span-96,14.4)-10
            assert y>top-293,(k,y,top)
            a=link('Plan a step',top-303,web+'#'+k)
            a=link('Suggest an edit',top-303,web+'#review/'+k,a)
            a=link('Reader posts',top-303,web+'#stories/'+k,a)
            if k in groups:a=link('Three stories',top-303,pages['s'+k],a)
            refs=[i for i,s in enumerate(R) if k in s['windows']]
            paired=evidence.related(k,True)
            if paired:a=link('Evidence & story',top-303,web+'#evidence/'+paired[0]['id'],a)
            if refs:link('Sources',top-303,81+int(refs[0]>=10),a)
            if not pos:rule(top-328)
        p.showPage()
for i,(k,stories) in enumerate(groups.items()):
    assert pages['s'+k]==p.getPageNumber()
    start('Fictional examples   /   '+k,'Three stories · '+where[k]['title'])
    draw(where[k]['title'],756,23,serif,ink,x,span)
    for j,s in enumerate(stories):
        top=723-j*211
        draw(f"{s['kind']}    /    Age {s['age']}    /    {s['gender']}    /    Fiction",top,9.5,bold,rust)
        draw(s['title'],top-22,16.3,serif,ink,x,span)
        y=top-40
        for field in ('scene','choice','after'):
            y=para(s[field],y,11.6,textface,sub,lead=13.9)-4
        y=para(s['ask'],y-1,10.2,bold,sea,lead=12.8)
        assert y>top-200,(s['id'],top-y)
        if j!=2:rule(top-190)
    a=link('Read the topic',80,pages[k])
    a=link('Share a story',80,web+'#write/'+k+'/2',a)
    link('Check privacy before posting',80,GH+'/blob/main/en/participate.md',a)
    p.showPage()
for i,title in enumerate(C['rounds']):
    start('Self-care   /   Week '+str(i+1),'A 28-day notebook' if not i else None)
    section_title(title,C['deepen'][i]+' Skip any prompt that makes you uncomfortable.')
    for j,d in enumerate(C['week']):
        y=670-j*83
        draw(f'DAY {7*i+j+1:02}',y,10,bold,rust)
        draw(d['title'],y,14,serif,ink,x+60)
        after=para(d['prompt']+' '+d['actions'][i%len(d['actions'])],y-19,11,regular,sub,x+60,span-60)
        assert after>=y-60
        rule(y-59)
    para('If you are in immediate danger, contact local emergency services or a trusted person nearby.',101,10.5,regular,mute)
    link('Try a one-minute pause or a three-minute reflection',78,web+'#care')
    p.showPage()
start('Worksheet   /   W022','Three questions for a manager')
section_title('Three days to decide','A team you like needs an answer by Friday. You’re worried about the evenings. Ask for a real example and leave room for a follow-up.')
import re
questions=re.findall(r'<blockquote class="quote">(.*?)</blockquote>',(ROOT/'en/transfer.html').read_text(),re.S)
assert len(questions)==3
for i,(label,q) in enumerate(zip(['Late nights','The work itself','Could I go back?'],questions)):
    y=649-i*156
    draw(f'0{i+1}    /    '+label,y,11,bold,rust)
    para(q,y-26,15,textface,ink)
    for j in range(2):rule(y-89-28*j)
qr(web+'transfer.html',r-105,69,105)
para('What did you learn that changed your mind? Adults can share one sentence on GitHub. Your account and words will be public. Omit identifying details.',155,11.7,regular,sub,x,370)
a=link('Get the questions',87,web+'transfer.html')
link('Join the conversation',87,GH+'/issues/2',a)
p.showPage()
start('Private worksheet','My decision and a check-in')
section_title('What will I know in a month?','Choose one question. Keep this page private. Leave yourself room to change your mind.')
y=665
for title in ['What am I choosing between?','What do I know about the deadline? Who could confirm it?','If I wait a month, what could it cost?','What could I try in 15 minutes without making a commitment?','A month later, what surprised me? What will I do next?']:
    y=write_space(title,y)
link('Open my local journal',77,web+'#me/notes')
p.showPage()
for batch in range(2):
    start('References   /   '+str(batch+1),'Sources and further reading' if not batch else None)
    section_title('Sources and further reading','These links provide context and local examples. Check dates and jurisdiction. They do not establish personal age limits or predict outcomes.')
    for j,s in enumerate(R[10*batch:10*batch+10]):
        y=661-j*56.5
        draw(f'{10*batch+j+1:02}',y,10,bold,rust)
        link(s['org']+' · '+s['title'],y,s['url'],x+31,10.4,sea,span-31)
        bottom=para(s['scope'],y-16,10.2,regular,sub,x+31,span-31,12.5)
        assert bottom>y-53
    link('Browse sources by topic online',80,GH+'/blob/main/en/sources.md')
    p.showPage()
assert p.getPageNumber()==83
p.save()
print('82 pages · 108 decisions · 45 fictional accounts · 2 worksheets · 19 sources')
