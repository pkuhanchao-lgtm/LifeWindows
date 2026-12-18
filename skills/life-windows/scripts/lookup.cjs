#!/usr/bin/env node
'use strict'
const args=process.argv.slice(2)
const en=args[0]==='--en'
if(en)args.shift()
const choose=(zh,english)=>en?english:zh
const E=require(choose('./engine.cjs','./engine.en.cjs'))
const data=require(choose('../assets/guide.json','../assets/guide.en.json'))
const {windows,situations,stories,references,evidence}=data
const base='https://pkuhanchao-lgtm.github.io/LifeWindows/'+(en?'en/':'')+'#'
const usage=en?'node scripts/lookup.cjs --en --age 31 --tag switch --tag parenting [--gender Woman] [--due W022=2027-02-16] [--json]\nOr choose --list, --find WORD, or --id W085':'node scripts/lookup.cjs --age 31 --tag 转行 --tag 育儿 [--gender 女] [--due W022=2027-02-16] [--json]\n或使用 --list、--find 关键词、--id W085'
function query(args){
  let a,gender=E.genders[0],due=null,id,term,list=false,json=false
  const tags=[]
  while(args.length){
    const key=args.shift()
    if(key==='--help'||key==='-h')return usage
    if(key==='--list'){list=true;continue}
    if(key==='--json'){json=true;continue}
    if(!args.length||args[0].startsWith('--'))throw Error(choose('缺少参数','Missing argument'))
    const x=args.shift()
    switch(key){
      case '--age':if(!/^(?:[1-9]?\d|100)$/.test(x))throw Error(choose('年龄须为 0 到 100 的整数','Age must be an integer from 0 to 100'));a=+x;break
      case '--gender':if(!E.genders.includes(x))throw Error(choose('性别为未透露、女、男、非二元或自定义','Gender options are Unspecified, Woman, Man, Nonbinary and Other'));gender=x;break
      case '--tag':{
        const t=situations.find(t=>en?[t.id,t.title].some(label=>label.toLowerCase()===x.toLowerCase()):t.id===x||t.title===x)
        if(!t)throw Error(choose('未找到处境。请用 --list 查阅','Unknown situation. Try --list'))
        if(!tags.includes(t.id))tags.push(t.id)
        if(tags.length>3)throw Error(choose('最多选择三种处境','Choose up to three situations'))
        break
      }
      case '--due':{
        const parts=x.split('=')
        if(parts.length!==2||!E.validWindow(parts[0])||!E.validDay(parts[1]))throw Error(choose('期限格式为 W022=2027-02-16','Use the format W022=2027-02-16'))
        due={window:parts[0],date:parts[1]};break
      }
      case '--id':if(!E.validWindow(x))throw Error(choose('请用 W001 至 W108','Use W001 through W108'));id=x;break
      case '--find':term=x;break
      default:throw Error(choose('无法识别的参数','Unrecognized argument'))
    }
  }
  const format=(obj,plain)=>json?JSON.stringify(obj,null,2):plain
  if([list,!!id,term!==undefined,a!==undefined].filter(Boolean).length!==1)throw Error(choose('请选择一种查询方式','Choose one search mode'))
  if(a===undefined&&(tags.length||due||gender!==E.genders[0]))throw Error(choose('处境、性别和期限用于组合年龄查询','Situations, gender and deadlines require --age'))
  if(list)return format(situations,situations.map(t=>t.id+choose('　','  ')+t.title).join('\n'))
  if(term!==undefined){
    const all=windows.filter(w=>E.termsMatch(w,term,situations))
    return format(all,all.map(w=>w.id+choose('　','  ')+w.title).join('\n')||choose('试试另一个词或编号','Try a different keyword or topic ID'))
  }
  const state=E.fresh()
  let rows,items
  if(id){
    rows=items=[{w:windows.find(w=>w.id===id),reasons:[]}]
  }else{
    Object.assign(state.profile,{age:a,gender,situations:tags,deadline:due,done:true})
    rows=E.rank(data,state)
    items=E.shortlist(rows,state)
  }
  const notes=choose('年龄只作提醒。实际期限请查当期公告。公开案例来自注明的原文，示范故事均为虚构。','Ages help you browse. Check actual deadlines. Public accounts have sources. Example stories are fictional.')
  const picks=items.map(r=>({...r.w,phase:r.w.byNeed?(['W004','W100'].includes(r.w.id)?choose('查本期公告','Check the current notice'):choose('看实际需要','Based on need')):E.phases[r.stage],reasons:r.reasons,dueInDays:r.due,
    url:base+r.w.id,evidence:evidence.filter(x=>x.windows.includes(r.w.id)),sources:references.filter(x=>x.windows.includes(r.w.id))}))
  const matches=id?stories.filter(s=>s.window===id):E.picksForReading(stories,state.profile,rows,items)
  const examples=matches.map(s=>({...s,fiction:true,url:base+s.id}))
  const section=picks.map(w=>[w.id+choose('　','  ')+w.title+(w.byNeed?(['W004','W100'].includes(w.id)?choose(' · 以当期公告为准',' · Check the current notice'):choose(' · 按实际需要评估',' · Based on need')):choose('　·　参考 ',' · Suggested ages ')+w.lo+'–'+w.hi+choose(' 岁','')),w.reasons.join(' · '),w.signal,choose('再等等　','Cost of waiting · ')+w.cost,
    choose('先用 ','Try this in ')+w.minutes+choose(' 分钟　',' minutes · ')+w.step,choose('换条路　','Another option · ')+w.repair,choose('想一想　','A question · ')+w.question,w.url,
    ...w.evidence.map(x=>[x.id+' · '+x.title,x.kind+' · '+x.finding,x.sourceName+' '+x.sourceURL,
      choose('适用边界','Limits')+' · '+x.limit,choose('公开案例','Published account')+' · '+x.story,x.caseName+' '+x.caseURL,x.ask].join('\n')),
    ...w.sources.map(s=>s.org+' · '+s.title+' '+s.url)].filter(Boolean).join('\n'))
  if(examples.length)section.push(choose('虚构示范\n','Fictional examples\n')+examples.map(s=>[s.kind+' · '+s.title+' '+s.url,...(id?[s.scene,s.choice,s.after,s.ask]:[])].join('\n')).join('\n'))
  return format({notes,picks,examples},[notes,...section].join('\n\n'))
}
try{console.log(query(args))}catch(err){console.error(err.message+'\n'+usage);process.exitCode=1}
