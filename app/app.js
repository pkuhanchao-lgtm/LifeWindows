/* LifeWindows · Offline reader and writing desk. No trackers or remote scripts. */
;(function () {
'use strict'

const E=window.LifeEngine, $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const data=JSON.parse($('#data').textContent), {windows:W,stories:S,situations:T,care:C,references:Refs}=data
const GH='https://github.com/pkuhanchao-lgtm/LifeWindows', WEB='https://pkuhanchao-lgtm.github.io/LifeWindows/'
const API='https://api.github.com/repos/pkuhanchao-lgtm/LifeWindows/issues', KEY='lifewindows.personal.v1'
const {day,phase,kinds,channels,genders,states,themes,phases}=E
const $main=$('#main'), dlg=$('#dialog')
const v=id=>document.getElementById(id)?.value??''
const win=id=>W.find(w=>w.id===id), story=id=>[...live,...S].find(s=>s.id===id)
const opts=(items,sel)=>items.map((item,i)=>{const [value,label]=Array.isArray(item)?item:[item,item];return `<option value="${h(value)}"${String(value)===String(sel)?' selected':''}>${h(label)}</option>`}).join('')
const h=t=>String(t??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)
const now=()=>day()
const toggle=(list,id)=>list.includes(id)?list.filter(i=>i!==id):[id,...list]
const areas=[...new Set(W.map(w=>w.area))], topic=k=>T.find(t=>t.id===k)?.title
const icons={
  windows:'M3 3h18v18H3z M12 3v18 M3 12h18',
  book:'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zm0 0v14',
  heart:'M12 21 3.7 12.8C-2 6.5 6.5-.8 12 5.6 17.5-.8 26 6.5 20.3 12.8z',
  check:'M4 12l5 5L20 6',
  flag:'M5 22V3m0 1c6-5 9 4 16 0v11c-7 4-10-5-16 0',
  me:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 6 0 0 1 16 0',
  search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M16 16l5 5',
  right:'M3 12h18m-7-7 7 7-7 7',
  out:'M6 18 18 6M6 6h12v12',plus:'M12 4v16M4 12h16',back:'M21 12H3m7-7-7 7 7 7',
  x:'M6 6l12 12M6 18 18 6',lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  pen:'m3 21 5-1L21 7l-4-4L4 16z M14 6l4 4',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  bookmark:'M6 3h12v18l-6-4-6 4z',share:'M4 12v9h16v-9M12 15V3M7 8l5-5 5 5',
  list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  bubble:'M4 15A8 8 0 0 1 12 3a9 8 0 1 1-3 15l-6 3z',
  download:'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',
  dot:'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0'
}
const ic=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${icons[name]||icons.dot}"/></svg>`
const link=(to,label,cls='btn')=>`<a href="#${h(to)}" class="${cls}">${label}</a>`
const out=(to,label,cls='textlink')=>`<a href="${h(to)}" target="_blank" rel="noopener noreferrer" class="${cls}">${label}${ic('out',15)}</a>`
const btn=(a,label,id='',cls='btn',more='')=>`<button type="button" class="${cls}" data-a="${h(a)}" data-id="${h(id)}" ${more}>${label}</button>`
const pill=(a,id,label,sel=false,cls='')=>btn(a,h(label),id,'pill '+cls+(sel?' selected':''),`aria-pressed="${sel}"`)
const line=(label,trail='')=>`<div class="line"><h2>${label}</h2>${trail}</div>`
const sub=(t,b='')=>`<div class="eyebrow">${t}</div>${b?`<p class="muted">${b}</p>`:''}`
const empty=(t,b='')=>`<div class="empty"><strong>${t}</strong>${b?`<p>${b}</p>`:''}</div>`
const form=(id,html,cls='')=>`<form id="${id}" class="${cls}" autocomplete="off">${html}</form>`
const field=(label,id,html,cls='')=>`<div class="field ${cls}"><label for="${id}">${label}</label>${html}</div>`
const input=(id,placeholder='',val='',extra='')=>`<input id="${id}" placeholder="${h(placeholder)}" value="${h(val)}" ${extra}>`
const ta=(id,ph='',val='',max=1500,extra='')=>`<textarea id="${id}" rows="3" maxlength="${max}" spellcheck="false" placeholder="${h(ph)}" ${extra}>${h(val)}</textarea>`
const select=(id,items,sel,extra='')=>`<select id="${id}" ${extra}>${opts(items,sel)}</select>`
const submit=(t,cls='btn primary')=>`<button type="submit" class="${cls}">${t}</button>`
const labelOf=w=>w.id+' · '+w.title
const winOptions=(blank=true)=>[...(blank?[['','不关联窗口']]:[]),...W.map(w=>[w.id,labelOf(w)])]
const dateStr=d=>d.replaceAll('-','.')
const groups=items=>items.map(x=>`<span>${h(x)}</span>`).join('')
const bookmark=id=>btn('bookmark',ic('bookmark')+(state.bookmarks.includes(id)?'已收藏':'收藏'),id,'btn small',`aria-pressed="${state.bookmarks.includes(id)}"`)
let state=E.fresh(),volatile=false,broken=false,stale=false,timer,lastFocus,resetTimer
let live=[],page=1,net='idle',netError='',comments={},topIndex=0
let query,changes,filters,feed,compose,wizard,kit,emergencyTimer,careSel={w:0,m:1,trigger:''},draftMemo={}
const active=()=>decodeURIComponentSafe(location.hash.substring(1)||'home')
function decodeURIComponentSafe(t){try{return decodeURIComponent(t)}catch{return 'home'}}
// Both editions keep the existing storage schema. Only these finite labels may change.
// Never process free text, drafts, diary entries, links or identifiers as translation keys.
const en=document.documentElement.lang==='en'
const storedLabels=/* LABEL_MAP */{}
const displayLabels=Object.fromEntries(Object.entries(storedLabels).map(([a,b])=>[b,a]))
function localizeRecord(value,intoStorage=false){
  if(!en)return value
  const table=intoStorage?storedLabels:displayLabels
  const map=x=>typeof x==='string'&&Object.hasOwn(table,x)?table[x]:x
  const s=structuredClone(value)
  if(s?.profile&&typeof s.profile==='object'){
    s.profile.gender=map(s.profile.gender)
    if(Array.isArray(s.profile.situations))s.profile.situations=s.profile.situations.map(map)
  }
  if(s?.status&&typeof s.status==='object'&&!Array.isArray(s.status))
    s.status=Object.fromEntries(Object.entries(s.status).map(([k,t])=>[k,map(t)]))
  if(Array.isArray(s?.drafts))for(const d of s.drafts){
    if(d&&typeof d==='object')for(const k of ['gender','kind','channel'])d[k]=map(d[k])
  }
  return s
}
const portableRecord=s=>localizeRecord(s,true)
function languageURL(){
  const file=location.protocol==='file:'||location.pathname.endsWith('.html')&&location.pathname.includes('/downloads/')
  const base=file?(en?'./LifeWindows.html':'./LifeWindows-en.html'):(en?'../':'./en/')
  let route=active()
  // Only pass known routes. Never forward query strings, free text or an arbitrary fragment.
  if(!/^(?:(?:home|results|quiz|care|action|guide|explore)|evidence(?:\/E\d{2,3})?|(?:W|S)\d{3}|G[1-9]\d{0,8}|(?:stories|review|pair)(?:\/(?:W\d{3}|wall))?|me(?:\/[a-zA-Z]{1,20})?|write(?:\/W\d{3}(?:\/[0-5](?:\/(?:wall|lesson))?)?)?)$/.test(route))route='home'
  if(navAnchor()==='write'&&compose?.id&&state.drafts.some(d=>d.id===compose.id)&&!file&&!volatile&&!stale&&!broken)route='write/draft/'+compose.id
  return base+'#'+route
}
function languageLink(){
  const code=en?'zh-CN':'en',text=en?'中文':'English'
  return `<a class="langSwitch" href="${h(languageURL())}" lang="${code}" hreflang="${code}">${text}</a>`
}

function read(){
  let raw
  try{raw=localStorage.getItem(KEY)}catch{volatile=true}
  if(raw){try{state=E.validate(localizeRecord(JSON.parse(raw)),data)}catch{broken=true}}
}
read()
function save(){
  if(broken||stale)return false
  if(!volatile)try{
    const raw=localStorage.getItem(KEY)
    if((raw?JSON.parse(raw).revision:0)!==state.revision){stale=true;notice();return false}
    E.validate(state,data)
    localStorage.setItem(KEY,JSON.stringify(portableRecord({...state,revision:state.revision+1})))
    state.revision++
    return true
  }catch{volatile=true;notice()}
  return false
}
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null){stale=true;notice()}})
function notice(){
  const msg=broken?'备份格式异常，旧数据未改动。先下载旧文件，再决定是否清空。':stale?'其他标签页已修改记录。本页已暂停写入，请先备份，再刷新页面。':volatile?'浏览器无法持久保存，离开前请在「我的进度」导出记录。':''
  const box=$('#warning');if(box)box.innerHTML=msg?`${msg} ${btn('backup','导出备份','','textlink')}`:''
}
function toast(t){
  const el=$('#toast')
  el.textContent=t;el.classList.add('up');clearTimeout(timer)
  timer=setTimeout(()=>el.classList.remove('up'),3100)
}
function saved(msg){toast(save()?msg:'只在当前页面保留，请先备份。')}
function openBox(title,html,wide=false) {
  if(!dlg.open)lastFocus=document.activeElement
  dlg.className=wide?'wide':''
  dlg.innerHTML=`<div class="line top"><h2 id="dt">${title}</h2>${btn('close',ic('x',21),'','iconbtn','aria-label="关闭"')}</div><div class="inside">${html}</div><div class="dialog-state" role="status"></div>`
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
}
function warn(t){if(dlg.open)dlg.querySelector('.dialog-state').textContent=t;else toast(t)}
function closeBox(){if(dlg.open)dlg.close();clearInterval(emergencyTimer);if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})}
dlg.addEventListener('close',()=>{if(dlg.open)return;clearInterval(emergencyTimer);dlg.replaceChildren()})
function go(hash){if(active()===hash)render(true);else location.hash=hash}
// The static links also work before the reader starts. Keep them outside the form.
const waysToTry=document.getElementById('waysToTry')
const pairedExercises=Object.freeze({'W082':'move','W085':'home','W025':'quote','W023':'handover','W033':'interview','W022':'study','W009':'messages','W002':'talk','W105':'plans','W027':'project'})
function tryWithSomeone(id){
  const slug=pairedExercises[id]
  if(!slug)return ''
  const url=waysToTry.querySelector('.pairedExercise').href+'#'+slug
  return '<div class="tryWithSomeone">'+ic('bubble',18)+out(url,'跟朋友各选一次，看谁先改主意')+'</div>'
}
function setMain(html,heading){
  $main.innerHTML=html
  const finder=$main.querySelector('#finder')
  if(finder)finder.after(waysToTry)
  document.title=heading?heading+' · 人生窗口期':'人生窗口期'
}
function download(blob,name){
  const u=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)
}
async function copy(text){
  try{await navigator.clipboard.writeText(text);warn('已复制');return true}
  catch{if(dlg.open)warn('请选中文本手动复制');else openBox('请选中复制',ta('manual','',text,30000,'readonly'));return false}
}


