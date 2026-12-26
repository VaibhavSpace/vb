(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = q => [...document.querySelectorAll(q)];
  const pad = n => String(n).padStart(2, '0');
  const last = chalisa.length - 1;
  const state = {
    lang: 'en', script: 'both', size: '1', volume: 45, seconds: 15, soundtrack: 'original',
    motion: !matchMedia('(prefers-reduced-motion: reduce)').matches, saved: []
  };
  const storeKey = 'vb-chalisa-v1';
  try { Object.assign(state, JSON.parse(localStorage.getItem(storeKey))); } catch {}
  if (!Array.isArray(state.saved)) state.saved = [];
  const write = () => {
    try { localStorage.setItem(storeKey, JSON.stringify(state)); }
    catch { notify('Changes will last until you close this page.'); }
  };
  function fromLink() {
    const n = Number(location.hash.match(/^#page-(\d+)$/)?.[1]);
    return n > 0 && n <= last + 1 ? n - 1 : 0;
  }
  let index = fromLink(), open = false, timer, auto = false, bookmarked = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const {exitMs = 480, enterMs = 920} = window.pageTurn || {};
  const turnMs = exitMs + enterMs;
  $('paintings').style.setProperty('--turn-time', turnMs + 'ms');
  let fade, pageAnimation, activeArt, imageTicket = 0, turnTicket = 0;
  const pressed = (node, active) => node.setAttribute('aria-pressed', String(active));
  const title = (node, text) => { node.title = text; node.setAttribute('aria-label', text); };
  const icon = (node, name) => node.querySelector('use').setAttribute('href','#i-' + name);
  const label = i => i < 2 ? 'Opening Doha ' + pad(i + 1) : i === last ? 'Closing Doha' : 'Chaupai ' + pad(i - 1);
  function notify(text) {
    $('message').textContent = text;
    $('message').classList.add('active');
    clearTimeout(fade);
    fade = setTimeout(() => $('message').classList.remove('active'), 2200);
  }
  const paintings = new Map();
  const artSizes = '(max-width: 540px) 120vw, (max-width: 800px) 150vw, 100vw';

  function prepareArt(page, priority) {
    const cached = paintings.get(page);
    if (cached) {
      cached.fetchPriority = priority;
      return cached;
    }
    const image = new Image();
    image.className = 'painting';
    image.dataset.art = chalisa[page].art;
    image.alt = '';
    image.decoding = 'async';
    image.fetchPriority = priority;
    const file = chalisa[page].art + '.webp';
    if (!navigator.connection?.saveData) {
      image.sizes = artSizes;
      image.srcset = 'art/standard/' + file + ' 1600w, art/' + file + ' 3840w';
    }
    image.src = 'art/standard/' + file;
    paintings.set(page,image);
    $('paintings').appendChild(image);
    return image;
  }
  function trimArt(keep, preserveFades = false) {
    for (const [page,image] of paintings) {
      if (page === activeArt || keep.includes(page)) continue;
      if (preserveFades && image.getAnimations?.().length) continue;
      paintings.delete(page);
      image.remove();
    }
  }
  let releaseArt;
  async function showArt(page) {
    const ticket = ++imageTicket;
    clearTimeout(releaseArt);
    trimArt([page,page+1], true);
    const next = prepareArt(page,'high');
    try {
      await next.decode();
    } catch {
      if (ticket !== imageTicket) return;
      // A failed image may only be replaced by the same scene at its other size.
      const standard = (next.currentSrc || next.src).includes('/art/standard/');
      next.removeAttribute('srcset');
      next.src = (standard ? 'art/' : 'art/standard/') + chalisa[page].art + '.webp';
      try {
        await next.decode();
      } catch {
        if (ticket !== imageTicket) return;
        paintings.get(activeArt)?.classList.remove('shown');
        next.remove();
        paintings.delete(page);
        notify('Illustration ' + chalisa[page].art + ' is unavailable.');
        return;
      }
    }
    if (ticket !== imageTicket) return;
    // Keep the current scene visible until its replacement is decoded.
    paintings.get(activeArt)?.classList.remove('shown');
    document.body.dataset.art = chalisa[page].art;
    activeArt = page;
    next.classList.add('shown');
    if (page < last && !navigator.connection?.saveData) prepareArt(page+1,'low');
    // Allow the outgoing painting to finish its fade, then release its decoded pixels.
    releaseArt = setTimeout(() => trimArt([page+1]), state.motion && !reducedMotion.matches ? turnMs + 100 : 0);
  }
  let selectedLine = -1;
  function focusLine(n) {
    selectedLine = n;
    for (const id of ['script','roman','translation']) {
      Array.from($(id).children).forEach((line,i) => {
        line.classList.toggle('lit',i === n);
        if (id !== 'translation') pressed(line,i === n);
      });
    }
  }
  const tickNodes = chalisa.map(() => $('ticks').appendChild(document.createElement('i')));
  const putLines = (node, values, tag = 'span') => {
    node.replaceChildren(...values.map((value, i) => {
      const elem = document.createElement(tag);
      elem.textContent = value;
      if (tag === 'span') {
        elem.setAttribute('role','button');
        elem.setAttribute('tabindex','0');
        elem.setAttribute('aria-controls','notes');
        elem.title='Read the meaning of line ' + (i + 1);
        elem.onclick = () => {
          if (!open) toggleMeaning();
          focusLine(selectedLine === i ? -1 : i);
        };
        elem.onkeydown = event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            elem.onclick();
          }
        };
      }
      return elem;
    }));
  };
  function showSave(){
    const saved = state.saved.includes(index);
    pressed($('save'), saved);
    title($('save'), saved ? 'Remove bookmark' : 'Bookmark verse');
  }
  function translate(){
    const item = chalisa[index], lang = state.lang === 'hi' ? 1 : 0;
    $('notes').lang = state.lang;
    putLines($('translation'), item.lines[2 + lang], 'li');
    const part = item.source[0];
    $('credit').textContent = item.source === '-'
      ? (lang ? 'भावार्थ' : 'Reflection')
      : (lang ? 'ईशान महेश की व्याख्या से · भाग ' + (part === '1' ? '१' : '२')
              : 'Adapted from Eshan Mahesh · Part ' + part);
    $('topic').textContent = item.topics[lang];
    $('example-label').textContent = lang ? 'रोज़मर्रा का एक उदाहरण' : 'An everyday example';
    $('example').textContent = item.examples[lang];
    $('reflection').textContent = item.notes[lang];
    focusLine(selectedLine);
  }
  function renderVerse(){
    const item = chalisa[index];
    $('heading').textContent = label(index);
    putLines($('script'), item.lines[0]);
    putLines($('roman'), item.lines[1]);
    focusLine(-1);
    if (open) translate();
  }
  function renderControls(animated){
    $('progress').classList.toggle('turning', animated);
    $('count').firstElementChild.textContent = pad(index + 1);
    $('previous').disabled = index === 0;
    title($('next'), index === last ? 'Read again' : 'Next verse');
    icon($('next'), index === last ? 'restart' : 'right');
    $('seek').value = index + 1;
    $('seek').setAttribute('aria-valuetext', label(index));
    $('progress').style.setProperty('--progress', (100 * index / last) + '%');
    tickNodes.forEach((tick, i) => tick.classList.toggle('read', i <= index));
    showSave();
    if (index === last && auto) setAuto(false);
  }
  async function go(to, animate = true) {
    if (index === to || to < 0 || to > last) return;
    const ticket = ++turnTicket;
    const leaf = $('leaf');
    const smooth = animate && state.motion && !reducedMotion.matches && !!leaf.animate;
    const dir = to > index ? 1 : -1;
    index = to;
    try { history.replaceState(null, '', '#page-' + (index + 1)); } catch {}
    showArt(index);
    renderControls(smooth);
    schedule();
    if (animate) window.pageTurn?.play(state.volume / 100);
    if (smooth) {
      // Fade from the current position, even if the previous turn is still settling.
      const start = pageAnimation?.playState === 'running' ? getComputedStyle(leaf) : null;
      const from = {opacity:start?.opacity ?? 1, transform:start?.transform ?? 'none'};
      pageAnimation?.cancel();
      pageAnimation = leaf.animate([
        from, {transform:'translateX(' + -dir * 6 + 'px)',opacity:0}
      ], {duration:exitMs, easing:'ease-in-out', fill:'forwards'});
      window.dispatchEvent(new CustomEvent('pageturn', {detail:dir}));
      await pageAnimation.finished.catch(() => {});
      if (ticket !== turnTicket) return;
    }
    pageAnimation?.cancel();
    renderVerse();
    if (smooth && state.motion && !reducedMotion.matches) {
      pageAnimation = leaf.animate([
        {transform:'translateX(' + dir * 10 + 'px)',opacity:0},
        {transform:'none',opacity:1}
      ], {duration:enterMs, easing:'cubic-bezier(.25,.1,.25,1)'});
    }
    if (window.scrollY > 0) {
      const top = open ? Math.max(0, leaf.getBoundingClientRect().top + scrollY - 28) : 0;
      window.scrollTo({top,behavior:smooth ? 'smooth' : 'instant'});
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (auto && !document.hidden && !document.querySelector('dialog[open]'))
      timer = setTimeout(() => go(index+1), state.seconds * 1000);
  }
  function setAuto(value) {
    auto = value;
    if (auto && index === last) go(0);
    pressed($('auto'), value);
    icon($('auto'), value ? 'pause' : 'play');
    title($('auto'), value ? 'Pause auto-play' : 'Auto-play');
    if (value) notify('Turning pages every ' + state.seconds + ' seconds');
    schedule();
  }
  function toggleMeaning() {
    open = !open;
    if (open && auto) setAuto(false);
    document.body.classList.toggle('expanded',open);
    $('meaning').setAttribute('aria-expanded',String(open));
    $('meaning').querySelector('span').textContent = open ? 'Hide meaning' : 'Show meaning';
    $('languages').hidden = $('notes').hidden = !open;
    if (open) {
      translate();
      if ($('notes').getBoundingClientRect().bottom > innerHeight)
        $('leaf').scrollIntoView({block:'start',behavior:state.motion ? 'smooth' : 'instant'});
    } else {focusLine(-1);window.scrollTo(0,0);}
  }
  function applySettings(){
    document.body.dataset.script = state.script;
    document.body.classList.toggle('still', !state.motion);
    document.body.style.setProperty('--text',state.size);
    $('roman').hidden = state.script === 'dev';
    $('script').hidden = state.script === 'roman';
    $('volume').value = state.volume;
    $('speed').value = state.seconds;
    $('motion').checked = state.motion;
    all('[data-script]:not(body)').forEach(el => pressed(el, el.dataset.script === state.script));
    all('[data-meaning]').forEach(el => pressed(el, el.dataset.meaning === state.lang));
    all('[data-size]').forEach(el => pressed(el, el.dataset.size === state.size));
    window.dispatchEvent(new Event('motionchange'));
    if (open) translate();
  }
  all('button[data-script],button[data-size],button[data-meaning]').forEach(el => {
    el.onclick = () => {
      if (el.dataset.meaning) state.lang = el.dataset.meaning;
      if (el.dataset.size) state.size = el.dataset.size;
      if (el.dataset.script) state.script = el.dataset.script;
      applySettings();
      write();
    };
  });
  $('speed').onchange = e => { state.seconds = Number(e.target.value); write(); schedule(); };
  $('motion').onchange = e => { state.motion = e.target.checked; applySettings(); write(); };
  $('volume').oninput = e => {
    state.volume = Number(e.target.value);
    score.volume(state.volume);
    write();
  };
  const names = {
    original:'Music', bansuri:'Bansuri', veena:'Veena', meditation:'Tanpura',
    sarod:'Sarod', harmonium:'Harmonium', violin:'Violin'
  };
  if (!Object.hasOwn(names,state.soundtrack)) state.soundtrack = 'original';
  function musicLabel(on) {
    $('soundtrack').value = state.soundtrack;
    $('track-name').textContent = names[state.soundtrack];
    pressed($('music'),on);
    const label = state.soundtrack === 'original' ? 'original' : names[state.soundtrack];
    title($('music'),(on ? 'Pause' : 'Play') + ' background music · ' + label);
  }
  musicLabel(false);
  let waitingForGesture = false;
  async function playMusic(name,on,automatic = false) {
    // A browser may leave AudioContext.resume() pending until a user gesture.
    waitingForGesture = automatic;
    if (on && !state.volume) { state.volume = 45; $('volume').value = 45; }
    try {
      const playing = await score.set(name,state.volume,on);
      if (playing === undefined) return;
      waitingForGesture = false;
      state.soundtrack = name;
      musicLabel(playing);
      if (!automatic) write();
    } catch (error) {
      if (automatic) return;
      // Some browsers require a direct tap even after a native menu selection.
      if (error.name === 'NotAllowedError' && $('music').getAttribute('aria-pressed') !== 'true') {
        state.soundtrack = name;
        musicLabel(false);
        write();
        notify('Tap the waveform to play ' + names[name] + '.');
        return;
      }
      $('soundtrack').value = state.soundtrack;
      notify('Music could not start. Tap Music to try again.');
    }
  }
  $('music').onclick = () => playMusic(state.soundtrack,$('music').getAttribute('aria-pressed') !== 'true');
  $('soundtrack').onchange = e => playMusic(e.target.value,true);
  function unlockMusic(event) {
    if (!waitingForGesture || !state.volume || event.isTrusted === false ||
        event.target.closest?.('.soundtrack, .site-nav, a, .donation')) return;
    if (event.type === 'keydown' && (event.metaKey || event.ctrlKey || event.altKey ||
        ['Tab','Shift','Escape'].includes(event.key))) return;
    playMusic(state.soundtrack,true);
  }
  document.addEventListener('click',unlockMusic);
  document.addEventListener('touchend',unlockMusic,{passive:true});
  document.addEventListener('keydown',unlockMusic);
  window.addEventListener('pageshow', event => {
    if (event.persisted && state.volume && (waitingForGesture || $('music').getAttribute('aria-pressed') === 'true'))
      playMusic(state.soundtrack,true,true);
  });
  $('auto').onclick = () => {
    if (!auto) window.pageTurn?.prepare();
    setAuto(!auto);
  };
  $('meaning').onclick = toggleMeaning;
  $('previous').onclick = () => go(index - 1);
  $('next').onclick = () => go(index === last ? 0 : index + 1);
  $('seek').oninput = e => go(Number(e.target.value) - 1, false);
  $('seek').onchange = () => window.pageTurn?.play(state.volume / 100);
  $('save').onclick = () => {
    const was = state.saved.includes(index);
    state.saved = was ? state.saved.filter(n => n !== index) : state.saved.concat(index);
    showSave();
    notify(was ? 'Bookmark removed' : 'Saved to bookmarks');
    write();
  };
  const normalize = str => str.toLowerCase().replace(/[.,|।॥'’\s-]/g,'').replace(/aa/g,'a').replace(/ee/g,'i').replace(/oo/g,'u');
  function list(){
    const q = normalize($('query').value.trim());
    all('#filter button').forEach((btn,i) => pressed(btn, !!i === bookmarked));
    $('list').replaceChildren();
    chalisa.forEach((verse,i) => {
      const saved = state.saved.includes(i);
      if (bookmarked && !saved) return;
      const terms = [label(i), ...verse.lines.flat(), ...verse.topics, ...verse.notes, ...verse.examples];
      if (q && !terms.some(x => normalize(x).includes(q))) return;
      const row = document.createElement('button');
      row.innerHTML = '<small>' + pad(i+1) + '</small><span><small>' + label(i) + '</small><em lang="awa"></em><b></b></span>' +
        (saved ? '<svg aria-label="Bookmarked"><use href="#i-bookmark"/></svg>' : '');
      row.querySelector('em').textContent = verse.lines[0][0];
      row.querySelector('b').textContent = verse.lines[1][0].replace(/,$/,'');
      row.classList.toggle('on', i === index);
      if (i === index) row.setAttribute('aria-current','page');
      row.onclick = () => { $('contents').close(); go(i); };
      $('list').appendChild(row);
    });
    if (!$('list').children.length) {
      const empty = document.createElement('p');
      empty.textContent = q ? 'No matching verses.' : 'Use the bookmark icon on a verse to save it here.';
      $('list').appendChild(empty);
    }
    $('list').scrollTop = 0;
  }
  all('#filter button').forEach((button,i) => button.onclick = () => { bookmarked = !!i; list(); });
  $('query').oninput = list;
  $('browse').onclick = () => {
    bookmarked = false;
    $('query').value = '';
    list();
    $('contents').showModal();
    schedule();
    const current = $('list').querySelector('.on');
    if (current) $('list').scrollTop = current.offsetTop - $('list').offsetTop - 80;
  };
  $('type').onclick = () => { $('preferences').showModal(); schedule(); };
  all('dialog').forEach(dialog => {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.onclose = schedule;
    dialog.onclick = e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    };
  });
  $('full').hidden = !document.fullscreenEnabled;
  $('full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {notify('Full screen is unavailable in this browser.');}
  };
  document.onfullscreenchange = () => {
    icon($('full'),document.fullscreenElement ? 'collapse' : 'expand');
    title($('full'),document.fullscreenElement ? 'Exit full screen' : 'Full screen');
  };
  window.addEventListener('hashchange', () => go(fromLink()));
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]') || e.target.matches('input,select')) return;
    const actions = {ArrowLeft:()=>go(index-1),ArrowRight:()=>go(index+1),Home:()=>go(0),End:()=>go(last),m:toggleMeaning,M:toggleMeaning};
    if (Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]();}
  });
  let start;
  $('page').addEventListener('touchstart',e=>{
    start = e.touches.length === 1 && !e.target.closest('button') ? e.touches[0] : null;
  },{passive:true});
  $('page').addEventListener('touchend',e=>{
    if (!start) return;
    const end = e.changedTouches[0], dx = end.clientX - start.clientX;
    if(Math.abs(dx)>54 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.6) go(index+(dx<0?1:-1));
    start = null;
  },{passive:true});
  applySettings();
  showArt(index);
  renderControls(false);
  renderVerse();
  if (state.volume > 0) playMusic(state.soundtrack,true,true);
})();
