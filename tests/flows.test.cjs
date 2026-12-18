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
function start(t,{route='home',store,offline=false,fetchResult,dontSave=false}={}){
  const errors=[],calls=[],downloads=[],copies=[]
  const vc=new VirtualConsole()
  vc.on('jsdomError',e=>errors.push(e.detail?.message||e.message))
  const dom=new JSDOM(html(offline?'downloads/LifeWindows.html':'index.html'),{
    url:'https://example.test/LifeWindows/#'+route,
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