const navs=[['home','windows','查窗口'],['stories','book','故事广场'],['care','heart','重养自己'],['action','flag','重塑计划'],['me','me','我的进度']]
function frame(at){
  const selected=E.validWindow(at)||['explore','results','quiz','review','evidence'].includes(at)?'home':/^([SG]\d+|write|stories|pair)$/.test(at)?'stories':at
  $('#header').innerHTML=`<div class="bar"><a href="#home" class="wordmark"><span class="mark">${ic('windows',25)}<b></b></span>人生窗口期</a>
    <nav aria-label="主导航">${navs.map(([key,icon,text])=>`<a href="#${key}" ${selected===key?'aria-current="page"':''}>${ic(icon,19)}${text}</a>`).join('')}</nav>
    <div class="actions">${languageLink()}<a href="#explore" aria-label="检索" class="iconbtn find">${ic('search',20)}<span class="hide-phone">检索</span></a>${link('write/W085/2',ic('pen',16)+' 写故事','textlink fastwrite')}${out(GH,'GitHub','gh')}</div></div><div id="warning" role="status"></div>`
  notice()
  $('#foot').innerHTML=`<div class="bar wrap"><div><b>人生窗口期</b><div class="fine">年龄仅供索引。决定之前，先看自己的条件。</div></div>
    <div class="flex">${link('guide','关于与隐私','textlink')}${pairLink()}${out(GH+'/tree/main/book','读手册')}<a class="textlink" href="${WEB}downloads/LifeWindows-offline.zip" download="LifeWindows-offline.zip">离线版 ZIP ${ic('download',15)}</a>${out(GH+'/discussions','自由讨论')}${languageLink()}${link('review','读者挑错','textlink')}${out(GH+'/issues/new/choose','其他反馈')}${out('https://apps.apple.com/cn/app/id6767187881','重养日记')}</div></div>`
}
const rows=()=>E.rank(data,state),best=()=>E.shortlist(rows(),state)
const dueLabel=w=>state.profile.deadline?.window===w.id?'个人期限 '+state.profile.deadline.date:''
const ageView=(age=state.profile.age)=>`<span class="ageNum">${age}</span> 岁`
const profileText=p=>[p.age+' 岁',...(p.gender===genders[0]?[]:[p.gender]),...p.situations.map(topic)].join(' · ')
const intro=(eyebrow,title,desc='',tools='')=>`<div class="pagehead"><div>${sub(eyebrow)}<h1>${title}</h1>${desc?`<p class="muted">${desc}</p>`:''}</div>${tools?`<div class="flex">${tools}</div>`:''}</div>`
function queryForm(){
  const p=query, d=p.deadline
  return form('finder',`<div class="pair ageGender"><div class="field"><label for="age">年龄 <span class="fine">0 – 100 岁</span></label>
    <div class="ageinput">${input('age','如 28',p.age,'type="number" min="0" max="100" step="1" inputmode="numeric" required')}<span>岁</span></div></div>
    ${field('性别 <span class="fine">选填</span>','gender',select('gender',genders.map((g,i)=>[g,i?g==='自定义'?'其他性别':g:'不透露']),p.gender))}</div>
    <label class="range"><span>0</span><input aria-label="滑动选择年龄" type="range" min="0" max="100" value="${h(p.age??28)}" id="range"><span>100</span></label>
    <div class="line"><strong>你正经历什么？</strong><span class="fine" id="picked">${p.situations.length} / 3</span></div>
    <div id="choices">${tagOptions()}</div>
    <details id="due" ${d?'open':''}><summary>有一件事快到截止日了</summary>
    <div class="stack"><small>只填已核实的日期。清空窗口即可取消期限。</small>${field('相关窗口','dueWin',select('dueWin',[['','没有指定期限'],...winOptions(false)],d?.window||''))}${field('需要答复或办理的日期','dueDate',input('dueDate','',d?.date||'','type="date" min="1900-01-01" max="2200-12-31"'))}</div></details>
    <div class="queryactions">${submit('查我的窗口 '+ic('right',21),'btn primary big')}${link('explore','浏览全部 108 个','textlink')}</div>
    <div class="fine privacy">${ic('lock',14)}仅在本机计算。性别用来找相近的故事，不限定机会。</div>`)
}
function familyHelp(){
  if(!query.situations.includes('育儿'))return ''
  const choices=[['W061','换牙与正畸'],['W062','看不清黑板'],['W004','选专业与申请']]
  return `<section class="familyHelp" aria-label="给家长的三个问题">
    <strong>替孩子查？年龄填你自己的就好。</strong>
    <div class="fine">不用填写孩子的资料。</div>
    ${choices.map(([id,label])=>`<details><summary>${label}</summary>
      <p>${h(win(id).step)}</p>${link(id,'打开这条 '+ic('right',15),'textlink')}</details>`).join('')}
  </section>`
}
const needLabel=w=>['W004','W100'].includes(w.id)?'查本期公告':'看实际需要'
function tagOptions(){
  const want=['转行','求职','失业','在职','考试','毕业','经济','关系','生育','育儿','照护','退休']
  const topics=T.map(t=>t.id)
  const ordered=[...want,...topics.filter(t=>!want.includes(t))].filter((k,i)=>changes||i<want.length||query.situations.includes(k))
  return `<div class="chips">${ordered.map(k=>pill('tag',k,topic(k),query.situations.includes(k))).join('')}${btn('alltags',changes?'收起 −':'更多处境 ＋','','pill more')}</div>${familyHelp()}`
}
function home(){
  query=structuredClone(state.profile);changes=false
  const last=state.profile.done
  const f=S.slice(0,3)
  return `<section class="hero">
    <div class="finder">
      <div class="line">${sub('108 个窗口　/　22 种处境')}${link('quiz','还没头绪？答三问','textlink small')}</div>
      <h1>现在，什么值得<span>先做</span>？</h1>
      ${queryForm()}
    </div>
    <aside class="leadstory"><a class="art" href="#stories" aria-label="翻开故事广场"><img src="%%COVER%%" width="1774" height="887" alt="人生窗口期，海边的岔路与一扇打开的窗"></a>
      <div class="feature">
        <div class="line">${sub('同一扇窗，三种选择')}${link('stories','故事广场 '+ic('right',16),'textlink small')}</div>
        <div id="switch">${featureTabs(f)}</div><div id="excerpt">${featureText(f[topIndex])}</div>
      </div>
    </aside>
  </section>
  ${state.revisits.some(x=>!x.completed&&x.due<=now())?`<section class="return flex">${link('me/revisits','你约过自己，回来看看后来怎样了 '+ic('right'),'textlink')}</section>`:''}
  ${last?`<section class="return flex">${link('results','上次查询　'+h(profileText(state.profile))+' '+ic('right'),'textlink')}${link('me','管理记录','textlink')}</section>`:''}
  ${pairIntro()}
  <section class="readerInvite"><div>${sub('读者挑错　/　从 W022 开始')}<h2>试写第一行，15 分钟够吗？</h2></div>
    <div class="flex">${link('review/W022',ic('pen',16)+' 帮这条挑错','btn primary')}${out(POLL,'投票选下一题')}</div></section>
  <section class="homebase">${line('从一个具体问题开始',link('write/W022/2',ic('pen')+' 写我的选择','textlink'))}
   <div class="grid three">${['W022','W043','W036','W082','W066','W040'].map(id=>topicTile(win(id))).join('')}</div>
  </section>`
}
function featureTabs(f){return `<div class="seg">${f.map((s,i)=>pill('feature',i,s.kind,topIndex===i)).join('')}</div>`}
function featureText(s){
  return `<a class="excerpt" href="#${s.id}"><p class="meta">${s.age} 岁 · ${s.gender}　/　虚构示范</p><h2>${h(s.title)} ${ic('out',19)}</h2><p class="twolines">${h(s.scene)}</p></a>
   <div class="line">${link('pair/'+s.window,'对照读这三篇','textlink small')}${link('write/'+s.window+'/'+kinds.indexOf(s.kind),'我也想说 '+ic('pen',16),'textlink small')}</div>`
}
function topicTile(w){
  return `<a class="tile" href="#${w.id}"><div class="line">${sub(w.id+' · '+w.area.split('/')[0])}${ic('out',17)}</div><h3>${w.title}</h3><p>${w.signal}</p></a>`
}
function phaseStrip(rr){
  const p=state.profile
  return `<div class="phasegrid">${phases.map((x,i)=>btn('phase',`<div class="stamp c${i}">${x}</div><b>${rr.filter(r=>r.stage===i).length}</b> ${ic('out',16)}`,i,'phaseTile')).join('')}</div>
  <p class="fine">按 ${p.age} 岁看这些提示。接近上沿指距参考范围上端三年以内。过了范围，所有题目仍能打开。</p>`
}
function resultCard(r,i){
  const w=r.w
  return `<article class="result">
   <div class="line">${sub('0'+(i+1)+'　 '+w.area)}<span class="muted meta">${w.minutes} 分钟起</span></div>
   <h2>${link(w.id,h(w.title),'under')}</h2>
   <div class="reasons">${groups(r.reasons)}</div>
   <p class="hint">${h(w.signal)}</p><p class="actionCopy"><b>${r.due!==null?'先核期限':r.stage===3?'也可尝试':'先做一步'}</b> ${h(r.due===null?(r.stage===3?w.repair:w.step):r.due<0?'先问能否补办或改期。'+w.repair:'核实日期和变更办法。'+w.step)}</p>
   <div class="flex last">${link(w.id,'打开窗口 '+ic('right'),'btn primary small')}${link('stories/'+w.id,ic('book')+' 读故事 · 写经历','textlink small')}</div>
   </article>`
}
function results(){
  const rr=rows(),p=state.profile,f=E.shortlist(rr,state)
  const close=E.picksForReading([...live,...S].filter(visible),p,rr,f)
  const unresolved=f.filter(r=>r.due!==null||r.mark==='目标')
  return `${intro('我的查询　 /　 '+h(profileText(p)),p.deadline?'先核实你的期限':(f.length===3?'建议先看的三件事':'此刻可以先看'),p.age<18?'此处用于回看成长或由照护者参考。公开互动仅限成年人。':(p.situations.length?'先看你选的处境，再结合年龄和已有目标。':'这里只按年龄列出编辑选题。选一到三种处境会更贴近你。'),link('home','重选条件')+btn('how','怎么排的？'))}
  ${p.deadline?`<div class="callout">你填写的日期为 ${p.deadline.date}，关联 ${link(p.deadline.window,win(p.deadline.window).title,'textlink')}。请自行核对具体时刻及办理方要求。</div>`:''}
  <div class="grid three">${f.map(resultCard).join('')||empty('已处理完所有窗口','你仍可以回看全部内容。')}</div>
  <details class="decision"><summary>这三件里，哪一件今天就要做？</summary>
    <div class="stack"><p><b>先问有没有确切的最后一天。</b> ${p.deadline?'你已经设置了一项期限，先向负责方确认时刻、材料和能否延期。':'有明确的报名、签约、答复或复诊日期时，在对应窗口填上日期，优先核实。'}</p>
    <p><b>再问等一个月会失去什么。</b> ${f[0]?h(f[0].w.title)+'。'+h(f[0].w.cost):'如果决定已经做完，可以约一次回访。'} ${unresolved.length?'你自己设过的目标和期限已计入排序。':''}</p>
    <p><b>最后看能否小试。</b> 在答应一件很难撤回的事以前，先问一个人、试一次或留份依据。年龄只作提示。</p>
    <div class="flex">${f.map(r=>btn('focus','先试 · '+h(r.w.title),r.w.id,'btn small')).join('')}</div></div></details>
  <div class="line section">${line('全部 108 个窗口')}${link('explore','筛选和搜索 '+ic('search'),'textlink')}</div>${phaseStrip(rr)}
  ${close.length?`<section>${line('和你的选择一起读',link('stories','更多故事 '+ic('right'),'textlink'))}<div class="grid three">${close.map(teaser).join('')}</div></section>`:''}
  <div class="flex section">${link('action','安排今天的三步','btn primary')}${f.length?btn('result-link','分享窗口清单'):''}${link('care','先缓一缓')}</div>`
}
function tagPhase(w){const i=phase(w,state.profile.age);return `<span class="stamp c${i}">${w.byNeed?needLabel(w):phases[i]}</span>`}
function indexRow(w){
  return `<div class="indexrow">
    <a href="#${w.id}" class="rowmain"><div class="meta">${w.id} · ${w.area}　 ${w.byNeed?needLabel(w):`${w.lo}–${w.hi} 岁`} ${state.status[w.id]?'　'+state.status[w.id]:''}</div>
    <h3>${w.title} ${ic('out',16)}</h3><p>${w.step}</p></a>
    <div class="rowend">${tagPhase(w)}<small>${w.minutes} 分钟起</small>${link('stories/'+w.id,'故事与提问','textlink small')}</div></div>`
}
function clearFilters(){filters={q:'',area:'',stage:'',time:'',focus:'',tag:'',limit:18}}
clearFilters()
function explore(){
  const F=filters
  return `${intro('原版索引　 /　 '+state.profile.age+' 岁视角'+(state.profile.done?'':' · 示例'),'查一个窗口','试试“辞职”“买房”“父母”或编号 W022。可叠加筛选。',link('home','调整年龄与处境'))}
    <div class="filters panel">${field('关键词','search',input('search','搜索标题、处境、关键字或编号',F.q,'type="search" maxlength="90"'))}
    <div class="selects">${[['area','领域',[['','全部领域'],...areas]],['stage','年龄阶段',[['','全部阶段'],...phases.map((x,i)=>[i,x])]],['tag','现实处境',[['','所有处境'],...T.map(t=>[t.id,t.title])]],['time','起步时间',[['','不限用时'],[5,'5 分钟内'],[10,'10 分钟内'],[15,'15 分钟内']]],['focus','查看方式',[['','按匹配排序'],['id','按原版编号'],['target','我的目标'],['hard','难以撤回'],['proof','有实证研究'],['rules','有法规或公告'],['story','有三篇示范'],['star','已收藏']]]].map(([key,label,o])=>field(label,'f-'+key,select('f-'+key,o,F[key]))).join('')}</div></div>
  <div id="matches">${matches()}</div>`
}
function matches(){
  const F=filters
  const all=rows().filter(({w,stage,mark})=>(!F.area||F.area===w.area)&&(!F.tag||w.tags.includes(F.tag))&&
    (F.stage===''||+F.stage===stage)&&(!F.time||w.minutes<=+F.time)&&E.termsMatch(w,F.q,T)&&
    (F.focus==='target'?mark==='目标':F.focus==='hard'?w.weight>=80:F.focus==='proof'?forTopic(w.id).some(c=>c.group==='research'):F.focus==='rules'?forTopic(w.id).some(c=>['dates','law'].includes(c.group)):F.focus==='story'?S.some(s=>s.window===w.id):F.focus==='star'?state.bookmarks.includes(w.id):true))
  if(F.focus==='id')all.sort((a,b)=>a.w.id.localeCompare(b.w.id))
  return `<div class="line section"><h2 aria-live="polite">${all.length} 个窗口</h2>${btn('clearF','重置筛选','','textlink')}</div>
  ${F.focus==='hard'?'<p class="fine">依原 App 主观不可逆度 80 分及以上筛选，与科学风险或个人概率无关。</p>':''}
  <div class="panel list">${all.slice(0,F.limit).map(r=>indexRow(r.w)).join('')||empty('没有符合全部条件的窗口','换个词，或重置筛选看看。')}</div>
  ${all.length>F.limit?btn('moreF','再看 '+Math.min(18,all.length-F.limit)+' 个','','btn centered'):''}`
}


// The issue URL is assembled from the published guide. Reader text stays out of URLs and storage.
const DESK=GH+'/issues/4', POLL=GH+'/discussions/3'
const reviewSlots=[
  ['step','先试一步'],['signal','当时的处境'],['cost','再等等的代价'],
  ['repair','错过后怎么办'],['question','给读者的问题'],['age','参考年龄']
]
function critique(w,slot,reason){
  const [key,label]=reviewSlots.find(x=>x[0]===slot)||reviewSlots[0]
  const quote=key==='age'&&w.byNeed?needLabel(w):key==='age'?`参考区间 ${w.lo}–${w.hi} 岁`:key==='step'?`约 ${w.minutes} 分钟。${w.step}`:w[key]
  const reasons=[
    key==='step'?['时间不够',`给你 ${w.minutes} 分钟，做到哪一步就该停了？`]:
      ['不够清楚','哪几个字最容易让人误解？你会怎样说？'],
    ['缺个条件','少了什么条件，这句话就不成立？'],
    ['我有反例','你遇到了哪种不同的结果？当时有什么不同？'],
    ['资料有误','哪一点过时或有误？如果方便，请附公开出处、适用地区和日期。']
  ]
  const [kind,ask]=reasons[reason]||reasons[0]
  const title=`[${w.id}][挑错] ${w.title} · ${label} · ${kind}`
  const body=`[${labelOf(w)}](${WEB}#${w.id}) · ${label}\n\n> ${quote}\n\n${ask}\n\n<!-- 在这里补一句或粘贴反馈。只发愿意公开的内容，隐去个人信息。 -->\n`
  return {quote,kind,label,ask,reasons,url:GH+'/issues/new?'+new URLSearchParams({title,body})}
}
function reviewPage(w){
  const model=critique(w,'step',0)
  const refs=Refs.filter(e=>e.windows.includes(w.id))
  return `${intro('读者挑错　/　'+w.id,'哪一句，到了你这里就行不通？','选一句原话，说说缺了什么条件。写一行就够了。',link(w.id,ic('back')+' 读这条原文'))}
  <div class="layout review"><section class="panel stack">
    <div class="pickQuote">${field('选窗口','reviewWin',select('reviewWin',winOptions(false),w.id))}
    ${field('挑一句','reviewSlot',select('reviewSlot',reviewSlots,'step'))}</div>
    <blockquote id="reviewQuote" aria-live="polite">${h(model.quote)}</blockquote>
    <div class="chips" role="group" aria-label="哪里行不通">${model.reasons.map(([r],i)=>pill('critique',i,r,!i)).join('')}</div>
    <div class="field"><label id="reviewPrompt" for="reviewReply" aria-live="polite">${h(model.ask)}</label>
    ${ta('reviewReply','我卡在……如果换成……我就愿意试。','',480,'autocomplete="off" aria-describedby="reviewNotice"')}
    <div id="reviewNotice" class="fine">${ic('lock',14)} 只在当前页暂存，离开即清空。复制时会带上编号、原句和你的回答。</div></div>
    <div class="flex">${btn('copyReview','复制我的反馈',w.id,'btn primary','disabled')}${out(DESK,'去挑错帖留言','btn')}</div>
    <p class="fine">也可直接去挑错帖回一句。成年人登录 GitHub 后自行粘贴、确认再发布。评论和账号公开可查，请隐去姓名、单位与私人信息。</p>
    <details class="reviewSeparate"><summary>想单独跟进这条反馈？</summary>
      <p class="fine">打开 GitHub 时，地址栏会带上公开原句、问题和反馈类型。你写的回答请另行粘贴。</p>
      <div class="flex"><a class="textlink" id="reviewIssue" target="_blank" rel="noopener noreferrer" href="${h(model.url)}">单独开一条反馈 ${ic('out',15)}</a>
      ${out(publicSearch(w.id,'挑错'),'查同题反馈')}</div></details>
  </section>
  <aside class="stack">
    <section class="panel stack revision">${sub('改过的句子　/　编辑自查')}
      <h2>15 分钟，真能做完一页样稿吗？</h2>
      <p><del>做一页样稿。</del><br><ins>试写样稿的第一行，卡住就记下缺什么。</ins></p>
      <p class="muted">第一次接触这个岗位，可能连样稿长什么样都不知道。把缺口找出来，也算迈出了一步。</p>
      <div class="flex">${link('W022','读转行这条','textlink')}${out(GH+'/blob/main/CHANGELOG.md','改动记录')}</div>
    </section>
    ${refs.length?`<details class="panel"><summary>核对 ${w.id} 的延伸资料</summary>${refs.map(reference).join('')}</details>`:''}
    <section class="panel stack">${sub('读者选题　/　下一期')}
      <h2>一年后，你最想听谁的答案？</h2><p class="muted">买房、一起生活、父母的旧照片，还是退休后的一个周三？</p>
      ${out(POLL,'去 GitHub 投一票','textlink')}
    </section>
  </aside></div>`
}
function reviewChange(choice){
  const w=win(v('reviewWin'))
  if(!w)return
  const model=critique(w,v('reviewSlot'),choice)
  $('#reviewQuote').textContent=model.quote
  $('#reviewPrompt').textContent=model.ask
  $('#reviewIssue').href=model.url
  $$('[data-a="critique"]').forEach((b,i)=>{
    b.textContent=model.reasons[i][0]
    b.classList.toggle('selected',i===choice)
    b.setAttribute('aria-pressed',String(i===choice))
  })
}
function copyReview(){
  const w=win(v('reviewWin')),reply=v('reviewReply').trim()
  if(!w||!reply)return
  const {quote,kind,label}=critique(w,v('reviewSlot'),Number($('[data-a="critique"].selected').dataset.id))
  return copy(`${w.id} · ${label} · ${kind}\n> ${quote}\n\n${reply}`)
}


