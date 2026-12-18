// Exercise the built offline file and web page in isolated in-memory DOMs. No external I/O.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {JSDOM,VirtualConsole}=require('jsdom')
const {readFileSync}=require('node:fs')
const {webcrypto}=require('node:crypto')
const path=require('node:path')
const html=p=>readFileSync(path.join(__dirname,'..',p),'utf8')
const KEY='lifewindows.personal.v1'
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function until(predicate,label){
  for(let i=0;i<160;i++){
    if(predicate())return
    await pause(20)
  }
  throw Error('Timeout '+label)
}
function start(t,{route='home',store,en=false,offline=false,fetchResult,dontSave=false}={}){
  const errors=[],calls=[],downloads=[],copies=[]
  const vc=new VirtualConsole()
  vc.on('jsdomError',e=>errors.push(e.detail?.message||e.message))
  const dom=new JSDOM(html(offline?(en?'downloads/LifeWindows-en.html':'downloads/LifeWindows.html'):(en?'en/index.html':'index.html')),{
    url:'https://example.test/LifeWindows/'+(offline?'downloads/LifeWindows'+(en?'-en':'')+'.html':en?'en/':'')+'#'+route,
    virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,
    beforeParse(w){
      Object.assign(w,{structuredClone,TextEncoder,TextDecoder,Blob,scrollTo:()=>{}})
      Object.defineProperty(w,'crypto',{value:webcrypto})
      if(store)w.localStorage.setItem(KEY,store)
      if(dontSave)Object.defineProperty(w,'localStorage',{get:()=>{throw Error('blocked')}})
      w.navigator.clipboard={writeText:async text=>copies.push(text)}
      w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','')}
      w.HTMLDialogElement.prototype.close=function(){
        this.removeAttribute('open');this.dispatchEvent(new w.Event('close'))
      }
      w.URL.createObjectURL=b=>{downloads.push(b);return 'blob:https://example.test/download'}
      w.URL.revokeObjectURL=()=>{}
      w.HTMLAnchorElement.prototype.click=function(){
        if(this.hasAttribute('download'))return
        w.HTMLElement.prototype.click.call(this)
      }
      w.fetch=async(url,options)=>{
        calls.push({url,options})
        if(!fetchResult)throw Error('unexpected network')
        return fetchResult(url,options)
      }
    }
  })
  const w=dom.window,doc=w.document
  t.after(()=>{w.close();assert.deepEqual(errors,[])})
  const get=s=>{const x=doc.querySelector(s);assert.ok(x,'missing '+s+' on '+w.location.hash);return x}
  const act=(name,id)=>get('[data-a="'+name+'"]'+(id!==undefined?'[data-id="'+id+'"]':'')).click()
  const fill=(id,value)=>{
    const x=get('#'+id);x.value=value
    x.dispatchEvent(new w.Event('input',{bubbles:true}))
    x.dispatchEvent(new w.Event('change',{bubbles:true}))
  }
  const submit=id=>get('#'+id).requestSubmit()
  const routeTo=async id=>{
    if(w.location.hash!=='#'+id)w.location.hash=id
    await pause(8)
  }
  const loadFile=async txt=>{
    const input=get('#backup-file')
    Object.defineProperty(input,'files',{configurable:true,value:[new Blob([txt])]})
    input.dispatchEvent(new w.Event('change',{bubbles:true}))
    await pause(5)
  }
  const all=s=>Array.from(doc.querySelectorAll(s))
  const state=()=>JSON.parse(w.localStorage.getItem(KEY))
  return {w,doc,get,act,fill,submit,routeTo,state,all,calls,downloads,copies,loadFile}
}
test('lookup, changing circumstances, filters, private notes, the action task and reloading a saved record',async t=>{
  const {get,act,fill,submit,routeTo,state,all,calls,w}=start(t)
  fill('age','31');fill('gender','女');act('tag','转行');act('tag','育儿')
  submit('finder');await pause(10)
  assert.equal(w.location.hash,'#results')
  assert.deepEqual(all('.result h2 a').map(x=>x.hash),['#W022','#W084','#W028'])
  act('phase',0);await pause(10)
  assert.equal(get('#f-stage').value,'0')
  act('clearF');fill('search','辞职')
  assert.match(get('#matches').textContent,/辞职/)
  await routeTo('W022')
  const confidential='我的小秘密 <img src=x onerror=alert(1)>'
  fill('diary',confidential);submit('privateNote')
  assert.equal(state().notes[0].text,confidential)
  assert.equal(all('main img').length,0)
  act('mark','W022:0');act('bookmark','W022');act('share','W022')
  assert.doesNotMatch(get('#copytext').value,/小秘密|育儿|31 岁/)
  act('close')
  act('focus');await pause(10)
  assert.equal(w.location.hash,'#action')
  assert.equal(get('[data-a=complete]').disabled,true)
  for(const x of all('[data-check]'))x.click()
  fill('missionNote','第一次试着做了');act('complete')
  assert.equal(Object.keys(state().done).length,1)
  assert.match(get('main').textContent,/三步已经完成/)
  const reopened=start(t,{store:JSON.stringify(state()),route:'me/notes'})
  assert.match(reopened.get('main').textContent,/我的小秘密/)
  await reopened.routeTo('action')
  assert.equal(reopened.get('#missionNote').value,'第一次试着做了')
  assert.equal(calls.length+reopened.calls.length,0)
})
test('standalone file, slider 0, age 100, explicit date and an overdue priority',async t=>{
  const {get,act,fill,submit,state,routeTo,calls}=start(t,{offline:true})
  assert.ok(get('.art img').src.startsWith('data:image/jpeg;base64,'))
  fill('range','0');submit('finder');await pause(8)
  assert.equal(state().profile.age,0)
  await routeTo('home');assert.equal(get('#range').value,'0')
  fill('age','100');act('tag','退休');fill('dueWin','W004');fill('dueDate','2020-05-31')
  submit('finder');await pause(8)
  assert.equal(get('.result h2 a').hash,'#W004')
  assert.match(get('.result').textContent,/期限已过/)
  assert.equal(calls.length,0)
})
test('stories can be drafted without consent, risk blocks contact details, sharing requires an explicit public preview',async t=>{
  const {get,act,fill,submit,routeTo,state,doc,calls,copies}=start(t,{route:'write/W085/0'})
  fill('ctitle','一张旧照片');fill('cscene','翻出了阁楼里旧照片');fill('cchoice','等下周再问')
  fill('cafter','想起来又过了一个月。');fill('cask','test@example.test')
  submit('compose')
  assert.match(get('#dt').textContent,/隐私/)
  act('close');fill('cask','有过类似的遗憾吗？')
  act('draft')
  assert.equal(state().drafts.length,1)
  const url='write/draft/'+state().drafts[0].id
  await routeTo('me/drafts');await routeTo(url)
  assert.equal(get('#cchoice').value,'等下周再问')
  submit('compose')
  assert.equal(get('#send').disabled,true)
  assert.equal(doc.querySelector('.dialog-state a'),null)
  get('#consent').click()
  act('send');await pause(10)
  const dst=new URL(get('.dialog-state a').href)
  assert.equal(dst.hostname,'github.com')
  assert.equal(dst.searchParams.get('title'),'[W085][错过了] 一张旧照片')
  assert.equal(dst.searchParams.has('body'),false)
  assert.doesNotMatch(dst.href,/阁楼/)
  assert.match(copies[0],/等下周再问/)
  assert.doesNotMatch(copies[0],/当时年龄|性别|example.test/)
  assert.equal(calls.length,0)
})
test('public feed and comments are opt-in, filtered, escaped, locally muted, and private data stays out of requests',async t=>{
  const issue={number:744,user:{login:'fixture-reader'},title:'[W022][正纠结] <img src=x> 怎么选',state:'open',
    body:'栏目 选择题\n当时年龄 31\n性别 女\n### 当时的处境\n一件公开的事<script>alert(1)</script>',
    comments:1,reactions:{total_count:3},created_at:'2026-01-05T15:03:37Z'}
  const {get,act,fill,submit,all,routeTo,calls,state,doc}=start(t,{fetchResult:url=>({
    ok:true,status:200,json:async()=>url.includes('/comments')?[{id:8,user:{login:'tester'},body:'<img src=p> 这是评论'}]:[issue,{...issue,number:745,pull_request:{}},{...issue,number:746,title:'[反馈] 缺链接'}]
  })})
  fill('age','63');act('tag','照护');submit('finder');await pause(8)
  await routeTo('me')
  fill('diaryMe','这一条是私密日记');submit('newNote')
  await routeTo('stories/W022');assert.equal(calls.length,0)
  act('load');await pause(15)
  assert.equal(all('a[href="#G744"]').length,1)
  assert.equal(all('a[href="#G745"], a[href="#G746"]').length,0)
  fill('s-source','live');fill('s-gender','男')
  assert.equal(all('a[href="#G744"]').length,0)
  fill('s-gender','女')
  assert.equal(all('a[href="#G744"]').length,1)
  await routeTo('G744')
  act('comments');await pause(10)
  assert.match(get('#comments').textContent,/这是评论/)
  assert.equal(all('main img,main script').length,0)
  act('muteComment','tester')
  assert.doesNotMatch(get('#comments').textContent,/这是评论/)
  act('like','G744');assert.deepEqual(state().liked,['G744'])
  act('mute','G744');assert.match(get('main').textContent,/隐藏了/)
  await routeTo('stories');assert.equal(doc.querySelector('a[href="#G744"]'),null)
  assert.equal(calls.length,2)
  for(const {url,options} of calls){
    assert.ok(url.startsWith('https://api.github.com/repos/pkuhanchao-lgtm/LifeWindows/issues'))
    assert.doesNotMatch(decodeURIComponent(url),/63|照护|私密日记|女/)
    assert.equal(options.credentials,'omit')
    assert.equal(options.referrerPolicy,'no-referrer')
    assert.equal(options.body,undefined)
  }
})
test('network failure never erases fiction or drafts',async t=>{
  const {get,act,all}=start(t,{route:'stories',fetchResult:async()=>({ok:false,status:403})})
  act('load');await pause(8)
  assert.match(get('main').textContent,/未能读取/)
  assert.ok(all('a[href^="#S"]').length>0)
})
test('six-step care, 28-day log, emergency controls and disposal of temporary notes',async t=>{
  const {get,act,fill,submit,routeTo,state,calls}=start(t,{route:'care'})
  act('wound',1);act('mood',3);fill('trigger','不能分享到图片的私事')
  act('verdict');act('shareCard');assert.doesNotMatch(get('#copytext').value,/不能分享到图片/)
  act('close');act('ritual')
  for(let i=0;i<6;i++){
    assert.match(get('#dt').textContent,new RegExp((i+1)+' / 6'))
    assert.doesNotMatch(get('dialog').textContent,/undefined|NaN/)
    if(i===3)act('useLine')
    act('rnext')
  }
  await pause(8)
  assert.equal(state().rituals.length,1)
  await routeTo('care')
  act('day',28);fill('dayNote','一条感受');submit('planDay')
  assert.equal(state().plan[28].note,'一条感受')
  act('emergency');act('startCalm',0);act('pause');assert.equal(get('#pause').textContent,'继续')
  act('pause');act('endcalm');act('close')
  act('trash');fill('scrap','临时纸条');act('throw')
  assert.doesNotMatch(JSON.stringify(state()),/临时纸条/)
  assert.equal(calls.length,0)
})
test('a 30-day return has a neutral calendar and a private follow-up independent of public drafts',async t=>{
  const {act,get,routeTo,fill,submit,state,downloads}=start(t,{route:'S003'})
  act('follow');fill('expect','我担心下周的交接');submit('revisitForm')
  await pause(10)
  assert.match(get('main').textContent,/下周的交接/)
  assert.doesNotMatch(await downloads[0].text(),/交接|S003|W085/)
  act('review');fill('later','找到了能帮我的人');submit('reviewForm')
  await pause(8)
  assert.equal(state().revisits[0].completed,true)
  assert.match(get('main').textContent,/找到了能帮我的人/)
  assert.equal(state().drafts.length,0)
  await routeTo('write/W085/4')
  assert.equal(get('#cafter').value,'')
})

