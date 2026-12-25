(() => {
  const { questions, results } = window.SWTI_DATA;
  const perception = ['Se', 'Si', 'Ne', 'Ni'];
  const judgement = ['Te', 'Ti', 'Fe', 'Fi'];
  const funcs = [...perception, ...judgement];
  const zero = () => Object.fromEntries(funcs.map(f => [f, {score: 0, hits: Array(7).fill(0), valid:7}]));
  const compare = (a, b, stats) => {
    const left = stats[a].score * stats[b].valid;
    const right = stats[b].score * stats[a].valid;
    if (left !== right) return left - right;
    for (let p=0;p<7;p++) if(stats[a].hits[p]!==stats[b].hits[p]) return stats[a].hits[p]-stats[b].hits[p];
    return 0;
  };
  const auxFor = (dominant, other) => other[0] + (dominant[1] === 'e' ? 'i' : 'e');
  const tertiaryFor = (dominant, aux) => ({S:'N',N:'S',T:'F',F:'T'}[aux[0]]) + dominant[1];
  const rowFor = (dominant, other) => results.find(r => r.dominant === dominant && r.auxiliary === auxFor(dominant, other));
  function evaluate(answers) {
    if (!Array.isArray(answers) || answers.length!==questions.length || questions.some((q,i)=>!q.options.some(o=>o.letter===answers[i]))) throw new Error('请完成所有题目');
    const stats=zero();
    if(answers[7]==='E') perception.forEach(f=>{stats[f].valid=6});
    questions.forEach((q,i)=>{
      const f=q.options.find(o=>o.letter===answers[i]).function;
      if(f===null) return;
      if(!stats[f]) throw new Error('题目维度配置有误');
      stats[f].score++;stats[f].hits[q.priority]=1;
    });
    const best = group => [...group].sort((a,b)=>compare(b,a,stats))[0];
    const p=best(perception), j=best(judgement);
    let c=compare(p,j,stats);
    if(c===0) c=compare(auxFor(p,j),auxFor(j,p),stats);
    if(c===0) c=compare(tertiaryFor(p,auxFor(p,j)),tertiaryFor(j,auxFor(j,p)),stats);
    const finalists=c>0?[rowFor(p,j)]:c<0?[rowFor(j,p)]:[rowFor(p,j),rowFor(j,p)];
    if(finalists.some(r=>!r))throw new Error('结果映射不完整');
    const rows=finalists.filter((r,i,a)=>a.findIndex(x=>x.name===r.name)===i);
    return {rows,stats,samePersona:finalists.length>1 && rows.length===1};
  }
  window.SWTI_ENGINE = {evaluate, compare, auxFor, tertiaryFor};
  if (typeof document === 'undefined') return;
  const root = document.querySelector('#app');
  let answers = Array(14).fill(null), current = 0, timer, posterUrl = null, posterTask = null;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function focusTop() { window.scrollTo({top:0, behavior:'auto'}); root.focus({preventScroll:true}); }
  function filmStrip(color) { const frames=Array.from({length:12},(_,i)=>`<div class="film-frame"><img src="portraits/${i+1}.png" alt=""></div>`).join(''); return `<div class="film-layer ${color?'film-color':'film-mono'}"><div class="film-track"><div class="film-set">${frames}</div><div class="film-set">${frames}</div></div></div>`; }
  function landing() {
    clearTimeout(timer); document.body.className='cover-page';
    root.innerHTML='<iframe class="cover-frame" src="cover/index.html" title="SWTI 摇摆舞人格测试"></iframe>';
    focusTop();
  }
  window.addEventListener('message',event=>{
    const frame=document.querySelector('.cover-frame');
    if(!frame || event.source!==frame.contentWindow || (location.origin!=='null' && event.origin!==location.origin) || event.data?.type!=='start-swti') return;
    answers=Array(14).fill(null);current=0;renderQuestion();
  });
  function renderQuestion() {
    clearTimeout(timer); document.body.className = 'quiz-page';
    const q = questions[current];
    root.innerHTML = `<section class="quiz-shell"><div class="brand">@Kira's AI Studio</div><div class="quiz-content"><div class="progress-row"><div class="progress" role="progressbar" aria-label="作答进度" aria-valuemin="0" aria-valuemax="14" aria-valuenow="${current+1}"><div style="width:${(current+1)/14*100}%"></div></div><span class="progress-count">${current+1} / 14</span></div><div class="question-card"><h1 class="question-title">${esc(q.text)}</h1><div class="options">${q.options.map(o=>`<button class="option ${answers[current]===o.letter?'selected':''}" data-option="${o.letter}" aria-pressed="${answers[current]===o.letter}"><span class="letter">${o.letter}</span><span>${esc(o.text)}</span></button>`).join('')}</div><div class="quiz-actions">${current>0?'<button class="back" id="back">上一题</button>':'<span></span>'}${current===13?`<button class="submit" id="submit" ${answers[current]?'':'disabled'}>提交 看结果→</button>`:''}</div></div></div></section>`;
    const back = document.querySelector('#back');
    if (back) back.onclick = () => { current--; renderQuestion(); };
    document.querySelectorAll('[data-option]').forEach(button => button.onclick = () => {
      clearTimeout(timer); answers[current] = button.dataset.option;
      document.querySelectorAll('[data-option]').forEach(x => {x.classList.toggle('selected', x === button);x.setAttribute('aria-pressed',String(x===button));});
      if (current < 13) timer = setTimeout(() => { current++; renderQuestion(); },180);
      else document.querySelector('#submit').disabled = false;
    });
    const submit = document.querySelector('#submit');
    if (submit) submit.onclick = () => { const missing=answers.findIndex(a=>a===null); if(missing>=0){current=missing;renderQuestion();} else showResults(); };
    focusTop();
  }
  const portraits = {
    '鸡排哥': [0, '#e6b58e', '#d8c8a9'], 'rizz-er魅魔': [1, '#db986c', '#f0d59c'],
    'xpert大佬': [2, '#e3b779', '#ded5c3'], 'nurse暖宝宝': [3, '#dfa3a0', '#ecd2b3'],
    'witch女巫': [4, '#b696ac', '#e2c7bc'], 'fairy精灵': [5, '#ecc67f', '#f4dfad'],
    'tree贤者': [6, '#cb9167', '#e1c092'], 'hotnerd': [7, '#bd8983', '#dfc5ad'],
    'dreamer绘梦师': [8, '#c6a7bb', '#eee0cf'], 'mimi猫猫': [9, '#cdb18f', '#eaddc4'],
    'boss霸总': [10, '#94a6ad', '#d6c6a9'], 'muse缪斯': [11, '#b39aaf', '#eccb92']
  };
  const portraitFor = name => portraits[String(name).toLowerCase().replace(/\s+/g,'')];
  function portrait(name, small = false) {
    const entry = portraitFor(name);
    if (!entry) return '';
    const [index] = entry;
    return `<img class="portrait ${small?'portrait-small':'portrait-large'}" src="portraits/${index+1}.png" alt="${esc(name)}">`;
  }
  const feather = `<svg class="tag-wheat" viewBox="0 0 25 74" aria-hidden="true"><path d="M21 3C9 14 5 28 7 40c1 11 5 20 14 31" class="wheat-stem"/><g class="wheat-grain"><path d="M19 7C11 7 9 10 10 15c5 0 8-3 9-8ZM14 16C6 15 5 19 6 23c5 1 8-2 8-7ZM11 26C3 24 2 28 3 32c5 2 8-1 8-6ZM10 37C2 35 1 39 3 43c5 2 8 0 7-6ZM12 48C4 46 4 50 7 54c5 2 7 0 5-6ZM15 58C8 57 9 61 12 64c4 1 6-1 3-6Z"/><path d="M19 9c4 4 3 8-1 11-3-4-3-7 1-11ZM15 21c4 4 3 8-1 10-3-4-3-7 1-10ZM14 33c4 4 3 8-1 10-3-4-3-7 1-10ZM15 44c4 3 4 7 0 10-3-3-4-6 0-10ZM18 55c5 3 5 6 2 9-4-2-5-5-2-9Z"/></g></svg>`;
  function card(r) {
    const rightWheat = feather.replace('><path', '><g transform="translate(25 0) scale(-1 1)"><path').replace('</svg>', '</g></svg>');
    const tags=String(r.tags||'').split(/[\r\n]+/).map(t=>t.trim().replace(/^[【\[［]+|[】\]］]+$/g,'')).filter(Boolean).map(t=>`<span class="tag">${feather}<span>${esc(t)}</span>${rightWheat}</span>`).join('');
    const match = r.name.match(/^([A-Za-z][A-Za-z\s-]*?)([\u3400-\u9fff].*)$/);
    const english = match ? match[1].trim() : /^[A-Za-z\s-]+$/.test(r.name) ? r.name : '';
    const chinese = match ? match[2] : english ? '' : r.name;
    const partnerName=String(r.partner||'').replace(/([A-Za-z])\s*([\u3400-\u9fff])/g,'$1 $2');
    const colors=portraitFor(r.name) || [0,'#dbc3a5','#c5d0b8'];
    return `<article class="result-card" style="--persona-a:${colors[1]};--persona-b:${colors[2]}"><div class="result-kicker"><span>测试结果</span></div><p class="result-intro">你是摇摆舞圈子中的</p><div class="result-hero ${english?'has-english':'chinese-only'}">${english?`<h1 class="result-english">${esc(english)}</h1>`:''}<div class="hero-figure ${chinese?'has-chinese':''}">${portrait(r.name)}${chinese?`<div class="chinese-name"><span class="name-ornament" aria-hidden="true"><i>✦</i></span><${english?'h2':'h1'} class="result-chinese">${esc(chinese)}</${english?'h2':'h1'}><span class="name-ornament" aria-hidden="true"><i>✦</i></span></div>`:''}</div></div><p class="result-summary">「${esc(r.summary)}」</p><div class="tags">${tags}</div><div class="partner"><div><span>最合拍的舞伴是</span><strong>${esc(partnerName)}</strong></div>${portrait(r.partner,true)}</div><div class="result-story">${esc(r.story)}</div></article>`;
  }
  const posterFiles = window.SWTI_POSTERS || {};
  function showResults() {
    const result=evaluate(answers);
    document.body.className = 'result-page';
    root.innerHTML=`<section class="results"><div id="result-capture">${result.rows.map(card).join('')}</div><div class="poster-view" hidden><img class="poster-image" alt="SWTI 测试结果，可长按保存"></div><footer>基于荣格八维人格理论分析</footer><div class="result-actions"><button id="save-result">保存结果为图片</button><button id="restart">再测一次</button></div></section>`;
    document.querySelector('#restart').onclick = () => { if(posterUrl && posterUrl.startsWith('blob:')) URL.revokeObjectURL(posterUrl); posterUrl=null;posterTask=null;answers=Array(14).fill(null); current=0; renderQuestion(); };
    document.querySelector('#save-result').onclick = saveResult;
    fitResultHeadlines();
    focusTop();
    const capture=document.querySelector('#result-capture');
    const path=posterFiles[result.rows.map(row=>row.name).join('|')];
    if(path){
      const view=document.querySelector('.poster-view'),img=view.querySelector('img');
      posterTask=new Promise(resolve=>{
        img.onload=()=>{if(!capture.isConnected){resolve(null);return}posterUrl=img.src;view.hidden=false;capture.hidden=true;resolve(posterUrl)};
        img.onerror=()=>{if(!capture.isConnected){resolve(null);return}makePoster(capture).then(resolve)};
        img.src=path;
      });
    }else posterTask=makePoster(capture);
  }
  async function makePoster(capture) {
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await Promise.all(Array.from(capture.querySelectorAll('img')).map(img => img.decode ? img.decode().catch(()=>{}) : Promise.resolve()));
      const canvas=await html2canvas(capture, {
        backgroundColor:'#eee7de',scale:2,useCORS:true,
        onclone: doc => {
          const style=doc.createElement('style');
          style.textContent='.result-card::before{display:none!important}.result-card{background-image:none!important;background-color:#f3e9df!important}.result-card *{animation:none!important}';
          doc.head.appendChild(style);
          const original=capture.querySelectorAll('.result-card');
          doc.querySelectorAll('#result-capture .result-card').forEach((item,i)=>{
            const actual=original[i], a=getComputedStyle(actual).getPropertyValue('--persona-a').trim(), b=getComputedStyle(actual).getPropertyValue('--persona-b').trim();
            const bg=doc.createElement('canvas'); bg.width=600;bg.height=800; const ctx=bg.getContext('2d');
            ctx.fillStyle='#f4ede5';ctx.fillRect(0,0,600,800);
            const wash=(x,y,r,color)=>{let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'66');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(0,0,600,800)};
            wash(540,80,600,a);wash(70,500,560,b);
            item.style.setProperty('background-image','url('+bg.toDataURL('image/png')+')','important');
            item.style.setProperty('background-size','100% 100%','important');
          });
        }
      });
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('无法生成图片')),'image/png'));
      if(!capture.isConnected) return null;
      const url=URL.createObjectURL(blob);posterUrl=url;
      const view=document.querySelector('.poster-view');view.querySelector('img').src=url;view.hidden=false;capture.hidden=true;
      return url;
    } catch(error) {console.error('结果图片生成失败',error);return null;}
  }
  async function saveResult() {
    const button=document.querySelector('#save-result');button.disabled=true;
    try {
      const url=posterUrl || await posterTask;
      if(!url) throw new Error('图片生成失败');
      if(/MicroMessenger/i.test(navigator.userAgent)){
        const img=document.querySelector('.poster-image');img.scrollIntoView({behavior:'smooth',block:'center'});
        let tip=document.querySelector('.save-hint');if(!tip){tip=document.createElement('div');tip.className='save-hint';tip.setAttribute('role','status');document.body.appendChild(tip)}
        tip.textContent='请长按结果图片，选择保存到手机';tip.classList.add('show');clearTimeout(window.swtiSaveHintTimer);window.swtiSaveHintTimer=setTimeout(()=>tip.classList.remove('show'),5000);return;
      }
      const link=document.createElement('a');link.href=url;link.download='SWTI测试结果.png';document.body.appendChild(link);link.click();link.remove();
    } catch(error) {console.error('保存结果失败',error);alert('保存失败，请重试。');}
    finally {if(button.isConnected)button.disabled=false;}
  }
  function fitResultHeadlines() {
    document.querySelectorAll('.result-english').forEach(el => {
      el.style.fontSize='100px'; const range=document.createRange();range.selectNodeContents(el);
      const measured=range.getBoundingClientRect().width, available=el.parentElement.clientWidth-12;
      if(measured>0 && available>0) el.style.fontSize=`${100*available/measured}px`;
    });
  }
  window.addEventListener('resize',fitResultHeadlines);
  landing();
})();