// Published accounts have their own identifiers. Never include journals or live posts in this collection.
const citations=data.evidence
const pairCount=new Set(citations.flatMap(c=>c.windows)).size
const forTopic=k=>citations.filter(c=>c.windows.includes(k))
const pairRoute=c=>'evidence/'+c.id
const pairTitle='查依据，读亲历'
const pairLink=()=>link('evidence',pairTitle+' '+ic('right',15),'textlink small')
const pairFeedback=c=>GH+'/issues/new?template=08-fix.yml&title='+encodeURIComponent('['+c.windows[0]+'] '+c.id+' · '+(en?'Source check':'资料核对'))
const pairQuery={q:'',group:''}
function ratesPlot(c){
  if(!c.plot)return ''
  const {labels,values}=c.plot
  return `<figure class="ratePlot">
    <figcaption>${h(labels[0])}</figcaption>
    ${values.map((value,i)=>`<div class="rateRow"><span>${h(labels[i+1])}</span><strong>${value}%</strong>
     <div aria-hidden="true"><i style="width:${value}%"></i></div></div>`).join('')}
    <small>研究组别的比例，不能预测个人结果。</small>
  </figure>`
}
function pairBox(c,solo=false){
  return `<div class="evidenceBox" data-evidence="${c.id}">
    <div class="pairSides">
      <section class="basis"><div class="proofLabel">${ic('book',17)}${h(c.kind)}</div>
        <p>${h(c.finding)}</p>
        <p class="limit"><strong>适用边界</strong>　${h(c.limit)}</p>
        ${out(c.sourceURL,h(c.sourceName),'sourceLink')}
      </section>
      <section class="account"><div class="proofLabel">${ic('bubble',17)}公开案例</div>
        <p>${h(c.story)}</p>
        ${out(c.caseURL,h(c.caseName),'sourceLink')}
      </section>
    </div>
    ${ratesPlot(c)}
    <p class="pairAsk">${h(c.ask)}</p>
    <div class="line proofMeta">
      <span class="fine">${c.id} · 核对日期 ${c.checked}</span>
      <div class="flex">${solo?'':link(pairRoute(c),'单独读这一组','textlink small')}${out(pairFeedback(c),'纠正这组资料','textlink small')}</div>
    </div>
  </div>`
}
function topicEvidence(w){
  const list=forTopic(w.id)
  if(!list.length)return `<div class="noPair"><p class="fine">编辑提醒，暂未配对收录这条的依据和公开案例。</p>${pairLink()}</div>`
  return `<section class="paired">
    <div class="line">${sub('依据和亲历')}${link('evidence','浏览全部对照 '+ic('right',15),'textlink small')}</div>
    <p class="fine context">年龄区间只作提醒。案例按原文转述，个体经历无法证明因果。</p>
    ${list.map((c,i)=>i?`<details class="anotherPair"><summary>${h(c.title)}</summary>${pairBox(c)}</details>`:
      `<h2>${h(c.title)}</h2>${pairBox(c)}`).join('')}
  </section>`
}
function pairIntro(){
  const first=citations.find(c=>c.id==='E28')||citations[0]
  return `<section class="pairCall"><div>
    ${sub(pairTitle+'　/　'+citations.length+' 组对照')}
    <h2>${link(pairRoute(first),h(first.title)+' '+ic('right',19),'under')}</h2>
    <p>一个人在入职前被解约，另一个人工作后又读了两年本科。</p>
  </div><div class="flex">${link('W061','孩子换牙','btn small')}${link('W004','大学申请','btn small')}${link('evidence','浏览全部对照 '+ic('right',16),'textlink')}</div></section>`
}
function matchingPairs(){
  const q=pairQuery.q.trim().toLowerCase()
  const leads=['E28','E20','E01','E06','E53','E27']
  const list=[...leads.map(id=>citations.find(c=>c.id===id)).filter(Boolean),...citations.filter(c=>!leads.includes(c.id))]
  const matches=list.filter(c=>(!pairQuery.group||c.group===pairQuery.group)&&(!q||
    [c.id,c.kind,c.title,c.finding,c.limit,c.story,c.ask,c.sourceName,c.caseName].some(t=>t.toLowerCase().includes(q))||
    c.windows.some(k=>E.termsMatch(win(k),q,T))))
  return `<div class="line section"><h2 aria-live="polite">${matches.length} ${matches.length===1?'组结果':'组对照'}</h2>
      ${btn('resetPairs','清除筛选','','textlink')}</div>
      <div class="pairListing">${matches.map(c=>`<a class="pairCard" href="#${pairRoute(c)}">
        <div class="line">${sub(c.id+'　/　'+h(c.kind))}${ic('right',17)}</div>
        <h3>${h(c.title)}</h3><p>${h(c.story)}</p>
        <small>${c.windows.join(' · ')}　${h(c.sourceName)}</small>
      </a>`).join('')||empty('没有符合全部条件的对照','试试其他词，或清除筛选。')}</div>`
}
function evidenceIndex(){
  const choose=[['','全部类型'],['research','研究'],['guidance','专业指引'],['law','法律法规'],['dates','特定批次公告']]
  return `<div class="guidePairs">
    ${intro(citations.length+' 组对照　/　'+pairCount+' 个相关窗口',pairTitle,
      '年龄是一个提醒。先看研究回答了哪一个问题，再想想案例里的人和你有哪些不同。',link('explore','查全部窗口'))}
    <div class="flex">${out(`${WEB}downloads/LifeWindows-evidence${en?'-en':''}.pdf`,'打印对照册 PDF')}${link('stories','读同题投稿','textlink')}</div>
    <details class="pairMethod"><summary>研究、指引、法规与个人经历，各能说明什么？</summary>
      <p>研究要看对象、指标和限制。专业指引提供做法。法规有适用地区，公告有具体批次，请核实当前原文。</p>
      <p>公开案例来自当事人自述、访谈或机构记录，部分由服务方发布。它们和虚构示范、读者投稿分别呈现。个人经历不代表普遍结果。</p>
      <p>涉及个人医疗、法律或财务判断，请咨询专业人士。纠错请引用公开链接，勿提交病历、儿童信息或私人日记。</p>
    </details>
    <div class="proofFilters">
    ${field('搜问题或经历','pairSearch',input('pairSearch','试试校招、换牙、照护或 W004',pairQuery.q,'type="search" maxlength="80"'))}
    ${field('资料类型','pairKind',select('pairKind',choose.map(([k,n])=>[k,n+' · '+citations.filter(c=>!k||c.group===k).length]),pairQuery.group))}
    </div><div id="pairResults">${matchingPairs()}</div>
  </div>`
}
function evidenceItem(c){
  const ix=citations.indexOf(c),next=citations[(ix+1)%citations.length],k=c.windows[0]
  return `<div class="pairDetail">
    <div class="line crumbs">${link('evidence',ic('back',15)+' '+pairTitle,'textlink')}${link(pairRoute(next),'下一组 '+ic('right',15),'textlink')}</div>
    <article class="essay">
      ${sub(c.id+'　/　'+h(c.kind)+'　·　公开案例')}
      <h1>${h(c.title)}</h1>
      <p class="fine context">年龄区间只作提醒。案例按原文转述，个体经历无法证明因果。</p>
      ${pairBox(c,true)}
      <div class="backTopics">${c.windows.map(k=>link(k,k+' · '+h(win(k).title)+' '+ic('right',15),'textlink')).join('')}</div>
      <div class="choiceReply">
       <strong>当时你怎么选的？</strong>
       <div class="flex">${kinds.slice(0,3).map((name,i)=>link('write/'+k+'/'+i,ic('pen',15)+' '+name,'btn small')).join('')}
         ${link('stories/'+k,'读同题投稿','textlink small')}</div>
      </div>
      <p class="fine">公开投稿仅限成年人。请勿填写儿童资料、真实姓名或病历。</p>
    </article>
  </div>`
}


function detail(w){
  const r=rows().find(x=>x.w===w),p=state.profile
  const mark=state.status[w.id],notes=state.notes.filter(x=>x.window===w.id)
  const st=S.filter(x=>x.window===w.id&&!state.hidden.includes(x.id))
  const refs=Refs.filter(e=>e.windows.includes(w.id))
  const relatives=rows().filter(x=>x.w.id!==w.id&&x.w.tags.includes(w.tags[0])).slice(0,3)
  return `<div class="line crumbs">${link('explore',ic('list')+' 全部窗口','textlink')}${link('results',ageView()+(p.done?' · 我的查询':' · 示例查询'),'textlink')}</div>
  <div class="layout"><article class="essay">
    <div class="flex">${sub(w.id+' 　 '+w.area)}${tagPhase(w)}</div><h1>${w.title}</h1>
    <p class="lede">${w.signal}</p>
    ${w.byNeed?`<p class="fine byneed">${w.id==='W004'?'先查目标院校和地区当期日历。报名、资助、确认入学可能各有截止日。':w.id==='W100'?'看当期公告和具体岗位。网站不根据年龄认定报考资格。':'有疑问就可以问医生，评估和开始治疗可以是两件事。'}</p>`:`
    <div class="ruler"><div style="left:${w.lo}%;width:${w.hi-w.lo}%"></div><i style="left:${p.age}%"></i></div>
    <div class="line fine"><span>0 岁</span><span>参考区间 ${w.lo}–${w.hi} 岁　·　当前 ${p.age} 岁</span><span>100 岁</span></div>
    <p class="fine">原版条目「${h(w.original)}」　·　难度 ${w.difficulty}　·　${w.weight}/100 不可逆度为原作者判断。年龄和分数只供索引。</p>`}
    ${r.due!==null?`<p class="callout">${h(dueLabel(w))}，${h(r.reasons[0])}。${btn('cleardue','移除日期','','textlink')}</p>`:''}
    ${topicEvidence(w)}
    <div class="essaysplit">${sub('如果再等等')}<p>${w.cost}</p></div>
    <div class="next"><div class="line">${sub('今天先试　/　约 '+w.minutes+' 分钟')}${ic('clock',20)}</div><p>${w.step}</p>
    <div class="underStep">${btn('focus','加入重塑计划 '+ic('right'),w.id,'btn primary')}
      ${link('review/'+w.id,ic('pen',15)+' 这条行不通？来挑错','textlink')}</div></div>
    <div class="essaysplit">${sub('还能怎么做')}<p>${w.repair}</p></div>
    ${w.area==='健康/身体'?'<p class="fine">本页用于整理问题。年龄段不能诊断身体情况，有不适及时就医。</p>':''}
    <div class="flex">${bookmark(w.id)}${btn('share',ic('share')+' 分享窗口',w.id,'btn small')}${btn('poster','保存问题卡',w.id,'btn small')}</div>
    ${tryWithSomeone(w.id)}
    ${refs.length?`<details><summary>核查与延伸阅读（${refs.length}）</summary>${refs.map(reference).join('')}</details>`:''}
    <div class="question"><div class="meta">给走过这扇窗的人</div><h2>${w.question}</h2>
    <div class="flex">${kinds.slice(0,3).map((k,i)=>link('write/'+w.id+'/'+i,k+' '+ic('pen',15),'btn small')).join('')}</div></div>
    <div class="line section"><h2>同一扇窗下</h2>${link('stories/'+w.id,'读投稿与留言 '+ic('right'),'textlink small')}</div>
    ${st.length?`<div class="stack">${st.map(teaser).join('')}</div>`:empty('你会怎么选？',link('stories/'+w.id,'查找 GitHub 上的经历或写下第一篇','textlink'))}
  </article><aside class="stack">
   <div class="panel stack">${line('我的选择',ic('lock'))}<small>仅本机可见，点击已选项可撤销。</small>
    <div class="marks">${states.map((s,i)=>pill('mark',w.id+':'+i,i?' '+s:'设为目标',s===mark)).join('')}</div>
    ${mark?`<p class="fine">${['我的第一步是什么？','我抓住机会时做对了哪一步？','我决定放下什么？','那一次错过，后来影响了什么？'][states.indexOf(mark)]}</p>`:''}
    ${form('privateNote',ta('diary','今天发生了什么？只写给自己。',draftMemo[w.id]||'',5000,'required')+submit('保存私人复盘','btn block'))}
    ${notes.length?line('关于这一扇窗的记录')+notes.map(noteBlock).join(''):''}
    ${btn('setdue','设置我的截止日期',w.id,'textlink small')}${btn('follow','约一次回访，写给未来的我',w.id,'textlink small')}
   </div>
   <div class="panel stack">${sub('也许你还想看')}${relatives.map(x=>link(x.w.id,x.w.title+' '+ic('right',15),'textlink')).join('')}</div>
   </aside></div>`
}
function reference(r){return `<p>${out(r.url,h(r.org+' · '+r.title))}<br><small>${h(r.scope)}</small></p>`}
function quiz(){
  const qs=[
    ['最近，什么事最让你反复想？',[['在职','工作看不到下一步'],['经济','担心钱不够用'],['情绪','很难从疲惫中缓过来'],['关系','有些话一直没谈清']]],
    ['如果可以提醒五年前的自己，你会说什么？',[['转行','早点试试另一种工作'],['独处','把时间留给真正想见的人'],['照护','多听听家里人的需要'],['学习','把那门手艺练下去']]],
    ['这个月，你最想保住哪一个选择？',[['求职','一份更适合的工作'],['副业','多一条收入来源'],['健康','有精力做喜欢的事'],['家庭','家里人还能好好商量']]]]
  return `${intro('人生窗口　 /　三问','从一件烦心事开始','答案只会帮你预选处境，最后仍然可以改。',link('home','跳过'))}
  ${form('quiz',qs.map(([q,items],i)=>`<fieldset class="panel"><legend>${i+1}　${q}</legend><div class="pair">${items.map(([k,t])=>`<label class="radio"><input type="radio" name="q${i}" value="${k}" required>${t}</label>`).join('')}</div></fieldset>`).join('')+submit('用这些处境查窗口 '+ic('right')),'stack')}`
}
function how(){
  openBox('为什么先看这几件？',`<p>如果你填过真实截止日期，先列那一件。接着尽量让每种已选处境都占一个位置。</p><p>处境直接匹配优先。再考虑目标、原版参考年龄和作者给的不可逆度。已达成和已释怀会让位给其他题目。</p>
    <p>只填年龄时按阶段选读，尽量覆盖不同领域。性别只调整相近故事的次序，所有窗口都向你开放。</p>
    <p>年龄只帮你找题，不能判定资格。报名、答复和复诊日期要单独核实。</p>${out(GH+'/blob/main/docs/method.md','看完整规则和来源')}`)
}
function kindClass(k){return 'k'+Math.max(0,kinds.indexOf(k))}
function teaser(s){
  const isPublic=!!s.number
  return `<a class="teaser ${kindClass(s.kind)}" href="#${s.id}">
    <div class="line"><span class="kind">${h(s.kind)}</span><span class="fine">${isPublic?'GitHub 投稿 · #'+s.number:'虚构示范 · '+s.age+' 岁 · '+s.gender}</span></div>
    <h3>${h(s.title)}</h3><p class="twolines">${h(isPublic?liveText(s):s.scene)}</p>
    <div class="line last"><small>${s.window} · ${win(s.window).title}</small>${ic('right',16)}</div></a>`
}
function bodyBlocks(s){
  if(s.number)return s.body.split(/\n(?=### )/).map(v=>{
    const [first,...lines]=v.trim().split('\n')
    if(first.startsWith('### '))return `<h3>${h(first.slice(4))}</h3><p class="prose">${h(lines.join('\n').trim())}</p>`
    return `<p class="fine prose">${h(v.trim())}</p>`
  }).join('')
  return [s.scene,s.choice,s.after].map(x=>`<p>${h(x)}</p>`).join('')+`<blockquote>${h(s.ask)}</blockquote>`
}
function publicSearch(id,kind=''){
  const q='is:issue in:title '+(id||'')+(kind?' "'+kind+'"':'')
  return GH+'/issues'+(id||kind?'?q='+encodeURIComponent(q):'')
}
function clearFeed(wid=''){feed={window:wid,kind:'',channel:'',source:'',q:'',sort:'similar',limit:12,age:'',gender:'',expanded:false}}
function filterLabel(){
  const applied=[feed.source,feed.sort!=='similar',feed.channel,feed.age,feed.gender].filter(Boolean).length
  return feed.expanded?'收起筛选':applied?'筛选 · '+applied:'筛选'
}
clearFeed()
function networkBar(id=''){
  return `<div class="network">
    <div><strong>GitHub 上的公开故事和提问</strong>
      <div class="fine">${net==='loading'?'正在读取公开帖子…':net==='done'?'已读取 '+live.length+' 篇符合格式的公开故事。'+(page?'还可继续加载。':'已读到末页。'):net==='error'?h(netError):'主动加载才会连接 GitHub。查询条件、草稿和私人记录都不随请求发送。'}</div>
    </div><div class="flex">${btn('load',net==='loading'?'加载中…':net==='done'?'刷新投稿':'加载公开投稿','','btn small',net==='loading'?'disabled':'')}${net==='done'&&page?btn('moreLive','下一批','','btn small'):''}${out(publicSearch(id),'看原帖','textlink small')}${out(GH+'/discussions','自由讨论','textlink small')}</div></div>`
}
function plaza(){
  const F=feed,w=win(F.window)
  return `${intro('重启圈　/　不同人的同一道题',w?w.title:'故事广场',w?w.question:'一次错过留下了什么？一个决定又改变了什么？也欢迎把还没想明白的事带来。',link('write/'+(w?.id||'W085')+'/2',ic('pen')+' 写我的故事','btn primary')+link('me/drafts','草稿箱'))}
  ${w?`<div class="flex bottom">${link(w.id,ic('back')+' 回到窗口','textlink')}${link('stories','看全部话题','textlink')}</div>`:''}
  <div class="flex bottom">${out(POLL,'投票选下一题')}${link('review/'+(w?.id||'W022'),'挑一句行不通的建议','textlink')}</div>
  <div class="storyProof">${ic('book',16)}${pairLink()}<small>有出处的案例在这里单独收录。</small></div>
  ${networkBar(F.window)}
  <div class="flex tabs">${['',...kinds].map(k=>pill('kind',k,k||'全部故事',F.kind===k)).join('')}</div>
  <div class="panel feedfilter${F.expanded?' expanded':''}">${field('搜索故事','sq',input('sq','标题、关键词、窗口编号',F.q,'type="search" maxlength="80"'))}
  ${btn('showFilters',filterLabel(),'','btn small filterToggle',`aria-expanded="${F.expanded}" aria-controls="s-source s-sort s-channel s-age s-gender"`)}
  ${field('来源','s-source',select('s-source',[['','全部来源'],['live','GitHub 投稿'],['fiction','虚构示范'],['saved','我的收藏']],F.source))}
  ${field('排序','s-sort',select('s-sort',[['similar','相近处境'],['fresh','最新投稿'],['hot','已加载热榜'],['today','今日前三'],['lesson','复盘与提醒'],['partner','找搭子']],F.sort))}
  ${field('栏目','s-channel',select('s-channel',[['','全部栏目'],...channels],F.channel))}
  ${field('故事中年龄','s-age',select('s-age',[['','不限年龄'],['same','与我相差 3 岁以内'],['18','18–24 岁'],['25','25–34 岁'],['35','35–44 岁'],['45','45–59 岁'],['60','60 岁及以上']],F.age))}
  ${field('故事视角','s-gender',select('s-gender',[['','不限性别'],...genders],F.gender))}</div>
  <div id="feeditems">${feedItems()}</div>`
}
function visible(s){return !state.hidden.includes(s.id)&&!state.muted.includes(s.author)}
function feedItems(){
  const f=feed,p=state.profile
  const ok=s=>{
    if(f.window&&s.window!==f.window||!visible(s)||f.kind&&f.kind!==s.kind||f.channel&&s.channel!==f.channel||f.gender&&s.gender!==f.gender)return false
    if(f.age&&(s.age==null||(f.age==='same'?Math.abs(s.age-p.age)>3:s.age<+f.age||s.age>=({18:25,25:35,35:45,45:60,60:101}[f.age]))))return false
    if(f.sort==='lesson'&&!['意难平','避坑局','翻盘局'].includes(s.channel)||f.sort==='partner'&&s.channel!=='找搭子')return false
    if(f.source==='saved'&&!state.bookmarks.includes(s.id))return false
    return [s.title,s.window,win(s.window).title,win(s.window).original,s.scene,s.choice,s.after,s.ask,s.body].join(' ').toLowerCase().includes(f.q.trim().toLowerCase())
  }
  const rr=rows()
  let real=live.filter(ok),samples=S.filter(ok)
  if(f.sort==='fresh')real.sort((a,b)=>b.number-a.number)
  if(f.sort==='hot')real.sort((a,b)=>b.heat+b.comments-a.heat-a.comments)
  if(f.sort==='similar'){real=E.chooseStory(real,p,rr);if(p.done)samples=E.chooseStory(samples,p,rr)}
  if(f.source==='live'||f.source!=='fiction'&&['fresh','hot','today'].includes(f.sort))samples=[]
  if(f.sort==='today')real=real.filter(s=>s.date===now()).sort((a,b)=>b.heat+b.comments-a.heat-a.comments).slice(0,3)
  if(f.source==='fiction')real=[]
  const groups=[]
  if(f.source!=='fiction'&&(real.length||!samples.length))groups.push(`${line('GitHub 投稿 · '+real.length,out(publicSearch(f.window,f.kind),'查看完整讨论','textlink small'))}${real.length?`<div class="grid three">${real.slice(0,f.limit).map(teaser).join('')}</div>`:empty(net==='idle'?'尚未加载 GitHub 帖子':'已加载的帖子中暂无匹配',btn('load','读取公开投稿','','textlink')+'　'+link('write/'+(f.window||'W022')+'/2','写下我的选择','textlink'))}`)
  if(samples.length)groups.push(`${line('虚构示范 · '+samples.length,btn('resetFeed','清除筛选','','textlink small'))}<p class="fine bottom">以下为编辑创作。读者投稿另列。${f.window?'':link('pair/'+samples[0].window,'对照读一组同题故事','textlink small')}</p><div class="grid three">${samples.slice(0,f.limit).map(teaser).join('')}</div>`)
  if(!real.length&&!samples.length)groups.push(empty('可以放宽条件，或写下这道题的第一份回答',btn('resetFeed','清除筛选','','textlink')))
  if(Math.max(real.length,samples.length)>f.limit)groups.push(btn('moreFeed','再读一组','','btn centered'))
  return groups.join('')
}


