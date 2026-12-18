#!/usr/bin/env node
'use strict'
const E=require('./engine.cjs')
const data=require('../assets/guide.json')
const {windows,situations,stories,references}=data
const base='https://pkuhanchao-lgtm.github.io/LifeWindows/#'
const usage='node scripts/lookup.cjs --age 31 --tag 转行 --tag 育儿 [--gender 女] [--due W022=2027-02-16] [--json]\n或使用 --list、--find 关键词、--id W085'
function query(args){
  let a,gender='未透露',due=null,id,term,list=false,json=false
  const tags=[]
  while(args.length){
    const key=args.shift()
    if(key==='--help'||key==='-h')return usage
    if(key==='--list'){list=true;continue}
    if(key==='--json'){json=true;continue}
    if(!args.length||args[0].startsWith('--'))throw Error('缺少参数')
    const x=args.shift()
    switch(key){
      case '--age':if(!/^(?:[1-9]?\d|100)$/.test(x))throw Error('年龄须为 0 到 100 的整数');a=+x;break
      case '--gender':if(!E.genders.includes(x))throw Error('性别为未透露、女、男、非二元或自定义');gender=x;break
      case '--tag':{
        const t=situations.find(t=>t.id===x||t.title===x)
        if(!t)throw Error('未找到处境。请用 --list 查阅')
        if(!tags.includes(t.id))tags.push(t.id)
        if(tags.length>3)throw Error('最多选择三种处境')
        break
      }
      case '--due':{
        const parts=x.split('=')
        if(parts.length!==2||!E.validWindow(parts[0])||!E.validDay(parts[1]))throw Error('期限格式为 W022=2027-02-16')
        due={window:parts[0],date:parts[1]};break
      }
      case '--id':if(!E.validWindow(x))throw Error('请用 W001 至 W108');id=x;break
      case '--find':term=x;break
      default:throw Error('无法识别的参数')
    }
  }
  const format=(obj,plain)=>json?JSON.stringify(obj,null,2):plain
  if([list,!!id,term!==undefined,a!==undefined].filter(Boolean).length!==1)throw Error('请选择一种查询方式')
  if(a===undefined&&(tags.length||due||gender!=='未透露'))throw Error('处境、性别和期限用于组合年龄查询')
  if(list)return format(situations,situations.map(t=>t.id+'　'+t.title).join('\n'))
  if(term!==undefined){
    const all=windows.filter(w=>E.termsMatch(w,term,situations))
    return format(all,all.map(w=>w.id+'　'+w.title).join('\n')||'试试另一个词或编号')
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
  const notes='年龄是检索索引。请按真实条件核实期限。示范故事均为虚构。'
  const picks=items.map(r=>({...r.w,phase:E.phases[r.stage],reasons:r.reasons,dueInDays:r.due,
    url:base+r.w.id,sources:references.filter(x=>x.windows.includes(r.w.id))}))
  const matches=id?stories.filter(s=>s.window===id):E.picksForReading(stories,state.profile,rows,items)
  const examples=matches.map(s=>({...s,fiction:true,url:base+s.id}))
  const section=picks.map(w=>[w.id+'　'+w.title+'　·　参考 '+w.lo+'–'+w.hi+' 岁',w.reasons.join(' · '),w.signal,'再等等　'+w.cost,
    '先用 '+w.minutes+' 分钟　'+w.step,'换条路　'+w.repair,'想一想　'+w.question,w.url,...w.sources.map(s=>s.org+' · '+s.title+' '+s.url)].filter(Boolean).join('\n'))
  if(examples.length)section.push('虚构示范\n'+examples.map(s=>[s.kind+' · '+s.title+' '+s.url,...(id?[s.scene,s.choice,s.after,s.ask]:[])].join('\n')).join('\n'))
  return format({notes,picks,examples},[notes,...section].join('\n\n'))
}
try{console.log(query(process.argv.slice(2)))}catch(err){console.error(err.message+'\n'+usage);process.exitCode=1}
