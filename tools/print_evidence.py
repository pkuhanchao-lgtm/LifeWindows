"""Build two printable companions from the same data as the interactive reader."""
import argparse
import os
from pathlib import Path
import re
import math
os.environ.setdefault('SOURCE_DATE_EPOCH','1797523200')
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics import renderPDF
from reportlab.graphics.shapes import Drawing
from build import ROOT, WEB, data
from english import translate
import evidence

ink='#103b38'
sea='#075c50'
stone='#304e47'
grey='#536963'
rust='#923c22'
mint='#e8f2eb'
peach='#fcefe3'
hair='#c4d5ce'
white='#ffffff'
width,height=A4
left,right=41,width-41
span=right-left
def output(en):
    windows=(translate(data) if en else data)['windows']
    titles={w['id']:w['title'] for w in windows}
    rows=evidence.records(en)
    n,m=evidence.count()
    booklet='LifeWindows-evidence'+('-en' if en else '')+'.pdf'
    p=Canvas(str(ROOT/'downloads'/booklet),pagesize=A4,invariant=1,pageCompression=1)
    web=WEB+('en/' if en else '')+'#'
    normal,bold,heading=('Helvetica','Helvetica-Bold','Times-Bold') if en else ('N','B','B')
    def t(zh,eng):return eng if en else zh
    series=t('人生窗口期','Is Now the Right Time?')
    title=t('查依据，读亲历','Evidence and real stories')
    p.setTitle(series+' · '+title)
    p.setCreator(series)
    p.setAuthor(series)
    p.setSubject(t('研究、专业指引、法规、公告与有出处的公开案例','Research, guidance, law, dated notices and published accounts'))
    def measure(s,size,face):return pdfmetrics.stringWidth(s,face,size)
    def text(x,y,s,size=11,face=normal,c=ink,limit=None,align='left',url=None):
        w=measure(s,size,face)
        if limit and w>limit:
            size=size*limit/w
            w=measure(s,size,face)
        if align=='right':x-=w
        assert size>=8 and x>0 and y>size-1 and x+w<=width+0.2 and y<height-5,(p.getPageNumber(),x,y,round(size,1),s)
        p.setFillColor(HexColor(c));p.setFont(face,size);p.drawString(x,height-y,s)
        if url:
            rect=(x,height-y-4,x+w+2,height-y+size)
            if url.startswith('https://'):p.linkURL(url,rect,relative=0,thickness=0)
            else:p.linkRect('',url,rect,relative=0,thickness=0)
        return x+w
    def box(x,y,w,h,c,b=9):
        p.setFillColor(HexColor(c));p.roundRect(x,height-y-h,w,h,b,fill=1,stroke=0)
    def rule(y,x=left,x2=right,c=hair,l=.7):
        p.setStrokeColor(HexColor(c));p.setLineWidth(l);p.line(x,height-y,x2,height-y)
    def lines(s,size,face,mw):
        if en:tokens=s.split()
        else:tokens=re.findall(r'[A-Za-z0-9]+(?:[.,/–-][A-Za-z0-9]+)*%?|.',s)
        result=[]
        for token in tokens:
            if not result:
                result.append(token);continue
            cand=result[-1]+(' ' if en else '')+token
            if measure(cand,size,face)<=mw-12:
                result[-1]=cand
            elif not en and token in '，。？）”】、！％〉》':
                result[-1]=cand
            elif not en and result[-1].endswith(('“','（','《','【')):
                last=result[-1][-1]
                result[-1]=result[-1][:-1];result.append(last+token)
            else:
                result.append(token)
        assert max(measure(a,size,face) for a in result)<=mw+2,(s,result)
        return result
    def paragraph(x,y,s,size,face,c,mw,lh):
        for ln in lines(s,size,face,mw):
            text(x,y,ln,size,face,c)
            y+=lh
        return y
    def code(url,x,y,w):
        q=QrCodeWidget(url,barLevel='M')
        a,b,c,d=q.getBounds()
        item=Drawing(w,w,transform=[w/(c-a),0,0,w/(d-b),0,0]);item.add(q)
        renderPDF.draw(item,p,x,height-y-w)
        p.linkURL(url,(x,height-y-w,x+w,height-y),relative=0,thickness=0)
    per=18
    tables=math.ceil(len(rows)/per)
    def head(mark,name,section):
        p.bookmarkPage(mark)
        p.addOutlineEntry(name,mark,level=0)
        text(left,36,series,11,bold,sea)
        text(right,36,section,10,bold,grey,align='right')
        rule(47)
    def foot(page=1):
        rule(785)
        text(left,805,t('回目录','Contents'),10,bold,sea,url='toc'+str(page))
        if p.getPageNumber()<=tables:
            i=p.getPageNumber()
            if i>1:text(235,805,t('上页目录','Previous index'),10,bold,sea,url='toc'+str(i-1))
            if i<tables:text(353,805,t('下页目录','Next index'),10,bold,sea,url='toc'+str(i+1))
        text(left+65,805,t('在线查阅','Open online'),10,bold,sea,url=web+'evidence')
        text(right,805,f'{p.getPageNumber():02}    /    {len(rows)+tables:02}',10,bold,grey,align='right')
        p.showPage()
    for ix in range(tables):
        head('toc'+str(ix+1),title+' '+str(ix+1),f'{ix+1:02}   /   {tables:02}')
        text(left,94,title,28,heading)
        text(left,121,t(f'{n} 组对照    /    {m} 个相关窗口',f'{n} pairs    /    {m} topics'),12,bold,rust)
        code(web+'evidence',right-70,58,70)
        blurb=t('年龄区间只作提醒。先看研究对象和适用范围，再读别人当时的处境。指引提供思路，法规有适用地域，公告有批次。点击题目阅读，点击出处核对原文。','Ages are prompts. Check what was measured and whose experience you are reading. Guidance offers options. Notices apply to one cycle. Select a title, then follow the links to the originals.') if ix==0 else t('案例依据公开记录转述，部分来自服务机构。个人经历无法证明因果。涉及医疗、财务或法律判断，请咨询专业人士。对照中的当事人与研究参加者来自不同来源。','Accounts are summaries, some published by service providers. One experience cannot establish cause. Consult a qualified professional about medical, financial or legal decisions.')
        y=paragraph(left,153,blurb,11.1,normal,stone,span,16.5)
        assert y<=208
        for i,row in enumerate(rows[ix*per:(ix+1)*per]):
            y=223+i*30.5
            rule(y-18)
            text(left,y,row['id'],10.4,bold,sea,url=row['id'])
            text(left+38,y,row['title'],11.7,bold,ink,span-155,url=row['id'])
            text(right-34,y,row['kind'],9.2,normal,grey,82,align='right')
            text(right,y,f'{ix*per+i+1+tables:02}',10,bold,sea,align='right',url=row['id'])
        foot(1)
    for ix,row in enumerate(rows):
        rid=row['id'];url=web+'evidence/'+rid
        head(rid,rid+'   '+row['title'],title+'   /   '+rid)
        text(left,75,'   ·   '.join(row['windows'])+'    /    '+t('核对日期 ','Checked ')+row['checked'],10.2,bold,sea,span-92)
        y=paragraph(left,109,row['title'],22.5,heading,ink,span-76,27)
        assert y<=164,(rid,y)
        code(url,right-67,55,67)
        def block(y,kind,body,cap,href,colour,bg,limit=''):
            mw=span-38
            size=12 if en else 12.6
            lead=17 if en else 20
            extra=0 if not limit else len(lines(limit,10.8,normal,mw))*15.6+13
            h=62+len(lines(body,size,normal,mw))*lead+extra
            box(left,y,span,h,bg)
            text(left+18,y+23,kind,11,bold,colour)
            lineY=paragraph(left+18,y+47,body,size,normal,ink,mw,lead)
            if limit:
                lineY=paragraph(left+18,lineY+7,limit,10.8,normal,stone,mw,15.6)
            label=t('查阅原文   /   ','Read source   /   ')+cap
            end=text(left+18,y+h-15,label,10,bold,colour,mw,url=href)
            rule(y+h-12,left+18,end,colour,.55)
            assert lineY<=y+h-16+2
            return y+h
        y=block(166,t('依据    /    ','Evidence    /    ')+row['kind'],row['finding'],row['sourceName'],row['sourceURL'],sea,mint,t('适用边界    ','Limits    ')+row['limit'])
        y=block(y+12,t('公开案例    /    据原文转述','Published account    /    Summary'),row['story'],row['caseName'],row['caseURL'],rust,peach)
        if row['plot']:
            m0=row['plot']
            y+=26
            text(left,y,m0['labels'][0],10.6,bold,ink)
            for j,num in enumerate(m0['values']):
                y+=19
                text(left,y,m0['labels'][j+1],10,bold,stone,130)
                box(left+146,y-7,span-202,7,'#dbe4de',3)
                box(left+146,y-7,(span-202)*num/100,7,sea if j==0 else '#576d78',3)
                text(right,y,str(num)+'%',10.5,bold,ink,align='right')
        y+=32
        assert y<660,(rid,y)
        y=paragraph(left,y,row['ask'],14.4,heading,rust,span,19)
        assert y<=707,(rid,y)
        for yy in range(738,int(y)+5,-28):rule(yy)
        text(left,764,t('关联窗口   ','Related topic   ')+row['windows'][0]+'  ·  '+titles[row['windows'][0]],10,bold,sea,span-109,url=web+row['windows'][0])
        text(right,764,t('读在线版','Open this pair'),10,bold,sea,align='right',url=url)
        foot(ix//per+1)
    p.save()
    print(booklet, len(rows)+tables,'pages')

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--body',required=True)
    ap.add_argument('--bold',required=True)
    args=ap.parse_args()
    for name,f in [('N',args.body),('B',args.bold)]:
        pdfmetrics.registerFont(TTFont(name,str(Path(f).resolve())))
    output(False)
    output(True)