function solo(s){
  const real=!!s.number,w=win(s.window),url=GH+'/issues/'+s.number
  if(!visible(s))return empty('你隐藏了这篇故事或作者',link('me/settings','管理隐藏项','textlink'))
  const acts=state.feedback.filter(x=>x.story===s.id)
  const hints=['听完你的故事，我想说……','我的条件有一点不同……','如果可以，我想再问一句……']
  return `<div class="crumbs line">${link('stories/'+w.id,ic('back')+' 同题故事','textlink')}${link(w.id,'查看 '+w.id+' '+ic('right'),'textlink')}</div>
    <div class="layout"><div><article class="essay storytext ${kindClass(s.kind)}">
    <div class="flex"><span class="kind">${h(s.kind)}</span><small>${real?'GitHub · @'+h(s.author)+' · '+h(s.date):'虚构示范 · 无真人原型'}${s.age?' · '+s.age+' 岁':''}${s.gender===genders[0]?'':' · '+h(s.gender)}</small></div>
    <h1>${h(s.title)}</h1>${bodyBlocks(s)}
    <div class="flex">${bookmark(s.id)}${btn('like',state.liked.includes(s.id)?'共鸣已记 ✓':'本机记共鸣',s.id,'btn small',`aria-pressed="${state.liked.includes(s.id)}"`)}${btn('share',ic('share')+' 分享',s.id,'btn small')}${btn('hide','隐藏',s.id,'textlink small')}
    ${real?btn('mute','屏蔽作者',s.id,'textlink small')+btn('report','举报',s.id,'textlink small'):btn('poster','保存故事卡',s.id,'btn small')}</div>
    ${real?`<div class="network"><div><b>${s.heat} 次回应 · ${s.comments} 条评论</b><p class="fine">用 GitHub 原帖的表情和评论回应作者。</p></div>${out(url,'到原帖回应或评论','btn primary small')}</div>
    <div class="stack">${btn('comments','加载公开评论',s.id)}<div id="comments">${commentList(s)}</div></div>`:
    `<div class="network">${link('pair/'+w.id,'对照看这三种选择 '+ic('right'),'textlink')}${link('write/'+w.id+'/2',ic('pen')+' 我也想写一篇','btn primary small')}</div>`}
    </article>
    <section class="panel stack">${line('我的读后笔记',ic('lock'))}
    <div class="fine">回应只保存在本机。${real?'要让作者看见，请到原帖留言。':'这篇是创作示范。可以另写一篇自己的公开故事。'}</div>
    <div class="flex">${['抱抱','共鸣','惊讶','有帮助'].map((t,i)=>btn('echo',t,i,'pill')).join('')}</div>
    ${form('reflection',ta('response',hints[0],'',1500,'required')+submit('保存笔记','btn small'))}
    ${acts.map(x=>entry('feedback',x,x.text)).join('')}
    </section></div>
    <aside class="stack"><div class="panel stack">${sub(w.id+' · '+w.area)}<h2>${w.title}</h2><p>${w.step}</p>${link(w.id,'看窗口与补做办法 '+ic('right'),'btn primary')}${link('write/'+w.id+'/0','我也经历过')}${btn('follow','30 天后回访提醒',s.id)}</div>${S.filter(t=>t.window===w.id&&t!==s&&visible(t)).map(teaser).join('')}</aside></div>`
}
function twins(w){
  const picks=S.filter(s=>s.window===w.id&&visible(s))
  return `${intro(w.id+'　 /　虚构故事对照',w.title,'同一扇窗，条件和代价各有不同。这些故事为创作示范。',link(w.id,'回到窗口')+link('stories/'+w.id,'读公开投稿'))}
  <div class="grid three">${picks.map(s=>`<article class="teaser read ${kindClass(s.kind)}"><div class="line"><span class="kind">${s.kind}</span><small>${s.age} 岁 · ${s.gender}</small></div>
  <h2>${h(s.title)}</h2>${bodyBlocks(s)}<div class="last flex">${link(s.id,'读后笔记','textlink')}${link('write/'+s.window+'/'+kinds.indexOf(s.kind),'写我的 '+ic('pen'),'btn small')}</div></article>`).join('')||empty('暂没有这一组示范',link('stories/'+w.id,'来看读者的选择','textlink'))}</div>
  <div class="question"><h2>换作你，当时最缺的是什么？</h2><div class="flex">${link('write/'+w.id+'/2','写下我的处境','btn')}${btn('share','分享这一组','pair/'+w.id,'btn')}</div></div>
  ${line('换一道题')}<div class="chips">${[...new Set(S.map(s=>s.window))].map(id=>link('pair/'+id,h(win(id).title),'pill'+(id===w.id?' selected':''))).join('')}</div>`
}
function commentList(s){
  const cc=comments[s.id];if(!cc)return ''
  if(cc.error)return `<p>${h(cc.error)}</p>`
  return (cc.items.filter(x=>!state.muted.includes(x.author)).map(c=>`<div class="note"><div class="line"><b>@${h(c.author)}</b>${btn('muteComment','本机屏蔽',c.author,'textlink small')}</div><p class="prose">${h(c.body)}</p>${out(GH+'/issues/'+s.number+'#issuecomment-'+c.id,'回复或举报原评论')}</div>`).join('')||'<p>暂无可显示的评论。</p>')+out(GH+'/issues/'+s.number,'在原帖查看全部')
}
async function github(path){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),14000)
  try{
    const r=await fetch(API+path,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',headers:{Accept:'application/vnd.github+json'}})
    if(!r.ok)throw Error(r.status===404?'尚未找到这个公开入口。':r.status===403||r.status===429?'GitHub 暂时限流，请稍后再试。':'GitHub 暂未返回内容。')
    return await r.json()
  }finally{clearTimeout(timer)}
}
async function fetchStories(more=false){
  if(net==='loading')return
  const n=more?page:1,where=active()
  net='loading';netError='';render(false)
  try{
    const items=await github('?state=open&sort=created&direction=desc&per_page=50&page='+n)
    const fresh=items.map(E.fromIssue).filter(Boolean)
    const keep=live.filter(s=>!fresh.find(f=>f.id===s.id))
    live=more?[...keep,...fresh]:fresh
    page=items.length===50?n+1:0;net='done'
  }catch(err){net='error';netError='这次未能读取 GitHub，可在新标签打开原帖或稍后重试。现有内容仍可读。'}
  if(where===active())render(false)
}
async function getOne(id){
  if(!E.validIssue(id.slice(1)))return
  const where=active()
  try{
    const s=E.fromIssue(await github('/'+id.slice(1)))
    if(!s||s.id!==id)throw Error('格式不符')
    live=[s,...live.filter(x=>x.id!==s.id)]
    if(where===active()&&visible(s)){state.trail=[s.id,...state.trail.filter(i=>i!==s.id)].slice(0,80);save()}
    if(where===active())render(true)
  }catch{toast('没能载入，请在 GitHub 查看原帖。')}
}
async function getComments(s){
  const where=active()
  try{
    const r=await github('/'+s.number+'/comments?per_page=50')
    comments[s.id]={items:r.filter(c=>/^[a-zA-Z0-9-]{1,55}$/.test(c.user?.login||'')&&Number.isSafeInteger(c.id)).map(c=>({author:c.user.login,id:c.id,body:String(c.body||'').slice(0,4000)}))}
  }catch{comments[s.id]={error:'评论暂时未能读取，请到原帖查看。'}}
  if(where===active()&&$('#comments'))$('#comments').innerHTML=commentList(s)
}
const prompts=[
  ['那时为什么没做？','这件事后来影响了哪一天？还有什么遗憾？','如果重来，最想有人提醒你什么？'],
  ['哪一个具体动作让事情转了向？','后来发生了什么？为此也放弃了什么？','哪些条件换了，这招就未必适合？'],
  ['你面前的两个选择各是什么？','两边各自要付出什么？什么还没想清楚？','想请有过相似经历的人回答哪一句？'],
  ['哪一刻决定放下了？','现在多了什么空间？还会遗憾吗？','你想对曾经的自己说什么？'],
  ['你决定先做哪一步？','试过以后，遇到的阻力是什么？','下次回来时，想核对什么变化？'],
  ['各自想完成什么？','希望怎么互相提醒？不要留联系方式。','谁愿意只在本帖下定期回报进度？']
]
function makeDraft(id,kind,channel){
  return {window:win(id)?id:'W022',id:uid(),kind:kinds[kind]||kinds[2],channel:channels.includes(channel)?channel:channels[kind]||channels[2],age:null,gender:genders[0],title:'',scene:'',choice:'',after:'',ask:'',date:now()}
}
function composer(){
  const c=compose,w=win(c.window),i=kinds.indexOf(c.kind)
  return `${intro('故事广场　 /　草稿只存在本机','把那一次选择写下来','从一件小事写起。隐去真实姓名、单位、学校、住址、联系方式和别人的隐私。',link('me/drafts','我的草稿'))}
  <div class="layout">
  ${form('compose',`<div class="flex">${kinds.map((k,n)=>pill('writekind',n,k,c.kind===k)).join('')}</div>
    ${field('关联窗口','cw',select('cw',winOptions(false),w.id))}
    <div class="selects writeoptions">${field('栏目','channel',select('channel',channels,c.channel))}${field('当时年龄（可略）','ca',input('ca','可不填',c.age??'','type="number" inputmode="numeric" min="18" max="100"'))}${field('性别（可略）','cg',select('cg',genders,c.gender))}</div>
    <div class="fine">这里不会自动填入查询资料。未成年时期的经历请略去年龄和可识别细节。</div>
    ${field('给这件事起个标题','ctitle',input('ctitle','例如，那张我没买的车票',c.title,'maxlength="60" required'))}
    ${[['scene','当时的处境','那天在哪里？发生了什么？说一件具体的事。'],['choice','当时的选择',prompts[i][0]],['after',i===2?'我还在担心':'后来的变化',prompts[i][1]],['ask','留给读者的问题',prompts[i][2]]].map(([k,t,ph])=>field(t,'c'+k,ta('c'+k,ph,c[k],k==='ask'?240:1200,k==='ask'?'':'required'))).join('')}
    <div class="flex">${btn('draft','只存草稿')}${submit('预览公开内容 '+ic('right'))}</div><p id="draftstate" class="fine" aria-live="polite"></p>`,'panel stack')}
    <aside class="stack"><div class="panel accent">${sub('在这扇窗前')}<h2>${w.question}</h2><p>${w.signal}</p>${link(w.id,'回到窗口 '+ic('right'),'textlink')}</div>
    <div class="panel stack"><h3>你可以随时只写给自己</h3><p>填写的内容在本机自动暂存。只有你去 GitHub 新建 Issue 并提交，别人才会看到。</p><p>任何人都可能看到账号和内容，也可能转存。请只写你有权公开的经历。</p>${link('guide','隐私、撤回和举报','textlink')}</div></aside>
  </div>`
}
function collectDraft(quiet){
  if(!$('#compose'))return
  const c=compose
  c.window=win(v('cw'))?v('cw'):c.window;c.channel=v('channel');c.age=v('ca')!==''&&E.isAge(+v('ca'))&&+v('ca')>=18?+v('ca'):null;c.gender=v('cg')
  for(const k of ['title','scene','choice','after','ask'])c[k]=v('c'+k)
  c.date=now()
  if(!quiet||[c.title,c.scene,c.choice,c.after,c.ask].some(t=>t.trim())||state.drafts.some(x=>x.id===c.id)){
    state.drafts=[{...c},...state.drafts.filter(x=>x.id!==c.id)]
    const ok=save();if(ok)$$('.langSwitch').forEach(l=>l.setAttribute('href',languageURL()));$('#draftstate').textContent=ok?'已在本机保存草稿，尚未发布。':'当前只能暂存，请备份。'
    if(!quiet)toast(ok?'草稿已保存':'请先导出备份')
  }
}
function preview(){
  collectDraft(true)
  const s=compose,t=E.issueTitle(s),b=E.bodyFor(s)
  if(![s.title,s.scene,s.choice,s.after].every(x=>x.trim()))return toast('请补充标题、处境、选择和影响。')
  if(E.risk([s.title,s.scene,s.choice,s.after,s.ask].join('\n')))return openBox('先检查隐私',`<p>可能含有联系方式、长号码、链接、账号或特殊标记。删掉这些细节以后再预览，或者只保留本机草稿。</p>${btn('close','返回修改')}`)
  openBox('预览将要公开的文字',`<div class="stack"><div class="callout">GitHub 会显示你的账号。任何人都能读到或复制帖子。请仔细检查文字和身份信息。</div>
    <h3>${h(t)}</h3><div class="prose preview">${h(b)}</div>
    <label class="radio"><input id="consent" type="checkbox">我已满 18 岁，可公开这些内容，知道它会关联我的 GitHub 账号。</label>
    <div class="flex">${btn('close','回去修改')}${btn('send','复制正文，生成投稿入口','','btn primary','disabled id="send"')}</div>
    <p class="fine">下一步会把标题带到 GitHub 的新建页，可能留在浏览历史。正文请粘贴到描述框，检查后点击 Create 提交。此处不会代发。</p>
    <details><summary>手动复制正文</summary>${ta('publicBody','',b,8000,'readonly')}</details></div>`,true)
}