test('encrypted backup can be decrypted, while an incorrect password and malformed data leave records untouched',async t=>{
  const {act,get,fill,submit,routeTo,state,downloads,loadFile}=start(t,{route:'me'})
  fill('diaryMe','一段只存在本机的文字');submit('newNote')
  await routeTo('me/settings')
  const before=state(),pass='local-test-backup-1'
  act('encrypted');fill('pass',pass);fill('pass2',pass);submit('encrypt')
  await until(()=>downloads.length,'encrypted download')
  const raw=await downloads[0].text()
  assert.doesNotMatch(raw,/只存在本机/)
  assert.equal(JSON.parse(raw).format,'life-windows-aes-gcm-v1')
  await loadFile(raw);fill('pass','not-the-password');submit('unlock')
  await until(()=>get('.dialog-state').textContent.includes('口令错误'),'reject wrong key')
  assert.deepEqual(state(),before)
  fill('pass',pass);submit('unlock')
  await until(()=>get('#dt').textContent==='导入前请核对','recovered')
  assert.match(get('dialog').textContent,/1 篇日记/)
  assert.deepEqual(state(),before)
  act('close')
  await loadFile('{"schema":1,"profile":"broken"}')
  assert.deepEqual(state(),before)
  assert.match(get('#toast').textContent,/未改变/)
})
test('corrupt records, another active tab and denied storage receive visible warnings',async t=>{
  const a=start(t,{store:'invalid'})
  assert.match(a.get('#warning').textContent,/格式异常/)
  await a.routeTo('W022')
  assert.equal(a.w.localStorage.getItem(KEY),'invalid')
  const b=start(t,{dontSave:true})
  assert.match(b.get('#warning').textContent,/无法持久保存/)
  b.submit('finder')
  await pause(10)
  assert.equal(b.w.location.hash,'#results')
  const c=start(t)
  c.w.dispatchEvent(new c.w.StorageEvent('storage',{key:KEY}))
  assert.match(c.get('#warning').textContent,/其他标签/)
  await c.routeTo('W041')
  assert.equal(c.w.localStorage.getItem(KEY),null)
})
test('every indexed window, comparison, example, account tab and static route renders without holes',async t=>{
  const {w,get,all,calls}=start(t)
  const stories=require('../content/stories.json')
  const ids=[...require('../content/windows.json').map(v=>v.id),...stories.map(v=>v.id),
    ...Array.from(new Set(stories.map(v=>'pair/'+v.window))),
    'home','explore','care','quiz','results','stories','stories/wall','guide','action',
    ...['notes','goals','revisits','drafts','saved','trail','care','action','settings'].map(v=>'me/'+v)]
  for(const id of ids){
    w.history.replaceState(null,'','#'+id)
    w.dispatchEvent(new w.HashChangeEvent('hashchange'))
    const text=get('main').textContent
    assert.doesNotMatch(text,/undefined|NaN|这条链接没有对应/,id)
    assert.ok(text.trim().length>20,id)
    const elements=all('[id]').map(el=>el.id)
    assert.equal(new Set(elements).size,elements.length,id+' has duplicate identifiers')
    for(const el of all('label[for]'))assert.ok(w.document.getElementById(el.htmlFor),id)
  }
  assert.equal(calls.length,0)
})

