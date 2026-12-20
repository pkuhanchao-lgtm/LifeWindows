/* LifeWindows — compare two readings without sending an answer anywhere.
 * The pages include the source edition, cost labels, evidence and attribution.
 * Only a fixed scenario name or two public book numbers can appear in a link.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const en = document.documentElement.lang === 'en';
  const t = (zh, eng) => en ? eng : zh;
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const switchLink = $('switch').getAttribute('href');
  const home = 'https://pkuhanchao-lgtm.github.io/LifeWindows/' + t('', 'en/');
  const scenes = [...$('scenes').options].filter(o => o.value !== 'own');
  const pool = new Map([...$('library').querySelectorAll('article')].map(el => [el.dataset.key, el]));
  const byId = name => scenes.find(o => o.value === name);
  const name = card => card.querySelector('h3').textContent;
  const text = (id, value) => {$(id).textContent = value;};
  const hide = (id, state) => {$(id).hidden = state;};
  const A = $('a'), B = $('b');
  let topic = scenes[0], pair = [], slug = '', first = null, extra = null, outcome = null, copied = 0;
  function showThings() {
    const chosen = first !== null;
    const finished = outcome !== null;
    text('question', chosen ? t('知道这件事以后，你会先做哪件？', 'With that in mind, which would you do first?') :
       t('凭第一反应，你会先做哪件？', 'Which would you do first?'));
    [A, B].forEach((button, i) => {
      button.querySelector('span').textContent = name(pair[i]);
      button.classList.toggle('selected', i === outcome);
      if (finished) button.setAttribute('aria-pressed', String(i === outcome));
      else button.removeAttribute('aria-pressed');
    });
    hide('progress', !chosen);
    $('progress').replaceChildren();
    if (chosen) {
      const tag = document.createElement('p');
      const clue = document.createElement('strong');
      const label = first === 2 ? t('开始时还拿不准', 'You needed more information') :
        t('你先选了', 'Your first choice was') + (first === 0 ? ' A' : ' B');
      tag.textContent = label + (topic ? t('　·　再加一个假设','  ·  One more detail') : t('　·　再想一步','  ·  One more question'));
      clue.textContent = topic ? pair[extra].dataset.detail : pair[extra].dataset.ask;
      $('progress').append(tag, clue);
    }
    text('neither', chosen ? t('还缺一条信息', 'I still need more information') : t('现在还选不了', 'I can’t tell yet'));
    $('neither').classList.toggle('selected', outcome===2);
    hide('redo', !chosen);
    hide('other', !chosen);
    hide('outcome', !finished);
    if (!finished) {
      ['verdict','advice','laterHeading','later'].forEach(id => text(id,''));
      $('write').removeAttribute('href');
      return;
    }
    const skip = outcome === 2;
    const card = skip ? null : pair[outcome];
    let heading;
    if (skip) heading = t('可以把选择留到问清楚以后。', 'Leave the decision open.');
    else if (first === 2) heading = t('有了这个条件，先试', 'With that detail, try') + (outcome===0 ? ' A' : ' B');
    else if (first===outcome) heading = t('还是先做', 'Sticking with') + (outcome===0 ? ' A' : ' B');
    else heading = t('你从 ', 'You switched from ') + (first===0 ? 'A' : 'B') + t(' 换到了 ', ' to ') + (outcome===0 ? 'A' : 'B');
    text('verdict',heading);
    text('advice',skip ? t('分别问一句“如果留到下周，谁不在了、什么变贵了，或者哪一步就做不了了？”没有变化的那件，通常更有余地。','Ask what changes by next week. Who might be unavailable? What might cost more? Which step might disappear? More flexibility can mean more room to wait.') : card.querySelector('.do').textContent);
    text('laterHeading',skip ? t('如果两件都很急','What if both are urgent?') :
       t('要是把「'+name(pair[1-outcome])+'」往后放','Can “'+name(pair[1-outcome])+'” wait?'));
    text('later',skip ? t('先问清真正的截止时间，看看能不能请人接手其中一步。','Check the actual deadlines and ask whether one step can be shared.') :
      pair[1-outcome].dataset.save);
    $('write').href = skip ? home+'#stories' : home+'#write/'+card.dataset.win+'/2';
    text('write',skip?t('看看别人怎么选 ↗','Read others’ stories ↗'):t('讲讲当时的选择 ↗','Write about your experience ↗'));
  }
  function choose(i) {
    if (first===null) {
      first=i; extra=i===0 ? 1 : 0;
      showThings();
      $('progress').setAttribute('tabindex','-1');
      $('progress').focus();
    } else {
      outcome=i; showThings(); $('outcome').focus();
    }
  }
  function closePicker() {
    $('mix').setAttribute('aria-expanded', 'false');
    hide('custom',true);hide('warning',true);
  }
  function loadPair(hash, focus) {
    const opts = byId(hash);
    const numbers = hash.split('~');
    const personal = !opts && numbers.length===2 && numbers[0]!==numbers[1] && numbers.every(n=>pool.has(n));
    topic = personal ? null : opts || scenes[0];
    slug = personal ? numbers.join('~') : topic.value;
    const ids = topic ? [topic.dataset.a,topic.dataset.b] : numbers;
    pair = ids.map(s => pool.get(s));
    $('pair').replaceChildren(...pair);
    for (const p of pair) p.querySelectorAll('details').forEach(d=>d.open=false);
    $('scenes').value = topic ? topic.value : 'own';
    $('own').hidden = !personal;
    $('switch').href = switchLink + '#' + slug;
    text('chapter',topic ? topic.textContent : t('自选　·　两条原书选读','Your pair'));
    text('prompt', topic ? topic.dataset.lead : t('如果这周只能为其中一件事腾出时间，你会先选哪件？','If you had time for only one of these this week, which would you tackle first?'));
    text('next', personal ? t('回到第一题 →','First scenario →') :
       topic === scenes[scenes.length-1] ? t('再看第一题 →','Back to the first →') : t('下一题 →','Next scenario →'));
    text('invite',t('当初在「','If you were weighing “')+name(pair[0])+t('」和「','” against “')+name(pair[1])+t('」之间，你还有别的选法吗？哪件事让你改了主意？','”, what else could you have done? What made you change your mind?'));
    hide('manual', true); $('link').value = ''; text('shared',''); copied++;
    first = extra = outcome = null;
    closePicker();
    showThings();
    if (focus) $('prompt').focus();
  }
  function navigate(hash) {
    if (location.hash==='#'+hash) loadPair(hash,true);
    else location.hash = hash;
  }
  $('scenes').addEventListener('change',event=>{
    const v=event.currentTarget.value;
    if (byId(v)) navigate(v);
  });
  $('mix').addEventListener('click',()=>{
    if (!$('custom').hidden) { closePicker();return; }
    $('chooseA').value=pair[0].dataset.key;
    $('chooseB').value=pair[1].dataset.key;
    hide('custom',false);
    $('mix').setAttribute('aria-expanded','true');
    $('chooseA').focus();
  });
  $('cancel').addEventListener('click',()=>{closePicker();$('mix').focus();});
  $('custom').addEventListener('keydown',e=>{ if(e.key==='Escape') {e.preventDefault();closePicker();$('mix').focus();}});
  $('custom').addEventListener('change',()=>hide('warning',true));
  $('apply').addEventListener('click',()=>{
    const a=$('chooseA').value,b=$('chooseB').value;
    if(a===b||!pool.has(a)||!pool.has(b)) {
      hide('warning',false);$('chooseB').focus();return;
    }
    const option=scenes.find(s=>s.dataset.a===a&&s.dataset.b===b);
    navigate(option ? option.value : a+'~'+b);
  });
  $('a').addEventListener('click',()=>choose(0));
  $('b').addEventListener('click',()=>choose(1));
  $('neither').addEventListener('click',()=>choose(2));
  $('other').addEventListener('click',()=>{
    if(extra===null)return;
    extra=1-extra;outcome=null;showThings();$('progress').focus();
  });
  $('redo').addEventListener('click',()=>{
    first=extra=outcome=null;showThings();$('prompt').focus();
  });
  $('next').addEventListener('click',()=>navigate(scenes[(scenes.indexOf(topic)+1)%scenes.length].value));
  $('share').addEventListener('click',async()=>{
    const seq=++copied;
    const link=canonical+'#'+slug;
    const msg=t('人生窗口期 · 两件事，哪件能等？','Is Now the Right Time? · Which one can wait?')+'\n'+$('prompt').textContent+'\nA. '+name(pair[0])+'\nB. '+name(pair[1])+'\n'+link;
    text('shared','');hide('manual',true);
    try{
      await navigator.clipboard.writeText(msg);
      if (seq===copied) text('shared',t('已复制题目和链接，没带上你的选择。','Question and link copied. Your answers stayed here.'));
    }catch{
      if (seq!==copied) return;
      $('link').value=link;hide('manual',false);$('link').focus();$('link').select();
    }
  });
  window.addEventListener('hashchange',()=>{
    const h=location.hash.slice(1);
    if(h==='read'||h==='notes'||h==='top')return;
    loadPair(h,true);
  });
  let closed=[];
  window.addEventListener('beforeprint',()=>{
    closed = [...$('pair').querySelectorAll('details:not([open])')];
    closed.forEach(d=>d.open=true);
  });
  window.addEventListener('afterprint',()=>{closed.forEach(d=>d.open=false);closed=[];});
  loadPair(location.hash.slice(1),false);
  hide('library',true);hide('pair',false);hide('interactive',false);
})();
