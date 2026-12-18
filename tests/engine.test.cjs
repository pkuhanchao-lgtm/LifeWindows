const test=require("node:test")
const assert=require("node:assert/strict")
const {execFileSync,spawnSync}=require('node:child_process')
const {join}=require('node:path')
const E=require('../app/engine.js')
const data=Object.fromEntries(['windows','stories','situations','care'].map(k=>[k,require('../content/'+k+'.json')]))
const d='2026-12-18'
const pick=(s,t=d)=>E.shortlist(E.rank(data,s,t),s)

test('108 distinct windows match the iOS category counts and the 28-year reference distribution',()=>{
  const source={...data,windows:data.windows.map(({byNeed,...w})=>w)}
  const rows=E.rank(source,E.fresh(),d)
  assert.equal(new Set(rows.map(r=>r.w.id)).size,108)
  assert.deepEqual(E.phases.map((p,i)=>rows.filter(r=>r.stage===i).length),[10,46,43,9])
  const areas=[...new Set(data.windows.map(w=>w.area))]
  assert.deepEqual(areas.map(a=>data.windows.filter(w=>w.area===a).length),[22,24,21,20,21])
  for(const w of source.windows){
    assert.equal(E.phase(w,w.hi),0)
    assert.equal(E.phase(w,w.lo-1),2)
    assert.equal(E.phase(w,w.hi+1),3)
    if(w.hi-w.lo>=4)assert.equal(E.phase(w,w.hi-4),1)
  }
})
test('every age 0–100 crossed with all 22 situations gives three unique matched windows and reachable alternatives',()=>{
  const s=E.fresh()
  for(let age=0;age<=100;age++){
    s.profile.age=age
    for(const t of data.situations){
      s.profile.situations=[t.id]
      const result=pick(s)
      assert.equal(new Set(result.map(r=>r.w.id)).size,3)
      assert.ok(result.every(r=>r.match.includes(t.id)),age+' '+t.id)
      assert.ok(result.every(r=>r.w.repair&&r.w.step&&r.reasons.length>=2))
    }
  }
})
test('an explicit date, including overdue, takes precedence over all age ranges, goals and topic matches',()=>{
  const s=E.fresh()
  s.profile.situations=['转行','育儿','家庭']
  s.status.W022='目标'
  s.status.W040='已达成'
  for(let delta of [-1,0,14,365]){
    s.profile.deadline={window:'W040',date:E.move(d,delta)}
    const row=pick(s)[0]
    assert.equal(row.w.id,'W040')
    assert.equal(row.due,delta)
    assert.match(row.reasons[0],/期限/)
  }
})
test('preferred story perspective changes the reading order, never access to a window',()=>{
  const s=E.fresh()
  s.profile.age=31;s.profile.situations=['转行','育儿']
  const actual=pick(s)
  assert.deepEqual(actual.map(r=>r.w.id),['W022','W084','W028'])
  const close=data.stories.filter(x=>x.window==='W022')
  for(const gender of E.genders){
    s.profile.gender=gender
    assert.deepEqual(pick(s),actual)
    const sorted=E.chooseStory(close,s.profile,actual)
    if(['女','男'].includes(gender))assert.equal(sorted[0].gender,gender)
    assert.equal(sorted.length,3)
  }
})
test('settled goals stop resurfacing, also when manually focused',()=>{
  const s=E.fresh()
  s.focus='W022'
  s.status.W022='已达成';s.status.W041='已释怀'
  assert.ok(!pick(s).some(r=>s.status[r.w.id]))
  assert.notEqual(E.mission(data,s,d).window,'W022')
  data.windows.forEach(w=>{s.status[w.id]='已达成'})
  assert.deepEqual(pick(s),[])
})
test('common queries, punctuation, invalid paths and prototype names are safe',()=>{
  for(const [q,n] of [['买房',43],['失业',36],['考编',100],['W101',101],['辞职',21],['AI',3],['带娃',84],['父母',85]]){
    assert.ok(E.termsMatch(data.windows[n-1],q,data.situations))
  }
  for(const q of ['constructor','__proto__','prototype','<script>'])assert.equal(E.termsMatch(data.windows[0],q,data.situations),false)
  for(const x of ['W0','W109','W999','<script>',null,'w085'])assert.ok(!E.validWindow(x))
  for(const bad of [-1,101,12.5,'31',NaN,null])assert.equal(E.isAge(bad),false)
})
test('local actions earn XP once, can be recalled across month boundaries and break after a missed day',()=>{
  const s=E.fresh()
  s.focus='W022';s.status.W022='目标'
  for(const date of ['2028-02-28','2028-02-29','2028-03-01']){
    const m=E.mission(data,s,date)
    assert.equal(m.steps.length,3)
    assert.equal(E.complete(s,m,date),false)
    m.checked.fill(true)
    assert.equal(E.complete(s,m,'2028-03-02'),false)
    assert.equal(E.complete(s,m,date),true)
    assert.equal(E.complete(s,m,date),false)
    E.validate(s,data)
  }
  assert.equal(E.xp(s),90)
  assert.equal(E.streak(s,'2028-03-02'),3)
  assert.equal(E.streak(s,'2028-03-03'),0)
  assert.equal(new Set(Object.values(s.missions).map(m=>m.steps[1])).size,3)
})
test('a calendar reminder contains no case or profile information',()=>{
  assert.equal(E.validDay('2027-02-29'),false)
  assert.equal(E.move('2028-02-28',2),'2028-03-01')
  const ics=E.calendar(d,'20:30',true)
  assert.match(ics,/DTSTART:20261218T203000\r\n/)
  assert.match(ics,/RRULE:FREQ=DAILY/)
  assert.match(ics,/BEGIN:VALARM/)
  assert.doesNotMatch(E.calendar(d,'11:26',false),/RRULE|W\d{3}|年龄|性别|贷款|失业/)
  assert.throws(()=>E.calendar('2026-02-30','02:00',false))
  assert.throws(()=>E.calendar(d,'25:00',true))
})
test('all six story types round-trip through the public Issue format without private profile attributes',()=>{
  for(const [i,k] of E.kinds.entries()){
    const s={...data.stories[i],kind:k,channel:E.channels[i],age:null,gender:'未透露'}
    const input={title:E.issueTitle(s),body:E.bodyFor(s),number:12,user:{login:'reader'},comments:3,reactions:{total_count:8}}
    const p=E.fromIssue(input)
    assert.equal(p.kind,k);assert.equal(p.channel,s.channel);assert.equal(p.heat,8);assert.equal(p.age,null)
    assert.equal(p.window,s.window)
    assert.doesNotMatch(input.body,/当时年龄|性别/)
    assert.equal(E.fromIssue({...input,pull_request:{}}),null)
    assert.equal(E.fromIssue({...input,title:'[W000][正纠结] 错误'}),null)
    assert.equal(E.fromIssue({...input,title:'[反馈] 意见'}),null)
    const withMeta=E.fromIssue({...input,body:'<!-- 模板提示 -->\r\n当时年龄 32\r\n性别 男\r\n栏目 共情墙\r\n真实条件'})
    assert.equal(withMeta.age,32);assert.equal(withMeta.gender,'男');assert.equal(withMeta.channel,'共情墙')
    assert.ok(!withMeta.body.includes('模板提示'))
  }
  for(const txt of ['138 0000 0000','test@example.test','https://example.com','@someone','![img](url)','微信号 abc','<b>a</b>'])assert.ok(E.risk(txt))
  assert.ok(!E.risk('周五前想知道，谁能帮我换个时间？'))
})
test('the 30 combinations of care inputs are available',()=>{
  for(let w=0;w<6;w++)for(let m=0;m<5;m++)assert.ok(Object.values(E.careCard(data.care,w,m)).every(x=>typeof x==='string'&&x.length>0))
})
test('reject invalid backups before replacing records and accept older backups without revisit lists',()=>{
  let s=E.fresh()
  delete s.revisits
  assert.deepEqual(E.validate(s,data).revisits,[])
  for(const change of [
    x=>x.profile.age=-1,x=>x.profile.situations=['转行','转行'],x=>x.status.W001='X',x=>x.schema=87,
    x=>x.missions[d]={},x=>x.trail=['" onmouseover="a'],x=>x.notes=[{id:'abc'}],
    x=>x.posts=['../'],x=>x.plan['29']={},x=>x.done[d]='W001',x=>x.revisits=[{id:'x',due:d}]
  ]){
    s=E.fresh();change(s)
    assert.throws(()=>E.validate(s,data))
  }
})
test('the self-contained skill gives the same answers and fails safely on invalid input',()=>{
  const file=join(__dirname,'../skills/life-windows/scripts/lookup.cjs')
  const cli=(...args)=>JSON.parse(execFileSync(process.execPath,[file,...args,'--json'],{encoding:'utf8'}))
  assert.equal(cli('--list').length,22)
  assert.equal(cli('--id','W085').examples.length,3)
  assert.equal(cli('--find','W036')[0].id,'W036')
  const s=E.fresh();s.profile.age=31;s.profile.situations=['转行','育儿']
  assert.deepEqual(cli('--age','31','--tag','转行','--tag','育儿').picks.map(x=>x.id),pick(s).map(r=>r.w.id))
  assert.equal(cli('--age','62','--due','W004=2026-12-18').picks[0].id,'W004')
  assert.notEqual(spawnSync(process.execPath,[file,'--age','99.8']).status,0)
})