test('the offline archive, forum links and collapsible story filters work without exposing profile data',async t=>{
  const {get,act,fill,routeTo,all,calls}=start(t,{route:'stories'})
  assert.equal(get('footer a[download]').getAttribute('href'),'https://pkuhanchao-lgtm.github.io/LifeWindows/downloads/LifeWindows-offline.zip')
  assert.equal(get('main a[href$="/discussions"]').getAttribute('href'),'https://github.com/pkuhanchao-lgtm/LifeWindows/discussions')
  assert.equal(get('.filterToggle').getAttribute('aria-expanded'),'false')
  act('showFilters')
  assert.equal(get('.filterToggle').getAttribute('aria-expanded'),'true')
  fill('s-source','fiction');fill('s-age','25');fill('s-gender','女')
  const result=all('#feeditems .teaser').length
  assert(result>0)
  act('showFilters')
  assert.equal(get('.filterToggle').textContent,'筛选 · 3')
  assert.equal(all('#feeditems .teaser').length,result)
  await routeTo('stories/W022')
  assert.equal(get('.filterToggle').textContent,'筛选')
  assert.equal(get('#s-age').value,'')
  assert.equal(calls.length,0)
})

test('all review routes quote public copy and never attach a reader response, diary or profile to a URL',async t=>{
  const {get,act,fill,submit,routeTo,all,calls,w,copies,state}=start(t)
  fill('age','62');fill('gender','女');act('tag','照护');submit('finder');await pause(12)
  await routeTo('W022');fill('diary','PRIVATE-REVIEW-NOTE');submit('privateNote')
  assert.equal(get('.underStep a').hash,'#review/W022')
  await routeTo('review/W022')
  const source=JSON.parse(html('content/windows.json'))
  const before=w.localStorage.getItem(KEY)
  assert.equal(all('#reviewWin option').length,108)
  for(const x of source){
    await routeTo('review/'+x.id)
    assert.equal(get('#reviewWin').value,x.id)
    assert.ok(get('#reviewQuote').textContent.includes(x.step))
    assert.equal(get('[data-a="copyReview"]').disabled,true)
    assert.ok(get('main a[href$="/issues/4"]'))
    assert.ok(get('main a[href$="/discussions/3"]'))
    const u=new URL(get('#reviewIssue').href)
    assert.equal(u.origin+u.pathname,'https://github.com/pkuhanchao-lgtm/LifeWindows/issues/new')
    assert.ok(u.searchParams.get('title').startsWith('['+x.id+'][挑错]'))
    assert.ok(u.searchParams.get('body').includes(x.step))
    assert.ok(u.href.length<3000)
    assert.ok(!decodeURIComponent(u.href).includes('PRIVATE-REVIEW-NOTE'))
  }
  await routeTo('review/W022')
  for(const k of ['step','signal','repair','question','cost','age']){
    fill('reviewSlot',k)
    const quote=get('#reviewQuote').textContent
    assert.ok(quote.includes(k==='age'?source[21].lo+'–'+source[21].hi:source[21][k]))
    for(let i=0;i<4;i++){
      act('critique',i)
      assert.equal(get('[data-a="critique"][aria-pressed="true"]').dataset.id,String(i))
      const u=new URL(get('#reviewIssue').href)
      assert.ok(u.searchParams.get('body').includes(quote))
      assert.ok(u.searchParams.get('body').includes(get('#reviewPrompt').textContent))
    }
  }
  const privateText='PRIVATE-REVIEW-INPUT & <script>TEST</script>'
  fill('reviewReply',privateText)
  assert.equal(get('[data-a="copyReview"]').disabled,false)
  assert.ok(all('a').every(a=>!decodeURIComponent(a.href).includes('PRIVATE-')))
  act('copyReview');await pause(10)
  assert.ok(copies.at(-1).endsWith(privateText)&&!copies.at(-1).includes('PRIVATE-REVIEW-NOTE'))
  assert.equal(w.localStorage.getItem(KEY),before)
  fill('reviewWin','W085')
  assert.equal(get('#reviewWin').value,'W022')
  get('#dialog button[data-a="close"]').click()
  await pause(20);assert.equal(get('#reviewReply').value,privateText)
  fill('reviewWin','W085');act('changeReview','W085');await pause(20)
  assert.equal(w.location.hash,'#review/W085')
  assert.equal(get('#reviewReply').value,'')
  assert.ok(get('#reviewQuote').textContent.includes(source[84].step))
  assert.equal(calls.length,0)
})
test('reader feedback works offline with blocked storage, clipboard fallback and invalid links',async t=>{
  const {get,act,fill,routeTo,w,calls}=start(t,{route:'review',offline:true,dontSave:true})
  assert.equal(get('#reviewWin').value,'W022')
  fill('reviewWin','W082');await pause(16)
  w.navigator.clipboard.writeText=async()=>{throw Error('unavailable')}
  fill('reviewReply','不能按一个周三分工。');act('copyReview');await pause(10)
  assert.match(get('#manual').value,/W082[\s\S]*不能按一个周三分工/)
  for(const id of ['W999','W001/bogus','%3Cimg%20src%3Dx%3E']){
    await routeTo('review/'+id)
    assert.match(get('main').textContent,/没有对应/)
    assert.equal(w.document.querySelector('#reviewIssue'),null)
  }
  assert.equal(calls.length,0)
})