const planDay=i=>C.week[(i-1)%7], nextDay=()=>Array.from({length:28},(_,i)=>i+1).find(i=>!state.plan[i])
function care(){
  const gift=C.gifts[Math.abs(E.delta(now(),'2026-01-01'))%C.gifts.length]
  const count=Object.keys(state.plan).length,n=nextDay()
  return `${intro('重养自己　/　只写给自己','你想先照顾哪一种感受？','随时可以停，不需要讲完整段经历。',btn('emergency',ic('heart')+' 60 秒急救箱','','btn warm'))}
    <div class="layout"><div class="stack">
    <section class="panel stack">
    <h2>选一句熟悉的话</h2><div class="pair">${C.wounds.map((w,i)=>btn('wound',`<b>${h(w.name)}</b><span>${h(w.example)}</span>`,i,'softbox'+(i===careSel.w?' on':''),`aria-pressed="${i===careSel.w}"`)).join('')}</div>
    <h3>此刻的心情</h3><div class="flex">${C.moods.map((m,i)=>pill('mood',i,m.name,i===careSel.m)).join('')}</div>
    ${field('触发这份感受的一句话（可略）','trigger',input('trigger','这段文字不会出现在分享卡上',careSel.trigger,'maxlength="120"'))}
    <div class="flex">${btn('ritual','开始 3 分钟重养 '+ic('right'),'','btn primary')}${btn('verdict','生成今日判词')}</div></section>
    <section class="panel stack" id="plan28">${line('28 天重养计划',`<strong>${count} / 28</strong>`)}
    <p class="fine">每七天重访同一组问题，四轮分别练习觉察、改写、尝试和回看。可跳天，可补做。</p><div class="days">${Array.from({length:28},(_,i)=>btn('day',state.plan[i+1]?ic('check'):String(i+1),i+1,'day'+(state.plan[i+1]?' done':n===i+1?' current':''),`aria-label="第 ${i+1} 天${state.plan[i+1]?' 已记录':''}"`)).join('')}</div>
    ${n?btn('day','第 '+n+' 天 · '+planDay(n).title+' '+ic('right'),n,'btn primary'):'<p>28 天都留下了记录，点任意一天即可回看。</p>'}</section></div>
    <aside class="stack"><div class="panel accent stack">${sub('今天的小礼物')}${state.gift===now()?`<h2>${gift.name}</h2><p>${gift.body}</p>`:btn('gift','拆开今日礼物 '+ic('right'))}</div>
    <div class="panel stack"><h2>情绪垃圾桶</h2><p>留一张不会保存的纸条。扔掉以后，内容会从输入框里清除。</p>${btn('trash','写一张纸条')}</div>
    <div class="panel stack"><h2>共情墙</h2><p>给正在经历相似处境的人留句话，或只读不说。</p>${btn('wall','打开共情墙')}${link('write/W078/2/wall','写一份独立的倾诉','textlink')}</div>
    <div class="panel stack">${link('me/care','回看重养与收藏 '+ic('right'),'textlink')}
    <small>这些是自我照顾练习，不能替代医疗和心理支持。处于危险中请先联系当地紧急服务或身边可信的人。</small>${out(Refs[0].url,'世卫组织压力自助指南')}</div>
    </aside></div>`
}
function verdict(w=careSel.w,m=careSel.m,trigger=careSel.trigger){
  const card=E.careCard(C,w,m),same=state.cards.find(c=>c.w===w&&c.m===m&&c.trigger===trigger)
  careSel={w,m,trigger}
  openBox('今天给自己的一句话',`<div class="stack"><div class="question"><div class="meta">${C.wounds[w].name} · ${C.moods[m].name}</div>
    <h2>${h(card.headline)}</h2><p>${h(card.response)}</p></div>
    ${trigger?`<p class="note">只给自己看的原话　${h(trigger)}</p>`:''}
    <p>${h(card.hint)}${h(card.comfort)}</p><div>${sub('可以怎样回应')}<p>${h(card.reply)}</p></div><div>${sub('今天给自己的许可')}<p>${h(card.permission)}</p></div><div>${sub('一个小动作')}<p>${h(card.action)}</p></div>
    <div class="flex">${btn('keepCard',same?'取消收藏':'收藏判词',same?.id||'')}${btn('shareCard','分享公开句子')}${btn('poster','保存卡片','care')}</div>
    <small>分享只含标题和给自己的回应。原话、年龄和处境不会写入卡片。</small></div>`)
}
function ritual(){
  const x=wizard,w=C.wounds[x.w],m=C.moods[x.m]
  const choices=['暂时不回一条消息',w.act,'请信任的人听我说几句','给自己十分钟安静的时间']
  const pages=[
    `<h3>先抱一抱哪一种感受？</h3><div class="pair">${C.wounds.map((a,i)=>pill('rw',i,a.name,i===x.w)).join('')}</div><p>${w.comfort}</p>`,
    `<h3>此刻更像哪一种心情？</h3><div class="flex">${C.moods.map((a,i)=>pill('rm',i,a.name,i===x.m)).join('')}</div><p>${h(m.hint)}</p>`,
    `<div class="breath" aria-hidden="true"></div><h3>留意一会儿自然的呼吸</h3><p>不必控制节奏。也可以看看周围，找三样相同颜色的东西。不舒服就跳过。</p>`,
    `<h3>把一句旧话换个说法</h3><p class="note">${h(x.trigger||w.example)}</p>${field('送给此刻的自己','rewrite',ta('rewrite',w.new,x.text,1000))}${btn('useLine','借用这句　“'+h(w.new)+'”','','textlink small')}`,
    `<h3>今天，给自己做一件小事</h3>${choices.map((a,i)=>`<label class="radio"><input type="radio" name="micro" value="${h(a)}" ${a===x.act||(!x.act&&i===1)?'checked':''}>${h(a)}</label>`).join('')}`,
    `<h3>${w.wish}</h3><blockquote>${h(x.text)}</blockquote><p>我愿意试试　${h(x.act)}</p><small>保存后可以去重塑计划查看这份提醒，或在我的进度里删除。</small>`
  ]
  openBox('每日重养 · '+(x.step+1)+' / 6',`<div class="stack">${pages[x.step]}<div class="line">${x.step>0?btn('rprev','上一步'):'<span></span>'}${btn('rnext',x.step===5?'保存这次练习':x.step===2?'准备好了，继续':'下一步','','btn primary')}</div></div>`)
}
function planEditor(i){
  const existing=state.plan[i],p=planDay(i),r=Math.floor((i-1)/7);kit=i
  openBox('第 '+i+' 天 · '+p.title,form('planDay',`${sub('第 '+(r+1)+' 周　 /　'+C.rounds[r])}
    <p>${h(p.prompt)} ${C.deepen[r]}</p>
    ${field('选择一个小动作','stepOfDay',select('stepOfDay',p.actions,existing?.act))}
    ${field('留给自己的一行字（可略）','dayNote',ta('dayNote','哪一刻你对自己好了一点？',existing?.note,2000))}
    <p>${p.end}</p><div class="flex">${submit(existing?'保存修改':'记下这一天')}${existing?btn('planDelete','移除记录',i):''}</div>`,'stack'))
}
function calm(i){
  const a=C.emergency[i]
  openBox(a.title,`<div class="stack center"><p>可以随时停下。保持自然呼吸，若感到不适请立即停止。</p><div class="breath" id="breath"><span id="timer">60</span></div>
    <h3 id="calmwords" aria-live="polite">${h(a.here)}</h3><div class="flex center">${btn('pause','先暂停','','btn small','id="pause"')}${btn('endcalm','提前结束',i,'btn small')}</div><small>如果当下有危险，请先离开危险环境并联系当地紧急服务。</small></div>`)
  kit={end:Date.now()+60000,left:60000,paused:false,topic:i}
  clearInterval(emergencyTimer)
  emergencyTimer=setInterval(()=>{
    if(!dlg.open||!$('#timer')){clearInterval(emergencyTimer);return}
    if(kit.paused)return
    const n=Math.max(0,Math.ceil((kit.end-Date.now())/1000))
    $('#timer').textContent=n
    const message=n>40?a.here:n>20?a.now:a.next
    if($('#calmwords').textContent!==message)$('#calmwords').textContent=message
    if(n===0)finishCalm(i)
  },300)
}
function finishCalm(i){
  clearInterval(emergencyTimer)
  openBox('按自己的节奏来',`<div class="stack"><p>${h(C.emergency[i].next)}</p><p>如果仍然难受，你可以请信任的人陪一会儿，或寻求专业支持。</p>${btn('close','回到重养自己')}</div>`)
}
const rankName=l=>l===1?'正在改变的人':l<=3?'开始稳定的人':l<=6?'能持续的人':l<=10?'重塑中的人':'更好的自己'
function stats(){
  const x=E.xp(state),l=1+Math.floor(x/100)
  return `<div class="progressBox">${sub('Lv. '+l+'　'+rankName(l))}
    <div class="stats"><div><b>${E.streak(state)}</b><small>连续天数</small></div><div><b>${Object.keys(state.done).length}</b><small>完成天数</small></div><div><b>${x}</b><small>成长值</small></div></div>
    <progress value="${x%100}" max="100"></progress><small>本级已完成 ${x%100} / 100</small></div>`
}
function currentMission(){
  const m=state.missions[now()]
  if(!m)return E.mission(data,state)
  // Rebuild only the guide's own prompts. Keep edited steps and earlier records exactly as saved.
  return m.custom||!m.recipe?m:{...m,steps:E.stepText(win(m.window),m.recipe)}
}
function action(){
  const m=currentMission(),w=win(m.window),r=state.rituals[0],complete=!!state.done[now()]
  const storyBeats=[
    ['今天我没有原地踏步',w.signal,'想一想，你愿意先改变哪个细节？',m.steps[0]],
    ['先重养，再重塑',r?C.wounds[r.w].wish:'不用为完成整张清单负责。',r?.act||'给自己一小段不被打扰的时间。',m.steps[1]],
    ['明天继续',w.cost,m.steps[2],w.repair]]
  return `${intro('重塑计划　/　'+dateStr(now()),complete?'今天的三步已经完成':'今天只推进一件事','从已设目标或当前处境中选一个窗口。每天第一次完成才会记入成长值。',btn('choose','从窗口库挑一个'))}
    <div class="layout"><div class="stack">
    <section class="panel stack"><div class="flex">${themes.map((t,i)=>pill('theme',i,t,i===m.theme)).join('')}</div>
    <div class="line">${sub(w.id+' · '+w.area)}${tagPhase(w)}</div>
    <h2>${link(w.id,w.title+' '+ic('out'),'under')}</h2><p>${h(w.signal)}</p>
    ${r?`<p class="note">最近的重养练习　${h(r.act)}</p>`:''}
    ${m.steps.map((t,i)=>`<label class="task"><input type="checkbox" data-check="${i}" data-day="${m.date}" ${m.checked[i]?'checked':''} ${complete?'disabled':''}><span><small>第 ${i+1} 步</small>${h(t)}</span></label>`).join('')}
    ${field('行动复盘（只存在本机）','missionNote',ta('missionNote','做了什么？哪个细节说明你向前走了一步？',m.note,2000))}
    <div class="flex">${complete?link('write/'+w.id+'/4','另写公开进展 '+ic('pen'),'btn primary'):btn('complete','完成今日行动　＋'+m.reward+' XP',m.date,'btn primary',m.checked.every(Boolean)?'':'disabled')}
    ${btn('saveMission','保存复盘',m.date)}${!complete?btn('editMission','改成自己的三步',m.date,'textlink'):''}</div>
    </section>
    <section class="panel stack">${line('给今天的三段旁白')}${storyBeats.map((b,i)=>`<details><summary>0${i+1}　${b[0]}</summary><div class="inside">${b.slice(1).map(t=>`<p>${h(t)}</p>`).join('')}</div></details>`).join('')}</section>
    </div><aside class="stack">${stats()}<div class="panel stack">${line('这一步从哪来？')}<p>${state.status[w.id]==='目标'?'这是你设下的目标。':state.focus===w.id?'你选了这个窗口。':'按处境和行动主题选出。'}${w.question}</p>${link('stories/'+w.id,'读同题故事','textlink')}${link('me/action','过去的行动','textlink')}</div>
    <div class="panel stack">${sub('给自己留十分钟')}${btn('remind','设置日历提醒')}${btn('follow','30 天后回看这次选择',w.id)}</div></aside></div>`
}


