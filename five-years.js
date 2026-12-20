// Review the guide against the past. No profiles, drafts, ratings or query strings are saved.
;(() => {
  'use strict'
  const main = document.getElementById('desk')
  const english = document.documentElement.lang === 'en'
  const t = (zh,en) => english ? en : zh
  const E = window.LifeEngine
  const repo = 'https://github.com/pkuhanchao-lgtm/LifeWindows'
  const book = t('./','./en/')
  const invite = document.querySelector('link[rel=canonical]').href
  const safe = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const ext = (url,words,cls='') => '<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+safe(url)+'">'+safe(words)+'</a>'
  const by = id => document.getElementById(id)
  const view = html => { main.innerHTML=html; main.focus({preventScroll:true}); window.scrollTo(0,0) }
  const picture = `<svg aria-hidden="true" class="picture" viewBox="0 0 450 186" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="stampclip"><rect x="17" y="13" width="219" height="148" rx="2"/></clipPath>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b9d9cb"/><stop offset=".75" stop-color="#ffe7b8"/></linearGradient>
    </defs>
    <g transform="translate(4 13) rotate(-4 124 86)">
      <rect x="8" y="4" width="237" height="166" rx="3" fill="#fffefa" stroke="#adbcaa" stroke-dasharray="2 4"/>
      <g clip-path="url(#stampclip)">
        <rect x="17" y="13" width="219" height="148" fill="url(#sky)"/><circle cx="163" cy="78" r="34" fill="#ff7949"/>
        <path fill="#90baa7" d="M17 63q53 1 84 28t72 7q34-18 64-21v86H17"/>
        <path fill="#347c73" d="M17 98Q49 66 96 104T237 91V164H17Z"/>
        <path fill="#19524a" d="M17 113q50 5 95 25 82-43 125-28v55H17Z"/>
        <path fill="#ffedbd" d="M63 162c17-32 101-28 71-49 53 15-43 28-34 49"/>
        <path stroke="#163f39" stroke-width="1.9" fill="none" d="M63 49q8-1 12 4 4-7 12-7M89 35q7-1 10 4 4-5 9-5"/>
      </g>
    </g>
    <g transform="rotate(12 302 80)" fill="none" stroke="#416e60" opacity=".89">
      <circle cx="291" cy="89" r="53" stroke-width="2"/><circle cx="291" cy="89" r="46"/>
      <path d="M212 81h199m-199 16h199" stroke-width="2"/>
      <path d="M363 65q12-8 27 0t36 0M363 113q12-8 27 0t36 0"/>
      <text x="291" y="72" font-size="23" font-family="Georgia,serif" text-anchor="middle" fill="#416e60" stroke="none">− 5</text>
      <path d="M275 114h32m-16-7v14"/>
    </g>
  </svg>`
  const options = [t('当时有用','Helpful'),t('来早了','Too early'),t('来晚了','Too late'),t('没说中','Off the mark')]
  let data, age='', selected=[], expanded=false, preview=false, answers=[], rows=[]
  const clean = () => { age=''; selected=[]; expanded=false; preview=false; rows=[]; answers=[] }
  const acceptedAge = () => /^([5-9]|[1-9]\d|100)$/.test(age)
  function start() {
    view(`<section class="intro">
      <div><p class="number">${t('给五年前的自己　/　01','POSTCARDS TO MY PAST SELF　/　01')}</p>
      <h1>${t('五年前，哪句话<br>你真想<em>早点听到</em>？','What do you wish someone had told you <em>five years ago?</em>')}</h1>
      <p class="explain">${t('按那一年的处境，查出三条提醒。这回换你来挑错，毕竟后来发生了什么，你知道，指南不知道。','Think back to what was on your mind. You know what happened next. Which of these three suggestions would have helped?')}</p>
      ${picture}</div>
      <form id="past" class="paper setup" novalidate autocomplete="off">
        <label for="age">${t('你今年几岁？','How old are you today?')}</label>
        <div class="age"><input id="age" type="text" inputmode="numeric" value="${safe(age)}" placeholder="${t('如 32','e.g. 32')}" aria-describedby="then error"><output for="age" id="then" class="output"></output></div>
        <fieldset aria-describedby="error"><legend>${t('五年前，你在忙什么？','What mattered then?')} <span class="small" id="count"></span></legend>
        <div class="choose" id="topics"></div><button type="button" class="link" id="expand" aria-controls="topics"></button></fieldset>
        <p class="error" id="error" role="alert"></p>
        <div class="ctas"><button type="submit" class="btn">${t('查当年的三件事','Get my three cards')} <span aria-hidden="true">→</span></button>
        <button type="button" class="link" id="example">${t('先看一个例子','Try an example')}</button></div>
        <p class="privacy">${t('可用假设年龄。选择和评价只留在本页，不改日记，刷新清空。','A made-up age works. Choices and ratings stay on this page. Refresh to clear them. Your journal stays untouched.')}</p>
      </form></section>
      <div class="band"><p>${t('108 个窗口，22 种处境。每条都能查依据、读有出处的经历。','108 decisions, 22 situations. Each topic includes a source and a published account.')}</p><div class="tools">
      <a href="${book}">${t('直接查现在','Explore today')} →</a>${ext(repo+'/issues/4',t('围观读者挑错','See reader feedback'))}</div></div>`)
    function when(){
      age=by('age').value.trim()
      by('then').textContent=acceptedAge()?t('→  当年 '+(Number(age)-5)+' 岁','→  Age '+(Number(age)-5)+' then'):t('自动减 5 岁','We’ll subtract five')
      by('error').textContent=''
      by('age').removeAttribute('aria-invalid')
    }
    function choices(){
      const el=by('topics')
      if(!el.childElementCount) {
        const first=[17,12,3,13,7,19]
        const order=[...first,...data.situations.map((_,i)=>i).filter(i=>!first.includes(i))]
        el.innerHTML=order.map(i=>'<button class="pill" type="button" data-topic="'+i+'">'+safe(data.situations[i].title)+'</button>').join('')
      }
      Array.from(el.children).forEach((b,pos)=>{
        const chosen=selected.includes(Number(b.dataset.topic))
        b.hidden=!expanded&&pos>=6&&!chosen
        b.setAttribute('aria-pressed',String(chosen))
      })
      by('count').textContent=t('可略　'+selected.length+' / 3','Optional · '+selected.length+' / 3')
      by('expand').textContent=expanded?t('收起','Show fewer'):t('看全部 22 种处境','See all 22 situations')
      by('expand').setAttribute('aria-expanded',String(expanded))
    }
    by('topics').addEventListener('click',event=>{
      const b=event.target.closest('[data-topic]')
      if(!b)return
      const i=Number(b.dataset.topic)
      by('error').textContent=''
      if(selected.includes(i))selected=selected.filter(n=>n!==i)
      else if(selected.length<3)selected.push(i)
      else {by('error').textContent=t('最多选三种。再点一次已选项，就可以换。','Choose up to three. Tap a selected one to replace it.');return}
      choices()
    })
    by('expand').onclick=()=>{expanded=!expanded;choices()}
    by('age').oninput=when
    by('past').onsubmit=event=>{
      event.preventDefault()
      when()
      if(!acceptedAge()){
        by('error').textContent=t('请填 5 到 100 之间的整数，也可以直接看例子。','Enter a whole number from 5 to 100, or try the example.')
        by('age').setAttribute('aria-invalid','true')
        by('age').focus()
        return
      }
      preview=false
      showResults()
    }
    by('example').onclick=()=>{preview=true;showResults()}
    when(); choices()
  }
  function showResults(){
    const state=E.fresh()
    const actualAge=preview?32:Number(age)
    const tags=(preview?[17,13,7]:selected).map(i=>data.situations[i])
    state.profile.age=actualAge-5
    state.profile.situations=tags.map(s=>s.id)
    rows=E.shortlist(E.rank(data,state),state).map(r=>r.w)
    answers=[null,null,null]
    const canPost=!preview&&actualAge>=18
    const context=tags.map(s=>s.title).join(t('、',', '))
    view(`<section class="results">
      <div class="line"><span class="number">${preview?t('示例 · 今年 32 岁','EXAMPLE · AGE 32 TODAY'):t('给五年前的自己　/　02','POSTCARDS TO MY PAST SELF　/　02')}</span>
      <button type="button" class="link" id="again">${preview?t('换成我的情况','Try my own situation'):t('修改年龄和处境','Change age or situations')}</button></div>
      <h1>${t('寄给 '+state.profile.age+' 岁的自己','Three notes to your '+state.profile.age+'-year-old self')}</h1>
      <p class="explain">${safe(context||t('只按当年的年龄选题','Based on age alone'))} · ${t('点一下就能评价，评价只留在本页。','Rate each suggestion privately. Only you see the answers.')}</p>
      <div class="cards">${rows.map((w,i)=>postcard(w,i)).join('')}</div>
      <section class="conclusion" id="response"></section>
      <section class="shareRow"><div>
        <h2>${t('也寄给一个老朋友','Try this with an old friend')}</h2>
        <p>${t('只分享空白入口，不带年龄、处境或评价。','Only the blank page is shared. Your age, circumstances and ratings stay here.')}</p>
        <div class="shareControls"><button class="btn" id="send">${t('分享给朋友','Share the link')}</button><button class="quietbutton" id="copy">${t('复制链接','Copy link')}</button></div>
        <span id="notice" class="small" role="status"></span><input id="manual" aria-label="${t('手动复制链接','Copy the link manually')}" readonly hidden value="${safe(invite)}">
      </div><div><h2>${t('以后还想再查？','Want to come back?')}</h2>
      <p>${t('在 GitHub 点 Star，换个年纪再打开。','Star the guide on GitHub to find it again when life changes.')}</p>
      <div class="shareControls">${ext(repo,'☆  '+t('去 GitHub 点 Star','Star on GitHub'),'star')}<button class="link" id="clear">${t('清空重来','Clear and restart')}</button></div></div></section>
    </section>`)
    by('clear').onclick=()=>{clean();start()}
    by('again').onclick=start
    by('copy').onclick=copy
    by('send').onclick=share
    if(!navigator.share)by('send').hidden=true
    for(const b of main.querySelectorAll('[data-choice]'))b.onclick=()=>{
      const i=Number(b.dataset.row), n=Number(b.dataset.choice)
      answers[i]=answers[i]===n?null:n
      for(const other of by('choice'+i).children)other.setAttribute('aria-pressed',String(answers[i]===Number(other.dataset.choice)))
      const quote=by('quote'+i)
      quote.hidden=answers[i]===null
      quote.innerHTML=quote.hidden?'':promptFor(rows[i],answers[i],canPost)
      updateSummary(canPost)
    }
    updateSummary(canPost)
  }
  function postcard(w,i){
    const then=(preview?32:Number(age))-5
    const hasContext=(preview||selected.length>0)
    const extra=(!w.byNeed && (then<w.lo||then>w.hi))
      ? (then<w.lo
        ? t('可以提前看，不必等到 '+w.lo+' 岁。','You can explore this before age '+w.lo+'.')
        : t('过了参考年龄，也可以试另一条路。','Past this range? You still have options.'))
      :''
    const whyHere=extra ? '<p class="hint">'+(hasContext?t('处境优先。','Your circumstances matter more than the age range. '):'')+extra+'</p>' : ''

    const pairs=data.evidence.filter(e=>e.windows.includes(w.id))
    const timing=w.byNeed?(['W004','W100'].includes(w.id)?t('查当期公告','Check current rules'):t('看实际需要','When needed')):t('参考 '+w.lo+'–'+w.hi+' 岁','Suggested ages '+w.lo+'–'+w.hi)
    return `<article class="paper card"><div class="stamp"><b>0${i+1}</b><span class="mark">${safe(w.id)} · ${safe(timing)}</span></div>
      <h2>${safe(w.title)}</h2><div class="action"><p>${safe(w.step)}</p>${whyHere}</div>
      <details class="why"><summary>${t('等等会怎样？现在怎么补？','What if I wait? Can I still try?')}</summary>
        <div><strong>${t('再等等','If you wait')}</strong>　${safe(w.cost)}</div><div><strong>${t('换条路','Another way')}</strong>　${safe(w.repair)}</div>
      </details>
      <div class="receipts">${ext(book+'#'+w.id,t('读完整提醒','Full advice')+' ↗')}${pairs.map(e=>ext(book+'#evidence/'+e.id,t('依据与亲历 ','Evidence & story ')+e.id+' ↗')).join('')}</div>
      <div class="score"><h3 id="rate${i}">${t('当年听见这句，你会觉得…','Back then, this would have been…')}</h3>
      <div id="choice${i}" class="choose" role="group" aria-labelledby="rate${i}">${options.map((label,n)=>'<button data-row="'+i+'" data-choice="'+n+'" aria-pressed="false">'+label+'</button>').join('')}</div>
      <div class="quote" aria-live="polite" id="quote${i}" hidden></div></div></article>`
  }
  function promptFor(w,n,canPost){
    const q=[w.question,t('你当时还缺什么条件？','What would have needed to change first?'),t('在哪个节点之前听到才有用？','When would this have made a difference?'),t('如果只能留一句，你会换成哪句？','What would you say instead?')][n]
    if(!canPost)return safe(q)
    const review=ext(book+'#review/'+w.id,t('帮这句挑错','Suggest a correction')+' ↗')
    return safe(q)+review+'<div class="mini">'+[t('错过了','I missed it'),t('抓住了','I took it'),t('还在选','Still deciding')].map((s,j)=>ext(book+'#write/'+w.id+'/'+j,s+' ↗')).join('')+'</div>'
  }
  function updateSummary(canPost){
    const count=answers.filter(v=>v!==null).length, useful=answers.filter(v=>v===0).length
    const complete=count===3
    const headline=!complete?t('哪一句值得寄回去？','Which one would you send back?'):useful===0?t('那年用不上这三条。你会补哪一句？','None helped. What would you add?'):t('你留下了 '+useful+' 句。后来呢？','You’d send back '+useful+' of the 3. What happened next?')
    let cue=complete&&useful===0?t('“那一年，我最需要有人提醒我的，其实是……”','“What I really needed someone to tell me was…”'):t('“那一年，我选了____。过了五年，最意外的变化是____。”','“I chose ____. Five years later, the biggest surprise was ____.”')
    if(!complete)cue=t('点选上面三张卡片，看看你会留下哪句、改掉哪句。','Rate the cards above. Which suggestions would you keep, and which would you change?')
    const postLink=canPost?ext(repo+'/issues/4',t('去读者挑错帖回一句','Leave a note on GitHub')+' ↗','quietbutton'):''
    const privacy=canPost?t('评价不会自动发出。只有你主动在 GitHub 提交才会公开账号和正文。分享限成年人，请隐去姓名、单位、联系方式和未成年人信息。','Your ratings stay private. Only submitting on GitHub publishes your username and text. Adults only. Omit names, employers, contact details and information about minors.'):preview?t('这是示例，换成你自己的情况再分享经历。','This is an example. Use your own situation to share a story.'):t('可以私下想一想。公开分享仅限成年人。','Take a moment to reflect privately. Public sharing is for adults only.')
    by('response').innerHTML=`<div role="status"><p class="tag">${t('已评价','RATED')}　${count} / 3</p><h2>${headline}</h2></div>
    <p>${cue}</p><div class="ctas">${preview?'<button id="own" class="btn">'+t('试试我的情况','Try my own situation')+'</button>':ext(book,t('查今天的三件事','Explore today')+' ↗','btn')}${complete?ext(t('./fourth-card.html','./fourth-card-en.html'),t('私下写第四张','Write a fourth card in private')+' ↗','quietbutton'):''}${postLink}</div>
    <p class="privacy">${privacy}</p>`
    if(preview)by('own').onclick=start
  }
  async function copy(){
    by('manual').hidden=true
    try{await navigator.clipboard.writeText(invite);by('notice').textContent=t('空白入口已复制。','Blank link copied.')}
    catch{by('notice').textContent=t('请手动复制下面的链接。','Copy the link below.');by('manual').hidden=false;by('manual').select()}
  }
  async function share(){
    try{await navigator.share({title:document.title,text:t('五年前，哪句话你真想早点听到？','What do you wish you’d heard five years ago?'),url:invite})}
    catch(e){if(e.name!=='AbortError')await copy()}
  }
  async function load(){
    try{
      if(!E)throw Error('engine')
      const file='./skills/life-windows/assets/guide'+t('','.en')+'.json'
      const r=await fetch(file,{credentials:'omit',referrerPolicy:'no-referrer'})
      if(!r.ok)throw Error('unavailable')
      data=await r.json()
      if(data.windows.length!==108||data.situations.length!==22||!Array.isArray(data.evidence))throw Error('data')
      start()
    }catch{
      view('<h1>'+t('这次没能打开资料。','The guide didn’t load.')+'</h1><p class="explain">'+t('请检查网络，或直接打开完整指南。','Check your connection or open the full guide.')+'</p><div class="band"><button class="btn" id="reload">'+t('重试','Try again')+'</button><a href="'+book+'">'+t('打开完整指南','Open the full guide')+'</a></div>')
      by('reload').onclick=()=>location.reload()
    }
  }
  window.addEventListener('pageshow',e=>{if(e.persisted&&data){clean();start()}})
  load()
})()