test('English and Chinese search, journals, actions and drafts share a stable record without translating reader text',async t=>{
  const a=start(t,{en:true})
  assert.equal(a.doc.documentElement.lang,'en')
  assert.equal(a.doc.title,'Is Now the Right Time?')
  a.fill('age','31');a.fill('gender','Woman');a.act('tag','switch');a.act('tag','parenting');a.submit('finder')
  await until(()=>a.all('.result').length===3,'English results')
  const ids=['#W022','#W084','#W028']
  assert.deepEqual(a.all('.result h2 a').map(e=>e.hash),ids)
  assert.deepEqual(a.state().profile.situations,['转行','育儿'])
  await a.routeTo('W022')
  assert.equal(a.get('header .langSwitch').href,'https://example.test/LifeWindows/#W022')
  const diary='Private: my words 女 Goal switch. <script>NO</script>'
  a.fill('diary',diary);a.submit('privateNote');a.act('mark','W022:0');a.act('bookmark','W022')
  assert.equal(a.state().status.W022,'目标')
  a.act('share','W022')
  assert.match(a.get('#copytext').value,/LifeWindows\/en\/#W022/)
  assert.doesNotMatch(a.get('#copytext').value,/Private|parenting|Woman|女/)
  a.act('close');a.act('focus')
  await until(()=>a.all('#missionNote').length,'Focus')
  a.all('[data-check]')[0].click();a.fill('missionNote','Keep these exact words.')
  await a.routeTo('write/W085/1')
  a.fill('ctitle','An old photo');a.fill('cscene','One evening with my aunt');a.fill('cchoice','I asked who took it')
  a.fill('cafter','She showed me another picture');a.fill('cg','Man');a.fill('ca','29');a.act('draft')
  const id=a.state().drafts[0].id
  assert.equal(a.get('header .langSwitch').hash,'#write/draft/'+id)
  assert.equal(a.state().drafts[0].kind,'抓住了')
  assert.equal(a.state().drafts[0].gender,'男')
  const b=start(t,{route:'write/draft/'+id,store:JSON.stringify(a.state())})
  assert.equal(b.get('#warning').textContent,'')
  assert.equal(b.get('#ctitle').value,'An old photo')
  assert.equal(b.get('#channel').value,'翻盘局')
  b.fill('cask','写下老照片背后的故事。')
  await b.routeTo('action')
  assert.equal(b.get('#missionNote').value,'Keep these exact words.')
  assert(b.all('[data-check]')[0].checked)
  assert.match(b.all('.task')[1].textContent,/第一行/)
  await b.routeTo('W022')
  assert.equal(b.state().notes[0].text,diary)
  assert.equal(b.get('header .langSwitch').href,'https://example.test/LifeWindows/en/#W022')
  const c=start(t,{en:true,route:'write/draft/'+id,store:JSON.stringify(b.state())})
  assert.equal(c.get('#cask').value,'写下老照片背后的故事。')
  assert.equal(c.get('#cg').value,'Man')
  assert.equal(c.get('#channel').value,'Turning points')
  await c.routeTo('home')
  assert.equal(c.get('#gender').value,'Woman')
  assert.equal(c.get('[data-id="parenting"]').getAttribute('aria-pressed'),'true')
  assert.equal(a.calls.length+b.calls.length+c.calls.length,0)
})

test('every English route, correction and language link works offline with no requests',async t=>{
  const {w,get,all,act,fill,calls}=start(t,{en:true,offline:true})
  const en=require('../skills/life-windows/assets/guide.en.json')
  for(const route of [...en.windows.map(x=>x.id),...en.stories.map(x=>x.id),...new Set(en.stories.map(x=>'pair/'+x.window)),
    'home','results','care','action','stories','stories/wall','explore','guide','quiz','write/W085/2','me/settings',
    'me/notes','me/goals','me/drafts','me/revisits','me/saved','me/trail','me/care','me/action',...en.windows.map(x=>'review/'+x.id)]){
    w.history.replaceState(null,'','#'+route)
    w.dispatchEvent(new w.HashChangeEvent('hashchange'))
    const text=get('main').textContent
    assert.doesNotMatch(text,/undefined|NaN|[\u3400-\u9fff]|No matching page|Life Windows/,route)
    assert.equal(get('header .langSwitch').href,'https://example.test/LifeWindows/downloads/LifeWindows.html#'+route)
    assert.equal(new Set(all('[id]').map(x=>x.id)).size,all('[id]').length,route)
    for(const e of all('label[for]'))assert.ok(w.document.getElementById(e.htmlFor),route)
    if(route.startsWith('review/')){
      const k=route.slice(7),entry=en.windows.find(x=>x.id===k)
      assert(get('#reviewQuote').textContent.includes(entry.step))
      assert.equal(all('#reviewWin option').length,108)
      assert.equal(all('#reviewSlot option').length,6)
      assert.equal(all('[data-a=critique]').length,4)
      const link=new URL(get('#reviewIssue').href)
      assert(link.searchParams.get('body').includes('/LifeWindows/en/#'+k))
      assert(link.searchParams.get('title').startsWith('['+k+'][Correction]'))
      assert(link.href.length<3000)
    }
  }
  fill('reviewReply','MY PRIVATE DRAFT');act('critique',2);fill('reviewSlot','cost')
  for(const el of all('a'))assert.doesNotMatch(decodeURIComponent(el.href),/MY PRIVATE DRAFT/)
  assert.doesNotMatch(w.localStorage.getItem(KEY)||'',/MY PRIVATE DRAFT/)
  assert.equal(get('footer a[download]').getAttribute('href'),'https://pkuhanchao-lgtm.github.io/LifeWindows/downloads/LifeWindows-offline.zip')
  assert.equal(calls.length,0)
})

test('English preview copies only public prose, Chinese reader parses the same post and vice versa',async t=>{
  const a=start(t,{en:true,route:'write/W085/2'})
  a.fill('ctitle','The photo on the shelf');a.fill('cscene','I was packing a box.')
  a.fill('cchoice','I asked about the picture.');a.fill('cafter','We kept the album.')
  a.fill('cask','Will you call me at me@example.test?');a.submit('compose')
  assert.match(a.get('#dt').textContent,/privacy/)
  a.act('close');a.fill('cask','What would you ask?');a.submit('compose')
  assert(a.get('#send').disabled)
  a.get('#consent').click();a.act('send')
  await until(()=>a.all('.dialog-state a').length,'GitHub link')
  const url=new URL(a.get('.dialog-state a').href)
  assert.equal(url.searchParams.get('title'),'[W085][Still deciding] The photo on the shelf')
  assert.equal(url.searchParams.has('body'),false)
  assert.match(a.copies[0],/Section Dilemmas/)
  assert.doesNotMatch(a.copies[0],/Age then|Gender|example.test/)
  const post={title:url.searchParams.get('title'),body:a.copies[0],user:{login:'reader'},number:55}
  const b=start(t,{route:'stories/W085',fetchResult:()=>({ok:true,status:200,json:async()=>[post]})})
  assert.equal(b.calls.length,0);b.act('load')
  await until(()=>b.all('a[href="#G55"]').length,'reading an English issue in Chinese')
  assert.match(b.get('a[href="#G55"]').textContent,/正纠结/)
  const c=start(t,{en:true,route:'stories/W085',fetchResult:()=>({ok:true,status:200,json:async()=>[
    {...post,title:'[W085][抓住了] 家里的老照片',body:'栏目 翻盘局\n当时年龄 29\n性别 男\n一段亲历 <img src=x>'}]})})
  c.act('load');await until(()=>c.all('a[href="#G55"]').length,'reading a Chinese issue in English')
  assert.match(c.get('a[href="#G55"]').textContent,/Went for it/)
  assert.match(c.get('a[href="#G55"]').textContent,/家里的老照片/)
  assert.equal(c.all('main img').length,0)
  assert.equal(a.calls.length,0)
})

test('encrypted backup from English is accepted in Chinese and the other way around',async t=>{
  const pass='offline-test-phrase-123'
  for(const en of [true,false]){
    const a=start(t,{en,route:'me/notes'})
    a.fill('diaryMe','Same words in both languages 人生');a.submit('newNote')
    await a.routeTo('me/settings')
    a.act('encrypted');a.fill('pass',pass);a.fill('pass2',pass);a.submit('encrypt')
    await until(()=>a.downloads.length,'save encrypted')
    const raw=await a.downloads[0].text()
    assert.doesNotMatch(raw,/Same words/)
    const b=start(t,{en:!en,route:'me/settings'})
    await b.loadFile(raw);b.fill('pass',pass);b.submit('unlock')
    await until(()=>b.get('#dt').textContent===(en?'导入前请核对':'Check before importing'),'recover backup')
    assert.match(b.get('dialog').textContent,en?/1 篇日记/:/1 journal entr/)
    assert.equal(b.w.localStorage.getItem(KEY),null,'Preview does not overwrite existing data')
  }
})

test('paired sources and reported experiences stay separate, navigable and local in both languages',async t=>{
 for(const en of [false,true]){
  const {doc,w,get,act,fill,all,routeTo,calls}=start(t,{route:'evidence',en,offline:true})
  const records=JSON.parse(get('#data').textContent).evidence
  assert.equal(all('.pairCard').length,records.length)
  const pdf=get('main a[href*="LifeWindows-evidence"]')
  assert.equal(pdf.href,'https://pkuhanchao-lgtm.github.io/LifeWindows/downloads/LifeWindows-evidence'+(en?'-en':'')+'.pdf')
  assert.equal(new Set(records.flatMap(r=>r.windows)).size,108)
  assert.equal(get('.pairCard').hash,'#evidence/E28')
  for(const group of ['research','guidance','law','dates']){
    fill('pairKind',group)
    assert.equal(all('.pairCard').length,records.filter(r=>r.group===group).length)
  }
  act('resetPairs')
  fill('pairSearch','W004')
  assert.equal(all('.pairCard').length,3)
  fill('pairKind','dates')
  assert.equal(all('.pairCard').length,1)
  fill('pairSearch','secret-local-string')
  assert.equal(all('.pairCard').length,0)
  assert(!Array.from(doc.links).some(x=>x.href.includes('secret-local-string')))
  assert(!JSON.stringify(w.localStorage).includes('secret-local-string'))
  act('resetPairs')
  for(const r of records){
    await routeTo('evidence/'+r.id)
    assert.equal(get('h1').textContent,r.title)
    assert.deepEqual(all('.sourceLink').map(x=>x.href),[r.sourceURL,r.caseURL])
    assert.ok(get('.account').textContent.includes(r.story))
    assert.ok(get('.basis').textContent.includes(r.limit))
    assert.deepEqual(all('.choiceReply a').map(x=>x.hash),[0,1,2].map(i=>'#write/'+r.windows[0]+'/'+i).concat('#stories/'+r.windows[0]))
    assert.equal(all('.ratePlot').length,r.plot?1:0)
    if(r.plot)assert.deepEqual(all('.rateRow strong').map(x=>x.textContent),r.plot.values.map(x=>x+'%'))
    assert.ok(get('#header .langSwitch').href.endsWith('#evidence/'+r.id))
    assert.ok(new URL(get('.proofMeta a').href).searchParams.get('title').includes(r.id))
  }
  for(const bad of ['evidence/unknown','evidence/E01/more','evidence/E01%3Fprivate']){
   await routeTo(bad);assert.equal(all('.pairDetail').length,0)
  }
  await routeTo('W001')
  assert.equal(all('.noPair').length,0)
  assert.deepEqual(all('[data-evidence]').map(a=>a.dataset.evidence),['E45'])
  await routeTo('W061')
  assert.equal(all('[data-evidence]').length,2)
  assert.equal(all('.ruler').length,0)
  await routeTo('explore');fill('f-focus','proof')
  assert.equal(parseInt(get('#matches h2').textContent),new Set(records.filter(r=>r.group==='research').flatMap(r=>r.windows)).size)
  fill('f-focus','rules')
  assert.equal(parseInt(get('#matches h2').textContent),new Set(records.filter(r=>['law','dates'].includes(r.group)).flatMap(r=>r.windows)).size)
  assert.equal(calls.length,0)
 }
})
test('a parent can read about teeth, eyesight and school applications without entering any child details',async t=>{
 const {get,act,fill,routeTo,all,calls}=start(t)
 fill('age','35');act('tag','育儿')
 assert.equal(all('.familyHelp input').length,0)
 assert.deepEqual(all('.familyHelp a').map(x=>x.hash),['#W061','#W062','#W004'])
 for(const k of ['W061','W062','W004','W100']){
  await routeTo(k)
  assert.equal(all('.ruler').length,0)
  assert.ok(get('.byneed').textContent.trim())
  assert.ok(!get('.essay').textContent.includes('已错过'))
 }
 assert.equal(calls.length,0)
})