function entry(collection,x,body,title=''){
  return `<div class="entry"><div class="line"><small>${h(x.date)}　${title}</small>${btn('del','删除',collection+':'+x.id,'textlink small')}</div><p class="prose">${h(body)}</p></div>`
}
function noteBlock(x){
  return `<div class="entry"><div class="line"><small>${h(x.date)}</small><div class="flex">${btn('editNote','编辑',x.id,'textlink small')}${btn('del','删除','notes:'+x.id,'textlink small')}</div></div>${x.window?link(x.window,win(x.window).title,'textlink small'):''}<p class="prose">${h(x.text)}</p></div>`
}
const tabs=[['notes','私人日记'],['revisits','我的回访'],['goals','窗口状态'],['drafts','故事管理'],['saved','收藏与互动'],['trail','浏览足迹'],['care','重养记录'],['action','行动历史'],['settings','数据与设置']]

function progressToday(){
  const day=now()
  const acts=[
    ['me/goals','选一个目标',Object.values(state.status).includes('目标')],
    ['care','今天照顾自己',state.rituals.some(r=>r.date===day)||Object.values(state.plan).some(r=>r.date===day)],
    ['action','做完今天的三步',!!state.done[day]],
    ['stories','写故事或回应',state.drafts.some(d=>d.date===day)||state.feedback.some(r=>r.date===day)]
  ]
  return `<section class="panel stack">${line('四件小事',`<b>${acts.filter(x=>x[2]).length} / 4</b>`)}
    ${acts.map(([to,text,ok])=>link(to,`${ok?ic('check',16):ic('right',16)} ${text}${ok?' · 已做':''}`,'textlink small')).join('')}
    <small>保有目标即可点亮第一项。写草稿或私人回应也算参与。</small></section>`
}
function schedule(subject){
  const w=win(subject)||win(story(subject)?.window)
  if(!w)return
  pending=subject
  const due=E.move(now(),30)
  openBox('给以后的我留一个问题',form('revisitForm',`<div class="stack">
    <h3>${h(w.title)}</h3><p class="fine">约定自己回来看看。原题和笔记只留在本机，不会放进日历或投稿。</p>
    ${field('再想想的日子','nextDate',input('nextDate','',due,`type="date" min="${now()}" max="2200-12-31" required`))}
    ${field('今天我在意什么？（可略）','expect',ta('expect','我担心…… 到时候想核对的是……','',1400))}
    <label class="radio"><input type="checkbox" id="addCal" checked>同时下载一份不含私事的日历提醒</label>
    ${submit('留在我的回访里')}</div>`))
}
function revisitList(){
  const list=state.revisits.slice().sort((a,b)=>Number(a.completed)-Number(b.completed)||a.due.localeCompare(b.due))
  return line('我的回访')+`<p class="fine">记录会留在本机。日历提醒请自行导入，在日历中管理。公开续写需要你另外输入内容。</p>`+
    (list.map(d=>{
      const w=win(d.window),subject=story(d.subject)
      const diff=E.delta(d.due,now())
      return `<section class="entry stack"><div class="line"><small>${d.due} · ${d.completed?'已回看':diff<=0?'可以回看了':'还有 '+diff+' 天'}</small>${btn('del','删除','revisits:'+d.id,'textlink small')}</div>
        ${link(d.subject,h(subject?.title||(/^G/.test(d.subject)?'GitHub 原帖 #'+d.subject.slice(1):w.title)),'textlink')}
        ${d.note?`<p class="prose">${h(d.note)}</p>`:''}
        <div class="flex">${btn('review','写下后来',d.id,'btn small')}${link('write/'+w.id+'/4','另写一篇公开进展','textlink small')}${diff>0?btn('calendarReview','下载提醒',d.id,'textlink small'):''}</div></section>`
    }).join('')||empty('还没有约定要回看的事',link('explore','挑一个窗口，约定回访','textlink')))
}
function review(id){
  const d=state.revisits.find(x=>x.id===id)
  pending=id
  openBox('后来，发生了什么？',form('reviewForm',`<div class="stack">
    <h3>${win(d.window).title}</h3><p class="fine">${d.date} · 当时在意的事</p>
    <p class="prose">${h(d.note||win(d.window).question)}</p>
    ${field('这段话只写给自己','later',ta('later','我实际做了…… 和预想不同的是…… 下一步我想……','',1500,'required'))}
    ${submit('存入私人日记，标记已回看')}</div>`))
}
function trailRow(id){
  if(win(id))return indexRow(win(id))
  const s=story(id)
  return `<div class="entry">${link(id,h(s&&!visible(s)?'已隐藏的故事':s?.title||'公开故事 #'+id.slice(1)),'textlink')}</div>`
}
function liveText(s){
  const clean=s.body.replace(/^人生窗口期 · 公开故事$|^窗口 W\d{3}$|^栏目 .+$|^当时年龄 \d+$|^性别 .+$/gm,'').trim()
  return clean.replace(/^### (当时的处境|我怎么选|结果、代价或顾虑|我想问大家)\s*/gm,'').replace(/[\n ]+/g,' ')
}

function me(tab){
  if(!tabs.some(([k])=>k===tab))tab='notes'
  const p=state.profile
  const sections={
    revisits:revisitList,
    notes:()=>`${form('newNote',field('今天，有哪一个瞬间让你停了一下？','diaryMe',ta('diaryMe','今天的选择、没说出口的话、下次想怎么做……',draftMemo.me||'',5000,'required'))+field('关联窗口（可选）','noteWindow',select('noteWindow',winOptions(),draftMemo.nw||''))+submit('保存私人日记 '+ic('lock',16)),'stack')}
      ${line('我的日记 · '+state.notes.length)}${state.notes.map(noteBlock).join('')||empty('你的记录会留在这里','只有这个浏览器能直接看到。换设备前请先备份。')}`,
    goals:()=>states.map(t=>{const a=W.filter(w=>state.status[w.id]===t);return `<details ${a.length?'open':''}><summary>${t} · ${a.length}</summary>${a.map(indexRow).join('')||'<small>在窗口详情页标记后即可回看。</small>'}</details>`}).join('')+link('explore','去标记我的窗口 '+ic('right'),'textlink'),
    drafts:()=>`${line('本机草稿',link('write/W085/2','写一篇 '+ic('pen'),'textlink'))}${state.drafts.map(x=>`<div class="entry"><div class="line"><small>${x.date} · ${x.window} · ${x.kind}</small>${btn('del','删除','drafts:'+x.id,'textlink small')}</div>${link('write/draft/'+x.id,h(x.title||'还没有标题')+' '+ic('right'),'textlink')}</div>`).join('')||empty('还没有故事草稿')}
    ${line('我的公开帖子索引')}<p class="fine">发布后可在此手动记下 Issue 编号，便于回访、编辑或关闭。移除索引不会修改公开帖子。</p>
    ${form('postIndex',input('issueNo','原帖编号，如 12','','inputmode="numeric" required maxlength="9" aria-label="Issue 编号"')+submit('记录编号','btn small'),'inlineform')}
    ${state.posts.map(no=>`<div class="line">${out(GH+'/issues/'+no,'Issue #'+no)}${btn('dropPost','移除索引',no,'textlink small')}</div>`).join('')}<div class="flex">${out(GH+'/issues?q=is%3Aissue+author%3A%40me','在 GitHub 管理我的发帖')}${out(GH+'/issues?q=is%3Aissue+commenter%3A%40me','我评论过的帖子')}</div>`,
    saved:()=>`${line('已收藏 · '+state.bookmarks.length)}${state.bookmarks.map(id=>`<div class="line">${link(id,h(win(id)?.title||story(id)?.title||'公开帖子 '+id),'textlink')}${btn('bookmark','取消收藏',id,'textlink small')}</div>`).join('')||empty('在故事和窗口里点收藏，随时回来读。')}
      ${line('在本机点过共鸣 · '+state.liked.length)}${state.liked.map(id=>`<div class="line">${link(id,h(story(id)?.title||'公开帖子 '+id),'textlink')}${btn('like','取消共鸣',id,'textlink small')}</div>`).join('')}
      ${line('读后笔记与回应')}${state.feedback.map(x=>entry('feedback',x,x.text,link(x.story,h(story(x.story)?.title||x.story),'textlink'))).join('')||'<small>在故事下方记录自己的想法。</small>'}`,
    trail:()=>`${line('最近读过的窗口与故事',btn('clearTrail','清空足迹','','textlink small'))}${state.trail.map(trailRow).join('')||empty('还没有浏览足迹')}`,
    care:()=>`${line('重养练习 · '+state.rituals.length)}${state.rituals.map(x=>entry('rituals',x,x.text+'\n'+x.act,C.wounds[x.w].name+' · '+C.moods[x.m].name)).join('')||empty('先选一种需要照顾的感受',link('care','开始重养','textlink'))}
      ${line('判词收藏 · '+state.cards.length)}${state.cards.map(c=>`<div class="line">${btn('card',h(E.careCard(C,c.w,c.m).headline),c.id,'textlink')}${btn('del','删除','cards:'+c.id,'textlink small')}</div>`).join('')}
      ${line('28 天自我照顾 · '+Object.keys(state.plan).length)}${Object.entries(state.plan).map(([i,x])=>`<div class="line">${btn('day','第 '+i+' 天 · '+planDay(+i).title,i,'textlink')}<small>${x.date}</small></div>`).join('')}`,
    action:()=>`${line('每日行动',link('action','今日计划','textlink'))}${Object.entries(state.missions).sort(([a],[b])=>b.localeCompare(a)).map(([d,m])=>`<div class="entry"><div class="line"><small>${h(d)} · ${state.done[d]?'已完成 ＋'+m.reward+' XP':'保存中'}</small>${btn('removeMission','删除',d,'textlink small')}</div>${link(m.window,win(m.window).title,'textlink')}<p class="prose">${h(m.steps.map((t,i)=>(m.checked[i]?'✓ ':'○ ')+t).join('\n'))}</p><p class="prose">${h(m.note)}</p></div>`).join('')||empty('完成第一步之后再来看看。')}`,
    settings:()=>`${line('本机使用者')}${form('alias',field('称呼只在本机显示','aliasName',input('aliasName','本机读者',state.alias,'maxlength="24"'))+submit('保存称呼','btn small'),'inlineform')}
      <div class="flex">${btn('remind','每日提醒')}${link('home','修改我的处境')}${link('guide','隐私说明')}</div>
      ${line('备份与迁移')}<p class="fine">备份包含日记、草稿和所有进度。明文文件请私下妥善保管。请勿提交到仓库或 Issue。建议导出加密备份。</p>
      <div class="flex">${btn('encrypted','加密导出','','btn primary')}${btn('backup','导出明文')}${btn('import','导入备份')}</div>
      <input type="file" id="backup-file" accept=".json,application/json" hidden>
      ${line('隐藏与屏蔽')}<p class="fine">只影响本机上的故事和评论。公开区的账号安全与举报由 GitHub 管理。</p>
      ${[...state.hidden.map(id=>btn('unhide','恢复 '+h(id),id,'textlink')),...state.muted.map(id=>btn('unmute','取消屏蔽 @'+h(id),id,'textlink'))].join('')||'<small>尚未隐藏任何内容。</small>'}
      ${line('清除本机记录')}<p class="fine">无法撤销。不会删除 GitHub 帖子、账号、已下载的文件或已导入的日历提醒。</p>
      <div class="flex">${btn('reset','清除本机数据','','btn danger')}${out(GH+'/issues/new/choose','反馈问题')}</div>`
  }
  return `${intro('我的进度　/　'+h(state.alias||'本机读者'),'把走过的路留给自己',p.done?h(profileText(p)):'尚未保存个人查询，默认展示 28 岁示例。',btn('encrypted',ic('download')+' 加密备份'))}
  <div class="layout me"><aside class="stack">${stats()}${progressToday()}<div class="panel stack">${line('个人记录')}<div class="stats"><div><b>${state.notes.length}</b><small>日记</small></div><div><b>${state.drafts.length}</b><small>草稿</small></div><div><b>${state.rituals.length}</b><small>练习</small></div></div>${link('me/settings','备份、清除与提醒','textlink')}</div></aside>
  <div class="stack"><nav class="chips">${tabs.map(([key,t])=>link('me/'+key,t,'pill'+(tab===key?' selected':''))).join('')}</nav><div class="panel stack">${sections[tab]()}</div></div></div>`
}
function guide(){
  return `${intro('人生窗口期　 /　使用手册','读、试、再回来','改编自 iPhone《重养日记》1.0 的 108 个主题。网页和 App 的记录彼此独立。',link('home','回到查询'))}
  <article class="essay narrow stack"><h2>先查再选，也可以从故事开始</h2><p>年龄沿用原版索引。可选性别帮助寻找相近故事，处境能直接改变选题。若输入了真实期限，优先核实那件事。${btn('how','查看规则','','textlink')}</p>
  <p>在窗口详情里，你可以设目标、写复盘、放下遗憾，或者去看和你处境不同的人怎么选。每天一份三步计划。一旦换主题，当天未完成的勾选会在确认后重置。</p>
  <h2>哪些内容会离开本机？</h2>
  <p>打开在线版时，GitHub Pages 会接收常规访问请求。应用没有统计脚本。查询、日记、重养记录和故事草稿保存在当前浏览器的本地存储，默认未加密。同浏览器的其他使用者和同源页面可能读取它们。敏感内容宜使用独立浏览器配置或离线版，并妥善保管加密备份。</p>
  <p>选择读取投稿或评论时，浏览器会请求 GitHub 的公开接口，传送常规网络信息和必要的公开帖编号。不会附带日记或个人查询条件。出站链接和分享由你自己触发。</p>
  <p>公开投稿仅限成年人。预览确认后，标题会进入 GitHub 页面地址和浏览历史，正文复制到剪贴板。请核实最终页面、账号和可见文字再提交。发布会显示 GitHub 用户名，第三方可能转存或引用。请勿发布真实姓名、联系方式、住址、未成年人信息、个人病历和他人的私事。</p>
  <h2>如果想撤回或求助</h2><p>在 GitHub 原帖编辑或删除可识别信息，必要时联系 GitHub 支持处理历史版本。关闭 Issue 无法清除公开历史。遇到骚扰请从原帖菜单举报并屏蔽。${out(Refs[17].url,'举报说明')}　${out(Refs[18].url,'屏蔽说明')}</p>
  <p>这些练习用于自我记录。健康、财务和法律问题请向相应的合资格专业人士核实。有紧急危险时，请先联系当地紧急服务或信任的人。</p>
  <h2>资料与贡献</h2>${Refs.slice(0,16).map(reference).join('')}
  ${out(GH+'/blob/main/CONTRIBUTING.md','为人生窗口期补一条经验')}${out('https://github.com/eternity4719/HowToLiveBetter','参考项目 · 高性价比人生指南')}</article>`
}


const b64=b=>{let s=''; const a=new Uint8Array(b);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)}
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function derive(pass,salt){
  if(!globalThis.crypto?.subtle)throw Error('此环境不支持加密，请用 HTTPS 或本地服务器。')
  const root=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},root,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function lock(text,pass){
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
  const bytes=new TextEncoder().encode(text)
  const payload=await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(pass,salt),bytes)
  return {format:'life-windows-aes-gcm-v1',salt:b64(salt),iv:b64(iv),payload:b64(payload)}
}
async function unlock(obj,pass){
  const iv=un64(obj.iv),salt=un64(obj.salt)
  if(iv.length!==12||salt.length!==16)throw Error('备份不完整')
  const key=await derive(pass,salt)
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,un64(obj.payload))
  return JSON.parse(new TextDecoder().decode(raw))
}
let pendingBackup
function loadBackup(obj){
  pendingBackup=E.validate(localizeRecord(obj),data)
  openBox('导入前请核对',`<div class="stack"><p>备份包含 ${pendingBackup.notes.length} 篇日记、${pendingBackup.drafts.length} 份故事草稿、${Object.keys(pendingBackup.done).length} 天已完成的行动。</p><p>导入会覆盖本机现有内容。请先备份当前记录。</p><div class="flex">${btn('backup','备份当前记录')}${btn('restore','确认覆盖并导入','','btn danger')}</div></div>`)
}
async function importFile(file){
  if(!file)return
  if(file.size>12*1024*1024)return toast('文件过大，请选择 12 MB 以内的备份。')
  try{
    const obj=JSON.parse(await file.text())
    if(obj.format==='life-windows-aes-gcm-v1'){
      pendingBackup=obj
      openBox('解锁备份',form('unlock',field('备份口令','pass',input('pass','','','type="password" required maxlength="256"'))+submit('解锁并核对'),'stack'))
    }else loadBackup(obj)
  }catch{toast('备份格式有误，当前记录未改变。')}
}
function replaceStored(next){
  try{localStorage.setItem(KEY,JSON.stringify(portableRecord({...next,revision:Date.now()})));location.reload()}
  catch{warn('本机空间不足或浏览器不允许写入，当前记录未改变。')}
}
function shareText(t,url=''){
  const a=t+(url?'\n'+url:'')
  openBox('只分享以下内容',`<div class="stack">${ta('copytext','',a,3000,'readonly')}
    <p class="fine">没有加入你的年龄、性别、处境、草稿或日记。请核对所选的窗口或主题。</p>
    <div class="flex">${btn('copy','复制文字','','btn primary')}${navigator.share?btn('native','系统分享'):''}</div></div>`)
}
function share(id){
  const w=win(id),s=story(id)
  if(w)return shareText('人生窗口期 · '+w.title+'\n'+w.question,WEB+'#'+id)
  if(s)return shareText((s.number?'人生窗口期 · 公开讨论':'人生窗口期 · 虚构故事')+'《'+s.title+'》',s.number?GH+'/issues/'+s.number:WEB+'#'+id)
  if(id.startsWith('pair/'))return shareText('人生窗口期 · 同一个问题，三种选择',WEB+'#'+id)
}
function poster(id){
  const w=win(id),s=story(id),a=E.careCard(C,careSel.w,careSel.m)
  if(s?.number)return
  const c=document.createElement('canvas');c.width=1080;c.height=1350
  const ctx=c.getContext('2d')
  ctx.fillStyle='#fdf5e4';ctx.fillRect(0,0,1080,1350)
  ctx.fillStyle='#123f3b';ctx.fillRect(0,0,1080,182)
  ctx.font='bold 59px serif';ctx.fillStyle='#fff8e8';ctx.fillText('人生窗口期',76,113)
  ctx.fillStyle='#ff7543';ctx.beginPath();ctx.arc(930,94,42,0,2*Math.PI);ctx.fill()
  const lines=(t,y,px,color,max,bold=false)=>{
    const words=en?(t.match(/\S+\s*/g)||[]):Array.from(t)
    const width=y>1058?685:914
    let rows=[]
    do{
      ctx.font=(bold?'bold ':'')+px+'px '+(bold?'serif':'sans-serif')
      rows=['']
      for(const word of words){
        const last=rows.length-1
        if(rows[last]&&ctx.measureText((rows[last]+word).trimEnd()).width>width)rows.push(word)
        else rows[last]+=word
      }
      if(rows.length<=max||px<=18)break
      px-=2
    }while(true)
    ctx.fillStyle=color
    for(const line of rows.slice(0,max)){ctx.fillText(line.trimEnd(),76,y,width);y+=px*1.42}
    return y
  }
  lines(w?w.id+'   /   '+w.area:s?s.window+'   /   '+s.kind+' · 虚构示范':'重养自己   /   今天的一句话',292,35,'#ae4226',1)
  const y=lines(w?.title||s?.title||a.headline,434,70,'#123f3b',3,true)
  lines(w?.question||s?.ask||a.response,y+40,48,'#173b38',4)
  ctx.fillStyle='#123f3b';ctx.fillRect(76,1058,925,3)
  lines(w?'扫码读这扇窗，也写你的选择。':s?'扫码读故事，写你的那一种。':'扫码给自己留三分钟。',1166,38,'#145a50',1,true)
  lines(WEB.replace('https://','')+'#'+id,1245,25,'#41615a',1)
  const [n,bits]=data.qr[id],bitmap=atob(bits),size=Math.floor(216/(n+8)),pad=4*size
  ctx.fillStyle='#fff';ctx.fillRect(795,1095,(n+8)*size,(n+8)*size)
  ctx.fillStyle='#103c3b'
  for(let i=0;i<n*n;i++){
    if(bitmap.charCodeAt(i>>3)&(128>>(i%8)))ctx.fillRect(795+pad+(i%n)*size,1095+pad+Math.floor(i/n)*size,size,size)
  }
  c.toBlob(b=>{if(b)download(b,'LifeWindows-'+id+'.png');else warn('未能保存图片')},'image/png')
}
function reminder(){
  openBox('把提醒加入日历',form('reminder',`<p>应用会生成一个每天重复的日历事件，只写“给自己十分钟”。下载后请在日历中导入，并检查时间及提醒权限。</p>
  ${field('本地时间','rtime',input('rtime','',state.reminder,'type="time" required'))}
  <p class="fine">更改或关闭提醒请到日历里编辑原事件。反复导入可能产生重复提醒。</p>${submit('下载每日提醒 .ics')}`,'stack'))
}
function downloadCalendar(date,time,recur){
  const ics=E.calendar(date,time,recur)
  download(new Blob([ics],{type:'text/calendar;charset=utf-8'}),'LifeWindows-'+(recur?'daily':date)+'.ics')
  toast('请在日历中导入下载的提醒')
}
function setFocus(id,theme,confirm=false){
  const old=state.missions[now()]
  if(old&&!state.done[now()]&&!confirm&&(old.note||old.checked.some(Boolean)||old.custom)){
    openBox('换一份今日计划？',`<div class="stack"><p>这会替换今天尚未完成的步骤、勾选和行动复盘。私人日记会保留。</p><div class="flex">${btn('close','保留原计划')}${btn('swap','确认替换',id+':'+theme,'btn danger')}</div></div>`);return
  }
  state.focus=id;state.theme=theme
  if(id&&state.status[id]!=='已达成'&&state.status[id]!=='已释怀')state.status[id]='目标'
  if(!state.done[now()]){delete state.missions[now()];state.missions[now()]=E.mission(data,state)}
  closeBox();saved(state.done[now()]?'已选好下次行动的方向':'今日计划已更新');go('action')
}
function showMission(m){
  openBox('改写今日行动',form('missionEdit',m.steps.map((x,i)=>field('第 '+(i+1)+' 步','step'+i,ta('step'+i,'写一句可以执行的事',x,500,'required'))).join('')+'<small>改写后今天的勾选会重置，复盘仍保留。</small>'+submit('保存这三步'),'stack'))
}
function newNote(text,window){
  if(!text.trim())return toast('请先写下一句话')
  state.notes.unshift({id:uid(),date:now(),text:text.trim(),window})
  delete draftMemo[window&&active()===window?window:'me'];delete draftMemo.nw
  saved('日记已保存在本机');render(false)
}
const navAnchor=()=>active().split('/')[0]
let prevRoute='',displayDate=now()
function render(scroll=false) {
  const where=active()
  if(where==='main'){if(!prevRoute){history.replaceState(null,'','#home');render(false)}$main.focus();return}
  const [k,id,opt,variant]=where.split('/')
  const changed=prevRoute!==where
  if(changed){
    if(dlg.open)closeBox()
    if(k==='stories'&&(feed.window!==(win(id)?.id||'')||id==='wall')){clearFeed(win(id)?.id||'');if(id==='wall')feed.channel='共情墙'}
    if(win(k)||(story(k)&&visible(story(k)))){state.trail=[k,...state.trail.filter(i=>i!==k)].slice(0,80);save()}
    if(k==='write'){
      compose=id==='draft'?{...state.drafts.find(x=>x.id===opt)}:makeDraft(id,Number(opt),variant==='wall'?'共情墙':variant==='lesson'?'避坑局':'')
      if(!compose.id)compose=makeDraft('W022',2)
    }
  }
  prevRoute=where;displayDate=now()
  frame(k)
  if(k==='home')setMain(home())
  else if(k==='results')setMain(results(),'我的查询')
  else if(k==='explore')setMain(explore(),'全部窗口')
  else if(where==='evidence')setMain(evidenceIndex(),pairTitle)
  else if(k==='evidence'&&where.split('/').length===2&&citations.some(c=>c.id===id)){
    const c=citations.find(c=>c.id===id)
    setMain(evidenceItem(c),c.title)
  }
  else if(win(k))setMain(detail(win(k)),win(k).title)
  else if(k==='review'&&(!id||win(id))&&where.split('/').length<=2)setMain(reviewPage(win(id||'W022')),'读者挑错')
  else if(k==='quiz')setMain(quiz(),'三问')
  else if(k==='stories')setMain(plaza(),'故事广场')
  else if(k==='pair'&&win(id))setMain(twins(win(id)),'三种选择')
  else if(story(k))setMain(solo(story(k)),story(k).title)
  else if(/^G[1-9]\d{0,8}$/.test(k))setMain(empty('这是 GitHub 的公开故事',btn('getOne','加载这篇',k)+'　'+out(GH+'/issues/'+k.slice(1),'前往原帖')),'公开故事')
  else if(k==='write')setMain(composer(),'写故事')
  else if(k==='care')setMain(care(),'重养自己')
  else if(k==='action')setMain(action(),'重塑计划')
  else if(k==='me')setMain(me(id),'我的进度')
  else if(k==='guide')setMain(guide(),'关于')
  else setMain(empty('这条链接没有对应的内容',link('home','返回首页','textlink')),'返回首页')
  if(scroll){window.scrollTo({top:0,behavior:'instant'});$main.focus({preventScroll:true})}
}