test('the same 101 ages and 22 situations rank all 108 decisions identically in both editions',()=>{
  const en=require('../skills/life-windows/scripts/engine.en.cjs')
  const source=require('../skills/life-windows/assets/guide.en.json')
  for(let age=0;age<=100;age++)for(let i=-1;i<data.situations.length;i++){
    const a=E.fresh(),b=en.fresh()
    for(const [s,language,engine] of [[a,data,E],[b,source,en]]){
      s.profile.age=age
      if(i>=0)s.profile.situations=[language.situations[i].id]
      s.profile.gender=engine.genders[age%5]
    }
    const ar=E.rank(data,a,d),br=en.rank(source,b,d)
    assert.deepEqual(ar.map(r=>r.w.id),br.map(r=>r.w.id),[age,i].join(' '))
    const x=E.shortlist(ar,a),y=en.shortlist(br,b)
    assert.deepEqual(x.map(r=>r.w.id),y.map(r=>r.w.id))
    assert.deepEqual(E.picksForReading(data.stories,a.profile,ar,x).map(r=>r.id),en.picksForReading(source.stories,b.profile,br,y).map(r=>r.id))
  }
})

test('both public story formats accept all six kinds and keep the author’s original words',()=>{
  const en=require('../skills/life-windows/scripts/engine.en.cjs')
  for(const [from,to] of [[E,en],[en,E]])for(let i=0;i<6;i++){
    const s={window:'W022',title:'An ordinary Tuesday',kind:from.kinds[i],channel:from.channels[i],age:51,gender:from.genders[2],scene:'Original words unchanged. 亲历',choice:'Held off.',after:'I am still deciding.',ask:'What would you do?'}
    const post=to.fromIssue({number:89,state:'open',user:{login:'participant'},title:from.issueTitle(s),body:from.bodyFor(s)})
    assert.equal(post.age,51)
    assert.equal(post.kind,to.kinds[i])
    assert.equal(post.channel,to.channels[i])
    assert.equal(post.gender,to.genders[2])
    assert.match(post.body,/Original words unchanged. 亲历/)
  }
})

