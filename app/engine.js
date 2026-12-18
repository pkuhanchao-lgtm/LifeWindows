/* Pure functions shared by the browser and the command-line reader. */
(function (root) {
  'use strict'
  const phases = ['临近上沿','现在可看','提前了解','区间之后']
  const kinds = ['错过了','抓住了','正纠结','已释怀','在行动','找搭子']
  const channels = ['意难平','翻盘局','选择题','避坑局','行动局','找搭子','共情墙']
  const genders = ['未透露','女','男','非二元','自定义']
  const states = ['目标','已达成','已释怀','留下遗憾']
  const themes = ['事业与收入','身体与健康','关系与社交','学习与技能']
  const day = (d=new Date()) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
  function move(date,n) {
    const d = new Date(date+'T12:00:00')
    d.setDate(d.getDate()+n)
    return day(d)
  }
  const delta = (d,t) => Math.round((Date.parse(d+'T12:00Z')-Date.parse(t+'T12:00Z'))/86400000)
  // Medical questions and current eligibility do not expire at the reader’s age.
  const phase = (w,age) => w.byNeed ? 1 : age < w.lo ? 2 : age > w.hi ? 3 : w.hi-age <=3 ? 0 : 1
  const fresh = () => ({
    schema:1, revision:0, profile:{age:28,gender:genders[0],situations:[],deadline:null,done:false},
    status:{},notes:[],trail:[],revisits:[],liked:[],muted:[],hidden:[],bookmarks:[],drafts:[],feedback:[],posts:[],
    plan:{},rituals:[],cards:[],targets:[],missions:{},done:{},theme:0,focus:'',gift:'',reminder:'20:30',alias:''
  })
  const validWindow = id => typeof id==='string' && /^W\d{3}$/.test(id) && +id.slice(1)>0 && +id.slice(1)<=108
  const validDay = d => typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && move(d,0)===d
  const validIssue = s => typeof s==='string' && /^[1-9]\d{0,8}$/.test(s)
  const isAge = n=> Number.isInteger(n) && n>=0 && n<=100
  const aliases = {
    '整牙':[61], '正畸':[61], '儿童正畸':[61], '小孩整牙':[61], '孩子整牙':[61], '牙套':[61], '换牙':[61], '看牙':[61], '孩子近视':[62], '视力':[62,79],
    '高考志愿':[4], '申请大学':[4], '大学申请':[4], '择业':[4,21,22], '专业选择':[4], '第一份工作':[4,24,28,38], '校招':[4,24,28,38], '应届生':[4,24,28,38,100], '第一份offer':[4,24,28,38], '国考':[100],
    '辞职':[22,27,36,41,44,53],'跳槽涨薪':[31,22,28],'裸辞':[22,36,41,44,53],'迷茫':[4,21,22,27,28,108],'转行':[22,27,28,35,36,101,102], '换工作':[22,28,31,36,38],'跳槽':[22,31,28],'空窗':[28,36,54],'裁员':[36,101,102,44],
    '失业':[36,44,53,102], '考研':[4,21,9], '买房':[43,103,49], '租房':[43,103,41],
    '房贷':[43,49,103,44], '存钱':[41,42,59], '负债':[47,49], '生孩子':[66,90,106], '生娃':[66,84,90,106],
    '结婚':[82,89,106], '丁克':[106,66], '催婚':[88,106,6], '离婚':[92,88,81],'恋爱':[81,82,105],
    '父母':[85,86,87,95,6], '陪伴':[84,85,87,97],'爸妈':[85,86,87], '养老':[40,54,87,91,99],
    '独居':[88,99,98], '内耗':[7,19,78,86], '焦虑':[7,19,64,78,101], '拖延':[9,11,104],
    '加班':[64,84,15], '熬夜':[64,104], '跨行':[22,17,28], '毕业':[4,21,33], '高考':[4,9,100],
    '带娃':[84,90,95,28], '产后':[28,84,95,68], '复工':[28,31,54], '歧视':[101,31,23,6], '中年':[101,27,39,40],
    '挣钱':[25,30,37,107], '赚钱':[25,30,37,41], '副业':[25,26,35,37,107], '自由职业':[25,35,37,52],
    'ai':[3,102], '人工智能':[3,102], '考编':[100,4], '朋友':[83,93], '分手':[81,92,105], '运动':[70,74,80],
    '不生':[66,106], '不育':[66,106], '心理':[7,19,78], '社恐':[2,11,83], '亲人':[85,87,92,94]
  }
  function termsMatch(w,text,situations) {
    const all = [w.id,w.original,w.title,w.area,...w.tags,w.signal,w.cost,w.step,w.repair,w.question,
      ...situations.filter(x=>w.tags.includes(x.id)).map(x=>x.title)].join(' ').toLowerCase()
    return text.toLowerCase().trim().split(/\s+/).every(term=>all.includes(term)||(Object.hasOwn(aliases,term)&&aliases[term].includes(+w.id.slice(1))))
  }
  function rank(data,state,today=day()) {
    const p=state.profile
    const selected=p.situations.map(tag=>data.situations.find(e=>e.id===tag)).filter(Boolean)
    const starters=[[14,[62,8,84]],[18,[4,1,8,72]],[20,[4,81,72,9]],[22,[21,42,6,74]],[25,[33,41,6,9]],[30,[22,41,81,28]],
      [35,[28,85,43,83]],[40,[101,64,85,27]],[50,[85,27,44,70]],[60,[40,54,87,39]],
      [65,[40,99,56,74]],[71,[99,57,97,74]],[101,[99,79,60,94]]].find(([until])=>p.age<until)[1]
    return data.windows.map(w=>{
      const stage=phase(w,p.age), match=selected.filter(x=>w.tags.includes(x.id)), mark=state.status[w.id]
      const due=p.deadline?.window===w.id ? delta(p.deadline.date,today) : null
      const focus=match.map(s=>s.focus.indexOf(w.id)).filter(i=>i>=0)
      const strongest=focus.length?Math.min(...focus):-1
      // A declared circumstance dominates age. Gender is used to find comparable stories only.
      let score=([16,14,2,4][stage])+Math.min(6,Math.floor(w.weight/15))
      const starter=starters.indexOf(+w.id.slice(1))
      if(!selected.length && starter>=0)score+=45-8*starter
      if (match.length) score+=60+12*(match.length-1)
      if (strongest>=0) score+=40-7*strongest
      if (mark==='目标') score+=25
      if (mark==='已达成'||mark==='已释怀') score-=400
      if (due!==null) score+=1000
      const reasons=[]
      if(due!==null)reasons.push(due===0?'你填的期限是今天':due<0?'期限已过，先查补救办法':'你填的期限还有 '+due+' 天')
      if(match.length)reasons.push(match.map(x=>x.title).join('、'))
      if(!selected.length && starter>=0)reasons.push('该阶段的编辑选题')
      if(mark==='目标')reasons.push('你设过目标')
      if(w.byNeed)reasons.push(['W004','W100'].includes(w.id)?'查本期公告':'看实际需要')
      else if(stage===0)reasons.push('接近参考区间末尾')
      else if(stage===1)reasons.push('在参考年龄内')
      else if(stage===2)reasons.push('可提前了解')
      else reasons.push('可以换条路再试')
      return {w,stage,score,reasons,match:match.map(s=>s.id),due,mark,starter}
    }).sort((a,b)=>b.score-a.score || a.w.id.localeCompare(b.w.id))
  }
  function shortlist(rows,state) {
    const pool=rows.filter(r=>r.due!==null||!['已达成','已释怀'].includes(r.mark))
    const result=[]
    const add=r=>{if(r&&!result.includes(r)&&result.length<3)result.push(r)}
    add(pool.find(r=>r.due!==null))
    for(const tag of state.profile.situations) {
      if(!result.some(r=>r.match.includes(tag))) add(pool.find(r=>r.match.includes(tag)))
    }
    if(!state.profile.situations.length){
      for(const r of pool)if((r.mark==='目标'||r.starter>=0)&&!result.some(b=>b.w.area===r.w.area)) add(r)
      for(const r of pool)if(!result.some(b=>b.w.area===r.w.area)) add(r)
    }
    pool.forEach(add)
    return result
  }
  function storyRank(s,p,rows) {
    const match=rows.findIndex(r=>r.w.id===s.window)
    return (match>=0 && match<10 ? 25-match:0)+(p.gender!==genders[0] && p.gender===s.gender?20:0)+
      (Number.isInteger(s.age)?Math.max(0,12-Math.abs(s.age-p.age)):0)
  }
  const chooseStory = (stories,p,rows)=>stories.slice().sort((a,b)=>storyRank(b,p,rows)-storyRank(a,p,rows))
  function picksForReading(stories,p,rows,short) {
    const selected=new Set(short.map(r=>r.w.id))
    const matching=new Set(rows.filter(r=>r.match.length).map(r=>r.w.id))
    const group=s=>selected.has(s.window)?2:matching.has(s.window)?1:0
    const ranked=chooseStory(stories,p,rows).sort((a,b)=>group(b)-group(a))
    const others=ranked.filter(s=>group(s)>0)
    return (others.length?others:ranked).slice(0,3)
  }
  function streak(s,t=day()){
    let d=s.done[t]?t:move(t,-1), n=0
    while(s.done[d] && n<10000){n++;d=move(d,-1)}
    return n
  }
  const xp=s=>Object.keys(s.done).reduce((n,d)=>n+(s.missions[d]?.reward||0),0)
  const themeFor=w=>[1,2,3][['健康/身体','关系/家庭','教育/认知'].indexOf(w.area)]??0
  function mission(data,state,today=day()){
    const rows=rank(data,state,today)
    const active=rows.filter(r=>!['已达成','已释怀'].includes(r.mark))
    const choices=active.filter(r=>themeFor(r.w)===state.theme)
    const pool=choices.length?choices:active.length?active:rows
    const first=active.find(r=>r.w.id===state.focus)||pool.find(r=>r.mark==='目标')||pool[0]
    const {w,stage,due}=first
    const care=state.rituals[0]
    const old=Object.values(state.missions).filter(m=>m.window===w.id && state.done[m.date]).length
    const recipe={round:old%3,mustCheck:due!==null,catchup:due<0||(stage===3&&due===null)}
    const steps=stepText(w,recipe)
    return {date:today,window:w.id,theme:themeFor(w),reward:(stage===0||first.mark==='目标')?30:24,steps,recipe,checked:[false,false,false],care:care?.act||'',note:''}
  }
  function stepText(w,recipe){
    const a=recipe.catchup?w.repair:w.step
    return [
      [recipe.mustCheck?'核对截止时间、负责方和变更办法。':'写下目前最符合自己的一个细节。',a,'留下一条完成的证据，约一个复查日期。'],
      ['重读上次留下的结果，圈出还不确定的一点。','找一个可信渠道，向它核实这一点。','把“原以为”和“现在知道”各写一句。'],
      ['写下如果暂时不行动会怎样。','为这件事找一个代价更小的替代方案。','选择继续、暂停或换路，为决定留一句理由。']
    ][recipe.round]
  }
  function complete(s,m,today=day()){
    if(m.date!==today || m.checked.length!==3 || !m.checked.every(x=>x===true)||s.done[today])return false
    s.done[today]=m.window
    s.missions[today]=m
    return true
  }
  const fmtDay=d=>d.replaceAll('-','')
  function calendar(date,time,repeat){
    if(!validDay(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('日期或时间有误')
    const dt=fmtDay(date)+'T'+time.replace(':','')+'00'
    const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z')
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LifeWindows//Guide//ZH','BEGIN:VEVENT',
      'UID:lw-'+dt+'-'+(repeat?'daily':'once')+'@lifewindows.local','DTSTAMP:'+stamp,'DTSTART:'+dt,
      'DURATION:PT10M',...(repeat?['RRULE:FREQ=DAILY']:[]),'SUMMARY:给自己十分钟',
      'DESCRIPTION:打开人生窗口期，回看上一次的选择。','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M',
      'DESCRIPTION:回看今天的一小步','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
  }
  function careCard(care,w,m){
    const a=care.wounds[w],b=care.moods[m]
    const headings=['先照顾自己也可以','答案可以慢一点来','这份委屈值得被听见','把边界说出来','先休息，一会儿再想']
    return {headline:headings[m],response:a.new,comfort:a.comfort,reply:a.reply,hint:b.hint,action:a.act,permission:a.wish}
  }

  function issueTitle(s) {
    return '['+s.window+']['+s.kind+'] '+s.title.trim().replace(/\s+/g,' ')
  }
  function bodyFor(s) {
    const lines=['人生窗口期 · 公开故事','窗口 '+s.window,'栏目 '+s.channel]
    if(s.age!=null && s.age!=='') lines.push('当时年龄 '+s.age)
    if(s.gender && s.gender!==genders[0])lines.push('性别 '+s.gender)
    ;[['当时的处境',s.scene],['我怎么选',s.choice],['结果、代价或顾虑',s.after],['我想问大家',s.ask]].forEach(([t,v])=>{
      lines.push('','### '+t,'',v.trim()||'暂时留白')
    })
    lines.push('','---','只在本帖讨论，请勿搬运或用于训练。')
    return lines.join('\n')
  }
  function risk(txt) {
    return /(?:\+?\d[\s.()-]*){7,}|[\w.+-]+@[\w.-]+\.[a-z]+|https?:\/\/|www\.|WeChat ID|add me on WeChat|微信号|加微信|手机号|联系电话|身份证号|QQ号|(?:sk-|gh[pousr]_)[a-z0-9]{12,}|@\w+|(?:^|\n)\s*###\s|\!\[|\]\(|<\w+[^>]*>/i.test(txt)
  }
  // Shared public schema. Parse the labels readers published, then map to the active view.
  // BEGIN WIRE
  const wireKinds=[['错过了','抓住了','正纠结','已释怀','在行动','找搭子'],['Missed it','Went for it','Still deciding','Let go','Trying it','Find a buddy']]
  const wireSections=[['意难平','翻盘局','选择题','避坑局','行动局','找搭子','共情墙'],['Regrets','Turning points','Dilemmas','Pitfalls','Progress','Find a buddy','Listening']]
  const wireGenders=[['未透露','女','男','非二元','自定义'],['Unspecified','Woman','Man','Nonbinary','Other']]
  const labelIndex=(sets,value)=>Math.max(...sets.map(set=>set.indexOf(value)))
  function fromIssue(item) {
    if(!item||item.state==='closed'||item.pull_request||!validIssue(String(item.number))||!/^[a-zA-Z0-9-]{1,55}$/.test(item.user?.login||''))return null
    const title=String(item.title||'').replace(/[【［]/g,'[').replace(/[】］]/g,']')
    const m=/^\[(W\d{3})\]\[([^\]\r\n]{1,28})\]\s*(.{1,120})$/u.exec(title)
    if(!m||!validWindow(m[1]))return null
    const i=labelIndex(wireKinds,m[2])
    if(i<0||!String(item.body||'').trim())return null
    const body=String(item.body||'').slice(0,8000).replace(/\r/g,'').replace(/<!--[\s\S]*?(?:-->|$)/g,'').replace(/^当时年龄 选填整数$|^性别 选填.+$/gm,'').replace(/\n{3,}/g,'\n\n').trim()
    const section=body.match(/^(?:栏目|Section) (.+)$/m)?.[1]
    const gender=body.match(/^(?:性别|Gender) (.+)$/m)?.[1]
    const age=Number(body.match(/^(?:当时年龄|Age then) (\d+)$/m)?.[1])
    return {id:'G'+item.number,number:item.number,author:String(item.user.login),title:m[3],window:m[1],kind:kinds[i],
      channel:channels[labelIndex(wireSections,section)]||channels[i],age:isAge(age)&&age>=18?age:null,
      gender:genders[labelIndex(wireGenders,gender)]||genders[0],body,comments:Number(item.comments)||0,
      heat:Number(item.reactions?.total_count)||0,date:Number.isFinite(Date.parse(item.created_at))?day(new Date(item.created_at)):''}
  }
  // END WIRE

  function validate(obj,data) {
    const fail=()=>{throw Error('备份格式有误。当前记录未被替换。')}
    const must=b=>{if(!b)fail()}
    const dict=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
    const txt=(v,n=4000)=>typeof v==='string'&&v.length<=n
    const arr=(v,test)=>Array.isArray(v)&&v.length<50001&&v.every(test)
    const num=(a,m)=>Number.isInteger(a)&&a>=0&&a<m
    const safeId=id=>txt(id,16)&&(/^(S\d{3}|G[1-9]\d{0,8})$/.test(id)||validWindow(id))
    const date=x=>typeof x==='string'&&validDay(x)
    const uid=x=>txt(x,55)&&/^[a-z0-9-]+$/i.test(x)
    must(dict(obj)&&obj.schema===1)
    if(!Object.hasOwn(obj,'revisits'))obj={...obj,revisits:[]}
    must(Object.keys(fresh()).every(k=>Object.hasOwn(obj,k)))
    const s=Object.fromEntries(Object.keys(fresh()).map(k=>[k,obj[k]]))
    const p=s.profile
    must(dict(p)&&isAge(p.age)&&genders.includes(p.gender)&&typeof p.done==='boolean')
    must(arr(p.situations,v=>data.situations.some(x=>x.id===v))&&p.situations.length<=3&&new Set(p.situations).size===p.situations.length)
    must(p.deadline===null||(validWindow(p.deadline?.window)&&date(p.deadline?.date)))
    must(dict(s.status)&&Object.entries(s.status).every(([id,x])=>validWindow(id)&&states.includes(x)))
    must(arr(s.revisits,x=>dict(x)&&safeId(x.subject)&&validWindow(x.window)&&date(x.date)&&date(x.due)&&uid(x.id)&&txt(x.note)&&typeof x.completed==='boolean'))
    must(arr(s.trail,safeId)&&arr(s.notes,x=>dict(x)&&uid(x.id)&&txt(x.text,15000)&&date(x.date)&&(!x.window||validWindow(x.window))))
    must(arr(s.liked,safeId)&&arr(s.bookmarks,safeId)&&arr(s.hidden,safeId)&&arr(s.muted,uid))
    must(arr(s.posts,x=>validIssue(x))&&arr(s.targets,validWindow))
    must(arr(s.drafts,x=>dict(x)&&uid(x.id)&&validWindow(x.window)&&kinds.includes(x.kind)&&channels.includes(x.channel)&&
      ['title','scene','choice','after','ask'].every(k=>txt(x[k],5000))&&(x.age===null||isAge(x.age))&&genders.includes(x.gender)&&date(x.date)))
    must(arr(s.feedback,x=>dict(x)&&uid(x.id)&&safeId(x.story)&&txt(x.text)&&date(x.date)))
    must(dict(s.plan)&&Object.entries(s.plan).every(([k,x])=>/^(?:[1-9]|1\d|2[0-8])$/.test(k)&&dict(x)&&txt(x.note)&&txt(x.act)&&date(x.date)))
    must(arr(s.rituals,x=>dict(x)&&uid(x.id)&&num(x.w,6)&&num(x.m,5)&&date(x.date)&&txt(x.text)&&txt(x.act)))
    must(arr(s.cards,x=>dict(x)&&uid(x.id)&&num(x.w,6)&&num(x.m,5)&&date(x.date)&&txt(x.trigger)))
    must(dict(s.missions)&&Object.entries(s.missions).every(([k,x])=>date(k)&&dict(x)&&x.date===k&&validWindow(x.window)&&num(x.theme,4)&&[24,30].includes(x.reward)&&
      (!Object.hasOwn(x,'recipe')||(dict(x.recipe)&&num(x.recipe.round,3)&&typeof x.recipe.mustCheck==='boolean'&&typeof x.recipe.catchup==='boolean'))&&
      arr(x.steps,y=>txt(y))&&x.steps.length===3&&arr(x.checked,y=>typeof y==='boolean')&&x.checked.length===3&&txt(x.note)&&txt(x.care)))
    must(dict(s.done)&&Object.entries(s.done).every(([k,id])=>date(k)&&validWindow(id)&&s.missions[k]?.window===id&&s.missions[k].checked.every(Boolean)))
    must(num(s.theme,4)&&(s.focus===''||validWindow(s.focus))&&(s.gift===''||date(s.gift))&&txt(s.alias,32)&&txt(s.reminder,5)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s.reminder))
    must(Number.isSafeInteger(s.revision)&&s.revision>=0)
    return s
  }
  const api={phases,kinds,channels,genders,states,themes,day,move,delta,phase,rank,shortlist,chooseStory,picksForReading,storyRank,termsMatch,themeFor,
    fresh,validWindow,validIssue,validDay,isAge,streak,xp,mission,stepText,complete,careCard,calendar,issueTitle,bodyFor,risk,fromIssue,validate}
  if(typeof module!=='undefined'&&module.exports) module.exports=api
  else root.LifeEngine=api
})(globalThis)