let editing='',pending='',toDelete=''
const reloadSame=()=>render(false)
function discard(kind,id){
  state[kind]=state[kind].filter(x=>x.id!==id);saved('已删除本机记录');closeBox();reloadSame()
}
function flags(){
  const names=$('#picked');names.textContent=query.situations.length+' / 3';$('#choices').innerHTML=tagOptions()
}
function freshDay(){
  if(displayDate!==now()){render(true);toast('已跨到新的一天，请重新确认今天的计划。');return false}
  return true
}
document.addEventListener('input',e=>{
  const t=e.target,k=t.id
  if(k==='range'){ $('#age').value=t.value; query.age=+t.value }
  if(k==='age'){ $('#range').value=t.value; query.age=t.value }
  if(k==='pairSearch'){pairQuery.q=t.value;$('#pairResults').innerHTML=matchingPairs()}
  if(k==='search'){filters.q=t.value;filters.limit=18;$('#matches').innerHTML=matches()}
  if(k==='sq'){feed.q=t.value;feed.limit=12;$('#feeditems').innerHTML=feedItems()}
  if(k==='reviewReply')$('[data-a="copyReview"]').disabled=!t.value.trim()
  if(k==='diary')draftMemo[navAnchor()]=t.value
  if(k==='diaryMe')draftMemo.me=t.value
  if(k==='noteWindow')draftMemo.nw=t.value
  if(k==='trigger')careSel.trigger=t.value
  if(k==='missionNote'&&displayDate===now()){
    const m=currentMission();m.note=t.value;state.missions[now()]=m;save()
  }
  if(t.closest('#compose'))collectDraft(true)
})
document.addEventListener('change',e=>{
  const t=e.target,k=t.id
  if(k==='pairKind'){pairQuery.group=t.value;$('#pairResults').innerHTML=matchingPairs()}
  if(k.startsWith('f-')){filters[k.slice(2)]=t.value;filters.limit=18;$('#matches').innerHTML=matches()}
  if(k.startsWith('s-')){feed[k.slice(2)]=t.value;feed.limit=12;$('.filterToggle').textContent=filterLabel();$('#feeditems').innerHTML=feedItems()}
  if(k==='reviewSlot')reviewChange(0)
  if(k==='reviewWin'&&win(t.value)){
    const next=t.value
    if(v('reviewReply').trim()){
      t.value=active().split('/')[1]||'W022'
      openBox('换一个窗口？','<p>刚写的反馈只在本页暂存，换题会清空。</p><div class="flex section">'+btn('close','留下来')+btn('changeReview','清空并换题',next,'btn warm')+'</div>')
    }else go('review/'+next)
  }
  if(k==='gender')query.gender=t.value
  if(k==='cw'){collectDraft(true);reloadSame()}
  if(k==='consent'){$('#send').disabled=!t.checked;if(!t.checked)dlg.querySelector('.dialog-state').replaceChildren()}
  if(k==='backup-file'){importFile(t.files[0]);t.value=''}
  if(k==='dueWin')$('#dueDate').required=!!t.value
  if(t.dataset.check!==undefined&&t.dataset.day===now()&&!state.done[now()]){
    const m=currentMission();m.checked[+t.dataset.check]=t.checked;state.missions[now()]=m;save()
    $('[data-a="complete"]').disabled=!m.checked.every(Boolean)
  }else if(t.dataset.check!==undefined)freshDay()
})
document.addEventListener('click',async e=>{
  if(e.target.closest('.langSwitch')){
    const writing=['reviewReply','diary','diaryMe','response','trigger'].some(id=>v(id).trim())||
      (!!$('#compose')&&(volatile||stale||broken||location.protocol==='file:')&&['ctitle','cscene','cchoice','cafter','cask'].some(id=>v(id).trim()))
    if(writing&&!window.confirm(en?'Some text will not carry over. Switch languages anyway?':'有些文字不会随语言一起切换，请先保存或复制。仍要切换吗？')){e.preventDefault();return}
  }
  if(e.target.closest('.skip')){e.preventDefault();$main.focus();return}
  const b=e.target.closest('[data-a]');if(!b)return
  const a=b.dataset.a,id=b.dataset.id,j=+id
  switch(a){
    case 'close':closeBox();break
    case 'changeReview':if(win(id)){closeBox();go('review/'+id)}break
    case 'critique':reviewChange(j);break
    case 'resetPairs':pairQuery.q='';pairQuery.group='';$('#pairSearch').value='';$('#pairKind').value='';$('#pairResults').innerHTML=matchingPairs();$('#pairSearch').focus();break
    case 'copyReview':await copyReview();break
    case 'tag':if(query.situations.length>=3&&!query.situations.includes(id))return toast('最多选三项，再点一次可取消。')
      query.situations=query.situations.includes(id)?query.situations.filter(k=>k!==id):[...query.situations,id];flags();break
    case 'alltags':changes=!changes;flags();break
    case 'feature':topIndex=j;$('#switch').innerHTML=featureTabs(S.slice(0,3));$('#excerpt').innerHTML=featureText(S[j]);break
    case 'phase':clearFilters();filters.stage=id;go('explore');break
    case 'how':how();break
    case 'moreF':filters.limit+=18;$('#matches').innerHTML=matches();break
    case 'clearF':clearFilters();reloadSame();break
    case 'result-link':shareText('人生窗口期 · 这几扇窗值得一看\n'+best().map(r=>r.w.title+'\n'+WEB+'#'+r.w.id).join('\n\n'));break
    case 'mark':{
      const [wk,i]=id.split(':'),s=states[+i]
      if(state.status[wk]===s)delete state.status[wk];else state.status[wk]=s
      if(state.focus===wk&&state.status[wk]!=='目标')state.focus=''
      saved('已更新窗口状态');reloadSame();break
    }
    case 'cleardue':state.profile.deadline=null;saved('已移除日期');reloadSame();break
    case 'setdue':pending=id;openBox('记下已核实的日期',form('deadline',`<p>${win(id).title}</p><small>将替换之前保存的一个优先期限。</small>`+field('办理或答复日期','onlydate',input('onlydate','',state.profile.deadline?.date||'','type="date" min="1900-01-01" max="2200-12-31" required'))+submit('更新我的查询'),'stack'));break
    case 'focus':setFocus(id,E.themeFor(win(id)));break
    case 'like':state.liked=toggle(state.liked,id);saved(state.liked.includes(id)?'已记到本机「收藏与互动」，公开回应请到 GitHub 原帖':'已取消本机共鸣');reloadSame();break
    case 'bookmark':state.bookmarks=toggle(state.bookmarks,id);saved(state.bookmarks.includes(id)?'已收藏':'已取消收藏');reloadSame();break
    case 'share':share(id);break
    case 'poster':poster(id);break
    case 'copy':await copy(v('copytext'));break
    case 'native':try{await navigator.share({text:v('copytext')})}catch(err){if(err.name!=='AbortError')warn('请改用复制文字。')}break
    case 'load':await fetchStories();break
    case 'moreLive':await fetchStories(true);break
    case 'getOne':await getOne(id);break
    case 'comments':await getComments(story(id));break
    case 'showFilters':
      feed.expanded=!feed.expanded
      b.closest('.feedfilter').classList.toggle('expanded',feed.expanded)
      b.setAttribute('aria-expanded',String(feed.expanded))
      b.textContent=filterLabel()
      break
    case 'kind':feed.kind=id;feed.limit=12;reloadSame();break
    case 'resetFeed':clearFeed(feed.window);reloadSame();break
    case 'moreFeed':feed.limit+=12;$('#feeditems').innerHTML=feedItems();break
    case 'hide':if(!state.hidden.includes(id))state.hidden.push(id);saved('已在本机隐藏，可在设置恢复');go('stories');break
    case 'mute':case 'muteComment':{
      const author=a==='muteComment'?id:story(id)?.author
      if(author&&!state.muted.includes(author))state.muted.push(author)
      saved('已在本机屏蔽此作者');reloadSame();break
    }
    case 'unmute':state.muted=state.muted.filter(x=>x!==id);save();reloadSame();break
    case 'unhide':state.hidden=state.hidden.filter(x=>x!==id);save();reloadSame();break
    case 'report':openBox('举报公开内容',`<p>打开原帖，在帖子或评论旁的「…」菜单选择 Report content，按提示提交。此处的隐藏仅影响你的浏览器。</p>
      <div class="flex">${out(GH+'/issues/'+story(id).number,'打开原帖','btn primary')}${out(Refs[17].url,'完整说明')}${btn('hide','先在本机隐藏',id)}</div>`);break
    case 'echo':{
      const ref=story(navAnchor()),text=['抱抱','共鸣','惊讶','有帮助'][j]
      state.feedback.unshift({story:ref.id,id:uid(),text,date:now()});saved('回应已保存到私人笔记');reloadSame();break
    }
    case 'writekind':collectDraft(true);compose.kind=kinds[j];compose.channel=channels[j];reloadSame();collectDraft(true);break
    case 'draft':collectDraft(false);break
    case 'send':{
      if(!$('#consent')?.checked)return
      const target=GH+'/issues/new?title='+encodeURIComponent(E.issueTitle(compose))
      const ok=await copy(E.bodyFor(compose))
      if(!$('#send')||!$('#consent')?.checked)return
      if(!ok){const manual=$('#publicBody');manual.closest('details').open=true;manual.select()}
      const part=dlg.querySelector('.dialog-state')
      part.innerHTML=`<p>${ok?'正文已复制，下一步请在描述栏粘贴。':'请手动复制上方正文，再继续。'}GitHub 需要登录，请确认正文后再提交。</p>${out(target,'打开 GitHub 新建页','btn primary')}`
      $('#send').textContent='再次复制正文'
      break
    }
    case 'wall':clearFeed();feed.channel='共情墙';go('stories/wall');break
    case 'wound':careSel.w=j;reloadSame();break
    case 'mood':careSel.m=j;reloadSame();break
    case 'gift':state.gift=now();save();reloadSame();break
    case 'verdict':verdict();break
    case 'card':{const item=state.cards.find(x=>x.id===id);verdict(item.w,item.m,item.trigger);break}
    case 'keepCard':{
      if(id)state.cards=state.cards.filter(x=>x.id!==id)
      else state.cards.unshift({...careSel,date:now(),id:uid()})
      saved(id?'已取消收藏':'已保存在重养记录');closeBox();reloadSame();break
    }
    case 'shareCard':{const c=E.careCard(C,careSel.w,careSel.m);shareText(c.headline+'\n'+c.response,WEB+'#care');break}
    case 'ritual':wizard={...careSel,step:0,text:'',act:''};ritual();break
    case 'rw':wizard.w=j;wizard.act='';ritual();break
    case 'rm':wizard.m=j;ritual();break
    case 'useLine':$('#rewrite').value=C.wounds[wizard.w].new;break
    case 'rprev':case 'rnext':{
      if(wizard.step===3){
        wizard.text=v('rewrite').trim()
        if(!wizard.text&&a==='rnext')return warn('先写一句话，或者点下方借用一句。')
      }
      if(wizard.step===4)wizard.act=$('input[name="micro"]:checked')?.value||C.wounds[wizard.w].act
      if(wizard.step===5&&a==='rnext'){
        const {w,m,text,act}=wizard
        state.rituals.unshift({id:uid(),date:now(),w,m,text,act})
        careSel={w,m,trigger:''};wizard=null;closeBox();saved('本次练习已保存');go('me/care');return
      }
      wizard.step+=a==='rnext'?1:-1;ritual();break
    }
    case 'day':planEditor(j);break
    case 'planDelete':delete state.plan[id];saved('已移除该天的练习');closeBox();reloadSame();break
    case 'emergency':openBox('现在最需要哪种帮助？',`<div class="pair">${C.emergency.map((x,i)=>btn('startCalm',x.name,i)).join('')}</div><p class="fine">练习可以随时结束。如有即时危险，请先联系当地紧急服务。</p>`);break
    case 'startCalm':calm(j);break
    case 'pause':kit.paused=!kit.paused;if(kit.paused)kit.left=kit.end-Date.now();else kit.end=Date.now()+kit.left
      b.textContent=kit.paused?'继续':'先暂停';$('#breath').classList.toggle('paused',kit.paused);break
    case 'endcalm':finishCalm(j);break
    case 'trash':openBox('情绪垃圾桶',`<div class="stack"><p>这张纸条只在此刻的输入框里。关闭窗口也会清空。</p>${ta('scrap','写下想暂时放下的话……','',2000)}${btn('throw','扔掉这张纸条','','btn primary')}</div>`);break
    case 'throw':$('#scrap').value='';openBox('纸条已经清空',`<div class="stack"><div class="shred" aria-hidden="true"></div><p>你可以在这里停一会儿。</p>${btn('close','回到重养自己')}</div>`);break
    case 'theme':if(freshDay())setFocus('',j);break
    case 'choose':openBox('选择一个行动窗口',form('selectMission',field('关联窗口','pickWin',select('pickWin',winOptions(false),currentMission().window))+submit('确认方向'),'stack'));break
    case 'swap':{const [wid,n]=id.split(':');setFocus(wid,+n,true);break}
    case 'editMission':if(freshDay())showMission(currentMission());break
    case 'complete':case 'saveMission':{
      if(!freshDay())return
      const m=currentMission();m.note=v('missionNote')
      state.missions[now()]=m
      if(a==='complete'){
        if(!E.complete(state,m))return toast('请先完成今日三步，已完成的日期不会重复计分。')
        saved('今天的三步完成了，＋'+m.reward+' XP')
      }else saved('行动复盘已保存')
      reloadSame();break
    }
    case 'remind':reminder();break
    case 'follow':schedule(id);break
    case 'review':review(id);break
    case 'calendarReview':downloadCalendar(state.revisits.find(x=>x.id===id).due,state.reminder,false);break
    case 'editNote':{const n=state.notes.find(x=>x.id===id);editing=id;openBox('修改这篇日记',form('edit',ta('editBody','',n.text,5000,'required')+submit('保存修改'),'stack'));break}
    case 'del':toDelete=id;openBox('删除这条本机记录？','<p>删除后不能撤销。公开帖子不会受影响。</p>'+btn('deleteOk','确认删除','','btn danger'));break
    case 'deleteOk':{const [col,key]=toDelete.split(':');if(['notes','feedback','rituals','cards','drafts','revisits'].includes(col))discard(col,key);break}
    case 'clearTrail':state.trail=[];save();reloadSame();break
    case 'removeMission':openBox('删除这一天的行动？','<p>相应的成长值和连续天数将重新计算。</p>'+btn('delMission','确认删除',id,'btn danger'));break
    case 'delMission':delete state.done[id];delete state.missions[id];closeBox();save();reloadSame();break
    case 'dropPost':state.posts=state.posts.filter(s=>s!==id);save();reloadSame();break
    case 'backup':{
      const raw=broken?localStorage.getItem(KEY):JSON.stringify(portableRecord(state))
      if(raw)download(new Blob([raw],{type:'application/json'}),'LifeWindows-PRIVATE-'+now()+'.json')
      break
    }
    case 'encrypted':openBox('导出加密备份',form('encrypt',`<small>请设置独立的长口令。遗失后无法找回。此口令只保护导出的文件。</small>${field('至少 12 个字符','pass',input('pass','','','type="password" minlength="12" maxlength="256" required autocomplete="new-password"'))}
      ${field('再输入一次','pass2',input('pass2','','','type="password" required autocomplete="new-password"'))}${submit('加密并下载')}`,'stack'));break
    case 'import':$('#backup-file').click();break
    case 'restore':if(pendingBackup?.schema===1)replaceStored(pendingBackup);break
    case 'reset':openBox('确定清空本机全部记录？',form('forget','<p>这会清除本浏览器内的全部窗口、个人条件、日记、收藏、进度、故事草稿和阅读记录，无法恢复。不会删除 GitHub 公开内容。</p>'+field('输入“清空”确认','confirmText',input('confirmText','','','required'))+submit('清空本机数据','btn danger'),'stack'));break
  }
})