test('English lookup supports ordinary searches, direct stories, date priority and a clear validation error',()=>{
  const src=join(__dirname,'../skills/life-windows/scripts/lookup.cjs')
  const run=(...args)=>JSON.parse(execFileSync(process.execPath,[src,'--en',...args,'--json'],{encoding:'utf8'}))
  assert.equal(run('--list').length,22)
  for(const [q,id] of [['parents','W085'],['housing','W043'],['career change','W022'],['laid off','W036']])
    assert.ok(run('--find',q).some(x=>x.id===id),q)
  const x=run('--age','31','--tag','Changing careers','--tag','parenting')
  assert.deepEqual(x.picks.map(w=>w.id),['W022','W084','W028'])
  assert.equal(run('--age','30','--due','W099=2026-12-01').picks[0].id,'W099')
  assert(run('--id','W085').examples.every(s=>s.fiction&&s.url.includes('/en/#S')))
  assert.match(spawnSync(process.execPath,[src,'--en','--age','-1'],{encoding:'utf8'}).stderr,/Age must/)
})

test('a parent’s age never closes an assessment or rules out a public application',()=>{
  const s=E.fresh()
  const original=E.rank(data,s,d)
  assert.deepEqual(E.phases.map((p,i)=>original.filter(r=>r.stage===i).length),[10,49,43,6])
  assert.deepEqual(data.windows.filter(w=>w.byNeed).map(w=>w.id),['W004','W061','W062','W100'])
  for(let age=0;age<=100;age++){
    s.profile.age=age
    const rows=E.rank(data,s,d)
    for(const item of rows.filter(r=>r.w.byNeed)){
      assert.equal(item.stage,1)
      assert.equal(item.reasons.at(-1),['W004','W100'].includes(item.w.id)?'查本期公告':'看实际需要')
    }
  }
  s.profile.deadline={window:'W100',date:'2026-12-19'}
  assert.equal(pick(s)[0].w.id,'W100')
  for(const term of ['小孩整牙','牙套','孩子整牙','正畸','换牙'])assert(E.termsMatch(data.windows[60],term,data.situations))
})