document.addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target
  switch(f.id){
    case 'finder':{
      const a=Number(v('age'))
      if(!v('age')||!E.isAge(a))return toast('年龄请填 0 到 100 的整数')
      if(v('dueWin')&&!E.validDay(v('dueDate'))){$('#due').open=true;return toast('请选择截止日期，或移除期限')}
      state.profile={age:a,gender:v('gender'),situations:query.situations,done:true,deadline:v('dueWin')?{window:v('dueWin'),date:v('dueDate')}:null}
      if(!save())toast('查询结果只在当前页面保留')
      clearFilters();go('results');break
    }
    case 'quiz':{
      const a=[...new Set([...new FormData(f).values()])]
      state.profile={...state.profile,situations:a,done:true};save();go('results');break
    }
    case 'deadline':state.profile.deadline={window:pending,date:v('onlydate')};save();closeBox();go('results');break
    case 'privateNote':newNote(v('diary'),navAnchor());break
    case 'newNote':newNote(v('diaryMe'),v('noteWindow'));break
    case 'edit':{
      if(!v('editBody').trim())return warn('请填入日记内容')
      state.notes.find(x=>x.id===editing).text=v('editBody').trim();closeBox();saved('修改已保存');reloadSame();break
    }
    case 'reflection':if(v('response').trim()){state.feedback.unshift({id:uid(),story:navAnchor(),text:v('response').trim(),date:now()});saved('已记入私人笔记');reloadSame()}break

    case 'revisitForm':{
      const w=win(pending)||win(story(pending)?.window),due=v('nextDate')
      if(!w||!E.validDay(due)||due<now())return warn('请选今天或之后的一天。')
      state.revisits.unshift({subject:pending,window:w.id,id:uid(),date:now(),due,note:v('expect').trim(),completed:false})
      const add=$('#addCal').checked
      closeBox();saved('已记入我的回访');go('me/revisits')
      if(add)downloadCalendar(due,state.reminder,false)
      break
    }
    case 'reviewForm':{
      const d=state.revisits.find(x=>x.id===pending)
      if(!d||!v('later').trim())return warn('请写下想留下的一句话。')
      d.completed=true
      state.notes.unshift({id:uid(),window:d.window,date:now(),text:'回看 '+d.date+' 的选择\n'+(d.note?d.note+'\n\n':'')+'后来\n'+v('later').trim()})
      closeBox();saved('已存入私人日记');go('me/notes');break
    }

    case 'compose':preview();break
    case 'planDay':state.plan[kit]={date:now(),act:v('stepOfDay'),note:v('dayNote')};closeBox();saved('已记下第 '+kit+' 天');reloadSame();break
    case 'selectMission':setFocus(v('pickWin'),E.themeFor(win(v('pickWin'))));break
    case 'missionEdit':{
      if(!freshDay()||state.done[now()]){closeBox();return}
      const m=currentMission(),texts=[0,1,2].map(i=>v('step'+i).trim())
      if(texts.some(x=>!x))return warn('请写满三步')
      m.steps=texts;m.checked=[false,false,false];m.custom=true;state.missions[now()]=m
      closeBox();saved('已改成自己的行动');reloadSame();break
    }
    case 'reminder':state.reminder=v('rtime');save();closeBox();downloadCalendar(now(),state.reminder,true);break
    case 'alias':state.alias=v('aliasName').trim();saved('称呼已保存');reloadSame();break
    case 'postIndex':{
      const no=v('issueNo').trim().replace(/^#/,'')
      if(!E.validIssue(no))return toast('只填数字编号')
      state.posts=[no,...state.posts.filter(x=>x!==no)];saved('已保存编号，未验证帖子归属');reloadSame();break
    }
    case 'forget':if(v('confirmText')==='清空'){
      try{localStorage.removeItem(KEY)}catch{if(!volatile)return warn('未能清空，请检查浏览器设置')}
      location.replace(location.href.split('#')[0]+'#home');location.reload()
    }else warn('请输入“清空”二字');break
    case 'encrypt':{
      if(v('pass')!==v('pass2'))return warn('两次口令不一致')
      if(broken)return warn('请先导出旧文件。')
      const button=f.querySelector('button');button.disabled=true
      try{const enc=await lock(JSON.stringify(portableRecord(state)),v('pass'));if(!f.isConnected)return
        download(new Blob([JSON.stringify(enc)],{type:'application/json'}),'LifeWindows-LOCKED-'+now()+'.json')
        closeBox();toast('已生成加密备份')
      }catch{warn('无法加密，请使用支持 Web Crypto 的安全环境。')}finally{button.disabled=false}
      break
    }
    case 'unlock':{
      try{const obj=await unlock(pendingBackup,v('pass'));if(f.isConnected)loadBackup(obj)}
      catch{warn('口令错误或文件已损坏。当前记录未改变。')}
      break
    }
  }
})
window.addEventListener('hashchange',()=>render(true))
window.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,select,textarea')&&!dlg.open){
    e.preventDefault();go('explore');requestAnimationFrame(()=>$('#search')?.focus())
  }
})
if('serviceWorker' in navigator&&location.protocol==='https:'&&location.hostname==='pkuhanchao-lgtm.github.io'&&['/LifeWindows/','/LifeWindows/index.html','/LifeWindows/en/','/LifeWindows/en/index.html'].includes(location.pathname)){
  navigator.serviceWorker.register(en?'../sw.js':'./sw.js',{scope:en?'../':'./'}).catch(()=>{})
}
render(true)

})()
