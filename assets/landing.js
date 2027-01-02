function initHome() {
  const quoteBox = document.querySelector('.quote-box');
  if (quoteBox) initQuotes(quoteBox);

  (() => {
    const page = document.querySelector('.page');
    const root = document.documentElement;
    const portrait = page.querySelector('.portrait');
    if(!portrait)return;
    const images = Array.from(portrait.querySelectorAll('.portrait-night'));
    const choices = portrait.querySelector('.portrait-choices');
    const buttons = Array.from(choices.querySelectorAll('button'));
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let active = 0, timer, manual = false;
    function showPortrait() {
      clearTimeout(timer);
      const dark = root.dataset.theme === 'dark';
      const ready = image => image.complete && image.naturalWidth > 0;
      if (dark && !ready(images[active]) && ready(images[1-active])) active = 1-active;
      const visible = dark && ready(images[active]);
      portrait.toggleAttribute('data-ready', visible);
      portrait.toggleAttribute('data-failed', dark && images.every(image => image.complete && !image.naturalWidth));
      portrait.querySelector('.portrait-day').setAttribute('aria-hidden', String(visible));
      images.forEach((image, i) => {
        image.classList.toggle('is-active', i === active);
        image.setAttribute('aria-hidden', String(!visible || i !== active));
        buttons[i].setAttribute('aria-pressed', String(i === active));
      });
      choices.hidden = !dark || !images.every(ready);
      if (!choices.hidden && !manual && !motion.matches && !document.hidden && portrait.isConnected && !page.inert) {
        timer = setTimeout(() => { active = 1-active; showPortrait(); }, 14000);
      }
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => { manual = true; active = i; showPortrait(); }));
    images.forEach(image => {
      image.addEventListener('load', showPortrait);
      image.addEventListener('error', showPortrait);
    });
    new MutationObserver(showPortrait).observe(root, {attributes:true, attributeFilter:['data-theme']});
    new MutationObserver(showPortrait).observe(page, {attributes:true, attributeFilter:['inert']});
    document.addEventListener('visibilitychange', showPortrait);
    motion.addEventListener('change', showPortrait);
    document.addEventListener('site-navigation',showPortrait);
    showPortrait();
  })();
  (() => {
    const ticker=document.querySelector('.ticker');
    if(!ticker)return;
    const preference=matchMedia('(prefers-reduced-motion: reduce)');
    function updatePreference(){
      ticker.tabIndex=preference.matches?-1:0;
      if(preference.matches){ticker.removeAttribute('role');ticker.removeAttribute('aria-label');ticker.removeAttribute('aria-pressed');}
      else {ticker.setAttribute('role','button');ticker.setAttribute('aria-pressed','false');ticker.setAttribute('aria-label','Pause tools ticker');}
    }
    function toggle(){
      if(preference.matches)return;
      const pause=ticker.getAttribute('aria-pressed')!=='true';
      ticker.setAttribute('aria-pressed',String(pause));ticker.setAttribute('aria-label',pause?'Resume tools ticker':'Pause tools ticker');
    }
    ticker.addEventListener('click',toggle);
    ticker.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
    preference.addEventListener('change',updatePreference);updatePreference();
  })();

  for (const button of document.querySelectorAll('.bio-toggle')) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      panel.setAttribute('aria-hidden', String(!open));
      panel.toggleAttribute('inert', !open);
    });
  }
}

function initQuotes(box) {
  // Keep the long examples in the grid for sizing, but render only one active quote.
  const examples = [...box.querySelectorAll('.quote-entry')];
  const quotes = examples.map(example => [
    example.querySelector('.quote-words').textContent,
    example.querySelector('.quote-author').textContent
  ]);
  const collection = document.getElementById('quote-collection');
  if (collection) quotes.push(...JSON.parse(collection.textContent));
  const entry = examples.at(-1);
  const words = entry.querySelector('.quote-words');
  const author = entry.querySelector('.quote-author');
  const cloud = box.querySelector('.quote-cloud');
  const hint = box.querySelector('.quote-hint');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, revision = 0;

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  shuffle(quotes);
  examples[0].setAttribute('aria-hidden', 'true');
  [words.textContent, author.textContent] = quotes[index];
  entry.removeAttribute('aria-hidden');

  // Measure the typeset lines without breaking the words, kerning or rainbow gradient.
  function letters(bounds) {
    const text = words.firstChild;
    const range = document.createRange();
    const result = [];
    for (let i = 0; i < text.length; i++) {
      if (/\s/.test(text.data[i])) continue;
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const rect = range.getBoundingClientRect();
      result.push({char:text.data[i], x:rect.left + rect.width / 2 - bounds.left,
        y:rect.top + rect.height / 2 - bounds.top});
    }
    return result;
  }

  // Shuffle a loose grid so the letters spread across the box without clumping.
  function scatter(count, bounds) {
    const cols = Math.max(1, Math.round(Math.sqrt(count * bounds.width / bounds.height)));
    const rows = Math.ceil(count / cols);
    const jitter = () => .3 + Math.random() * .4;
    const points = Array.from({length:count}, (_, i) => ({
      x:(i % cols + jitter()) / cols,
      y:(Math.floor(i / cols) + jitter()) / rows,
      tilt:Math.random() * 140 - 70
    }));
    return shuffle(points);
  }

  let points;
  box.addEventListener('click', () => {
    const turn = ++revision;
    const spreading = !box.hasAttribute('data-scattered');
    const bounds = cloud.getBoundingClientRect();
    if (!spreading) {
      index = (index + 1) % quotes.length;
      [words.textContent, author.textContent] = quotes[index];
    }
    const glyphs = letters(bounds);
    if (spreading) points = scatter(glyphs.length, bounds);
    box.toggleAttribute('data-scattered', spreading);
    hint.textContent = spreading ? 'Reveal next quote' : 'Scatter letters';
    entry.setAttribute('aria-hidden', 'true');
    // Surplus letters fade as they settle, and longer quotes grow from the same points.
    const tiles = Array.from({length:Math.max(glyphs.length, points.length)}, (_, i) => {
      const point = points[i % points.length];
      const tile = document.createElement('span');
      tile.textContent = glyphs[i]?.char ?? cloud.children[i].textContent;
      tile.style.left = point.x * 100 + '%';
      tile.style.top = point.y * 100 + '%';
      tile.style.setProperty('--tilt', point.tilt + 'deg');
      tile.style.setProperty('--hue', point.x * 360);
      return tile;
    });
    cloud.replaceChildren(...tiles);
    function reveal() {
      if (turn !== revision) return;
      cloud.replaceChildren();
      entry.removeAttribute('aria-hidden');
    }
    if (motion.matches || !cloud.animate) {
      if (!spreading) reveal();
      return;
    }
    const flights = tiles.map((tile, i) => {
      const point = points[i % points.length];
      const glyph = glyphs[i % glyphs.length];
      const dx = glyph.x - point.x * bounds.width;
      const dy = glyph.y - point.y * bounds.height;
      return tile.animate([
        {transform:'translate(' + dx + 'px,' + dy + 'px) rotate(0deg)', opacity:i < glyphs.length ? 1 : 0},
        {transform:'translate(0,0) rotate(' + point.tilt + 'deg)', opacity:i < points.length ? .8 : 0}
      ], {
        duration:spreading ? 480 : 560, delay:Math.random() * 140,
        direction:spreading ? 'normal' : 'reverse', fill:spreading ? 'backwards' : 'both',
        easing:'cubic-bezier(.4,0,.2,1)'
      }).finished;
    });
    Promise.allSettled(flights).then(() => { if (!spreading) reveal(); });
  });
}

(() => {
  const button = document.getElementById('music');
  const status = document.getElementById('music-status');
  const tracks = {dark:document.getElementById('music-dark'), light:document.getElementById('music-light')};
  const players = Object.values(tracks);
  const levels = new Map(players.map(player => [player, 0]));
  let wanted=true, audible=false, blocked=false, pending=false, revision=0, fadeTimer;
  let engine, gains;
  function prepareAudio(){
    const AudioEngine=window.AudioContext||window.webkitAudioContext;
    if(AudioEngine && !engine){
      try{
        engine=new AudioEngine();gains=new Map();
        for(const track of players){
          const gain=engine.createGain();gain.gain.value=levels.get(track);
          engine.createMediaElementSource(track).connect(gain);gain.connect(engine.destination);
          track.volume=1;gains.set(track,gain);
        }
      }catch{ /* Keep element volume on browsers without a working audio graph. */ }
    }
    if(engine?.state==='suspended')engine.resume().catch(()=>{});
  }
  function volume(player,value){
    levels.set(player,value);
    const gain=gains?.get(player);
    if(gain)gain.gain.value=value;else player.volume=value;
  }
  function label(){
    button.setAttribute('aria-pressed',String(audible));
    button.title=(audible?'Pause':'Play')+' background music';
    button.setAttribute('aria-label',button.title);
  }
  function fade(target,version){
    clearTimeout(fadeTimer);
    const from=players.map(p=>levels.get(p)),start=performance.now();
    function step(){
      if(version!==revision)return;
      const t=Math.min(1,(performance.now()-start)/650),w=t*t*(3-2*t);
      players.forEach((p,i)=>volume(p,from[i]+((p===target ? .53 : 0)-from[i])*w));
      if(t<1)fadeTimer=setTimeout(step,20);
      else players.forEach(p=>{if(p!==target)p.pause();});
    }
    step();
  }
  function sync(){
    clearTimeout(fadeTimer);const version=++revision;
    blocked=false;pending=false;
    if(!wanted){audible=false;label();fade(null,version);return;}
    const player=tracks[document.documentElement.dataset.theme];
    if(!player.hasAttribute('src'))player.src=player.dataset.source;
    volume(player,levels.get(player)||.035);
    pending=true;
    player.play().then(()=>{
      if(version!==revision){
        if((!wanted||player!==tracks[document.documentElement.dataset.theme])&&!levels.get(player))player.pause();
        return;
      }
      pending=false;audible=true;label();fade(player,version);
    }).catch(error=>{
      if(version!==revision)return;
      pending=false;audible=false;blocked=error.name==='NotAllowedError';wanted=blocked;
      label();fade(null,version);
      if(!blocked)status.textContent='Music could not play. Press play to retry.';
    });
  }
  button.addEventListener('click',()=>{
    wanted=!(wanted&&(audible||pending));
    if(wanted)prepareAudio();
    status.textContent='';sync();
  });
  function firstGesture(event){
    if(!wanted||!blocked||button.contains(event.target)||event.isTrusted===false)return;
    if(event.type==='keydown'&&['Shift','Control','Meta','Alt','Tab','Escape'].includes(event.key))return;
    prepareAudio();sync();
  }
  document.addEventListener('click',firstGesture);
  document.addEventListener('keydown',firstGesture);
  new MutationObserver(()=>{if(wanted)sync();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('pagehide',()=>{
    ++revision;clearTimeout(fadeTimer);audible=pending=blocked=false;
    players.forEach(p=>{volume(p,0);p.pause();});label();
  });
  window.addEventListener('pageshow',event=>{if(event.persisted&&wanted)sync();});
  label();sync();
})();

const root = document.documentElement;

const dateNode = document.querySelector('#date');
const locationNode = document.querySelector('#location');
const localDate = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', year:'numeric'});
const localTime = new Intl.DateTimeFormat('en-US', {hour:'numeric', minute:'2-digit', hour12:true});
function updateClock(now = new Date()) {
  dateNode.dateTime = now.toISOString();
  dateNode.textContent = localDate.format(now) + ' · ' + localTime.format(now);
}
function tick() {
  updateClock();
  setTimeout(tick, 60000 - Date.now() % 60000);
}
tick();
function countryName(code) {
  return typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'],{type:'region'}).of(code) : code;
}
async function loadVisits() {
  if (!/^https?:$/.test(location.protocol)) return;
  const countNode = document.querySelector('#count');
  const flagNode = document.querySelector('#country');
  const showFlag = code => {
    flagNode.hidden = false;
    flagNode.textContent = String.fromCodePoint(...[...code].map(c=>127397+c.charCodeAt(0)));
    flagNode.title = countryName(code);
    flagNode.setAttribute('aria-label', flagNode.title);
  };
  let session = crypto.randomUUID?.() || 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,
    () => (crypto.getRandomValues(new Uint8Array(1))[0] & 15).toString(16));
  try {
    const saved = sessionStorage.getItem('visit-session');
    if (/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(saved)) session = saved;
    sessionStorage.setItem('visit-session',session);
  } catch {}
  // During an outage show only the supplied starting value or a confirmed server total.
  const startingCount = 8489;
  try {
    const savedCount = Number(localStorage.getItem('confirmed-visits'));
    if (Number.isSafeInteger(savedCount) && savedCount >= startingCount) {
      countNode.textContent = savedCount.toLocaleString('en-US');
      countNode.title = 'Last confirmed count';
    }
  } catch {}
  const request = () => fetch('/api/visit', {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({session}),
    signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12500):undefined
  }).then(response => response.json());
  let currentCountry = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const data = await request();
      if (/^[A-Z]{2}$/.test(data.country)) {
        currentCountry = data.country;
        locationNode.textContent = '· ' + [data.city,countryName(data.country)].filter(Boolean).join(', ').normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu,'$1');
      }
      if (Number.isSafeInteger(data.count) && data.count >= startingCount) {
        countNode.textContent = data.count.toLocaleString('en-US');
        countNode.removeAttribute('title');
        try { localStorage.setItem('confirmed-visits',String(data.count)); } catch {}
        if (/^[A-Z]{2}$/.test(data.lastCountry)) showFlag(data.lastCountry);
        else if (currentCountry) showFlag(currentCountry);
        return;
      }
      if (data.status === 'storage_unconfigured') break;
    } catch { /* Retry once with the same session so the count stays idempotent. */ }
    if (attempt === 0) await new Promise(resolve => setTimeout(resolve, 1200));
  }
  if (currentCountry) showFlag(currentCountry);
}
loadVisits().catch(()=>{});
;
(() => {
  let audio,noise,lastDrop=-1000;
  // Generate short transients locally so ripples respond immediately.
  function start(){
    const Engine=window.AudioContext||window.webkitAudioContext;
    if(!Engine)return false;
    try{
      if(!audio){audio=new Engine();noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.16),audio.sampleRate);
        const samples=noise.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;}
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      return true;
    }catch{return false;}
  }
  function pip(freq,end,offset,duration,volume){
    const t=audio.currentTime+offset,osc=audio.createOscillator(),amp=audio.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration*.87);
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(volume,t+.005);amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(amp);amp.connect(audio.destination);osc.start(t);osc.stop(t+duration+.01);osc.onended=()=>{osc.disconnect();amp.disconnect();};
  }
  function water(strength){
    if((strength<.7 && performance.now()-lastDrop<100)||!start())return;
    lastDrop=performance.now();
    const now=audio.currentTime;
    // A short impact, a downward wash of spray and the bubbles left by returning drops.
    const volume=.085*strength;
    const depth=165+Math.random()*58;
    pip(depth,depth*.55,0,.135,volume);
    const burst=audio.createBufferSource(),band=audio.createBiquadFilter(),amp=audio.createGain();
    burst.buffer=noise;
    band.type='bandpass';
    band.frequency.setValueAtTime(3700,now);
    band.frequency.exponentialRampToValueAtTime(580,now+.15);
    band.Q.value=.65;
    amp.gain.setValueAtTime(0,now);
    amp.gain.linearRampToValueAtTime(volume*1.4,now+.009);
    amp.gain.exponentialRampToValueAtTime(.0001,now+.155);
    burst.connect(band).connect(amp).connect(audio.destination);
    burst.start();
    burst.onended=()=>{burst.disconnect();band.disconnect();amp.disconnect();};
    for(let i=0;i<Math.ceil(7*strength);i++){
      const pitch=depth*(1.5+i*.84+Math.random());
      pip(pitch,pitch*(1.25+Math.random()*.42),.022+i*.041+Math.random()*.024,
          .065+Math.random()*.076,volume*.64/(1+i*.52));
    }
  }
  document.addEventListener('pond-splash',e=>water(e.detail));
  document.addEventListener('pond-skim',()=>{
    if(audio?.state==='running' && performance.now()-lastDrop>650)water(.19);
  });
  document.addEventListener('click',event=>{
    if(!event.target.closest?.('a,button,select,[role="button"]')||!start())return;
    const quote = event.target.closest('.quote-box');
    if (quote) {
      if (quote.hasAttribute('data-scattered')) pip(400,820,0,.18,.021);
      else pip(700,270,0,.14,.018);
      return;
    }
    pip(620,430,0,.038,.026);
  },true);
  document.addEventListener('change',e=>{if(e.target.matches?.('#sky-nav select')&&start())pip(550,680,0,.042,.023);});
})();
;
(() => {
  const canvas = document.querySelector('#world');
  const ctx = canvas.getContext('2d', {alpha:true});
  const explore = document.querySelector('#explore');
  const controls = document.querySelector('#scene-controls');
  if (!ctx) { explore.hidden = true; return; }

  const tau = 2*Math.PI, sin=Math.sin, cos=Math.cos;
  const clamp = (value, min, max) => Math.max(min, Math.min(max,value));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, scale, cx, cy, yaw, tilt, zoom, goalZoom, goalYaw, goalTilt;
  let night, expanded=false, time=0, lastFrame=0, frame=0, drag=null, activePlanet=null;
  let basis, hitPlanets=[];
  const cameraDistance=1120;
  let seed=1628;
  function random(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296; }
  const stars=Array.from({length:210},()=>[random(),random(),.4+random()*.86,.2+random()*.55]);
  const planets=[
    ['Mercury',39,3.4,16,'#a49a90'],['Venus',59,5.7,23,'#dabe91'],
    ['Earth',83,6.6,32,'#468da9'],['Mars',111,5.2,43,'#ba7055'],
    ['Jupiter',153,16.5,64,'#c7a88b'],['Saturn',205,13.8,85,'#cdba91'],
    ['Uranus',256,9.4,102,'#8abdc2'],['Neptune',305,9.1,127,'#597ab9']
  ];
  const phase=[.7,2.6,4.8,1.9,3.4,.3,5.2,2.1];
  function project(x,y,z) {
    const [c,s,st,ct]=basis, horizontal=x*c-z*s, forward=x*s+z*c;
    const depth=forward*ct+y*st, k=scale*cameraDistance/(cameraDistance-depth);
    return {x:cx+horizontal*k,y:cy+(forward*st-y*ct)*k,k,depth};
  }
  function stroke(points,color,lineWidth=1,close=false,fill=null) {
    ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);
    if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(color){ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.stroke();}
  }
  function dot(x,y,r,fill) {
    if(r<=0)return;
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill();
  }
  function diskPoints(x,y,z,r,start=0,end=tau,steps=64) {
    return Array.from({length:steps+1},(_,i)=>{const a=start+(end-start)*i/steps;return project(x+r*cos(a),y,z+r*sin(a));});
  }
  function radial(x,y,r,stops) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    for(const [offset,color] of stops)g.addColorStop(offset,color);
    return g;
  }
  function planetBody(i,x,z) {
    const [name,,size,,color]=planets[i], point=project(x,0,z), sun=project(0,0,0);
    const {x:px,y:py,k}=point,r=size*k,angle=Math.atan2(sun.y-py,sun.x-px);
    ctx.save();ctx.translate(px,py);
    if(i===5){
      ctx.save();ctx.rotate(-.36);ctx.scale(1,.32);
      ctx.beginPath();ctx.arc(0,0,r*1.55,0,tau);ctx.lineWidth=r*.49;ctx.strokeStyle='#bcab898f';ctx.stroke();ctx.restore();
    }
    ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.clip();ctx.fillStyle=color;ctx.fillRect(-r,-r,2*r,2*r);
    if(planetAtlas.naturalWidth){
      const cell=planetAtlas.naturalHeight;
      ctx.drawImage(planetAtlas,i*cell,0,cell,cell,-r,-r,2*r,2*r);
    } else if(i===4||i===5){
      for(let j=-3;j<4;j++){ctx.beginPath();ctx.moveTo(-r,j*r*.28);ctx.quadraticCurveTo(0,j*r*.28+r*.26,r,j*r*.28+r*.08);
        ctx.strokeStyle=j%2?'#84564280':'#eee0c777';ctx.lineWidth=r*(i===4?.16:.085);ctx.stroke();}
      if(i===4){ctx.fillStyle='#a46548';ctx.beginPath();ctx.ellipse(r*.32,r*.29,r*.25,r*.105,-.15,0,tau);ctx.fill();}
    } else if(i===2){
      ctx.fillStyle='#8db59a';ctx.beginPath();ctx.moveTo(-r*.85,-r*.48);ctx.lineTo(-r*.1,-r*.75);ctx.lineTo(r*.15,-r*.25);ctx.lineTo(-r*.25,0);ctx.lineTo(-r*.18,r*.7);ctx.lineTo(-r*.55,r*.16);ctx.closePath();ctx.fill();
    }
    const light=ctx.createRadialGradient(cos(angle)*r*.55,sin(angle)*r*.55,0,0,0,r*1.35);
    light.addColorStop(0,'#ffffff65');light.addColorStop(.36,'#ffffff04');light.addColorStop(.72,'#0a10295e');light.addColorStop(1,'#070a17ed');
    ctx.fillStyle=light;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
    if(i===5){ctx.save();ctx.rotate(-.36);ctx.scale(1,.32);ctx.beginPath();ctx.arc(0,0,r*1.55,0,Math.PI);ctx.lineWidth=r*.34;ctx.strokeStyle='#cfbc9cd4';ctx.stroke();ctx.restore();}
    if(activePlanet===name){ctx.beginPath();ctx.arc(0,0,r+5,0,tau);ctx.lineWidth=1;ctx.strokeStyle='#d6ecff';ctx.stroke();}
    ctx.restore();hitPlanets.push({name,x:px,y:py,r:Math.max(12,r+4)});
  }
  const galaxyLimit = .045;
  const sunInDisk = {x: .51, z: -.19};
  const deepSky = document.querySelector('#deep-sky');
  const planetAtlas = document.querySelector('#planet-atlas');
  const galaxyDisk = document.querySelector('#galaxy-disk');
  function loadArt(image) {
    if (!image.hasAttribute('src')) image.src = image.dataset.source;
  }
  const halo = Array.from({length:280}, (_,i) => {
    const radius = .14 + .79 * random(), angle = random()*tau;
    return {x:radius*cos(angle), z:radius*sin(angle), y:(random()-.5)*(1-radius)*.4,
      size:.35+random()**3*.92, color:['#bdcceb','#d1deee','#ffe3c3'][i%3]};
  });
  // NASA/JPL-Caltech/UCLA, WISE PIA12832. Keep the full mosaic off the initial load.
  const assetBase = new URL('.', document.currentScript.src);
  const andromedaPreview = new Image();
  const andromedaPhoto = new Image();
  let previewDisk, fullDisk;
  function prepareAndromeda(image, size) {
    const disk = document.createElement('canvas');
    disk.width = size;
    disk.height = size;
    const ink = disk.getContext('2d');
    const half = size / 2;
    ink.translate(half, half);
    ink.rotate(-.405);
    // The disk fills the middle of the square WISE field.
    const side = size * 1.58;
    ink.drawImage(image, -side/2, -side/2, side, side);
    ink.rotate(.405);
    ink.scale(1,.63);
    const mask = ink.createRadialGradient(0,0,0,0,0,half);
    mask.addColorStop(0,'black');
    mask.addColorStop(.66,'black');
    mask.addColorStop(1,'transparent');
    ink.globalCompositeOperation = 'destination-in';
    ink.fillStyle = mask;
    ink.fillRect(-half,-size,size,2*size);
    return disk;
  }
  andromedaPreview.onload = () => {
    previewDisk = prepareAndromeda(andromedaPreview, 512);
    refresh();
  };
  andromedaPhoto.onload = () => {
    fullDisk = prepareAndromeda(andromedaPhoto, 4096);
    refresh();
  };
  // A shared 3D camera for the stellar disk, gas, central bulge and marker.
  // Time is compressed. The rotation curve flattens beyond the inner core.
  const galacticRate=(r,m31)=>(m31?.0045:.007)/Math.sqrt(r*r+.0144);
  function makeGalaxyRenderer(){
    const space=document.createElement('canvas');
    const gl=space.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false});
    if(!gl)return null;
    const camera=`
      precision highp float;
      uniform vec2 size, center, pitch, turn;
      uniform float radius, age, m31, density;
      vec2 rotate2(vec2 p,vec2 cs){return vec2(dot(p,vec2(cs.x,-cs.y)),dot(p,cs.yx));}
      vec2 spin(vec2 p,float a){return rotate2(p,vec2(cos(a),sin(a)));}
    `;
    function program(v,f){
      const p=gl.createProgram();
      for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,camera+source);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(p,shader);gl.deleteShader(shader);
      }
      gl.bindAttribLocation(p,0,'vertex');gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      const uniforms={};
      for(const key of ['size','center','pitch','turn','radius','age','m31','density'])
        uniforms[key]=gl.getUniformLocation(p,key);
      return {p,uniforms};
    }
    const gas=program('attribute vec2 vertex; void main(){gl_Position=vec4(vertex,0.,1.);}',`
      uniform sampler2D atlas;
      vec3 layer(vec2 screen,float z){
        // Intersect the camera ray with the disk at three different heights.
        float den=pitch.y+.19*screen.y*pitch.x;
        if(den<.001)return vec3(0.);
        float depth=(screen.y*pitch.x+z)/den;
        vec2 plane=vec2(screen.x*(1.-.19*depth),depth*pitch.x+screen.y*(1.-.19*depth)*pitch.y);
        vec2 q=rotate2(plane,vec2(turn.x,-turn.y));
        float r=length(q);
        if(r>1.04)return vec3(0.);
        // A slowly turning density pattern, with a little shear in the inner dust lanes.
        float phase=age*mix(.009,.005,m31)+.075*sin(age*.043)/(r+.32);
        q=spin(q,-phase);
        vec2 uv=m31>.5?.5+q*vec2(.397,.09):.5+.5*q;
        vec4 sampleColor=texture2D(atlas,uv);
        vec3 light=sampleColor.rgb*sampleColor.a;
        if(m31>.5){
          float dust=smoothstep(.06,.4,light.r-.44*light.b);
          light=light*vec3(.94,.83,.76)+dust*vec3(.10,.055,.015);
        }
        return light*(1.-smoothstep(.76,1.03,r));
      }
      void main(){
        vec2 p=(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)-center)/radius;
        p=spin(p,.29*m31);
        vec3 mid=layer(p,0.);
        vec3 mist=layer(p,.027)+layer(p,-.027);
        float r=length(p*vec2(1.,1./length(vec2(pitch.y,.46*pitch.x))));
        float core=exp(-r*13.)+.7*exp(-r*57.);
        vec3 light=mid*mix(.85,.98,m31)+.13*mist;
        light+=vec3(1.,.76,.51)*core*mix(.29,.81,m31);
        light+=vec3(.25,.39,.67)*exp(-3.5*r)*.11;
        // Preserve colour in the luminous central bulge as the disk tilts.
        light/=1.+.47*max(0.,max(light.r,max(light.g,light.b))-.63);
        gl_FragColor=vec4(light,1.);
      }`);
    const particles=program(`
      attribute vec4 vertex;
      varying vec4 tint;
      void main(){
        float r=vertex.x;
        float rate=mix(.007,.0045,m31)*inversesqrt(r*r+.0144);
        float theta=vertex.y+age*rate;
        vec2 disk=rotate2(r*vec2(cos(theta),sin(theta)),turn);
        float z=vertex.z+.008*r*sin(theta*2.+age*.027);
        float depth=disk.y*pitch.x+z*pitch.y;
        float lens=1./(1.-.19*depth);
        vec2 pos=center+radius*lens*spin(vec2(disk.x,disk.y*pitch.y-z*pitch.x),-.29*m31);
        gl_Position=vec4((2.*pos/size-1.)*vec2(1.,-1.),0.,1.);
        float b=vertex.w;
        float scale=clamp(sqrt(radius/min(size.x,size.y)),.6,2.);
        gl_PointSize=max(1.,density*scale*lens*(1.08+3.3*b*b));
        float nearSide=smoothstep(-.05,.06,z);
        vec3 hue=mix(vec3(1.,.75,.5),vec3(.55,.75,1.),smoothstep(.04,.4,r));
        hue=mix(hue,vec3(1.,.92,.85),b*.53);
        tint=vec4(hue,(.15+.78*b)*(.47+.53*nearSide)*(.3+.7*smoothstep(.0,.14,r)));
      }`,`
      varying vec4 tint;
      void main(){
        vec2 d=gl_PointCoord-.5;
        float power=dot(d,d);
        gl_FragColor=vec4(tint.rgb,tint.a*(exp(-32.*power)+.19*exp(-9.*power)));
      }`);
    function buffer(values){
      const b=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW);
      return b;
    }
    const triangle=buffer(new Float32Array([-1,-1,3,-1,-1,3]));
    const count=46000;
    function orbitCloud(m31){
      const data=new Float32Array(count*4);
      const gaussian=()=>random()+random()+random()-1.5;
      for(let i=0;i<count;i++){
        const bulge=i<count*.16, haloStar=i%17===0;
        let r=bulge?.18*Math.sqrt(random())*random():Math.sqrt(random())*.94;
        if(m31 && !bulge && i%3===0)r=.56+gaussian()*.12;
        const arm=m31||bulge||i%3===1?random()*tau:(i%4)*tau/4+2.7*Math.log(r+.12)+gaussian()*.34;
        const z=gaussian()*(haloStar?.36:bulge?.135:.041);
        data.set([r,arm,z,random()**5],i*4);
      }
      return buffer(data);
    }
    const clouds=[orbitCloud(false),orbitCloud(true)];
    const atlas=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,atlas);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.enableVertexAttribArray(0);
    let photo;
    return (image,x,y,r,pitch,angle,m31)=>{
      if(gl.isContextLost())return false;
      if(space.width!==canvas.width||space.height!==canvas.height){
        space.width=canvas.width;space.height=canvas.height;gl.viewport(0,0,space.width,space.height);
      }
      if(photo!==image){
        if(image.width>gl.getParameter(gl.MAX_TEXTURE_SIZE))return false;
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        photo=image;
      }
      const d=space.width/width;
      function use({p,uniforms:u},buf,n){
        gl.useProgram(p);
        gl.uniform2f(u.size,space.width,space.height);gl.uniform2f(u.center,x*d,y*d);
        gl.uniform2f(u.pitch,cos(pitch),sin(pitch));gl.uniform2f(u.turn,cos(angle),sin(angle));
        gl.uniform1f(u.radius,r*d);gl.uniform1f(u.age,time);gl.uniform1f(u.m31,+m31);gl.uniform1f(u.density,d);
        gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(0,n,gl.FLOAT,false,0,0);
      }
      gl.disable(gl.BLEND);use(gas,triangle,2);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
      use(particles,clouds[+m31],4);gl.drawArrays(gl.POINTS,0,count);
      ctx.drawImage(space,0,0,width,height);
      return true;
    };
  }
  let galaxyRenderer;
  function drawGalaxy(image,x,y,r,pitch,angle,m31){
    ctx.save();ctx.globalCompositeOperation='screen';
    try{
      if(galaxyRenderer===undefined)galaxyRenderer=makeGalaxyRenderer();
      if(galaxyRenderer?.(image,x,y,r,pitch,angle,m31)){ctx.restore();return;}
    }catch(error){console.warn('Using canvas galaxy renderer',error);galaxyRenderer=null;}
    drawDiskPreview(image,x,y,r,pitch,angle,m31);
    ctx.restore();
  }
  function drawDiskPreview(image,x,y,r,pitch,angle,m31){
    ctx.save();ctx.translate(x,y);ctx.rotate(m31?-.29:0);
    ctx.save();ctx.scale(1,sin(pitch));ctx.rotate(angle+time*(m31?.005:.009));
    if(m31)ctx.scale(1,1/.227);
    const span=r*(m31?1.3:1);
    ctx.drawImage(image,-span,-span,2*span,2*span);
    ctx.restore();
    const scale=clamp(r/350,.47,1.4);
    ctx.globalAlpha*=scale;
    for(const star of halo){
      const a=angle+time*galacticRate(Math.hypot(star.x,star.z),m31);
      dot(r*(star.x*cos(a)-star.z*sin(a)),r*((star.x*sin(a)+star.z*cos(a))*sin(pitch)-star.y*cos(pitch)),star.size*scale,star.color);
    }
    ctx.restore();
  }
  function andromedaView(focus){
    if (!focus && width < 760) return;
    if (!andromedaPreview.src) andromedaPreview.src = new URL('andromeda-preview.webp',assetBase);
    if (focus && !andromedaPhoto.src) andromedaPhoto.src = new URL('andromeda-wise.jpg',assetBase);
    const disk = focus && fullDisk ? fullDisk : previewDisk;
    if (!disk) return;
    if(focus){
      const r=Math.min(width*.495,height*.74)*zoom;
      drawGalaxy(disk,cx,cy,r,clamp(tilt-.125,.065,1.48),yaw,true);
      return;
    }
    const x=width*.854,y=height*.23;
    const radius = Math.min(width*.13,height*.18);
    ctx.save();
    ctx.globalCompositeOperation='screen';
    drawDiskPreview(disk,x,y,radius*.82,.25,0,true);
    ctx.restore();
    chartHits.push({x,y,r:radius*.58,area:'andromeda',name:'M31'});
  }
  function galaxy(progress) {
    loadArt(galaxyDisk);
    const reveal = progress*progress*(3-2*progress);
    const radius = Math.min(width*.47,height*.48) * Math.exp(2.16*(1-progress));
    const pitch=clamp(tilt+.31*reveal*clamp((tilt-.09)/.34,0,1),.10,1.50);
    const orbit=yaw+time*galacticRate(Math.hypot(sunInDisk.x,sunInDisk.z),false);
    const across=cos(orbit),along=sin(orbit);
    const forward=along*sunInDisk.x+across*sunInDisk.z;
    const lens=galaxyRenderer===null?1:1/(1-.19*forward*cos(pitch));
    const sunX=radius*(across*sunInDisk.x-along*sunInDisk.z)*lens;
    const sunY=radius*sin(pitch)*forward*lens;
    const centerX=cx-sunX*(1-reveal), centerY=cy-sunY*(1-reveal);
    if(galaxyDisk.naturalWidth){
      ctx.save();
      ctx.globalAlpha=Math.min(1,progress*3.7);
      drawGalaxy(galaxyDisk,centerX,centerY,radius,pitch,yaw,false);
      ctx.restore();
    }
    // The orbits contract at the Sun's position on an outer spiral arm.
    cx=centerX+sunX; cy=centerY+sunY;
    if (progress>.46 && expanded) {
      ctx.save();
      ctx.globalAlpha=clamp((progress-.46)*4,0,1);
      ctx.strokeStyle='#f6daa3';ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(cx,cy,4.5,0,tau);ctx.stroke();
      const dir=cx>width-65 ? -1 : 1;
      ctx.beginPath();ctx.moveTo(cx+dir*5,cy-3);ctx.lineTo(cx+dir*13,cy-11);ctx.lineTo(cx+dir*18,cy-11);ctx.stroke();
      ctx.font='12px system-ui,sans-serif';ctx.textAlign=dir===1?'left':'right';
      ctx.fillStyle='#fff0d2';ctx.fillText('Sun',cx+dir*21,cy-8);
      ctx.restore();
    }
  }

  const oortZoom=.39, galaxyStart=.25;
  function smoothRange(value,low,high){
    const t=clamp((value-low)/(high-low),0,1);
    return t*t*(3-2*t);
  }
  function cloudVisibility(value){
    return smoothRange(value,.14,.30)*(1-smoothRange(value,.52,.81));
  }
  // Illustrative particles sample a proposed shell with compressed distances.
  const oortBodies=(()=>{
    let state=5791;
    const sample=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
    return Array.from({length:1720},()=>{
      const y=2*sample()-1, azimuth=tau*sample(), flat=Math.sqrt(1-y*y);
      const radius=.52+.48*Math.sqrt(sample());
      return {x:radius*flat*cos(azimuth),y:radius*y,z:radius*flat*sin(azimuth),size:.55+sample()**3*1.05};
    });
  })();
  function drawOortCloud(opacity){
    const [across,along,incline,lift]=basis;
    const radius=Math.min(width*.43,height*.39)*zoom/oortZoom;
    ctx.save();ctx.globalAlpha=opacity;
    for(const body of oortBodies){
      const forward=body.x*along+body.z*across;
      const depth=forward*lift+body.y*incline;
      const perspective=1/(1-.095*depth);
      const x=cx+(body.x*across-body.z*along)*radius*perspective;
      const y=cy+(forward*incline-body.y*lift)*radius*perspective;
      if(x<0||x>width||y<0||y>height)continue;
      const size=body.size*perspective;
      ctx.fillStyle=depth<0?'#a2bedb61':'#daf4fbb8';
      ctx.fillRect(x,y,size,size);
    }
    if(expanded && opacity>.25){
      const startX=cx+radius*.67,startY=cy-radius*.56;
      const endX=Math.min(width-82,startX+14);
      ctx.strokeStyle='#a7c9d59c';ctx.lineWidth=.8;
      ctx.beginPath();ctx.moveTo(startX,startY);ctx.lineTo(endX,startY-9);ctx.stroke();
      ctx.textAlign='left';ctx.font='12px system-ui,sans-serif';ctx.fillStyle='#d9ecf2';
      ctx.fillText('Oort Cloud',endX+4,startY-6);
    }
    ctx.restore();
  }

  function galacticProgress(value=zoom) {
    return clamp(Math.log(galaxyStart/value)/Math.log(galaxyStart/galaxyLimit),0,1);
  }
  // Catalog rows: name, a (km), eccentricity, argument of periapsis, mean anomaly,
  // inclination, ascending node (degrees), and sidereal period (days).
  const satellites = {"Earth":[["Moon",384400,0.0554,318.15,135.27,5.16,125.08,27.322]],"Mars":[["Phobos",9375,0.015,216.3,189.7,1.1,169.2,0.3187],["Deimos",23457,0,0,205,1.8,54.3,1.2625]],"Jupiter":[["Io",421800,0.004,49.1,330.9,0,0,1.762732],["Europa",671100,0.009,45,345.4,0.5,184,3.525463],["Ganymede",1070400,0.001,198.3,324.8,0.2,58.5,7.155588],["Callisto",1882700,0.007,43.8,87.4,0.3,309.1,16.69044],["Amalthea",181400,0.003,180.1,310.6,0.4,282.9,0.499918],["Himalia",11439000,0.16,321.1,78.3,28.4,64.2,249.909],["Elara",11710700,0.212,129.9,346.9,27.8,112.8,258.8861],["Pasiphae",23463200,0.412,172.8,279.3,148.3,315.7,734.4215],["Sinope",23679300,0.262,354.3,157.4,157.3,308,744.5951],["Lysithea",11699100,0.117,48.3,328.5,27.7,9.2,258.5035],["Carme",23139200,0.261,6.5,259.5,164.6,115.5,719.2806],["Ananke",21029500,0.238,78.8,271.7,147.6,13.7,623.1097],["Leda",11145200,0.162,271.3,232.6,28.2,216.9,240.3264],["Thebe",221900,0.018,26.6,182.1,1.1,340.4,0.676105],["Adrastea",129000,0,0,214.5,0,0,0.29826],["Metis",128000,0,0,166,0,0,0.294779],["Callirrhoe",23789400,0.29,13.5,117.9,144.9,278.2,749.791],["Themisto",7397000,0.257,236.3,289.1,44.3,202.7,129.9681],["Megaclite",23640100,0.421,309.9,116.1,149.9,292.2,742.7715],["Taygete",23103400,0.257,207.7,116.5,164.7,300.8,717.5917],["Chaldene",22926300,0.261,231.6,275.3,164.7,134.5,709.3625],["Harpalyke",20887500,0.239,104.3,255.4,147.8,35.6,616.7833],["Kalyke",23298000,0.261,240.5,224.9,164.7,37.7,726.7007],["Iocaste",21062300,0.223,91.4,182,148.7,268.9,624.5479],["Erinome",23027200,0.272,359.9,273.1,164.3,311.2,714.0542],["Isonoe",22976300,0.249,131,116.3,164.9,134.1,711.6604],["Praxidike",20931100,0.245,182.5,128,148.2,281.3,618.7229],["Autonoe",23785200,0.326,61.2,134,150.7,264.8,749.6097],["Thyone",20972700,0.235,105.1,242.5,147.6,240.8,620.5875],["Hermippe",21103600,0.22,277.2,158.6,150.2,330.3,626.3799],["Aitne",23059400,0.273,72.2,120.6,164.5,358.4,715.5396],["Eurydome",22894500,0.287,223.4,281.8,148.9,297.7,707.8569],["Euanthe",20822900,0.243,312.4,353.5,148.1,265.2,613.9278],["Euporie",19261900,0.148,109.5,56.4,145.5,63.4,546.1778],["Orthosie",20897800,0.294,244.7,161.1,144.2,212.4,617.2347],["Sponde",23538700,0.323,56.6,177.4,149.4,109.3,737.9542],["Kale",23047800,0.262,69.2,175.9,164.6,56.7,715.016],["Pasithee",22840800,0.274,207.9,237.8,164.5,318,705.409],["Hegemone",23342600,0.357,192.2,241.1,152.5,311.5,728.7743],["Mneme",20815800,0.24,50.1,236.1,147.8,0.9,613.6104],["Aoede",23773100,0.437,43.1,207.6,155.7,156.5,749.0708],["Thelxinoe",20972300,0.229,307,275.1,150.7,174.9,620.5458],["Arche",23093200,0.263,172.5,34,164.5,333.3,717.1056],["Kallichore",23017100,0.253,352.6,66.8,164.7,23.9,713.5931],["Helike",20911400,0.155,305.1,45.8,154.4,94.6,617.8625],["Carpo",17039500,0.415,90.5,336.6,53.3,52.1,454.4],["Eukelade",23062400,0.274,290.1,234.2,164.7,200.4,715.6868],["Cyllene",23650000,0.421,174.6,153.3,146.8,253.6,743.2062],["Kore",24203300,0.338,135.3,40.6,141.7,324.2,769.4229],["Herse",23146700,0.258,344.1,123.1,164.4,299.5,719.6264],["S/2010 J1",23185600,0.256,175.6,183.4,164.5,284.7,721.4257],["S/2010 J2",20786900,0.244,28.8,292.5,148,357.3,612.3507],["Dia",12257900,0.232,164.1,320.9,29.1,293.9,277.2472],["S/2016 J1",20796700,0.245,298.5,215.3,145.1,247.7,612.7812],["S/2003 J18",20332800,0.102,86.2,252.5,145.7,166.8,592.3333],["S/2011 J2",22903400,0.358,262.9,297.6,151.7,24.9,708.2931],["Eirene",23051300,0.263,86.4,336.7,164.7,180,715.191],["Philophrosyne",22600200,0.221,0.9,88.9,146.1,234.3,694.2042],["S/2017 J1",23739600,0.321,74.7,250.1,145.6,251.8,747.4382],["Eupheme",20763400,0.234,73.6,339.8,147.9,227.5,611.316],["S/2003 J19",23153100,0.264,186.8,196.9,164.6,21.9,719.9222],["Valetudo",18690100,0.217,316.3,90.5,34.5,291.2,522.0743],["S/2017 J2",22949600,0.27,153,278.2,164.5,359.4,710.4208],["S/2017 J3",20936500,0.238,105.7,235.4,147.9,27.9,618.9653],["Pandia",11479600,0.178,188.7,158.5,28.9,249.8,251.2319],["S/2017 J5",23202000,0.261,292.5,69.3,164.7,42.3,722.1972],["S/2017 J6",23251200,0.333,15.5,146,149.6,312.8,724.4688],["S/2017 J7",20960400,0.235,288.7,353,147.4,264.9,620.0167],["S/2017 J8",22819600,0.259,330.5,349.4,164.8,97.3,704.4181],["S/2017 J9",21764200,0.197,276.4,243.3,155.4,245.3,656.0479],["Ersa",11399400,0.117,300.7,270.8,29,113.7,248.6153],["S/2011 J1",23120800,0.269,50.4,225.4,164.7,253.5,718.4153],["S/2003 J2",20992900,0.225,170.6,42.3,150.1,348.4,621.4715],["S/2003 J4",22922300,0.327,208.8,216.5,148.3,175.4,709.1229],["S/2003 J9",23195100,0.268,288.4,359.8,164.7,46.3,721.8792],["S/2003 J10",23384400,0.257,187.6,272.8,164.6,155.7,730.7375],["S/2003 J12",20959300,0.235,66.1,160.7,150,54.1,619.9611],["S/2003 J16",20877500,0.238,55.6,298.2,147.8,5.3,616.3444],["S/2003 J23",23824000,0.306,256.6,140.6,144.4,30.9,751.3993],["S/2003 J24",22882400,0.263,84.1,121.6,164.6,208.7,707.3347],["S/2010 J3",23862900,0.313,30.2,40.1,148.3,312.4,753.2771],["S/2010 J4",22793400,0.278,161.9,80.4,164.6,147.5,703.1938],["S/2010 J5",23581000,0.257,270.4,233.7,164.6,309.5,739.9875],["S/2010 J6",21489800,0.297,73.2,87.8,149.9,279.1,643.6715],["S/2011 J3",11716800,0.192,134.7,359.4,27.6,123.3,259.0875],["S/2011 J4",11104600,0.128,46.2,314.6,28.5,342.4,239.0521],["S/2011 J5",23527800,0.251,90.5,66.6,164.6,43.7,737.4646],["S/2011 J6",23238700,0.261,211.5,54.2,164.9,310.6,723.934],["S/2016 J3",22719300,0.251,94.7,59.1,164.6,36.8,699.7583],["S/2016 J4",23113900,0.294,249.4,217.5,147.1,203.2,718.0382],["S/2017 J10",21075800,0.209,195.3,157.7,145.1,329.6,625.1493],["S/2017 J11",22991300,0.268,25.5,236.9,164.8,134.9,712.3826],["S/2017 J12",23270500,0.257,330.7,273.2,164.8,236.7,725.3986],["S/2017 J13",22842700,0.277,338.2,26.8,164.5,115.9,705.4972],["S/2017 J14",23412500,0.436,150.2,100.3,142.7,294.2,732.0424],["S/2017 J15",23170300,0.232,58.1,324.6,149.2,304.1,720.6535],["S/2017 J16",23007800,0.268,178.6,148.8,164.7,4.7,713.1292],["S/2017 J17",11776100,0.164,95,244.5,29,322.4,261.066],["S/2017 J18",22923800,0.254,238.8,40.6,164.9,39.9,709.2396],["S/2018 J2",11419700,0.152,288.6,115.5,28.3,91.8,249.275],["S/2018 J3",23400200,0.268,177.5,279,164.9,135.7,731.4875],["S/2018 J4",16328500,0.177,285,138.3,50.2,52.1,426.2646],["S/2018 J5",23269900,0.261,292.4,82.9,164.9,189.4,725.3785],["S/2021 J1",20954700,0.228,20.6,129.1,150.5,241.1,619.7687],["S/2021 J2",20926600,0.242,25.9,110.8,148.1,269.5,618.5028],["S/2021 J3",20776600,0.239,218.6,167.9,147.9,141.7,611.8736],["S/2021 J4",23019700,0.265,140.5,218.9,164.6,129.9,713.7056],["S/2021 J5",23414600,0.272,273.4,236.5,164.9,154.4,732.1528],["S/2021 J6",22870400,0.271,146.2,208.5,164.9,87.2,706.7653],["S/2021 J7",23305900,0.253,13.3,293.4,149.4,286.5,727.0104],["S/2021 J8",20978900,0.243,34.6,85,147.1,132,620.8486],["S/2022 J1",22744700,0.257,232.4,42.2,164.5,310.9,700.9333],["S/2022 J2",23073400,0.263,357,98.9,164.7,47.7,716.2104],["S/2022 J3",21015100,0.248,351.6,271.7,148.1,233.1,622.4361],["S/2024 J1",23462100,0.273,108.8,147.7,164.7,272.4,734.3764]],"Saturn":[["Mimas",186000,0.02,160.4,275.3,1.6,66.2,0.942422],["Enceladus",238400,0.005,119.5,57,0,0,1.370218],["Tethys",295000,0.001,335.3,0,1.1,273,1.887802],["Dione",377700,0.002,116,212,0,0,2.736916],["Rhea",527200,0.001,44.3,31.5,0.3,133.7,4.517503],["Titan",1221900,0.029,78.3,11.7,0.3,78.6,15.945448],["Hyperion",1481500,0.105,214,122.9,0.6,87.1,21.276658],["Iapetus",3561700,0.028,254.5,74.8,7.6,86.5,79.331002],["Phoebe",12929400,0.164,240.3,308,175.2,192.7,550.30391],["Janus",151500,0.007,11.1,111.7,0.2,159.9,0.697353],["Epimetheus",151400,0.02,96.3,197.2,0.3,189.8,0.697012],["Helene",377600,0.007,194.3,-64.5,0.2,260.8,2.736916],["Telesto",295000,0.001,66.2,360,1.2,242.1,1.887802],["Calypso",295000,0.001,221.6,0,1.5,326.6,1.887803],["Atlas",137700,0.001,82.3,289.1,0,0,0.604602],["Prometheus",139400,0.002,341.9,135.4,0,0,0.615878],["Pandora",141700,0.004,217.9,123.9,0,0,0.631369],["Pan",133600,0,0,146.6,0,0,0.575051],["Ymir",22955600,0.338,45.3,167.5,172.3,204.5,1298.6819],["Paaliaq",14997700,0.378,237.6,318.2,48.5,353.2,685.7153],["Tarvos",18216600,0.522,282.9,64.5,37.8,95.7,917.984],["Ijiraq",11344700,0.293,68.6,83.4,49.2,152.5,451.1201],["Suttungr",19391900,0.116,65,171,175.7,253.2,1008.2451],["Kiviuq",11307400,0.275,91.8,183.2,48,352.7,448.9076],["Mundilfari",18588200,0.211,305.4,299,167.1,79.2,946.2903],["Albiorix",16329200,0.482,62.8,155,36.8,111.1,779.0701],["Skathi",15575400,0.281,202.3,269.3,151.6,284.1,725.7313],["Erriapus",17506900,0.475,279.8,14.3,37.1,146.2,864.9236],["Siarnaq",17881100,0.308,68.4,62.7,47.8,64,892.6799],["Thrymr",20330500,0.467,92.2,216.2,175,247.3,1082.2292],["Narvi",19285000,0.441,177.9,111.5,142.2,179,999.9417],["Methone",194700,0.002,315.5,0,0,0,1.009549],["Pallene",212300,0.004,194.9,2,0.2,304.3,1.156059],["Polydeuces",377600,0.019,94.1,359,0.2,167.5,2.736916],["Daphnis",136500,0,0,153.6,0,0,0.59408],["Aegir",20664400,0.255,244.7,23.5,166.1,181.9,1109.1278],["Bebhionn",17027300,0.459,5.1,128.4,38.6,197.7,829.6437],["Bergelmir",19268100,0.145,133.9,255.7,158.8,207.9,998.6187],["Bestla",20337800,0.486,85.6,33.1,138.3,283,1082.9444],["Farbauti",20290700,0.249,343.6,9,156.2,138,1079.1243],["Fenrir",22330800,0.137,114.5,38.6,164.5,234.6,1245.9215],["Fornjot",24936800,0.213,321.9,53.5,170,269.3,1470.3618],["Hati",19695000,0.372,10.4,270.6,165.4,316.3,1032.0236],["Hyrrokkin",18340900,0.336,264.8,214.8,149.9,40.2,927.4569],["Kari",22032100,0.469,160.2,83.1,153,288.3,1220.9757],["Loge",22919200,0.191,20.5,32.1,168.1,333,1295.5243],["Skoll",17623400,0.463,186.1,181.2,159.4,294,873.5736],["Surtur",22748000,0.448,314.4,9.9,168.4,255.3,1281.1396],["Anthe",198100,0.002,293.4,351.4,0,0,1.038898],["Jarnsaxa",19273500,0.218,229.2,175.5,163,9.2,999.1271],["Greip",18380000,0.317,146.2,355.9,174.2,335.8,930.4389],["Tarqeq",17751000,0.144,72.2,292.8,48.7,93.3,882.8514],["Aegaeon",167500,0,0,4.4,0,0,0.808115],["Gridr",19250600,0.187,271.4,197,163.9,330.8,997.3319],["Angrboda",20591500,0.216,104.2,263,177.7,279.1,1103.1986],["Skrymir",21447400,0.437,68.1,68.9,175.6,177.7,1172.7215],["Gerd",20947500,0.517,307.2,49.5,174.4,260.4,1131.9062],["S/2004 S26",26097500,0.147,148.4,193.6,172.9,328.8,1574.2535],["Eggther",19844600,0.157,130.1,111.7,165,84.5,1043.8035],["S/2004 S29",17063900,0.485,309.5,244.1,38.6,157.9,832.2736],["Beli",20703700,0.087,263.5,191.7,158.9,258.7,1112.2687],["Gunnlod",21141800,0.251,24.7,311.4,160.4,293.3,1147.7354],["Thiazzi",23577500,0.511,303.2,334.7,158.8,73.1,1351.8319],["S/2004 S34",24145800,0.279,354.5,160,168.3,292.6,1400.9299],["Alvaldi",21993800,0.238,188.1,38.3,177.4,321.8,1217.8042],["Geirrod",22259400,0.539,349.6,202.2,154.4,127.9,1240.0465],["S/2004 S7",21327600,0.511,54.9,116.9,164.8,323.8,1162.9264],["S/2004 S12",19801000,0.337,88.1,10.9,164.7,306,1040.3896],["S/2004 S13",18453700,0.265,355.4,51.9,169,217.8,936.0889],["S/2004 S17",19699000,0.162,184.5,227.6,167.9,12.5,1032.3694],["S/2004 S21",23160900,0.394,174.9,198.7,153.2,112.3,1316.1167],["S/2004 S24",23338200,0.071,338.4,122.1,37.4,354,1331.3222],["S/2004 S28",21865900,0.159,191.9,95.8,167.9,128.8,1207.1833],["S/2004 S31",17497100,0.159,253.9,261.8,48,82.5,863.9229],["S/2004 S36",23390800,0.625,213.4,132,153.3,212.7,1335.8042],["S/2004 S37",15956300,0.448,72.4,187.6,158.2,135.3,752.5465],["S/2004 S39",23192400,0.1,223.3,83.8,165.9,168.9,1318.7417],["S/2004 S40",16075600,0.297,127.5,291.4,169.2,37.9,760.9993],["S/2004 S41",18095400,0.301,232.6,343.6,165.7,43.6,908.8924],["S/2004 S42",18240700,0.158,107.2,325.2,165.7,3.9,919.8847],["S/2004 S43",18935700,0.432,234,14.5,171.1,191.9,972.8528],["S/2004 S44",19515400,0.129,176.4,292.8,167.7,39.5,1017.9146],["S/2004 S45",19693700,0.551,350.6,75.7,154,306,1031.8604],["S/2004 S46",20513800,0.249,298.1,209.2,177.2,281.1,1096.9882],["S/2004 S47",16050700,0.291,295.4,25.2,160.9,294.8,759.2201],["S/2004 S48",22137400,0.374,286.6,195,161.9,194.7,1229.8632],["S/2004 S49",22399400,0.453,199,19.2,159.8,221.2,1251.6847],["S/2004 S50",22345000,0.45,197.8,71.5,164,175.9,1247.1917],["S/2004 S51",25207100,0.201,73.4,85.1,171.2,293.7,1494.4076],["S/2004 S52",26446400,0.291,292.6,333,165.4,204.7,1605.8868],["S/2004 S53",23279800,0.24,284.3,37.3,162.6,215.7,1326.184],["S/2004 S54",11277500,0.373,108.4,69.3,48.1,80.2,447.141],["S/2004 S55",11294700,0.26,80,59.6,48.9,196.6,448.1618],["S/2004 S56",13670200,0.339,96.4,165.7,161.6,343.2,596.6938],["S/2004 S57",18150500,0.263,60.9,202.7,167.9,39.1,913.0736],["S/2004 S58",18254500,0.249,120,180.1,45.7,284.5,920.8035],["S/2004 S59",19170700,0.262,222.1,282.6,167.3,125.2,991.1819],["S/2004 S60",19517000,0.28,264.3,357.6,173.8,321.7,1018.1285],["S/2004 S61",20986900,0.466,40.4,175.6,168.4,176.4,1135.0646],["S/2005 S4",11324500,0.315,107.1,247.1,48,169.4,449.925],["S/2005 S5",21364900,0.588,284.6,9.9,169.5,84.7,1165.9562],["S/2005 S6",18107300,0.084,77.4,163.4,47.7,166.5,909.5785],["S/2005 S7",18502500,0.565,132.7,181.1,34.6,269.8,939.7451],["S/2006 S1",18746300,0.105,159.7,86.3,156.1,333.6,958.3236],["S/2006 S3",21353100,0.432,191.6,125.3,156.1,213.3,1165.0194],["S/2006 S9",14406700,0.249,341.9,65.2,173,36,645.5771],["S/2006 S10",18979900,0.151,79.7,173.5,161.6,350.8,976.3438],["S/2006 S11",19711900,0.143,159.9,353.1,174.1,254.4,1033.3521],["S/2006 S12",19570300,0.542,78.1,249.6,38.6,155.1,1022.2868],["S/2006 S13",19953300,0.313,254.7,248.5,162,44.4,1052.316],["S/2006 S14",21062300,0.06,136.1,264.7,166.7,274.4,1141.2708],["S/2006 S15",21799600,0.117,224.8,313.6,161.1,12.2,1201.6924],["S/2006 S16",21721200,0.204,282.9,62.5,164.1,165.4,1195.1285],["S/2006 S17",22384200,0.425,149.4,206.6,168.7,274.1,1250.4639],["S/2006 S18",22760600,0.131,62.5,14.5,169.5,47.6,1282.0917],["S/2006 S19",23800500,0.467,19.2,195.9,175.5,281.1,1371.0201],["S/2006 S20",13193700,0.206,77.4,153.1,173.1,60.9,565.7889],["S/2006 S21",14976500,0.204,157.4,40.7,169.8,328.3,684.2764],["S/2006 S22",15109500,0.246,71.7,254.1,172,231.1,693.4146],["S/2006 S23",18269700,0.19,72.5,309.9,43.8,257.1,921.8632],["S/2006 S24",18210700,0.352,39.8,10.3,165.9,204.8,917.559],["S/2006 S25",18572400,0.303,130.1,348.5,158.8,277.4,945.0681],["S/2006 S26",18619300,0.248,2.5,201,171.9,147.8,948.6722],["S/2006 S27",19205700,0.14,91.6,6.1,170.5,3.7,993.7889],["S/2006 S28",21955100,0.21,242.2,98.4,172.9,152.8,1214.5257],["S/2006 S29",25212100,0.239,301.4,101.5,156.2,82.4,1494.7833],["S/2007 S2",15939100,0.232,46.4,10,174,107.3,751.3306],["S/2007 S3",19614400,0.15,323.1,304.5,173.8,99.3,1025.6986],["S/2007 S5",15835600,0.104,44.4,23.2,158.4,128.9,744.0056],["S/2007 S6",18545000,0.168,19.2,347.8,166.5,324.1,942.9785],["S/2007 S7",15931600,0.217,149.6,63.4,169.3,3.8,750.7958],["S/2007 S8",17048900,0.49,258.7,6.3,36.2,202.2,831.2111],["S/2007 S9",20174600,0.36,125.3,240.3,159.3,269.4,1069.8069],["S/2007 S10",11364900,0.367,94.2,23.6,45.8,287.1,452.3576],["S/2007 S11",17434400,0.499,348.9,233.9,35.5,53.9,859.5264],["S/2009 S1",116914,0,0,0,0,0,0.472],["S/2009 S2",117061,0,0,293.4,0,0,0.473026],["S/2019 S1",11245400,0.383,86.6,36.5,49.5,185.6,445.1701],["S/2019 S2",16560300,0.279,103.2,185.1,173.3,95.3,795.6722],["S/2019 S3",17077400,0.248,129.2,150.3,166.9,243.9,833.1917],["S/2019 S4",17951900,0.408,247,217.8,170.1,301.4,898.0889],["S/2019 S5",19090100,0.216,321.5,59.4,158.8,271.1,984.8722],["S/2019 S6",18205600,0.12,286.9,185.7,46.4,154.2,917.1056],["S/2019 S7",20185100,0.233,6.3,336,174.2,226.6,1070.8007],["S/2019 S8",20287400,0.311,144.6,31.8,172.8,168.6,1078.8604],["S/2019 S9",20359700,0.433,316.4,244.7,159.5,114.2,1084.6194],["S/2019 S10",20700300,0.248,352.9,149.5,163.9,274.7,1111.9924],["S/2019 S11",20664200,0.513,28.2,190.5,144.6,327.6,1109.1097],["S/2019 S12",20895000,0.476,240.2,221.1,167.1,324.7,1127.5993],["S/2019 S13",20964500,0.318,219.8,138.5,177.3,302.5,1133.2653],["S/2019 S14",17852800,0.172,303.2,240.9,46.2,149.6,890.5868],["S/2019 S15",21191100,0.257,17.9,302.9,157.8,22,1151.6611],["S/2019 S16",23265200,0.25,280.6,351.8,162,206.7,1324.9458],["S/2019 S17",22722700,0.546,317,40.5,155.5,125.3,1278.9618],["S/2019 S18",23139500,0.509,304.5,340.4,154.6,230.6,1314.2674],["S/2019 S19",23044400,0.458,305.8,335.8,151.8,248.3,1306.1604],["S/2019 S20",23677900,0.354,198.6,281.1,156,176.6,1360.4674],["S/2019 S21",26439500,0.155,16.7,346.4,171.9,342.8,1605.2799],["S/2019 S22",11305100,0.369,100.5,223,47.3,21.1,448.775],["S/2019 S23",11310200,0.255,81.5,1,48.7,356.3,449.0806],["S/2019 S24",11360500,0.345,74.7,79.3,46.7,205.3,452.0743],["S/2019 S25",11329400,0.271,73.9,358.9,48.1,213.7,450.2181],["S/2019 S26",11390900,0.365,111.3,164.1,48.1,119.7,453.8882],["S/2019 S27",16267000,0.42,97.2,152.1,162.1,115.1,774.6333],["S/2019 S28",17496000,0.199,95.6,307.9,158.4,268.3,864.0938],["S/2019 S29",17353900,0.441,332.7,133.8,37.7,306.9,853.6229],["S/2019 S30",17709900,0.107,5.3,187.8,168.3,356.8,879.9708],["S/2019 S31",17739100,0.488,37.8,35.2,39.8,173.7,882.241],["S/2019 S32",17960500,0.276,281.4,20.1,46.2,218.1,898.7083],["S/2019 S33",18696100,0.289,46.9,245.6,170.4,186.4,954.534],["S/2019 S34",18446800,0.536,226.7,78.5,37.6,169.4,935.4472],["S/2019 S35",18557800,0.577,181.1,259,157.3,63.3,943.9993],["S/2019 S36",19903200,0.161,278.1,145.8,166.9,353.4,1048.4188],["S/2019 S37",19996900,0.404,355.3,135.8,149.9,273.4,1055.7771],["S/2019 S38",21998400,0.399,303.7,138.3,163,216.6,1218.2743],["S/2019 S39",23784500,0.098,327,92.5,174.5,273.1,1369.6437],["S/2019 S40",24087800,0.088,242.4,347.6,161.8,44.4,1395.8771],["S/2019 S41",24493600,0.257,40,320.7,157.1,11.4,1431.2979],["S/2019 S42",24111600,0.121,84.5,351.4,163.2,318.2,1397.975],["S/2019 S43",26664100,0.277,108.2,306.2,165.3,116,1625.9],["S/2019 S44",26796900,0.512,332.7,330.6,172.6,223,1638.1104],["S/2020 S1",11338600,0.337,73.2,2.1,48.2,161.7,450.7722],["S/2020 S2",17869000,0.152,130.7,19.2,170.7,96.2,891.8576],["S/2020 S3",18056800,0.142,317.6,135.8,46,216.8,905.841],["S/2020 S4",18236400,0.496,157.7,178.7,40.1,67.8,919.5174],["S/2020 S5",18391000,0.22,285.7,232,48.2,214.9,931.1889],["S/2020 S6",21253300,0.48,27.9,271.2,166.9,7,1156.8111],["S/2020 S7",17394000,0.5,298.8,215.8,161.4,175.7,856.534],["S/2020 S8",21967200,0.252,45,181.2,161.8,41.8,1215.6063],["S/2020 S9",25408700,0.531,171,46.4,161.4,15,1512.384],["S/2020 S10",25315300,0.296,213.5,158.8,165.6,243.6,1503.9681],["S/2020 S11",11295600,0.372,110.4,95.9,48.2,94.2,448.2111],["S/2020 S12",11314500,0.26,81.2,350.8,50.8,70.5,449.3271],["S/2020 S13",11415600,0.373,96.4,230.4,48,41.6,455.3875],["S/2020 S14",16186200,0.313,54.7,209.3,161.7,355.4,768.8625],["S/2020 S15",16729200,0.462,275.8,141.7,37.1,338.2,807.8243],["S/2020 S16",16963400,0.405,73.1,185.2,167.3,268.6,824.9229],["S/2020 S17",17094200,0.378,287.2,359,148.9,210.9,834.4472],["S/2020 S18",17777900,0.18,165.9,218.7,168.9,204,885.1153],["S/2020 S19",17726700,0.159,65.5,80.4,48.1,56.1,881.0431],["S/2020 S20",17997300,0.133,230.5,330,169.8,92.9,901.525],["S/2020 S21",18862100,0.307,188,95.5,169.9,328.3,967.2604],["S/2020 S22",19443000,0.059,38.4,128.8,161.3,271.4,1012.241],["S/2020 S23",19801500,0.089,61.5,65.1,165,153.6,1040.3757],["S/2020 S24",20618300,0.23,114.8,301.4,159.6,42.2,1105.4083],["S/2020 S25",20763700,0.316,329,318.1,171.8,242.2,1117.0889],["S/2020 S26",21264400,0.273,143,141.3,163.2,252.9,1157.766],["S/2020 S27",21802300,0.255,314.6,32,145.3,324.5,1202.016],["S/2020 S28",21993700,0.474,226.7,2.2,160.1,60.9,1217.8104],["S/2020 S29",22301400,0.047,298.7,115.9,169.1,255.9,1243.4493],["S/2020 S30",21790700,0.601,352.3,60.3,154.2,132.1,1201.0187],["S/2020 S31",22457300,0.238,196.2,0.1,163.8,148.1,1256.5035],["S/2020 S32",21884100,0.502,198.2,88.9,169.1,351.6,1208.8486],["S/2020 S33",22922500,0.555,4.3,165.2,162.8,161.7,1295.85],["S/2020 S34",22435600,0.154,162.8,116.4,160.6,7.7,1254.6069],["S/2020 S35",23030300,0.225,19.8,98,174.9,344.7,1304.9653],["S/2020 S36",22806200,0.336,139.7,216.1,168.8,26.9,1286.0292],["S/2020 S37",23751800,0.344,211.7,182.3,174.8,25.1,1366.8215],["S/2020 S38",23583900,0.513,246.3,99.4,159.7,284,1352.4347],["S/2020 S39",24262400,0.305,28.9,165.2,160.1,318.8,1411.1451],["S/2020 S40",23785900,0.412,99.4,64,167.3,250.5,1369.7562],["S/2020 S41",25876400,0.402,224.9,63.1,160.2,28.3,1554.3993],["S/2020 S42",25329400,0.506,59.1,278.4,157.5,15.4,1505.3118],["S/2020 S43",26657400,0.203,257,252.6,164.6,68.7,1625.2931],["S/2020 S44",27259400,0.199,283.8,318,168.5,28,1680.641],["S/2020 S45",23507700,0.199,195.7,190.2,172.8,183.1,1345.7917],["S/2020 S46",18892100,0.207,331.2,16,167.3,323.4,969.5965],["S/2020 S47",21397400,0.564,5.4,283.9,146.1,351.6,1168.5778],["S/2020 S48",11355100,0.373,114.9,21.9,45.9,253.5,451.7528],["S/2020 S49",11305900,0.373,98.2,313.4,48,121.9,448.8382],["S/2023 S1",11205400,0.386,296.8,263.4,48.8,159.6,442.8632],["S/2023 S2",11309900,0.339,117.3,257.2,45.7,253.8,449.0535],["S/2023 S3",17646400,0.178,264,272.6,46.9,93.7,875.0007],["S/2023 S4",17764600,0.276,9.5,123.9,170,264.4,884.1111],["S/2023 S5",25583500,0.599,94.9,334.2,168.8,235,1528.0368],["S/2023 S6",11953100,0.336,103.7,133.4,47.4,54.4,487.909],["S/2023 S7",12133700,0.284,102.5,102.3,44.7,289.7,499.0097],["S/2023 S8",14018800,0.122,278.8,149.6,166.9,240.1,619.691],["S/2023 S9",13167500,0.141,209.8,285.2,172.2,324.8,564.1139],["S/2023 S10",15500200,0.302,124.7,70.9,163,308.1,720.4931],["S/2023 S11",14046100,0.3,76.1,334.2,170.9,193,621.4931],["S/2023 S12",15805900,0.601,182.5,339.7,168.8,301,741.9167],["S/2023 S13",15193000,0.179,107.5,173.9,168.5,134.2,699.1799],["S/2023 S14",16853000,0.497,351.4,62.7,171.6,291.7,816.8618],["S/2023 S15",18241300,0.549,123.2,159.7,161.9,276.6,919.9347],["S/2023 S16",17005300,0.27,116.9,80,162.6,270.6,827.9111],["S/2023 S17",17385300,0.498,246.7,128.1,35.9,240.7,855.9354],["S/2023 S18",17381700,0.448,280,169.7,36.7,78.1,855.6535],["S/2023 S19",17590300,0.092,205.4,325.5,48.2,50.1,870.9229],["S/2023 S20",17261000,0.442,322.1,200.6,136.5,112.7,846.7653],["S/2023 S21",17755400,0.077,341.9,38.7,157.3,124.2,883.3083],["S/2023 S22",18577500,0.182,266.5,4.2,47.5,121.8,945.3701],["S/2023 S23",18783700,0.35,91.2,81.8,164.8,187,961.2236],["S/2023 S24",18351800,0.374,319.7,54.4,169.7,1.4,928.2451],["S/2023 S25",19136600,0.281,293.8,186.2,166.4,216.6,988.5278],["S/2023 S26",19894300,0.306,108.2,132.2,163.9,147.4,1047.7618],["S/2023 S27",19820100,0.652,117,91.2,151.1,306.6,1041.8521],["S/2023 S28",19881000,0.575,2.3,189.6,168.7,59.6,1046.5556],["S/2023 S29",20042400,0.141,47,162.8,172.2,227.4,1059.4208],["S/2023 S30",18238300,0.493,191.3,2.7,142.4,250,919.7139],["S/2023 S31",20729200,0.182,240.9,308.7,163,261.1,1114.2889],["S/2023 S32",20454400,0.037,90.3,30,169.8,195.2,1092.2417],["S/2023 S33",21621900,0.665,258.6,49.1,155.8,209.3,1187.0667],["S/2023 S34",20803900,0.57,275.5,293.6,168.4,303,1120.3833],["S/2023 S35",22269700,0.151,165.5,92.9,168.5,340.9,1240.7618],["S/2023 S36",22230600,0.359,157,312.2,166.3,325.1,1237.6104],["S/2023 S37",19889800,0.215,241.2,244.7,172.3,63.4,1047.3903],["S/2023 S38",12823500,0.909,241.2,244.7,149.2,63.4,546.3146],["S/2023 S39",20824500,0.124,351.9,345.1,164.8,118.3,1121.9938],["S/2023 S40",21065100,0.342,334.7,3.6,169.6,271.4,1141.4813],["S/2023 S41",21286400,0.279,323,29.1,172.1,7.2,1159.516],["S/2023 S42",21837000,0.059,33.2,315.9,166.7,355.1,1204.8146],["S/2023 S43",22563900,0.264,218,92.7,170.3,247.3,1265.5667],["S/2023 S44",19292400,0.434,166.3,232.9,167.4,179.9,1000.4722],["S/2023 S45",23438400,0.633,334.1,336.8,157.4,102.2,1339.8472],["S/2023 S46",24708900,0.336,100.4,230,143.2,306.8,1450.2715],["S/2023 S47",25102300,0.101,257.3,97.5,162.5,208.4,1485.0417],["S/2023 S48",20029200,0.022,108.2,315.6,169.7,338.7,1058.3493],["S/2023 S49",21766500,0.026,110.7,82.5,171.7,193.8,1198.9896],["S/2023 S50",11656500,0.263,326.3,79.8,166.1,29,469.8201],["S/2023 S51",23431500,0.191,303.4,310.9,163.3,213.5,1339.2104],["S/2023 S52",22528000,0.124,88.7,267.3,146.2,42.8,1262.3438],["S/2023 S53",17181100,0.103,55,179,171.2,314.6,840.8181],["S/2023 S54",17485100,0.48,60.4,48.2,37.8,120.8,863.3486],["S/2023 S55",16875100,0.491,60.8,68.8,35.9,191.1,818.5125],["S/2023 S56",11287500,0.358,89.8,341.9,45.4,271,447.7458],["S/2023 S57",20536100,0.245,183.5,318,168,86.3,1098.8285],["S/2023 S58",17206000,0.093,70.6,175.6,169.6,119.3,842.6812],["S/2023 S59",20064000,0.467,10.5,66.5,169.5,337.9,1061.041],["S/2023 S60",17493700,0.206,258.1,93.9,170.7,81.3,863.9632],["S/2023 S61",18067700,0.557,37.7,75.3,158,303.7,906.8486],["S/2023 S62",14025900,0.467,206.6,241.3,155.6,355.8,620.1486],["S/2023 S63",18482600,0.266,299.9,225.6,165,101.8,938.2549]],"Uranus":[["Ariel",190929,0.001,9.6,193.5,0,0,2.520379],["Umbriel",265986,0.004,183.4,253,0.1,174.8,4.144177],["Titania",436298,0.002,184,68.1,0.1,29.5,8.705869],["Oberon",583511,0.002,132.2,143.6,0.1,76.8,13.463237],["Miranda",129846,0.001,154.8,73,4.4,100.9,1.413479],["Cordelia",49755,0,0,287.4,0.2,1.1,0.3347],["Ophelia",53765,0.011,19.3,213.4,0.2,151.6,0.3764],["Bianca",59170,0.006,328,109.1,2.3,272.5,0.4347],["Cressida",61770,0.004,87.9,0.5,1.8,308.2,0.4639],["Desdemona",62663,0.007,137,230,3.1,283.9,0.4736],["Juliet",64362,0.006,274.9,319.8,3,141,0.4931],["Portia",66101,0.004,31.6,310.1,2.7,146.7,0.5132],["Rosalind",69930,0.003,231.8,287.7,1.7,330,0.5583],["Belinda",75258,0.002,58.6,226.4,1.4,96.2,0.6236],["Puck",86007,0.009,337,264.1,1.1,111.2,0.7618],["Caliban",7167000,0.2,349.7,241.2,141.4,174.9,580],["Sycorax",12193200,0.52,25.4,332.1,157,267.1,1286],["Prospero",16221000,0.441,180.4,197.6,149.4,324.5,1974],["Setebos",17519800,0.579,356.1,148,153.9,244.7,2215],["Stephano",7951400,0.235,17.1,164.4,143.6,193.3,677],["Trinculo",8502600,0.22,162.2,55.6,167.1,196.5,749],["Francisco",4275700,0.144,137.6,288.4,146.8,101.9,267],["Margaret",14425000,0.642,90.7,115.9,60.5,0.9,1655],["Ferdinand",20421400,0.395,166.9,172.3,169.2,223.9,2788],["Perdita",76418,0.005,296.9,168,1.6,270.4,0.6382],["Mab",97737,0.006,318.6,250.8,1.8,307.8,0.9229],["Cupid",74396,0.007,168,3.3,2,31.1,0.6125],["S/2025 U1",57844,0.039,313.9,275.6,4,70.8,0.4201],["S/2023 U1",7976600,0.25,158.7,101.8,143.9,260.2,681]],"Neptune":[["Triton",354800,0,0,63,157.3,177.7,5.8792],["Nereid",5513900,0.751,296.8,318.5,5.1,319.5,360.133039],["Naiad",48300,0.001,144.5,6.1,4.7,38.7,0.2951],["Thalassa",50100,0.001,223.6,3,0.2,124.7,0.3118],["Despina",52600,0.001,182.1,354.1,0,0,0.3347],["Galatea",62000,0.001,113.9,12,0,0,0.4292],["Larissa",73600,0.001,222,215.1,0.2,317.4,0.5549],["Proteus",117700,0.001,357.2,297.4,0.6,355.5,1.1229],["Halimede",16590500,0.521,157.9,135.8,119.6,198.5,1879],["Psamathe",47646600,0.413,148.2,183.2,127.8,302.9,9149],["Sao",22239900,0.296,93.5,178.5,50.2,41.8,2919],["Laomedeia",23499900,0.419,146.2,248.1,36.9,57.6,3168],["Neso",49897800,0.455,89.8,13.8,128.4,55.4,9805],["Hippocamp",105300,0.001,323.3,322.3,0.3,4,0.9507],["S/2002 N5",23414700,0.433,59.1,303.2,46.3,258.3,3151],["S/2021 N1",50700200,0.503,90.4,237.1,135.2,258.9,10043]],"Pluto":[["Charon",19600,0,0,304.1,0,0,6.387222],["Nix",49300,0.015,31.4,338.2,0,0,24.85],["Hydra",65200,0.009,139.3,335,0.3,114.3,38.2],["Kerberos",58300,0.01,32.1,276.1,0.4,314.3,32.17],["Styx",43200,0.025,322.5,358.1,0,0,20.16]],"Haumea":[["Hiʻiaka",49880,0.0513,0,80,2,0,49.44],["Namaka",25657,0.249,0,230,13,0,18.27]],"Eris":[["Dysnomia",37460,0.0,0,60,0,0,15.78586]],"Makemake":[["MK 2",21000,0,0,25,0,0,null]]};
  const deg=Math.PI/180;
  const areaMenu=document.querySelector('#sky-area'), parentMenu=document.querySelector('#sky-parent');
  const objectMenu=document.querySelector('#sky-object'), nav=document.querySelector('#sky-nav');
  const skySource=document.querySelector('#sky-source'), picked=document.querySelector('#picked');
  const sources={
    andromeda:'https://science.nasa.gov/photojournal/our-neighbor-andromeda/',
    oort:'https://science.nasa.gov/solar-system/oort-cloud/facts/',
    companions:'https://www.johnstonsarchive.net/astro/astmoontable.html',
    moons:'https://ssd.jpl.nasa.gov/sats/elem/', belt:'https://science.nasa.gov/solar-system/asteroids/',
    comets:'https://ssd.jpl.nasa.gov/sb/elem_tables.html',centauri:'https://observatoiredeparis.psl.eu/proxima-bound-to-alpha.html',
    voyagers:'https://ssd.jpl.nasa.gov/horizons/'
  };
  const outerSources={Haumea:'https://academic.oup.com/mnras/article/496/2/2085/5858006',Eris:'https://doi.org/10.3847/1538-3881/aad9f2',Makemake:'https://science.nasa.gov/asset/hubble/makemake-and-its-moon/'};
  const snapshotSource='https://neoprogrammics.com/archive/Voyagers-1-and-2-Ephemerides/Voyagers-1-and-2-Current-Status/';
  // Archived geocentric directions and ranges converted to approximate Sun-centred J2000 ecliptic AU.
  let fleet={date:'2026-11-23',vectors:[[-31.3309,-137.4500,99.2917],[40.7110,-105.4828,-90.0577]],archived:true};
  let nextFleetCheck=0;
  // The orbital elements set the shape. Phases and time are illustrative in the animated views.
  const minorBodies=[
    ['Ceres',2.765,.079,72.59,113.4,10.59,80.39,4.60,'#c9c3b2'],
    ['Vesta',2.362,.089,151.2,222,7.14,103.8,3.63,'#e4d7c4'],
    ['Pallas',2.772,.231,310.15,96.15,34.84,173.13,4.61,'#a6beca'],
    ['Hygiea',3.151,.107,312.42,311,3.83,283.12,5.59,'#aeb9bd'],
    ['Juno',2.670,.255,248.11,32.10,12.98,169.91,4.36,'#d5ad94']
  ];
  const comets=[
    ['1P/Halley',.585978/(1-.967143),.967143,111.33,3,162.26,58.42,75.3,'#abe6e6'],
    ['2P/Encke',.335869/(1-.848332),.848332,186.55,19,11.78,334.57,3.30,'#b6d9fb'],
    ['67P/Churyumov-Gerasimenko',3.45594,.64969,22.14,75,3.87,36.33,6.42,'#d7edd0']
  ];
  const voyagerNames=['Voyager 1','Voyager 2'],alphaNames=['Alpha Centauri A','Alpha Centauri B','Proxima Centauri'];
  let area='solar',host='Earth',selected='',chartHits=[];
  const fieldRocks=Array.from({length:760},()=>{
    const r=2.15+random()*1.15, angle=random()*tau;
    return {r,angle,height:(random()-.5)*(random()+.15)*.22,size:.34+random()**3*.9,
      color:['#8a8174','#9b9ba2','#777d85','#b3a698'][Math.floor(random()*4)]};
  });
  const hostIndex=Object.fromEntries(planets.map((p,i)=>[p[0],i]));
  const hostColors={Pluto:'#ba9b87',Eris:'#d2dce1',Haumea:'#b6bdc3',Makemake:'#b59378'};
  const fmt=new Intl.NumberFormat('en',{maximumFractionDigits:3});
  function fillOptions(menu,entries){
    menu.replaceChildren(...entries.map(name=>new Option(name,name)));
  }
  fillOptions(parentMenu,Object.keys(satellites));
  const companions={"(22) Kalliope":[0,[["Linus","1098.6","3.595606"]]],"(31) Euphrosyne":[1,[["Unnamed companion","673.7","1.2093"]]],"(41) Daphne":[0,[["Peneius","461.3","1.1374464"]]],"(44) Nysa":[2,[["Unnamed companion","~180","~1.0"]]],"(45) Eugenia":[1,[["Petit-Prince","1164.42","4.716"],["S/2004 (45) 1","610.59","1.793"]]],"(87) Sylvia":[0,[["Romulus","1351.35","3.654"],["Remus","701.64","1.373"]]],"(90) Antiope":[1,[["S/2000 (90) 1","171","0.6877"]]],"(93) Minerva":[0,[["Aegis","623.5","2.406"],["Gorgoneion","375","1.1147"]]],"(107) Camilla":[2,[["S/2001 (107) 1","1248","3.712"],["S/2016 (107) 1","643.8","1.376"]]],"(121) Hermione":[1,[["S/2002 (121) 1","747","2.563"]]],"(130) Elektra":[1,[["S/2003 (130) 1","1328","5.30032"],["S/2014 (130) 1","496.8","1.2127"],["S/2014 (130) 2","608","1.6421"]]],"(216) Kleopatra":[0,[["Alexhelios","678","2.32"],["Cleoselene","454","1.24"]]],"(243) Ida":[0,[["Dactyl","108","1.54"]]],"(283) Emma":[1,[["S/2003 (283) 1","581","3.353"]]],"(317) Roxane":[0,[["Olympias","245","11.9440"]]],"(379) Huenna":[1,[["S/2003 (379) 1","3487.9","80.216"]]],"(617) Patroclus":[0,[["Menoetius","688.4","4.28270"]]],"(624) Hektor":[0,[["Skamandrios","957.5","2.965079"]]],"(702) Alauda":[0,[["Pichi unem","1227","4.914"]]],"(720) Bohlinia":[3,[["Unnamed companion","73","0.7258"]]],"(761) Brendelia":[3,[["Unnamed companion","72","2.3783"]]],"(762) Pulcova":[1,[["Unnamed companion","703","4.438"]]],"(809) Lundia":[3,[["Unnamed companion","15.8","0.6424"]]],"(854) Frostia":[2,[["Unnamed companion","7.8","1.572"]]],"(939) Isberga":[3,[["Unnamed companion","33.0","1.109600"]]],"(1016) Anitra":[3,[["Unnamed companion","?","?"]]],"(1045) Michela":[3,[["Unnamed companion","~25","~2.2"]]],"(1052) Belgica":[3,[["Unnamed companion","~34","1.969"]]],"(1089) Tama":[2,[["Unnamed companion","20.7","0.6852"]]],"(1139) Atami":[2,[["Unnamed companion",">15","1.144"]]],"(1169) Alwine":[3,[["Unnamed companion","~12","0.55867"]]],"(1313) Berna":[2,[["Unnamed companion","11.8","1.061"]]],"(1338) Duponta":[2,[["Unnamed companion","~14","0.7321"]]],"(1344) Caubeta":[2,[["Unnamed companion","~18","1.7667"]]],"(1453) Fennia":[2,[["Unnamed companion","~15","0.9579"]]],"(1480) Aunus":[3,[["Unnamed companion","~12","0.8214"]]],"(1509) Esclangona":[2,[["S/2003 (1509) 1","~140","~23"]]],"(1526) Mikkeli":[3,[["Unnamed companion","~8.8","0.6658"]]],"(1626) Sadeya":[2,[["Unnamed companion","~54","2.138"]]],"(1656) Suomi":[3,[["Unnamed companion","~30","2.413"]]],"(1717) Arlon":[3,[["Unnamed companion","~54","4.88"]]],"(1727) Mette":[3,[["Unnamed companion","~11","0.8746"]]],"(1757) Porvoo":[3,[["Unnamed companion","~28","~0.93"]]],"(1770) Schlesinger":[3,[["Unnamed companion","~42","2.394"]]],"(1798) Watts":[3,[["Unnamed companion","~15","1.123"]]],"(1803) Zwicky":[3,[["Unnamed companion","~24","1.1858"]]],"(1830) Pogson":[2,[["Unnamed companion","~18","1.010242"]]],"(1862) Apollo":[2,[["Unnamed companion","3.75","1.14"]]],"(1866) Sisyphus":[3,[["Unnamed companion","~20","1.132"]]],"(1879) Broederstroom":[3,[["Unnamed companion","~25","1.993"]]],"(1934) Jeffers":[2,[["Unnamed companion","~27","1.4396"]]],"(1967) Menzel":[3,[["Unnamed companion","~43","2.63"]]],"(1990) Pilcher":[3,[["Unnamed companion","~12","0.71442"]]],"(2006) Polonskaya":[2,[["Unnamed companion","~8.5","0.7979"]]],"(2019) van Albada":[3,[["Unnamed companion","~14","0.74925"]]],"(2037) Tripaxeptalis":[3,[["Unnamed companion","~14","1.0938"]]],"(2044) Wirt":[2,[["Unnamed companion","~12","0.7904"]]],"(2047) Smetana":[3,[["Unnamed companion","~6.3","0.9346"]]],"(2070) Humason":[3,[["Unnamed companion","~17","2.229"]]],"(2080) Jihlava":[3,[["Unnamed companion","~12.87","1.0762"]]],"(2121) Sevastopol":[2,[["Unnamed companion","~26","1.546"]]],"(2131) Mayall":[2,[["Unnamed companion","~18","0.9783"]]],"(2150) Nyctimene":[3,[["Unnamed companion","~18","1.584"]]],"(2171) Kiev":[3,[["Unnamed companion","~17","0.9567"]]],"(2178) Kazakhstania":[3,[["Unnamed companion","~7.7","0.77100"]]],"(2242) Balaton":[3,[["Unnamed companion","~8.7","0.5400"]]],"(2280) Kunikov":[3,[["Unnamed companion","~11","0.89496"]]],"(2337) Boubin":[3,[["Unnamed companion","~13","0.6704"]]],"(2343) Siding Spring":[3,[["Unnamed companion","~7.0","0.49121"]]],"(2449) Kenos":[3,[["Unnamed companion","~5.2","0.6604"]]],"(2478) Tokai":[2,[["Unnamed companion","~21","1.079"]]],"(2486) Metsahovi":[2,[["Unnamed companion","~67","7.192"]]],"(2491) Tvashtri":[3,[["Unnamed companion","~7.5","1.1130"]]],"(2500) Alascattalo":[3,[["Unnamed companion","~57","7.046"]]],"(2516) Roman":[3,[["Unnamed companion","~7.3","0.6758"]]],"(2535) Hameenlinna":[2,[["Unnamed companion","~19","0.8846"]]],"(2577) Litva":[2,[["Unnamed companion 1","~12","1.495"],["S/2012 (2577) 1","378","214"]]],"(2602) Moore":[3,[["Unnamed companion","~22","1.14396"]]],"(2607) Yakutia":[3,[["Unnamed companion","~7.9","0.7004"]]],"(2623) Zech":[3,[["Unnamed companion","~48","4.883"]]],"(2635) Huggins":[3,[["Unnamed companion","~17","0.8158"]]],"(2680) Mateo":[3,[["Unnamed companion","23","2.217"]]],"(2691) Sersic":[2,[["Unnamed companion","~12","1.117"]]],"(2754) Efimov":[2,[["Unnamed companion","~9.8","0.6152"]]],"(2815) Soma":[2,[["Unnamed companion","~13","0.7465"]]],"(2825) Crosby":[2,[["Unnamed companion","~7.8","0.5979"]]],"(2847) Parvati":[3,[["Unnamed companion","~15","0.9902"]]],"(2860) Pasacentennium":[3,[["Unnamed companion","~41","4.99"]]],"(2871) Schober":[3,[["Unnamed companion","~21","1.7696"]]],"(2873) Binzel":[3,[["Unnamed companion","~21","1.8575"]]],"(2881) Meiden":[3,[["Unnamed companion","~12","0.8508"]]],"(2883) Barabashov":[3,[["Unnamed companion","~16","1.7967"]]],"(2966) Korsunia":[3,[["Unnamed companion","~10","0.73004"]]],"(3034) Climenhaga":[3,[["Unnamed companion","~18","0.7898"]]],"(3073) Kursk":[2,[["Unnamed companion","~22","1.873"]]],"(3076) Garber":[3,[["Unnamed companion","~10","0.9229"]]],"(3122) Florence":[2,[["Unnamed companion 1","4.6","0.3"],["Unnamed companion 2","9.3","1.02"]]],"(3169) Ostro":[3,[["Unnamed companion","5.2","0.2712"]]],"(3187) Dalian":[3,[["Unnamed companion","~11","0.7275"]]],"(3220) Murayama":[2,[["Unnamed companion","~13","1.114"]]],"(3221) Changshi":[3,[["Unnamed companion","~48","~6.0"]]],"(3255) Tholen":[3,[["Unnamed companion","13","1.848"]]],"(3309) Brorfelde":[2,[["Unnamed companion","~9.0","0.77"]]],"(3336) Grygar":[3,[["Unnamed companion","6.2","0.64521"]]],"(3378) Susanvictoria":[2,[["Unnamed companion","~11","0.7138"]]],"(3390) Demanet":[3,[["Unnamed companion","~14","1.5475"]]],"(3433) Fehrenbach":[2,[["Unnamed companion","~14","0.8194"]]],"(3523) Arina":[3,[["Unnamed companion","~22","1.2192"]]],"(3533) Toyota":[3,[["Unnamed companion","~13","0.6696?"]]],"(3548) Eurybates":[0,[["Queta","2321.2","82.47"]]],"(3619) Nash":[3,[["Unnamed companion","~9","~1.0"]]],"(3643) Tienchanglin":[3,[["Unnamed companion","~24","1.1808"]]],"(3657) Ermolova":[3,[["Unnamed companion","~9.4","0.5225"]]],"(3658) Feldman":[3,[["Unnamed companion","~29","4.633"]]],"(3669) Vertinskij":[3,[["Unnamed companion","~12","0.8533"]]],"(3671) Dionysus":[2,[["S/1997 (3671) 1","3.4","1.156"]]],"(3673) Levy":[2,[["Unnamed companion","~13","0.9"]]],"(3703) Volkonskaya":[3,[["Unnamed companion","~7.8","1"]]],"(3749) Balam":[2,[["S/2002 (3749) 1","289","61"],["Unnamed companion 2","20","1.391"]]],"(3782) Celle":[3,[["Unnamed companion","18","1.524"]]],"(3792) Preston":[3,[["Unnamed companion","~11","0.992"]]],"(3841) Dicicco":[3,[["Unnamed companion","~12","0.9012"]]],"(3865) Lindbloom":[3,[["Unnamed companion","~17","1.08400"]]],"(3868) Mendoza":[2,[["Unnamed companion","~20","1.016"]]],"(3873) Roddy":[3,[["Unnamed companion","~14","0.8017"]]],"(3905) Doppler":[3,[["Unnamed companion","~26","2.117"]]],"(3912) Troja":[3,[["Unnamed companion","~10","0.72379"]]],"(3918) Brel":[3,[["Unnamed companion","~11","0.6940"]]],"(3927) Feliciaplatt":[2,[["Unnamed companion","~5.6","~0.4"]]],"(3951) Zichichi":[2,[["Unnamed companion","~16","1.15"]]],"(3959) Irwin":[3,[["Unnamed companion","~6.6","0.6517"]]],"(3969) Rossi":[3,[["Unnamed companion","~7.2","0.8069"]]],"(3982) Kastel'":[2,[["Unnamed companion","?","?"]]],"(4029) Bridges":[2,[["Unnamed companion","~13","0.6796"]]],"(4030) Archenhold":[3,[["Unnamed companion","~11","0.66558"]]],"(4081) Tippett":[3,[["Unnamed companion","~15","0.7840"]]],"(4092) Tyr":[3,[["Unnamed companion","~13","0.670313"]]],"(4272) Entsuji":[3,[["Unnamed companion","~13","0.6644"]]],"(4288) Tokyotech":[3,[["Unnamed companion","~30","1.2615"]]],"(4296) Van Woerkom":[3,[["Unnamed companion","~17","1.093"]]],"(4337) Arecibo":[2,[["Unnamed companion","49.9","~0.84"]]],"(4350) Shibecha":[3,[["Unnamed companion","~25","1.0413"]]],"(4362) Carlisle":[3,[["Unnamed companion","~17","1.804"]]],"(4370) Dickens":[3,[["Unnamed companion","~6.6","0.7508"]]],"(4373) Crespo":[3,[["Unnamed companion","~14","1.348"]]],"(4383) Suruga":[3,[["Unnamed companion","~11","0.6828"]]],"(4411) Kochibunkyo":[3,[["Unnamed companion","~6.0","0.4994"]]],"(4435) Holt":[3,[["Unnamed companion","~16","1.777"]]],"(4440) Tchantches":[3,[["Unnamed companion","~3.8","0.7788"]]],"(4468) Pogrebetskij":[3,[["Unnamed companion","~21","~3.1"]]],"(4492) Debussy":[2,[["Unnamed companion","~31","1.109"]]],"(4494) Marimo":[3,[["Unnamed companion","~13","1.0304"]]],"(4514) Vilen":[3,[["Unnamed companion","~11","0.7021"]]],"(4528) Berg":[3,[["Unnamed companion","~26","1.4592"]]],"(4541) Mizuno":[2,[["Unnamed companion","~16","1.237"]]],"(4605) Nikitin":[3,[["Unnamed companion","?","?"]]],"(4607) Seilandfarm":[2,[["Unnamed companion","~19","1.318"]]],"(4666) Dietz":[3,[["Unnamed companion 1","~18","1.383"],["Unnamed companion 2","?","?"]]],"(4674) Pauling":[2,[["S/2004 (4674) 1","~250","~130"]]],"(4765) Wasserburg":[3,[["Unnamed companion","~2.9","0.6654"]]],"(4786) Tatianina":[2,[["Unnamed companion","~6.6","0.9029"]]],"(4788) Simpson":[3,[["Unnamed companion","~5.7","0.6242"]]],"(4868) Knushevia":[3,[["Unnamed companion","~2.1","0.49675?"]]],"(4901) O Briain":[3,[["Unnamed companion","~18","1.983"]]],"(4951) Iwamoto":[2,[["Unnamed companion","~31","4.917"]]],"(5037) Habing":[3,[["Unnamed companion","~11","0.9058"]]],"(5112) Kusaji":[3,[["Unnamed companion","~6.6","0.8642"]]],"(5121) Numazawa":[3,[["Unnamed companion","~12","0.7158"]]],"(5135) Nibutani":[3,[["Unnamed companion","~9.6","0.9057"]]],"(5143) Heracles":[2,[["Unnamed companion","5","0.6458?"]]],"(5232) Jordaens":[3,[["Unnamed companion","~34","~1.5"]]],"(5261) Eureka":[3,[["Unnamed companion","~2.1","0.7054"]]],"(5319) Petrovskaya":[3,[["Unnamed companion","~12","1.1867"]]],"(5381) Sekhmet":[2,[["Unnamed companion","1.54","0.5208"]]],"(5402) Kejosmith":[3,[["Unnamed companion","~12","1.526?"]]],"(5407) 1992 AX":[2,[["Unnamed companion","~5.6","0.5633?"]]],"(5425) Vojtech":[3,[["Unnamed companion","~16","1.0596"]]],"(5426) Sharp":[3,[["Unnamed companion","~4.4","1.0092"]]],"(5457) Queen's":[2,[["Unnamed companion","~30.0","~0.56"]]],"(5474) Gingasen":[3,[["Unnamed companion","?","?"]]],"(5477) Holmes":[2,[["Unnamed companion","~6.7","1.018"]]],"(5481) Kiuchi":[2,[["Unnamed companion","~15","0.8708"]]],"(5482) Korankei":[3,[["Unnamed companion","~12","0.921"]]],"(5500) Twilley":[3,[["Unnamed companion","~7.8","0.7315"]]],"(5536) Honeycutt":[2,[["Unnamed companion","~15","0.6802"]]],"(5646) 1990 TR":[3,[["Unnamed companion","~5.1","0.8113"]]],"(5674) Wolff":[3,[["Unnamed companion","~29","3.904"]]],"(5772) Johnlambert":[3,[["Unnamed companion","~14","0.7492"]]],"(5781) Barkhatova":[3,[["Unnamed companion","~16","1.502"]]],"(5817) Robertfrazer":[3,[["Unnamed companion","~16","1.2026"]]],"(5872) Sugano":[2,[["Unnamed companion","~11","0.785"]]],"(5899) Jedicke":[3,[["Unnamed companion","~4.4","0.6958"]]],"(5905) Johnson":[2,[["Unnamed companion","~9.3","0.9077"]]],"(6009) Yuzuruyoshii":[3,[["Unnamed companion","~33","1.83625"]]],"(6016) Carnelli":[3,[["Unnamed companion","~7.0","0.8888"]]],"(6084) Bascom":[2,[["Unnamed companion","~20","1.813"]]],"(6086) Vrchlicky":[3,[["Unnamed companion","~16","0.9421"]]],"(6098) Mutojunkyu":[3,[["Unnamed companion","5.5","0.51792"]]],"(6100) Kunitomoikkansai":[3,[["Unnamed companion","~7.1","0.7692"]]],"(6140) Kubokawa":[3,[["Unnamed companion","~11","0.7575"]]],"(6177) Fecamp":[3,[["Unnamed companion","~9.5","0.9210"]]],"(6181) Bobweber":[3,[["Unnamed companion","?","?"]]],"(6186) Zenon":[3,[["Unnamed companion 1","~9.1","0.5997"],["Unnamed companion 2","?","?"]]],"(6244) Okamoto":[2,[["Unnamed companion","~13","0.8467"]]],"(6245) Ikufumi":[3,[["Unnamed companion","~13","0.6433"]]],"(6265) 1985 TW3":[2,[["Unnamed companion","~8.1","0.6608"]]],"(6311) Porubcan":[3,[["Unnamed companion","~11","0.880"]]],"(6326) Idamiyoshi":[2,[["Unnamed companion",">7.7",">0.3"]]],"(6369) 1983 UC":[3,[["Unnamed companion","16.5","1.658"]]],"(6384) Kervin":[3,[["Unnamed companion","~6.0","0.6642"]]],"(6543) Senna":[3,[["Unnamed companion","~5.0","0.5758"]]],"(6611) 1993 VW":[3,[["Unnamed companion","?","?"]]],"(6615) Plutarchos":[3,[["Unnamed companion","~9.4","1.668"]]],"(6690) Messick":[3,[["Unnamed companion","~9.7","1.2396"]]],"(6708) Bobbievaile":[3,[["Unnamed companion","~19","1.029"]]],"(6764) Kirillavrov":[3,[["Unnamed companion","~14","1.2671"]]],"(6809) Sakuma":[2,[["Unnamed companion","~12","0.9497"]]],"(6974) Solti":[3,[["Unnamed companion","~34","2.063"]]],"(7002) Bronshten":[3,[["Unnamed companion","~4.5","0.5551"]]],"(7040) Harwood":[3,[["Unnamed companion","~6.2","0.5788"]]],"(7088) Ishtar":[3,[["Unnamed companion","~2.5","0.8604"]]],"(7089) 1992 FX1":[3,[["Unnamed companion","~9.5","0.8271"]]],"(7132) Casulli":[3,[["Unnamed companion","~26","1.5225"]]],"(7187) Isobe":[3,[["Unnamed companion","~11","0.7329"]]],"(7225) Huntress":[2,[["Unnamed companion","~10","0.6113"]]],"(7307) Takei":[3,[["Unnamed companion","~19","0.8336"]]],"(7335) 1989 JA":[2,[["Unnamed companion","2","0.9"]]],"(7344) Summerfield":[2,[["Unnamed companion","~11","0.7254"]]],"(7355) Bottke":[3,[["Unnamed companion","~15","1.702"]]],"(7369) Gavrilin":[3,[["Unnamed companion","~19","2.047"]]],"(7393) Luginbuhl":[3,[["Unnamed companion","~16","1.6426"]]],"(7500) Sassi":[3,[["Unnamed companion","8","0.6292"]]],"(7563) 1988 BC":[3,[["Unnamed companion","~32","~0.88"]]],"(7615) 1996 TA11":[3,[["Unnamed companion","~7.1","0.7871"]]],"(7752) Otauchunokai":[3,[["Unnamed companion","~11","0.9654"]]],"(7792) 1995 WZ3":[3,[["Unnamed companion","~14","0.8004"]]],"(7888) 1993 UC":[2,[["Unnamed companion","7.1","1.46"]]],"(7889) 1994 LX":[3,[["Unnamed companion","~5.4","1.880"]]],"(7890) Yasuofukui":[3,[["Unnamed companion","~5","1.0683"]]],"(7930) 1987 VD":[3,[["Unnamed companion","~4.7","0.6090"]]],"(7958) Leakey":[3,[["Unnamed companion","~10","2.095"]]],"(8007) 1988 RU6":[3,[["Unnamed companion","~24","~0.99"]]],"(8026) Johnmckay":[3,[["Unnamed companion","?","?"]]],"(8077) Hoyle":[3,[["Unnamed companion","~31","2.244"]]],"(8116) Jeanperrin":[2,[["Unnamed companion","~13","1.506"]]],"(8297) Gerardfaure":[3,[["Unnamed companion","~6.5","0.7842"]]],"(8306) Shoko":[3,[["Unnamed companion","10.6","1.508"]]],"(8373) Stephengould":[3,[["Unnamed companion","~16","1.423"]]],"(8474) Rettig":[2,[["Unnamed companion","~9.7","1.2725"]]],"(8895) Nha":[3,[["Unnamed companion","~7","0.6342"]]],"(8930) Kubota":[3,[["Unnamed companion","~9","1.080"]]],"(9006) Voytkevych":[3,[["Unnamed companion","~14","0.7678"]]],"(9010) Candelo":[3,[["Unnamed companion","~7.6","0.5399"]]],"(9069) Hovland":[3,[["Unnamed companion","~7.2","1.264"]]],"(9260) Edwardolson":[2,[["Unnamed companion","~7.2","0.741"]]],"(9332) 1990 SB1":[3,[["Unnamed companion","~21","2.0350"]]],"(9474) Cassadrury":[3,[["Unnamed companion","~8.0","1.1177"]]],"(9617) Grahamchapman":[2,[["Unnamed companion","~5.3","0.8077"]]],"(9783) Tensho-kan":[3,[["Unnamed companion","14.4","1.232"]]],"(9940) 1988 VM3":[3,[["Unnamed companion","~6.9","1.075"]]],"(9972) Minoruoda":[3,[["Unnamed companion","~18","0.9538"]]],"(10044) Squyres":[3,[["Unnamed companion","~8.3","0.7779"]]],"(10123) Fideoja":[3,[["Unnamed companion","13.8","2.354"]]],"(10132) Lummelunda":[3,[["Unnamed companion","~7.3","0.9350"]]],"(10140) Villon":[3,[["Unnamed companion","~11","1.1862"]]],"(10208) Germanicus":[2,[["Unnamed companion","~13","2.44"]]],"(10424) Gaillard":[2,[["Unnamed companion","~6.5","1.7575"]]],"(10430) Martschmidt":[3,[["Unnamed companion",">10.7","0.9662"]]],"(10488) 1985 RS1":[3,[["Unnamed companion","~9","0.8648"]]],"(10498) Bobgent":[3,[["Unnamed companion","?","?"]]],"(10737) Bruck":[3,[["Unnamed companion","~4.4","0.6413"]]],"(11217) 1999 JC4":[3,[["Unnamed companion","~5.8","0.7988"]]],"(11227) Ksenborisova":[3,[["Unnamed companion","~4.4","0.6692"]]],"(11264) Claudiomaccone":[3,[["Unnamed companion","6","0.6296"]]],"(11361) Orbinskij":[3,[["Unnamed companion","~7.5","0.6941"]]],"(11549) 1992 YY":[3,[["Unnamed companion","~25","1.2067"]]],"(11934) Lundgren":[3,[["Unnamed companion","~7.7","0.7755"]]],"(12008) Kandrup":[3,[["Unnamed companion","~10","1.371"]]],"(12148) Caravaggio":[3,[["Unnamed companion","~74","~8.3"]]],"(12218) Fleischer":[3,[["Unnamed companion","~10","0.9090"]]],"(12326) Shirasaki":[3,[["Unnamed companion","~8.4","1.044"]]],"(13123) Tyson":[3,[["Unnamed companion","?","?"]]],"(13166) 1995 WU1":[3,[["Unnamed companion","~16","1.102"]]],"(13234) Natashaowen":[3,[["Unnamed companion","~7","0.67979"]]],"(13920) Montecorvino":[3,[["Unnamed companion","~4.5","0.6448"]]],"(14469) Komatsuataka":[3,[["Unnamed companion","~7.5","0.8050"]]],"(14708) Slaven":[3,[["Unnamed companion","~15","5.71"]]],"(15024) 1998 TB":[3,[["Unnamed companion","~9.2","0.7554"]]],"(15094) Polymele":[2,[["Unnamed companion","204","~10"]]],"(15107) Toepperwein":[3,[["Unnamed companion","~5.4","0.8168"]]],"(15268) Wendelinefroger":[3,[["Unnamed companion","~8.7","1.045"]]],"(15430) 1998 UR31":[3,[["Unnamed companion","~8.2","0.9983"]]],"(15700) 1987 QD":[3,[["Unnamed companion","~10","2.10"]]],"(15745) Yuliya":[3,[["Unnamed companion","~0.86","0.48896"]]],"(15822) Genefahnestock":[3,[["Unnamed companion","~3.3","0.8388"]]],"(16525) Shumarinaiko":[3,[["Unnamed companion","~8.1","0.6004"]]],"(16635) 1993 QO":[2,[["Unnamed companion","~7.9","1.344"]]],"(16694) 1995 AJ":[3,[["Unnamed companion","~9.0","1.0533"]]],"(16974) Iphthime":[2,[["Unnamed companion","179","3.288"]]],"(17081) Jaytee":[3,[["Unnamed companion","~7.5","0.6809"]]],"(17246) Christophedumas":[2,[["S/2004 (17246) 1","228","90"]]],"(17251) Vondracek":[3,[["Unnamed companion","~8.6","0.6842"]]],"(17260) Kusnirak":[2,[["Unnamed companion","~7.4","0.6149"]]],"(17365) Thymbraeus":[3,[["Unnamed companion","~46","0.528"]]],"(17700) Oleksiygolubov":[3,[["Unnamed companion","~5.5","0.6454"]]],"(18301) Konyukhov":[3,[["Unnamed companion","~18","1.488?"]]],"(18303) 1980 PU":[3,[["Unnamed companion","~6.0","0.51125"]]],"(18503) 1996 PY4":[3,[["Unnamed companion","~6.7","0.82933"]]],"(18527) 1996 VJ30":[3,[["Unnamed companion","~6.1","0.7946"]]],"(18890) 2000 EV26":[3,[["Unnamed companion","~3.2","0.59367"]]],"(19281) 1996 AP3":[3,[["Unnamed companion","~9.2","0.9279"]]],"(20037) Duke":[3,[["Unnamed companion","~2.7","0.5754"]]],"(20325) Julianoey":[2,[["Unnamed companion","~10","0.9808"]]],"(20882) Paulsanchez":[3,[["Unnamed companion","~11","1.3671"]]],"(20936) Nemrut Dagi":[3,[["Unnamed companion","~5.6","0.6401"]]],"(21149) Kenmitchell":[3,[["Unnamed companion","~5.5","0.7508"]]],"(21436) Chaoyichi":[3,[["Unnamed companion","10.5","3.382"]]],"(21527) Horton":[3,[["Unnamed companion","~8.7","0.7267"]]],"(22569) 1998 HK36":[3,[["Unnamed companion","~6.4","0.6408"]]],"(22790) 1999 KP4":[3,[["Unnamed companion","6.5","0.804"]]],"(22899) Alconrad":[0,[["Juliekaibarreto","182","56"]]],"(23621) 1996 PA":[3,[["Unnamed companion","~4.8","0.8583"]]],"(24106) 1999 VA12":[3,[["Unnamed companion","~7.3","0.9346"]]],"(24465) 2000 SX155":[3,[["Unnamed companion","~3.6","0.38550"]]],"(24495) Degroff":[3,[["Unnamed companion","?","?"]]],"(25015) Lairdclose":[3,[["Unnamed companion","~8.9","1.833"]]],"(25021) Nischaykumar":[3,[["Unnamed companion","4.8","0.97898"]]],"(25251) 1998 UL25":[3,[["Unnamed companion","~4.6","0.54188"]]],"(25687) 2000 AY117":[3,[["Unnamed companion","?","?"]]],"(26074) Carlwirtz":[3,[["Unnamed companion","~5.4","0.6713"]]],"(26308) 1998 SM165":[1,[["S/2001 (26308) 1","11377","130.158"]]],"(26416) 1999 XM84":[3,[["Unnamed companion","9.7","0.865854"]]],"(26420) 1999 XL103":[3,[["Unnamed companion","8.8","0.9958?"]]],"(26471) Tracybecker":[3,[["Unnamed companion","~18","1.637"]]],"(27150) Annasante":[3,[["Unnamed companion","~16","~0.76"]]],"(27568) 2000 PT6":[3,[["Unnamed companion","~3.0","0.6815"]]],"(27675) Paulmaley":[3,[["Unnamed companion","~32","5.004"]]],"(29168) 1990 KJ":[3,[["Unnamed companion","~13","1.486"]]],"(29314) Eurydamas":[3,[["Unnamed companion","~41","0.6265"]]],"(29606) 1998 QN94":[3,[["Unnamed companion","~5.2","0.8194"]]],"(31345) 1998 PG":[3,[["Unnamed companion","~1.4","0.5835?"]]],"(31346) 1998 PB1":[3,[["Unnamed companion","~3.6","2.308"]]],"(31450) Stevepreston":[3,[["Unnamed companion","~39","2.228"]]],"(31736) 1999 JR73":[3,[["Unnamed companion","~12","~1.6"]]],"(32008) Adriangalad":[3,[["Unnamed companion","~13","1.677?"]]],"(32039) 2000 JO23":[3,[["Unnamed companion","~37","15"]]],"(32230) 2000 OP27":[3,[["Unnamed companion","~49","2.6"]]],"(33956) 2000 NN3":[3,[["Unnamed companion","~14","~0.92"]]],"(34260) 2000 QG120":[3,[["Unnamed companion","~29","~2.3"]]],"(34706) 2001 OP83":[2,[["Unnamed companion","~7.0","0.865"]]],"(35107) 1991 VH":[2,[["S/2008 (35107) 1","3.26","1.36"]]],"(37424) 2001 YA3":[3,[["Unnamed companion","~11","0.7898"]]],"(38079) 1999 HF":[3,[["Unnamed companion","~5.3","0.6948"]]],"(38628) Huya":[1,[["Unnamed companion","1898","3.46293"]]],"(39249) 2000 YR88":[3,[["Unnamed companion","~16","~0.63"]]],"(40724) 1999 SY8":[3,[["Unnamed companion","~8.4","0.32"]]],"(42355) Typhon":[0,[["Echidna","1580","18.982"]]],"(42773) 1998 UN15":[3,[["Unnamed companion","~19","~0.96"]]],"(43008) 1999 UD31":[3,[["Unnamed companion","4.4","0.6977"]]],"(44168) 1998 JJ4":[3,[["Unnamed companion","~5.2","0.725"]]],"(44620) 1999 RS43":[3,[["Unnamed companion","~2.0","1.401896"]]],"(46829) McMahon":[3,[["Unnamed companion","6.1","0.70138"]]],"(47171) Lempo":[0,[["Paha","7411","50.3"],["Hiisi","867","1.907"]]],"(48470) Wedemeyer":[3,[["Unnamed companion","~4.3","0.4658"]]],"(48489) 1992 EZ28":[3,[["Unnamed companion","~5.9","0.9504"]]],"(48639) 1995 TL8":[2,[["Unnamed companion","~420","~0.97"]]],"(50000) Quaoar":[3,[["Weywot","13330","12.431"],["Unnamed companion 2","5800","3.6"]]],"(50142) 2000 AY129":[3,[["Unnamed companion","~7.4","~0.36"]]],"(51356) 2000 RY76":[3,[["Unnamed companion","~13","2.585"]]],"(52316) Daveslater":[3,[["Unnamed companion","~4.9","0.5598"]]],"(53025) Willnoel":[3,[["Unnamed companion","~6","0.8683"]]],"(53110) 1999 AR7":[3,[["Unnamed companion","~1.8","1.305"]]],"(53432) 1999 UT55":[3,[["Unnamed companion","~3.9","0.5875"]]],"(53453) 1999 XX135":[3,[["Unnamed companion","~4.4","0.5205"]]],"(54697) 2001 FA70":[3,[["Unnamed companion","~5.5","0.6777"]]],"(55637) Uni":[0,[["Tinia","4770","8.309"]]],"(57027) 2000 UB59":[3,[["Unnamed companion","~25","1.075"]]],"(57202) 2001 QJ53":[3,[["Unnamed companion","~5.4","1"]]],"(58534) Logos":[0,[["Zoe","8217","309.87"]]],"(59195) 1999 BG2":[3,[["Unnamed companion","~14","~1.1"]]],"(60050) 1999 TJ106":[3,[["Unnamed companion","~14","~0.74"]]],"(60186) Las Cruces":[3,[["Unnamed companion","~32","~1.1"]]],"(60458) 2000 CM114":[1,[["Unnamed companion","2497","24.8254"]]],"(60621) 2000 FE8":[2,[["Unnamed companion","~1180","~7.4"]]],"(61784) 2000 QL178":[3,[["Unnamed companion","~9.1","~0.76"]]],"(64338) 2001 UU64":[3,[["Unnamed companion","~4.1","0.8179"]]],"(65489) Ceto":[0,[["Phorcys","1840","9.554"]]],"(65803) Didymos":[0,[["Dimorphos","1.19","0.4971"]]],"(66063) 1998 RO1":[1,[["Unnamed companion","1.2","0.6058"]]],"(66391) Moshup":[0,[["Squannit","2.548","0.7274013"]]],"(66652) Borasisi":[0,[["Pabu","4528","46.2888"]]],"(67426) 2000 QA98":[3,[["Unnamed companion","~4.9","~0.6"]]],"(68063) 2000 YJ66":[3,[["Unnamed companion","~3.8","0.6538"]]],"(69230) Hermes":[2,[["Unnamed companion","1.2","0.5789"]]],"(69406) Martz-Kohl":[3,[["Unnamed companion","~5.3","0.6713"]]],"(72036) 2000 XM44":[3,[["Unnamed companion","~4.9","0.7822"]]],"(76818) Brianenke":[2,[["Unnamed companion","~5.6","0.5885"]]],"(78085) 2002 LV23":[3,[["Unnamed companion","?","?"]]],"(79360) Sila-Nunam":[0,[["Nunam","2777","12.51"]]],"(79472) Chiorny":[3,[["Unnamed companion","~7.7","1.081"]]],"(80218) 1999 VO123":[3,[["Unnamed companion","~0.9","1.379"]]],"(80806) 2000 CM105":[1,[["Unnamed companion","~2700","~22"]]],"(82075) 2000 YW134":[2,[["Unnamed companion","~1900","~10"]]],"(82157) 2001 FM185":[3,[["Unnamed companion","~3130","~32"]]],"(82256) 2001 KM8":[3,[["Unnamed companion","~13","1.7988"]]],"(84522) 2002 TC302":[3,[["Unnamed companion","1780","2.34"]]],"(85275) 1994 LY":[3,[["Unnamed companion","~4.3","0.69265"]]],"(85628) 1998 KV2":[3,[["Unnamed companion","~1.5","0.8822"]]],"(85804) 1998 WQ5":[3,[["Unnamed companion","~9.3","1.9221"]]],"(85938) 1999 DJ4":[2,[["Unnamed companion","0.7","0.7388"]]],"(87830) 2000 SL173":[3,[["Unnamed companion","~20","~2.5"]]],"(88611) Teharonhiawako":[0,[["Sawiskera","27670","828.76"]]],"(88710) 2001 SL9":[1,[["Unnamed companion","1.35","0.683435"]]],"(90482) Orcus":[0,[["Vanth","8999.8","9.539154"]]],"(92590) 2000 PT13":[3,[["Unnamed companion","25","1.6"]]],"(97034) 1999 UK7":[3,[["Unnamed companion","~5.6","0.6488"]]],"(99913) 1997 CZ5":[3,[["Unnamed companion","~8.5","0.6117"]]],"(99918) 1998 SQ2":[3,[["Unnamed companion","~11","1.504"]]],"(100015) Sutcliffe":[3,[["Unnamed companion","~4.5","0.8604"]]],"(100624) 1997 TR28":[3,[["Unnamed companion","25","~0.65"]]],"(101027) 1998 QL71":[3,[["Unnamed companion","~4","0.7275"]]],"(108968) 2001 PE40":[3,[["Unnamed companion","~23","~1.4"]]],"(109013) 2001 QS4":[3,[["Unnamed companion","~15","~1.3"]]],"(114319) 2002 XD58":[3,[["Unnamed companion","?","?"]]],"(118303) 1998 UG":[3,[["Unnamed companion","~12","1.4871"]]],"(119067) 2001 KP76":[2,[["Unnamed companion","~8900","~130"]]],"(119951) 2002 KX14":[3,[["Unnamed companion","?","?"]]],"(119979) 2002 WC19":[1,[["Unnamed companion","4092","8.40272"]]],"(120347) Salacia":[0,[["Actaea","5724","5.493882"]]],"(123509) 2000 WK183":[1,[["Unnamed companion","2366","30.9170"]]],"(127418) 2002 NB19":[3,[["Unnamed companion","~9.6","~0.73"]]],"(130247) 2000 CE85":[3,[["Unnamed companion","~6","~0.4"]]],"(134421) 1998 QT2":[3,[["Unnamed companion","~17","~1.4"]]],"(134717) 2000 AO1":[3,[["Unnamed companion","~48","~4.6"]]],"(134860) 2000 OJ67":[1,[["Unnamed companion","2270","22.0584"]]],"(136617) 1994 CC":[1,[["Unnamed companion 1","1.729","1.243"],["Unnamed companion 2","6.130","8.376"]]],"(136993) 1998 ST49":[2,[["Unnamed companion","1.4","?"]]],"(137170) 1999 HF1":[2,[["Unnamed companion","7.3","0.58404"]]],"(138095) 2000 DK79":[2,[["Unnamed companion","?","?"]]],"(139775) 2001 QG298":[3,[["Unnamed companion","172","0.573933"]]],"(143649) 2003 QQ47":[3,[["Unnamed companion","~1.2","0.54438"]]],"(148358) 2000 SY18":[3,[["Unnamed companion","~5.1","~1.4"]]],"(148780) Altjira":[1,[["Unnamed companion","9904","139.561"]]],"(152830) Dinkinesh":[0,[["Selam","3.11","2.1946"]]],"(152931) 2000 EA107":[3,[["Unnamed companion","?","?"]]],"(153591) 2001 SN263":[1,[["Unnamed companion 1","16.633","6.225"],["Unnamed companion 2","3.804","0.686"]]],"(153958) 2002 AM31":[2,[["Unnamed companion","1.5","1.096"]]],"(160091) 2000 OL67":[1,[["Unnamed companion","7400","347.0"]]],"(160256) 2002 PD149":[1,[["Unnamed companion","26780","1675.5"]]],"(162000) 1990 OS":[2,[["Unnamed companion","~0.6","0.875"]]],"(162483) 2000 PJ5":[3,[["Unnamed companion","1.05","0.59"]]],"(163693) Atira":[2,[["Unnamed companion","~6","0.646"]]],"(164121) 2003 YT1":[2,[["Unnamed companion","3.93","1.529"]]],"(172376) 2002 YE25":[3,[["Unnamed companion","~15.3","~1.9"]]],"(174567) Varda":[0,[["Ilmare","4800","5.7508"]]],"(175113) 2004 PF115":[3,[["Unnamed companion","~2300","~4.9"]]],"(175189) 2005 EC224":[3,[["Unnamed companion","~1.1","1.1021"]]],"(175706) 1996 FG3":[1,[["Unnamed companion","2.9","0.672950"]]],"(182933) 2002 GZ31":[1,[["Unnamed companion","~2060","~12"]]],"(185851) 2000 DP107":[1,[["S/2000 (185851) 1","2.62","1.758"]]],"(190166) 2005 UP156":[2,[["Unnamed companion","2.7","1.689"]]],"(190208) 2006 AQ":[3,[["Unnamed companion","?","?"]]],"(199145) 2005 YY128":[2,[["Unnamed companion","1","0.7"]]],"(208996) Achlys":[2,[["Unnamed companion","~7200","~12"]]],"(218144) 2002 RL66":[3,[["Unnamed companion","?","?"]]],"(223393) 2003 SD106":[3,[["Unnamed companion","~73","~26"]]],"(225088) Gonggong":[0,[["Xiangliu","24100","25.222"]]],"(226514) 2003 UX34":[2,[["Unnamed companion",">0.45","0.625"]]],"(229762) G!kun":[0,[["Unnamed companion","614","11.05"]]],"(236716) 2007 FV42":[3,[["Unnamed companion","~1.3","0.6542"]]],"(250162) 2002 TY57":[3,[["Unnamed companion","~0.42","0.4485"]]],"(275809) 2001 QY297":[1,[["Unnamed companion","9960","138.110"]]],"(276049) 2002 CE26":[1,[["Unnamed companion","4.7","0.65"]]],"(285263) 1998 QE2":[1,[["Unnamed companion","6.212","1.3046"]]],"(285571) 2000 PQ9":[2,[["Unnamed companion","~9.0","4.98"]]],"(300163) 2006 VW139":[2,[["Unnamed companion","107.5","119"]]],"(303712) 2005 PR21":[1,[["Unnamed companion","3390","45.91"]]],"(307261) Mani":[3,[["Unnamed companion","?","?"]]],"(307616) 2003 QW90":[3,[["Unnamed companion","~1800","~4.5"]]],"(310560) 2001 QL142":[2,[["Unnamed companion","~1.1","0.6496"]]],"(311066) 2004 DC":[2,[["Unnamed companion","0.75","0.96"]]],"(313538) 2002 YB12":[3,[["Unnamed companion","~0.8","0.5217"]]],"(326732) Nice":[3,[["Unnamed companion","~2.0","0.955"]]],"(341520) Mors-Somnus":[0,[["Somnus","21040","971.7"]]],"(348400) 2005 JF21":[3,[["Unnamed companion 1","1.0","0.6158"],["Unnamed companion 2",">5.4",">7.5"]]],"(349068) 2006 YT13":[3,[["Unnamed companion","?","?"]]],"(350751) 2002 AW":[3,[["Unnamed companion","~1.3","1.047"]]],"(357439) 2004 BL86":[2,[["Unnamed companion","~0.5","0.575"]]],"(363027) 1998 ST27":[2,[["Unnamed companion 1","4.5",">5.0"],["Unnamed companion 2","<2","<1.2"]]],"(363067) 2000 CO101":[2,[["Unnamed companion","~0.61","~0.30"]]],"(363599) 2004 FG11":[2,[["Unnamed companion","~0.25","0.867"]]],"(364171) 2006 JZ81":[1,[["Unnamed companion","34000","1483"]]],"(374038) 2004 HW":[4,[["Unnamed companion","~2","1.070"]]],"(374851) 2006 VV2":[2,[["Unnamed companion","2.9","0.8"]]],"(377732) 2005 XJ8":[3,[["Unnamed companion","?","?"]]],"(385186) 1994 AW1":[2,[["Unnamed companion","1.2","0.9304"]]],"(385446) Manwe":[0,[["Thorondor","6674","110.176"]]],"(399307) 1991 RJ2":[3,[["Unnamed companion","~0.83","0.66321"]]],"(399774) 2005 NB7":[2,[["Unnamed companion","~0.6","0.6367"]]],"(410777) 2009 FD":[2,[["Unnamed companion","0.25",">0.42"]]],"(415029) 2011 UL21":[2,[["Unnamed companion",">3","~0.86"]]],"(436030) 2009 JO2":[3,[["Unnamed companion","?","?"]]],"(444025) 2004 HJ79":[3,[["Unnamed companion","~1600","~14"]]],"(450894) 2008 BT18":[2,[["Unnamed companion","1.6","1.834"]]],"(452561) 2005 AB":[3,[["Unnamed companion","~3.4","0.7471"]]],"(458122) 2010 EW45":[2,[["Unnamed companion","~2","~1.3"]]],"(458732) 2011 MD5":[3,[["Unnamed companion","~1.8","0.6317"]]],"(459865) 2013 XZ8":[3,[["Unnamed companion","~290","~3.9"]]],"(461852) 2006 GY2":[2,[["Unnamed companion","~0.5","0.4875"]]],"(469420) 2001 XP254":[3,[["Unnamed companion","~1200","~12"]]],"(469505) 2003 FE128":[3,[["Unnamed companion","~2140","~13"]]],"(469509) 2003 HC57":[3,[["Unnamed companion","~1960","~8.4"]]],"(469514) 2003 QA91":[1,[["Unnamed companion","1594","10.10891"]]],"(469610) 2004 HF79":[3,[["Unnamed companion","~3820","~29"]]],"(469705)":[0,[["=Kagara","9.65?","7670"]]],"(471155) 2010 GF65":[3,[["Unnamed companion","~1460","~9.6"]]],"(471165) 2010 HE79":[3,[["Unnamed companion","~9300","~50"]]],"(481532) 2007 LE":[2,[["Unnamed companion","0.82","1.396"]]],"(488453) 1994 XD":[2,[["Unnamed companion","~0.6","0.749"]]],"(489486) 2007 GS3":[3,[["Unnamed companion","~3.2","1.723"]]],"(494658) 2000 UG11":[1,[["Unnamed companion","0.426","0.7667"]]],"(496869) 2000 QU7":[3,[["Unnamed companion","~0.87","0.524"]]],"(500835) 2013 GN137":[3,[["Unnamed companion","~1400","~12"]]],"(501214) 2013 TC146":[3,[["Unnamed companion","~1150","~4.2"]]],"(505447) 2013 SQ99":[2,[["Unnamed companion","~13300","~200"]]],"(505476) 2013 UL15":[3,[["Unnamed companion","~5370","~59"]]],"(506121) 2016 BP81":[3,[["Unnamed companion","~11300","~140"]]],"(508788) 2000 CQ114":[1,[["Unnamed companion","6940","220.478"]]],"(508869) 2002 VT130":[1,[["Unnamed companion","3110","30.7542"]]],"(511551) 2014 UD225":[2,[["Unnamed companion","~21400","~460"]]],"(518678) 2008 UZ94":[2,[["Unnamed companion",">1.0","?"]]],"(523624) 2008 CT190":[3,[["Unnamed companion","~1300","~3.3"]]],"(523625) 2008 DG17":[2,[["Unnamed companion","?","?"]]],"(523664) 2012 OD1":[2,[["Unnamed companion",">0.75","~0.9"]]],"(523756) 2014 WD509":[3,[["Unnamed companion","~7910","~71"]]],"(523764) 2014 WC510":[3,[["Unnamed companion","~2600","~18"]]],"(523775) 2014 YB35":[2,[["Unnamed companion","?","?"]]],"(523794) 2015 RR245":[3,[["Unnamed companion","?","?"]]],"(523983) 1999 RY214":[3,[["Unnamed companion","~1500","~15"]]],"(524217) 2001 RZ143":[2,[["Unnamed companion","~1560","~17"]]],"(524366) 2001 XR254":[1,[["Unnamed companion","9311","125.579"]]],"(524531) 2002 XH91":[1,[["Unnamed companion","22430","371.15"]]],"(525462) 2005 EO304":[1,[["Unnamed companion","69700","3541"]]],"(525816) 2005 SF278":[3,[["Unnamed companion","~10275","~160"]]],"(532037) Chiminigagua":[2,[["Unnamed companion","~9800","~19"]]],"(532092) 2013 HU156":[3,[["Unnamed companion","~3000","~9.1"]]],"(534625) 2014 UQ224":[3,[["Unnamed companion","~13000","~110"]]],"(539940) 2017 HW1":[3,[["Unnamed companion","~2.0","1.092"]]],"(549328) 2011 GO27":[3,[["Unnamed companion","?","?"]]],"(554099) 2012 KU50":[2,[["Unnamed companion","20400","622"]]],"(555678) 2014 CO23":[3,[["Unnamed companion","~4,450","~16"]]],"(555915) 2014 GX53":[3,[["Unnamed companion","~7200","~42"]]],"(556068) 2014 JR80":[2,[["Unnamed companion","~24000","~150"]]],"(612088) 1999 CM158":[3,[["Unnamed companion","~450","~3.2"]]],"(612095) 1999 OJ4":[1,[["Unnamed companion","3306","84.1147"]]],"(612098) 1999 RM45":[3,[["Unnamed companion",">0.6","0.6852"]]],"(612141) 1999 XY143":[3,[["Unnamed companion","~2670","~14"]]],"(612147) 2000 CF105":[1,[["Unnamed companion","33500","3960"]]],"(612176) 2000 QL251":[1,[["Unnamed companion","4992","56.4495"]]],"(612203) 2000 WT169":[2,[["Unnamed companion","~2600","~14"]]],"(612239) 2001 QC298":[1,[["Unnamed companion","3810","19.2287"]]],"(612242) 2001 QQ322":[3,[["Unnamed companion","~3890","~32"]]],"(612549) 2003 HG57":[3,[["Unnamed companion","~13200","~210"]]],"(612578) 2003 QR91":[1,[["Unnamed companion","~1790","~7.5"]]],"(612619) 2003 SN317":[3,[["Unnamed companion","~1000","~4.5"]]],"(612687) 2003 UN284":[1,[["Unnamed companion","54000","3070"]]],"(612719) 2003 WU188":[3,[["Unnamed companion","~1300","~6.5"]]],"(612733) 2003 YU179":[3,[["Unnamed companion","~2000","~12"]]],"(613286) 2005 YQ96":[2,[["Unnamed companion",">0.11","?"]]],"(620082) 2014 QL433":[2,[["Unnamed companion","0.48","0.477"]]],"(666201) 2009 YK32":[3,[["Unnamed companion","~20000","~300"]]],"(671468) 2014 LQ28":[1,[["Unnamed companion","32900","1470"]]],"(741081) 2005 LW3":[2,[["Unnamed companion","~4","~9.5"]]],"(762135) 2010 WG9":[2,[["Unnamed companion","~880","10.99"]]],"(792156) 2020 XR":[2,[["Unnamed companion","0.42","0.5"]]],"(809875) 2020 BX12":[2,[["Unnamed companion",">0.36","1.96?"]]],"(847431) 1994 CJ1":[2,[["Unnamed companion","~0.525","1.25"]]],"(849935) 2006 RA55":[3,[["Unnamed companion","~0.45","0.4053"]]],"1998 WV24":[3,[["Unnamed companion","~1420","~14"]]],"1998 WW31":[1,[["S/2000 (1998 WW31) 1","22617","587.27"]]],"1999 RT214":[1,[["Unnamed companion","3396","126.504"]]],"2001 FL185":[2,[["Unnamed companion","~1900","~17"]]],"2001 QW322":[1,[["Unnamed companion","103500","6590"]]],"2002 BM26":[2,[["Unnamed companion","2.8","1.075?"]]],"2002 KK8":[2,[["Unnamed companion",">0.35","?"]]],"2002 VD131":[3,[["Unnamed companion","~14900","~220"]]],"2002 VF130":[3,[["Unnamed companion","~22400","~580"]]],"2003 QY90":[1,[["Unnamed companion","8549","309.7"]]],"2003 SS84":[2,[["Unnamed companion","~0.27","1?"]]],"2003 TJ58":[1,[["Unnamed companion","3834","137.682"]]],"2003 YS179":[3,[["Unnamed companion","~7830","~120"]]],"2004 HD79":[3,[["Unnamed companion","~2780","~12"]]],"2004 HK79":[3,[["Unnamed companion","~3600","~40"]]],"2004 KB19":[3,[["Unnamed companion","~3400","~52"]]],"2004 KE19":[3,[["Unnamed companion","~4110","~36"]]],"2004 KH19":[3,[["Unnamed companion","~13000","~210"]]],"2004 MU8":[3,[["Unnamed companion","~5840","~89"]]],"2004 PB108":[1,[["Unnamed companion","10400","97.02"]]],"2004 PT117":[3,[["Unnamed companion","~1300","~7.4"]]],"2004 PV117":[3,[["Unnamed companion","~6800","~73"]]],"2004 PW117":[3,[["Unnamed companion","~23190","~430"]]],"2004 PX117":[3,[["Unnamed companion","~5940","~64"]]],"2004 SC60":[3,[["Unnamed companion","~3700","~51"]]],"2004 VD131":[3,[["Unnamed companion","~1000","~4.8"]]],"2004 VU75":[3,[["Unnamed companion","~1500","~11"]]],"2005 BW49":[3,[["Unnamed companion","~2956","~24"]]],"2005 CE81":[3,[["Unnamed companion","~6960","~150"]]],"2005 GD187":[3,[["Unnamed companion","~7600","~150"]]],"2005 VZ122":[3,[["Unnamed companion","~2300","~30"]]],"2006 BR284":[1,[["Unnamed companion","25500","1501"]]],"2006 CH69":[1,[["Unnamed companion","31600","1422"]]],"2006 JV58":[3,[["Unnamed companion","~4340","~44"]]],"2006 QF181":[3,[["Unnamed companion","~1000","~6.3"]]],"2006 SF369":[3,[["Unnamed companion","~3120","~31"]]],"2006 WF206":[3,[["Unnamed companion","~2100","~15"]]],"2007 DS101":[3,[["Unnamed companion","~2617","~21"]]],"2007 DT103":[2,[["Unnamed companion","~0.45","0.64"]]],"2011 JY31":[1,[["Unnamed companion","198.6","1.940"]]],"2013 EM149":[3,[["Unnamed companion","~1600","~10"]]],"2013 PY6":[3,[["Unnamed companion","~1.2","1.138"]]],"2013 RJ124":[1,[["Unnamed companion","34900","1850"]]],"2013 UW16":[3,[["Unnamed companion","~1400","~13"]]],"2013 WT44":[2,[["Unnamed companion","1.6","?"]]],"2014 OS393":[3,[["Unnamed companion","~150","1.5"]]],"2014 WZ120":[2,[["Unnamed companion",">0.23","0.56938"]]],"2015 GC58":[3,[["Unnamed companion","~1000","~9.4"]]],"2015 GH58":[3,[["Unnamed companion","~1800","~21"]]],"2015 GP58":[3,[["Unnamed companion","~1500","~12"]]],"2015 GU56":[3,[["Unnamed companion","~1000","~7.2"]]],"2015 NV28":[3,[["Unnamed companion","~2.8","2.05"]]],"2015 QL14":[3,[["Unnamed companion","~52000","~2400"]]],"2015 RB280":[3,[["Unnamed companion","~6700","~170"]]],"2015 RJ277":[3,[["Unnamed companion","~1100","~8.1"]]],"2015 RO281":[3,[["Unnamed companion","~1300","~12"]]],"2015 RP280":[3,[["Unnamed companion","~5080","~88"]]],"2015 RT245":[3,[["Unnamed companion","~14680","~300"]]],"2015 TD144":[2,[["Unnamed companion","?","?"]]],"2015 VM173":[3,[["Unnamed companion","~5290","~41"]]],"2015 VT168":[3,[["Unnamed companion","~1100","~5.2"]]],"2015 VW168":[3,[["Unnamed companion","~5960","~190"]]],"2016 AZ8":[2,[["Unnamed companion",">0.42","0.56"]]],"2016 PO296":[3,[["Unnamed companion","~19000","~320"]]],"2017 RV1":[2,[["Unnamed companion","~0.27","0.5896"]]],"2017 YE5":[2,[["Unnamed companion","1.8","0.92"]]],"2018 EB":[1,[["Unnamed companion","0.50","0.702"]]],"2018 TF3":[3,[["Unnamed companion","~0.32","0.4380"]]],"2020 AZ2":[3,[["Unnamed companion","~0.36","0.918"]]],"2020 BD12":[3,[["Unnamed companion","~0.50","1.010"]]],"2021 CJ16":[3,[["Unnamed companion","~0.53","0.6783"]]],"2021 DM15":[2,[["Unnamed companion","~13000","~370"]]],"2021 DN15":[2,[["Unnamed companion","~31900","~940"]]],"2021 DS15":[2,[["Unnamed companion","~19800","~280"]]],"2023 QE6":[3,[["Unnamed companion","~0.44","0.723"]]],"2024 XW49":[2,[["Unnamed companion","~38,000","~2,600"]]],"2024 YU4":[3,[["Unnamed companion","?","?"]]],"[hst5]":[3,[["Unnamed companion","~16400","~360"]]]};
  const filterHosts=document.querySelector('#sky-filter');
  let smallHost='(65803) Didymos';
  const hostNames=Object.keys(companions);
  function showHostOptions(){
    if(area==='companions'){
      const q=filterHosts.value.trim().toLowerCase();
      const names=hostNames.filter(name=>name.toLowerCase().includes(q));
      if(!names.includes(smallHost))smallHost=names[0]||'';
      fillOptions(parentMenu,names);parentMenu.value=smallHost;
    }else if(area==='moons'){
      fillOptions(parentMenu,Object.keys(satellites));parentMenu.value=host;
    }
  }
  filterHosts.addEventListener('input',()=>{selected='';menu();refresh();});
  function smallDetail(){
    const row=companions[smallHost]?.[1].find(r=>r[0]===selected);
    if(!row)return '';
    return [row[1]!=='?'&&row[1]?row[1]+' km separation':null,row[2]!=='?'&&row[2]?row[2]+' d orbit':null]
      .filter(Boolean).join(' · ')||'Orbit undetermined';
  }
  function companionsView(){
    const group=companions[smallHost]?.[1];
    if(!group)return;
    const numbers=v=>{const m=v.replaceAll(',','').match(/[0-9]+(?:\.[0-9]+)?/);return m?Number(m[0]):0;};
    const far=Math.max(1,...group.map(row=>numbers(row[1])));
    const center=chartPoint([0,0,0]),size=Math.max(8,Math.min(width,height)*.033)*zoom;
    ctx.save();ctx.translate(center.x,center.y);ctx.scale(1,.8);
    dot(0,0,size,radial(-size*.38,-size*.4,size*1.6,[[0,'#ddd1b6'],[.54,'#897c69'],[1,'#383d46']]));
    ctx.restore();
    group.forEach(([name,separation,period],i)=>{
      const a=numbers(separation),p=numbers(period),r=a ? .2+.58*a/far : .65;
      const row=[name,1,0,0,36+i*137,8+i*12,30+i*18,p];
      if(p&&a&&name===selected)chartOrbit(row,r,'#abbcc466');
      const position=chartPoint(ellipse(row,row[4]*deg+(p?time*.27/(1+Math.sqrt(p)):0)),r);
      marker(position,name,'#d1c6b5',3.6);
    });
  }

  function items(){
    if(area==="companions")return companions[smallHost]?.[1].map(row=>row[0])||[];
    if(area==='moons')return satellites[host].map(row=>row[0]);
    if(area==='belt'||area==='comets')return (area==='belt'?minorBodies:comets).map(row=>row[0]);
    if(area==='voyagers')return voyagerNames;
    if(area==='centauri')return alphaNames;
    return [];
  }
  function describe(){
    const name=selected;
    if(!name){picked.textContent='';return;}
    let detail='';
    if(area==='companions'){detail=smallDetail();}
    else if(area==='moons'){
      const moon=satellites[host].find(row=>row[0]===name);
      detail=host==='Makemake'?'about 21,000 km projected separation at discovery':
        fmt.format(moon[1])+' km mean orbital radius · '+fmt.format(moon[7])+' d orbit';
    }else if(area==='belt'||area==='comets'){
      const row=(area==='belt'?minorBodies:comets).find(r=>r[0]===name);
      detail=(name==='Ceres'?'Dwarf planet · ':'')+fmt.format(row[1])+' AU semimajor axis · '+row[7]+' yr orbit';
    }else if(area==='voyagers'){
      const distance=Math.hypot(...fleet.vectors[voyagerNames.indexOf(name)]);
      detail=distance.toFixed(1)+' AU from Sun · '+fleet.date+(fleet.archived?' · archived estimate':' · JPL Horizons, 00:00 TDB');
    }else if(area==='centauri'){
      detail=name===alphaNames[2]?'Red dwarf · 4.24 light-years from the Sun':'Binary companion · 4.37 light-years from the Sun';
    }
    picked.textContent=name+(detail?' · '+detail:'');
  }
  async function updateVoyagers(){
    if(location.protocol==='file:'||Date.now()<nextFleetCheck)return;
    nextFleetCheck=Date.now()+300000;
    try{
      const r=await fetch('/api/voyagers',{headers:{Accept:'application/json'}});
      if(!r.ok)return;
      const d=await r.json();
      if(!/^\d{4}-\d\d-\d\d$/.test(d.date)||!Array.isArray(d.vectors)||d.vectors.length!==2||
        !d.vectors.every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)&&Math.hypot(...v)>100))return;
      fleet={date:d.date,vectors:d.vectors,archived:false};nextFleetCheck=Date.now()+3600000;
      if(area==='voyagers'){skySource.href=sources.voyagers;describe();refresh();}
    }catch{ /* The archived pair keeps the map available offline. */ }
  }
  function menu(){
    areaMenu.value=area;
    nav.hidden=!expanded||!night;
    parentMenu.hidden=area!=='moons'&&area!=='companions';filterHosts.hidden=area!=='companions';showHostOptions();
    const list=items();fillOptions(objectMenu,list);
    objectMenu.hidden=!list.length;
    selected=list.includes(selected)?selected:list[0]||'';
    objectMenu.value=selected;
    skySource.hidden=!sources[area];
    skySource.href=(area==='moons'&&outerSources[host])||(area==='voyagers'&&fleet.archived?snapshotSource:sources[area])||sources.moons;
    updateSceneControls();describe();
    if(expanded&&night&&area==='voyagers')updateVoyagers();
  }
  function go(destination,member){
    softenSceneChange();area=destination;activePlanet=null;selected=member||'';
    if(area==='galaxy'){loadArt(galaxyDisk);goalZoom=galaxyLimit;}
    else if(area==='oort'){goalZoom=oortZoom;}
    else {zoom=goalZoom=1;}
    if(reduced.matches)zoom=goalZoom;
    menu();refresh();
  }
  areaMenu.addEventListener('change',()=>go(areaMenu.value));
  parentMenu.addEventListener('change',()=>{if(area==='companions')smallHost=parentMenu.value;else host=parentMenu.value;go(area);});
  objectMenu.addEventListener('change',()=>{selected=objectMenu.value;describe();refresh();});
  function specialView(){return expanded&&night&&area!=='solar'&&area!=='oort'&&area!=='galaxy';}
  function limitZoom(){
    if (!night) return isLake() && lake ? .55 : 1;
    if (area==='andromeda') return .25;
    return specialView() ? .65 : galaxyLimit;
  }
  function maximumZoom(){if(isLake())return 3.5;return area==='andromeda' ? 6 : 1.9;}
  function selectHit(hit){
    if(!hit)return false;
    if(hit.area && !expanded)setExpanded(true);
    if(hit.area && hit.area!==area){go(hit.area,hit.name);return true;}
    if(specialView()){selected=hit.name;objectMenu.value=selected;describe();return true;}
    return false;
  }
  // Kepler's equation and a 3D rotation into the orbital reference plane.
  function ellipse(row,angle){
    const e=row[2];let u=angle;
    for(let i=0;i<7;i++)u-=(u-e*sin(u)-angle)/(1-e*cos(u));
    return orbitAt(row,u);
  }
  function orbitAt(row,u){
    const x=cos(u)-row[2],z=Math.sqrt(1-row[2]*row[2])*sin(u);
    const w=row[3]*deg,n=row[6]*deg,inc=row[5]*deg;
    const p=x*cos(w)-z*sin(w),q=x*sin(w)+z*cos(w);
    return [p*cos(n)-q*sin(n)*cos(inc),q*sin(inc),p*sin(n)+q*cos(n)*cos(inc)];
  }
  function chartPoint(v,radius=1){
    const [c,s,st,ct]=basis,x=v[0]*radius,y=v[1]*radius,z=v[2]*radius;
    const f=x*s+z*c;
    const unit=Math.min(width*.42,height*.31)*zoom;
    return {x:width*.5+(x*c-z*s)*unit,y:height*.48+(f*st-y*ct)*unit,depth:f*ct+y*st};
  }
  function chartOrbit(row,r,color){
    const path=[];
    for(let j=0;j<=96;j++)path.push(chartPoint(orbitAt(row,tau*j/96),r));
    stroke(path,color,1);
  }
  function marker(p,name,color,size,showName=false,group=area){
    dot(p.x,p.y,size,color);
    const active=name===selected&&specialView();
    if(active){
      ctx.beginPath();ctx.arc(p.x,p.y,size+5,0,tau);ctx.strokeStyle='#dfecffbb';ctx.lineWidth=1;ctx.stroke();
    }
    if(showName||active){
      const nearRight=p.x>width*.66;
      ctx.font='12px system-ui,sans-serif';ctx.textAlign=nearRight?'right':'left';
      ctx.fillStyle='#ecf2f7';ctx.shadowColor='#071322';ctx.shadowBlur=4;
      ctx.fillText(name,p.x+(nearRight?-1:1)*(size+8),p.y-4);ctx.shadowBlur=0;ctx.textAlign='left';
    }
    chartHits.push({name,area:group,x:p.x,y:p.y,r:Math.max(8,size+5)});
  }
  function star(p,r,color){
    dot(p.x,p.y,r*3.8,radial(p.x,p.y,r*3.8,[[0,color+'ae'],[.36,color+'48'],[1,color+'00']]));
    dot(p.x,p.y,r,radial(p.x-r*.2,p.y-r*.2,r*1.5,[[0,'#fff8e6'],[.52,color],[1,'#a76c49']]));
  }
  function moonsView(){
    const group=satellites[host],far=Math.max(...group.map(s=>s[1]));
    const radius=a=>.15+.72*Math.log1p(12*a/far)/Math.log(13);
    const points=group.map(row=>{
      const r=radius(row[1]), speed=row[7]?1.4/(4+Math.sqrt(row[7])):0;
      const p=chartPoint(ellipse(row,row[4]*deg+time*speed),r);
      if(row[0]===selected&&row[7])chartOrbit(row,r,'#b6cbe66e');
      return {row,p};
    }).sort((a,b)=>a.p.depth-b.p.depth);
    const center=chartPoint([0,0,0]);
    const size=Math.max(9,Math.min(width,height)*.039)*zoom;
    function primary(){
      const idx=hostIndex[host],color=idx===undefined?hostColors[host]:planets[idx][4];
      ctx.save();ctx.beginPath();ctx.arc(center.x,center.y,size,0,tau);ctx.clip();
      ctx.fillStyle=color;ctx.fillRect(center.x-size,center.y-size,size*2,size*2);
      if(idx!==undefined&&planetAtlas.naturalWidth){const cell=planetAtlas.naturalHeight;ctx.drawImage(planetAtlas,idx*cell,0,cell,cell,center.x-size,center.y-size,size*2,size*2);}
      ctx.fillStyle=radial(center.x-size*.45,center.y-size*.4,size*1.8,[[0,'#ffffff1c'],[.5,'#07112411'],[1,'#071124cf']]);
      ctx.fillRect(center.x-size,center.y-size,size*2,size*2);ctx.restore();
    }
    let painted=false;
    for(const {row,p} of points){
      if(!painted&&p.depth>=0){primary();painted=true;}
      if(!painted&&Math.hypot(p.x-center.x,p.y-center.y)<size&&row[0]!==selected)continue;
      marker(p,row[0],row[0]===selected?'#ffe1ac':'#bbccda',row[0]===selected?3.1:group.length>40?1.25:2.3);
    }
    if(!painted)primary();
  }
  function beltGrains(inChart){
    for(const rock of fieldRocks){
      const a=rock.angle+time*.033*(2.65/rock.r)**1.5;
      const p=inChart?chartPoint([cos(a)*rock.r,rock.height,sin(a)*rock.r],.26):
        project(cos(a)*(117+(rock.r-2.15)*22),rock.height*24,sin(a)*(117+(rock.r-2.15)*22));
      dot(p.x,p.y,Math.max(.35,rock.size*(inChart?zoom:scale*.7)),rock.color);
    }
  }
  function minorView(isComet,overview=false){
    const list=isComet?comets:minorBodies;
    for(const row of list){
      const phase=row[4]*deg+time*(isComet?.5:.32)/Math.sqrt(row[7]);
      const p3=ellipse(row,phase);
      const r=overview?(isComet?Math.min(195,40+row[1]*12):117+(row[1]-2.15)*22):
                (isComet?.325*Math.log1p(row[1]):row[1]*.26);
      const p=overview?project(...p3.map(v=>v*r)):chartPoint(p3,r);
      if(!overview)chartOrbit(row,r,row[0]===selected?'#c4d6dd8c':'#75899944');
      const dist=row[1]*Math.hypot(...p3);
      if(isComet&&dist<3.7){
        const origin=overview?project(0,0,0):chartPoint([0,0,0]);
        const dx=p.x-origin.x,dy=p.y-origin.y,n=Math.hypot(dx,dy)||1;
        const length=clamp((4-dist)*9,3,40)*(overview?.55:zoom),tx=p.x+length*dx/n,ty=p.y+length*dy/n;
        const g=ctx.createLinearGradient(p.x,p.y,tx,ty);g.addColorStop(0,row[8]+'a6');g.addColorStop(1,row[8]+'00');
        stroke([p,{x:tx-dy/n*2,y:ty+dx/n*2},{x:tx+dy/n*2,y:ty-dx/n*2}],null,0,true,g);
      }
      marker(p,row[0],row[8],overview?(isComet?1.7:1.35):3.1,!overview&&!isComet&&width>850,isComet?'comets':'belt');
    }
  }
  function voyagersView(){
    const origin=chartPoint([0,0,0]);star(origin,4,'#ffe1a2');
    // Each ring is in the ecliptic and uses the same linear AU scale as the craft.
    for(const au of [30,100,150]){const path=[];for(let i=0;i<=80;i++)path.push(chartPoint([au*cos(tau*i/80),0,au*sin(tau*i/80)],1/185));stroke(path,'#7392aa48',1);}
    fleet.vectors.forEach(([x,y,z],i)=>{
      const p=chartPoint([x,z,y],1/185),plane=chartPoint([x,0,y],1/185);
      stroke([origin,plane,p],i?'#a2b8cf6e':'#e7c38a6e',1);
      marker(p,voyagerNames[i],i?'#acd5fa':'#ffdca5',3.5,true);
    });
  }
  function centauriView(){
    // The A/B pair moves on opposite sides of its barycentre. Proxima uses a separate distance scale.
    const binary=['',1,.52,28,0,24,18,79.8];
    const v=ellipse(binary,1.4+time*.038),a=chartPoint(v,-.30),b=chartPoint(v,.35),c=chartPoint([.81,.19,-.34]);
    chartOrbit(binary,-.30,'#c8ba8f48');chartOrbit(binary,.35,'#c59a7652');
    [[a,8.2,'#ffe5af'],[b,6.3,'#ffc288'],[c,3.3,'#e78971']].forEach(([p,r,color],i)=>{
      star(p,r*zoom,color);marker(p,alphaNames[i],color,1.8,true);
    });
  }
  function satellitesInOverview(i,x,z){
    const group=satellites[planets[i][0]];
    if(!group)return;
    // The full catalog is available at its own scale; show the bright inner companions in overview.
    const visible=i===4?4:i===5?6:Math.min(group.length,2);
    for(let j=0;j<visible;j++){
      const satellite=group[j],offset=planets[i][2]+3.2+j*1.9;
      const v=ellipse(satellite,satellite[4]*deg+time*.36/(1+Math.sqrt(satellite[7])));
      const p=project(x+v[0]*offset,v[1]*offset,z+v[2]*offset);
      dot(p.x,p.y,Math.max(.55,.9*p.k),'#ced7dd');
    }
  }

  function solar(){
    if(deepSky.naturalWidth){
      const cover=Math.max(width/deepSky.naturalWidth,height/deepSky.naturalHeight);
      const w=deepSky.naturalWidth*cover,h=deepSky.naturalHeight*cover;
      ctx.drawImage(deepSky,(width-w)/2,(height-h)/2,w,h);
    } else {
    const glow=ctx.createLinearGradient(0,0,width,height);glow.addColorStop(0,'#1c1b26');glow.addColorStop(.55,'#151b28');glow.addColorStop(1,'#101625');
    ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    for(const [x,y,r,a] of stars)dot(x*width,y*height,r,'rgba(205,220,244,'+a+')');
    }
    hitPlanets=[];chartHits=[];
    if(specialView()){
      if(area==='moons')moonsView();
      if(area==='companions')companionsView();
      if(area==='belt'||area==='comets'){star(chartPoint([0,0,0]),4,'#ffdb95');if(area==='belt')beltGrains(true);minorView(area==='comets');}
      if(area==='voyagers')voyagersView();
      if(area==='centauri')centauriView();
      if(area==='andromeda')andromedaView(true);
      return;
    }
    const progress=galacticProgress();
    if (progress>0) galaxy(progress);
    if(!expanded||progress>.85)andromedaView(false);
    const cloud=cloudVisibility(zoom);
    if(cloud>0)drawOortCloud(cloud);
    scale*=.12+.88*smoothRange(zoom,.34,.80);
    if(expanded&&progress>.16&&progress<.66){
      ctx.save();ctx.globalAlpha=Math.min(1,(progress-.16)*9,(.66-progress)*8);
      const d=Math.min(width,height)*(.32-progress*.2);
      const p={x:cx-d*.8,y:cy+d*.30};
      star(p,2.4,'#ffc58b');marker(p,'Alpha Centauri','#ffe3b0',1.8,true,'centauri');
      ctx.restore();
    }
    const orbitOpacity=1-clamp((progress-.12)/.44,0,1);
    if (orbitOpacity===0) return;
    ctx.save();ctx.globalAlpha=orbitOpacity;
    const draw=[],sun=project(0,0,0);
    beltGrains(false);minorView(false,true);minorView(true,true);
    if(progress<.23){
      fleet.vectors.forEach(([x,y,z],i)=>{
        const radius=Math.hypot(x,y,z),r=328+Math.log(radius/100)*28;
        const p=project(x/radius*r,z/radius*r,y/radius*r);
        marker(p,voyagerNames[i],i?'#9abdd8':'#dfcaa1',1.7,expanded&&width>720,'voyagers');
      });
    }
    planets.forEach(([,r,,period],i)=>{
      // Split the orbit into arcs so its near and far sides interleave with the bodies.
      for(let j=0;j<12;j++){
        const points=diskPoints(0,0,0,r,j*tau/12,(j+1)*tau/12,8);
        draw.push([points[4].depth,()=>stroke(points,'#9babc536',.85)]);
      }
      const a=phase[i]+time*tau/period,x=cos(a)*r,z=sin(a)*r;
      draw.push([project(x,0,z).depth,()=>{satellitesInOverview(i,x,z);planetBody(i,x,z);}]);
    });
    draw.push([0,()=>{
      const r=17*sun.k;
      dot(sun.x,sun.y,r*5,radial(sun.x,sun.y,r*5,[[0,'#ffe1aaaf'],[.24,'#ffbf6450'],[.6,'#ed8a481a'],[1,'#ed8a4800']]));
      dot(sun.x,sun.y,r,radial(sun.x-r*.25,sun.y-r*.24,r*1.5,[[0,'#fff6d2'],[.6,'#ffd28d'],[1,'#e5904e']]));
    }]);
    draw.sort((a,b)=>a[0]-b[0]).forEach(item=>item[1]());
    ctx.restore();
    if (progress>.35) hitPlanets=[];
  }

  // Coordinates follow the 246 by 400 patch of water in the reference.
  const waterBed=document.querySelector('#pond-water'), glints=document.querySelector('#pond-glints');
  const plantSprites=document.querySelector('#pond-plants'), lotus=document.querySelector('#pond-lotus');
  // Pads overlap at the margins, leaving an open channel through the centre.
  const floats=[
    [0,.014,.045,85,1.1],[1,.092,.121,65,-.72],[0,.013,.268,69,.29],
    [0,.98,.025,88,1.73],[1,.886,.104,84,2.86],[0,.984,.193,63,-.88],
    [1,.026,.69,60,-.67],[0,.096,.82,87,.49],[1,.013,.936,62,1.69],
    [1,.993,.727,68,-2.4],[0,.924,.837,86,-.75],[1,.991,.929,78,2.1],
    [2,.896,.094,65,-.22],[2,.962,.052,43,.52],[2,.085,.798,56,.36],
    [2,.033,.861,34,-.42],[2,.037,.108,39,-.21]
  ];
  const pebbles=Array.from({length:85},()=>({
    u:random(),v:random(),r:1.25+random()**3*10,angle:random()*tau,
    tint:Math.floor(random()*4),squash:.44+.36*random()
  }));
  const petals=Array.from({length:26},()=>({u:random(),v:random(),phase:random()*tau,size:1.5+2.7*random()}));
  let stones;
  function riverBed(){
    if(!stones||stones.width!==canvas.width||stones.height!==canvas.height){
      stones=document.createElement('canvas');stones.width=canvas.width;stones.height=canvas.height;
      const ink=stones.getContext('2d'),d=stones.width/width;
      ink.scale(d,d);
      for(const rock of pebbles){
        const r=rock.r*pool.k;
        const [top,edge]=[['#d8e8cf','#508989'],['#77cbc0','#22626b'],['#a3d6bc','#437d80'],['#398e9e','#10475d']][rock.tint];
        ink.save();ink.translate(rock.u*width,rock.v*height);ink.rotate(rock.angle);ink.scale(1,rock.squash);
        const light=ink.createRadialGradient(-r*.22,-r*.27,0,0,0,r);
        light.addColorStop(0,top);light.addColorStop(.72,top+'cc');light.addColorStop(1,edge);
        ink.shadowColor='#07465866';ink.shadowBlur=3*d;ink.shadowOffsetY=r*.3*d;
        ink.fillStyle=light;ink.beginPath();ink.arc(0,0,r,0,tau);ink.fill();ink.restore();
      }
    }
    ctx.save();ctx.globalAlpha=.55;
    const p=surface(0,0);
    ctx.drawImage(stones,p.x,p.y,width*zoom,height*zoom);ctx.restore();
  }
  function garden(){
    const k=pool.k*pool.z;
    if(plantSprites.naturalWidth)floats.forEach(([art,u,v,diameter,angle],i)=>{
      const p=surface(u,v),size=diameter*k;
      if(p.x<-size||p.y<-size||p.x>width+size||p.y>height+size)return;
      const x=p.x+sin(time*.28+i)*k*1.4,y=p.y+cos(time*.30+i)*k;
      ctx.save();ctx.translate(x,y);ctx.rotate(angle+.045*sin(time*.31+i));
      const shade=radial(0,0,size*.52,[[0,'#083f5285'],[.64,'#06334353'],[1,'#07354300']]);
      ctx.save();ctx.translate(size*.045,size*.07);dot(0,0,size*.52,shade);ctx.restore();
      const tile=plantSprites.naturalHeight;
      if(art===2&&lotus.naturalWidth){
        ctx.drawImage(lotus,-size/2,-size/2,size,size);
      }else{
        ctx.drawImage(plantSprites,art*tile,0,tile,tile,-size/2,-size/2,size,size);
      }
      ctx.restore();
    });
    for(const petal of petals){
      const phase=petal.phase;
      const p=surface((petal.u+time*.004)%1,petal.v+.018*sin(time*.29+phase));
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(phase+time*.12+.35*cos(time*.47+phase));
      const r=petal.size*k;
      oval(.24*r,.25*r,r,.47*r,0,'#14616a40');
      oval(0,0,r,.5*r,0,'#ffd5e2ed');oval(-r*.23,-r*.12,r*.7,.25*r,.08,'#fff1efcb');
      ctx.restore();
    }
  }
  const fish = {speed:14,turn:3.4,cadence:6.4,draw:fishBody,rx:15,ry:5};
  const species = {
    red:{...fish,koi:true,cadence:3.1,turn:1.47,speed:17,name:'Kohaku koi',sides:'#9c2928',back:'#f15338',fins:'#cc5a44'},
    blue:{...fish,name:'Blue fish',sides:'#183f86',back:'#65bcff',fins:'#5193ca'},
    green:{...fish,name:'Green fish',sides:'#24613e',back:'#9cdb67',fins:'#6eac76'},
    yellow:{...fish,name:'Yellow fish',sides:'#bd8717',back:'#ffe861',fins:'#f5cb43'},
    orange:{...fish,koi:true,cadence:3.5,turn:1.62,speed:15,name:'Orange koi',sides:'#bc551a',back:'#ff9b35',fins:'#f47d28'},
    turtle:{name:'Turtle',speed:8,turn:1.9,cadence:3.1,draw:turtleBody,rx:15,ry:9},
    jelly:{name:'Jellyfish',speed:5.5,turn:1.15,cadence:2.8,draw:jellyfishBody,rx:15,ry:11,
      aside:'I followed the ripples. Is this still the ocean?'},
    star:{name:'Starfish',speed:1.8,turn:.48,cadence:1.1,draw:starfishBody,rx:14,ry:13,
      aside:'The tide left me here. I rather like the lotus.'}
  };
  const starts=[
    [.22,.26,'red'],[.72,.32,'blue'],[.45,.39,'red'],[.15,.48,'green'],[.68,.47,'red'],
    [.84,.59,'red'],[.29,.66,'blue'],[.57,.70,'red'],[.18,.75,'green'],[.73,.77,'red'],
    [.39,.85,'red'],[.87,.21,'blue'],[.57,.55,'red'],[.36,.18,'green'],[.60,.81,'turtle'],
    [.09,.32,'yellow'],[.91,.49,'yellow'],[.78,.38,'orange'],[.26,.91,'orange'],
    [.13,.62,'jelly'],[.89,.69,'star']
  ];
  const swimmers=starts.map(([u,v,kind],index)=>{
    const type=species[kind],isFish=type.draw===fishBody;
    return {u,v,kind,species:type,bank:type.koi&&index%3!==1?(u<.5?-1:1):0,name:type.name,depth:isFish?.24+random()*.5:({turtle:.30,jelly:.45,star:.94})[kind],
      angle:random()*tau,phase:random()*tau,size:type.koi?2.02+random()*.85:isFish?.82+random()*.36:1.18,
      target:null,boost:0,stroke:random()*tau,turn:0};
  });
  let pool, hitSwimmers=[], chosen=null, previousPondTime=null;
  function pondCamera() {
    return {left:0,top:0,w:width,h:height,k:Math.min(width/246,height/400),z:zoom};
  }
  function surface(u,v) {
    return {x:pool.left+pool.w*(.5+(u-.5)*pool.z),y:pool.top+pool.h*(.5+(v-.5)*pool.z)};
  }
  function steer(s,dt) {
    if (!s.target){
      s.target={u:.08+random()*.84,v:.08+random()*.84};
      // Several koi stay visible in the open water beside the glass panel.
      if(!expanded && width>930 && s.bank){
        const edge=(width-580)/2;
        const margin=(64+random()*(edge-128))/width;
        s.target.u=s.bank<0?margin:1-margin;
        s.target.v=.18+.64*random();
      }
    }
    const dx=(s.target.u-s.u)*pool.w,dy=(s.target.v-s.v)*pool.h;
    const distance=Math.hypot(dx,dy);
    if(distance<pool.k*6){
      if(s.target.gather && time<s.target.until){
        s.stroke+=dt*s.species.cadence*.65;
        s.turn*=Math.exp(-3*dt);
        s.boost=0;
        return;
      }
      s.target=null;
      return;
    }
    let aimX=dx,aimY=dy;
    if(s.species.koi&&!s.target.gather){
      // Steer away from nearby koi, easing back on course as space opens.
      for(const other of swimmers){
        if(other===s||!other.species.koi)continue;
        const x=(s.u-other.u)*pool.w,y=(s.v-other.v)*pool.h;
        const d=Math.hypot(x,y),gap=pool.k*(s.size+other.size)*7;
        if(d<gap&&d>0){
          const push=distance*(1-d/gap)*1.7/d;
          aimX+=x*push;aimY+=y*push;
        }
      }
    }
    const desired=Math.atan2(aimY,aimX);
    const delta=Math.atan2(sin(desired-s.angle),cos(desired-s.angle));
    const turnRate=s.species.turn*(s.target.gather?2:1);
    s.turn=clamp(delta,-1,1);
    s.angle+=clamp(delta,-dt*turnRate,dt*turnRate);
    const pulse=s.kind==='jelly'?.72+.4*(.5+.5*sin(s.stroke)):1;
    const speed=s.species.speed*pulse*(1+s.boost)*pool.k;
    // Slow into the shoal and turn in place when a new tap is behind us.
    const approach=clamp(distance*.52,9*pool.k,Math.max(width,height)*.19);
    const velocity=s.target.gather?approach*Math.max(.06,cos(delta)):speed*(s.species.koi?clamp(distance/(pool.k*19),.34,1):1);
    const step=Math.min(velocity*dt,distance);
    s.u=clamp(s.u+cos(s.angle)*step/pool.w,.055,.945);
    s.v=clamp(s.v+sin(s.angle)*step/pool.h,.045,.955);
    s.boost=Math.max(0,s.boost-dt*.85);
    s.stroke+=dt*s.species.cadence*(1+s.boost*.65);
  }
  // Flex the entire spine from the shoulders back. The forked tail follows
  // the tangent at the narrow end, a little behind each sweep of the body.
  function koiBody(s){
    const beat=s.stroke,phase=s.phase;
    const bend=x=>{
      const q=clamp((5-x)/16,0,1.1);
      return q*q*(2.95*sin(beat-3.1*q)+2.3*s.turn)+.16*sin(beat+x*.17);
    };
    const warm=s.kind==='orange';
    const finColor=warm?'#ffe2c5d9':'#fffbefde';
    function fin(x,y,angle,length,breadth){
      ctx.save();ctx.translate(x,y+bend(x));ctx.rotate(angle);ctx.scale(length,breadth);
      const wash=ctx.createLinearGradient(0,0,1,0);
      wash.addColorStop(0,'#ccbaa9a6');wash.addColorStop(.43,finColor);wash.addColorStop(1,'#fffaf1b5');
      ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(.24,-.56,.82,-.45,1,-.14);
      ctx.bezierCurveTo(.94,.21,.52,.62,0,.11);ctx.closePath();
      ctx.fillStyle=wash;ctx.fill();ctx.strokeStyle='#fffcf793';ctx.lineWidth=.025;ctx.stroke();
      for(let j=-2;j<=2;j++){
        ctx.beginPath();ctx.moveTo(.07,0);ctx.quadraticCurveTo(.6,j*.18,.88-Math.abs(j)*.085,j*.12-.06);
        ctx.strokeStyle='#fffef388';ctx.lineWidth=.018;ctx.stroke();
      }
      ctx.restore();
    }
    const tail=Math.atan2(bend(-9)-bend(-10),1)+.24*cos(beat-3.1);
    for(const side of [-1,1]){
      fin(-9.3,0,Math.PI+tail+side*(.32+.10*cos(beat-2.5)),6.9,2.55);
      fin(-3,side*1.1,side*(2.49+.1*cos(beat)),3.65,2.6);
      fin(4,side*2.35,side*(1.98+.31*sin(beat*.72)),4.94,5.65);
    }
    const sections=[[-10,.42],[-8,.86],[-5,1.65],[-2,2.55],[1,3.13],[4,3.3],[6.5,2.96],[8.5,2.26],[9.9,1.36],[10.45,.52]];
    ctx.save();ctx.beginPath();ctx.moveTo(-10,bend(-10));
    for(const side of [-1,1]){
      const outline=side===-1?sections:sections.slice().reverse();
      for(let j=0;j<outline.length;j++){
        const [x,r]=outline[j],[nx,nr]=outline[j+1]||outline[j];
        ctx.quadraticCurveTo(x,bend(x)+r*side,(x+nx)/2,(bend(x)+bend(nx)+(r+nr)*side)/2);
      }
    }
    ctx.closePath();ctx.fillStyle='#fff9ee';ctx.fill();ctx.clip();
    const coral=warm?'#f69848':phase<3?'#fa6732':'#e74926';
    for(const [i,x,r] of [[0,7.3,2.6],[1,1.7,3.85],[2,-4,2.1],[3,-7.9,1.25]]){
      const u=x+.61*sin(phase+i*3.5);
      ctx.beginPath();
      for(let j=0;j<28;j++){
        const a=tau*j/28;
        const b=1+.11*sin(a*3+phase+i)+.09*cos(a*5+phase)+.05*sin(7*a+i);
        const px=u+r*b*cos(a)*.81;
        ctx.lineTo(px,bend(px)+r*(sin(a)*b+.32*sin(phase*2+i)));
      }
      ctx.closePath();ctx.fillStyle=coral;ctx.fill();
    }
    if(phase>3.2){
      oval(3.4,-1.8,.95,.7,.6,'#272e33');
      oval(2.6,-2.4,.43,.33,0,'#414449');
      oval(-2.35,bend(-2)+1.35,.92,.52,-.44,'#303b40');
    }
    // A rolling highlight and narrow rows of overlapping scales.
    const shine=ctx.createLinearGradient(0,-3.25,0,3.25);
    const ridge=.43+.09*sin(beat*.7+s.angle);
    for(const [at,color] of [[0,'#134c5a70'],[.22,'#ffe7c81a'],[ridge,'#ffffff82'],[ridge+.09,'#fff7e834'],[.76,'#77240108'],[1,'#10374884']])shine.addColorStop(at,color);
    ctx.fillStyle=shine;ctx.fillRect(-11,-7,23,14);
    ctx.beginPath();
    for(let row=-3;row<=3;row++)for(let col=0;col<12;col++){
      const x=-6+col*.91+(row%2)*.44,y=bend(x)+row*.67;
      ctx.moveTo(x,y-.33);ctx.quadraticCurveTo(x-.56,y,x,y+.33);
    }
    ctx.lineWidth=.065;ctx.strokeStyle='#fff8e94f';ctx.stroke();
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(5.75,side*3);ctx.quadraticCurveTo(4,side*2.1,4.96,side*1.3);
      ctx.strokeStyle='#85352860';ctx.lineWidth=.12;ctx.stroke();
    }
    ctx.restore();
    oval(.2,bend(0)-.2,3.25,.26,.04,'#fff7df72');
    for(const side of [-1,1]){
      const y=side*1.88+bend(8.25);
      dot(8.25,y,.46,'#e6c398');dot(8.25,y,.335,'#172d38');dot(8.38,y-.08,.11,'#fff');
      ctx.beginPath();ctx.moveTo(10,side*.94);ctx.quadraticCurveTo(11.8,side*1.7,10.8+.42*sin(beat),side*2.52);
      ctx.strokeStyle='#fff1d8ea';ctx.lineWidth=.146;ctx.stroke();
    }
  }
  function fishBody(s) {
    if(s.species.koi)return koiBody(s);
    const {sides,back,fins}=s.species;
    function spine(x) {
      const flex=clamp((6-x)/22,0,1.4);
      return (sin(s.stroke+x*.11)*3.15+s.turn*1.4)*flex*flex;
    }
    function lobe(points,color) {
      stroke(points.map(([x,y])=>({x,y:y+spine(x)})),null,0,true,color);
    }
    lobe([[-9,0],[-15,-2.7],[-13,0],[-16,2.5],[-9,1]],fins);
    for(const side of [-1,1])lobe([[5,side],[1,5.1*side],[-1,4.6*side],[1,side]],fins);
    const sections=[[-10,.44],[-7,1.15],[-3,2.35],[1,3.05],[5,3.1],[8,2.4],[10,1.1],[10.5,.28]];
    // Cross-sections through a flexing body, tilted slightly towards the viewer.
    function vertex(section,angle) {
      const [x,r]=section;
      return {x:x+.16*r*sin(angle),y:spine(x)+r*(cos(angle)-.20*sin(angle))};
    }
    const shades=[sides,sides,back,back,back,sides];
    for(let band=0;band<6;band++){
      const a=band*Math.PI/6,b=(band+1)*Math.PI/6;
      for(let j=1;j<sections.length;j++){
        const near=sections[j],far=sections[j-1];
        stroke([vertex(far,a),vertex(near,a),vertex(near,b),vertex(far,b)],shades[band],.22,true,shades[band]);
      }
    }
    lobe([[1,.1],[-1.8,-1.5],[-5.4,-.1],[-1,.75]],sides);
    for(const side of [-1,1])dot(7.8,side*1.55+spine(7.8),.57,'#243530');
  }
  function oval(x,y,rx,ry,angle,fill) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,tau);ctx.fillStyle=fill;ctx.fill();
  }
  function turtleBody(s) {
    const beat=sin(s.stroke);
    for(const side of [-1,1]){
      for(const front of [false,true]){
        const swing=side*(front?beat:-beat)*.65;
        ctx.save();ctx.translate(front?6:-7,side*5);
        ctx.rotate(side*(front?.63:2.3)+swing);
        oval(3,0,5,1.8,0,'#647f49');oval(4,-.22,3.6,.62,0,'#b2b677');ctx.restore();
      }
    }
    stroke([{x:-9,y:-1.4},{x:-14,y:0},{x:-9,y:1.3}],null,0,true,'#6a814d');
    oval(11.7,0,5,3.3,beat*.06,'#86a15a');
    for(const side of [-1,1]){
      oval(13.7,side*2.1,.77,.60,0,'#253729');
      stroke([{x:11,y:side*2.2},{x:14,y:side*1.5}],'#ddd798',.47);
    }
    const shell=radial(-2,-3,15,[[0,'#acc16c'],[.53,'#798e4e'],[.85,'#485e38'],[1,'#344c36']]);
    oval(0,0,10.9,8,0,'#3c5239');oval(0,0,10,7.2,0,shell);
    // Scute seams bend towards the rim of the domed shell.
    for(const x of [-5.5,0,5.5]){
      const rim=6.6*Math.sqrt(1-(x/11)**2);
      for(const side of [-1,1])stroke([{x:x-2.5,y:0},{x:x-1.3,y:side*2.55},
        {x:x+1.7,y:side*3.1},{x:x+3.1,y:side*rim}],'#405c3abb',.62);
    }
  }
  function jellyfishBody(s) {
    const pulse=sin(s.stroke), height=8.4+pulse*.6, width=9.3-pulse*.9;
    ctx.lineCap='round';
    for(let i=0;i<7;i++){
      const side=(i-3)/3, y=side*width*.83, flutter=sin(s.stroke*1.18+i*.85);
      const reach=16+4*cos(side*2.8)+2*pulse;
      ctx.beginPath();ctx.moveTo(-1,y);
      ctx.bezierCurveTo(-5,y+flutter*3,-9,y+side*4-flutter*3,-reach,y+2.4*sin(s.stroke*.89+i));
      ctx.strokeStyle=i%2?'#fff1ffab':'#bc9bddae';ctx.lineWidth=i%2?.48:.78;ctx.stroke();
    }
    const bell=radial(3,-3,13,[[0,'#fff8ffdc'],[.32,'#eedcfaaf'],[.66,'#c49bde82'],[1,'#825bafad']]);
    ctx.beginPath();ctx.moveTo(-2,-width);
    ctx.bezierCurveTo(height*1.8,-width,height*1.8,width,-2,width);
    ctx.bezierCurveTo(-5,width*.66,0,width*.27,-3,0);
    ctx.bezierCurveTo(-1,-width*.23,-5,-width*.77,-2,-width);
    ctx.fillStyle=bell;ctx.fill();ctx.strokeStyle='#fff0ffd9';ctx.lineWidth=.72;ctx.stroke();
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(8,side*.6);ctx.quadraticCurveTo(5,side*width*.68,-1,side*width*.73);
      ctx.strokeStyle='#fff7ffaa';ctx.lineWidth=.53;ctx.stroke();
      oval(4.4,side*2.3,1.5,.92,side*.65,'#b58acb99');
    }
  }
  function starfishBody(s) {
    const tip=(i,r,a=0)=>{const theta=tau*i/5+a;return [cos(theta)*r,sin(theta)*r];};
    const skin=radial(-2,-3,18,[[0,'#ffc285'],[.4,'#ec946b'],[.8,'#d46d50'],[1,'#ab5442']]);
    ctx.beginPath();ctx.moveTo(...tip(-.5,4.3));
    for(let i=0;i<5;i++){
      const flex=.06*sin(s.stroke+i*1.5),reach=12.2+.95*sin(i*2.6);
      ctx.quadraticCurveTo(...tip(i-.18,6.1),...tip(i,reach,flex));
      ctx.quadraticCurveTo(...tip(i+.18,7.3),...tip(i+.5,4.3));
    }
    ctx.closePath();ctx.fillStyle=skin;ctx.fill();ctx.strokeStyle='#a55c46';ctx.lineWidth=.65;ctx.stroke();
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){
      const r=2+j*1.52,[x,y]=tip(i,r,.06*sin(s.stroke+i*1.5)*j/6);
      dot(x,y,.47-j*.039,'#ffe0ac');
      if(j<4){const [a,b]=tip(i,r+.3,.17);dot(a,b,.26,'#b76a4c');}
    }
    dot(0,0,1,'#ffe3ae');
  }
  function swimmerView(s) {
    const p=surface(s.u,s.v);
    const k=pool.k*pool.z*s.size*(1-.13*s.depth);
    const shift=s.depth*k/(s.species.koi?1.62:1);
    const lift=s.kind==='star'?.06*k:shift;
    return {s,x:p.x,y:p.y+shift*1.8,k,shadowX:p.x+lift*6,shadowY:p.y+shift*1.8+lift*10.2};
  }
  // Preserve the proportions of the pond bed and sunlight patterns as they cover the viewport.
  function waterLayer(image,scale,offsetX,offsetY) {
    if(!image.naturalWidth)return;
    const fit=Math.max(width/image.naturalWidth,height/image.naturalHeight)*scale;
    const w=image.naturalWidth*fit,h=image.naturalHeight*fit;
    ctx.drawImage(image,(width-w)/2+offsetX,(height-h)/2+offsetY,w,h);
  }
  function paintWater() {
    if(!waterBed.naturalWidth){
      const depth=ctx.createLinearGradient(0,0,width*.82,height);
      depth.addColorStop(0,'#8acdbf');depth.addColorStop(.48,'#45a59f');depth.addColorStop(1,'#277b83');
      ctx.fillStyle=depth;ctx.fillRect(0,0,width,height);
    }
    const swell=pool.k*zoom;
    waterLayer(waterBed,zoom*1.025,sin(time*.19)*1.4*swell,cos(time*.13)*1.1*swell);
    const wash=ctx.createLinearGradient(0,height,width*.76,0);
    wash.addColorStop(0,'#8fe6eb88');wash.addColorStop(.56,'#65d9ef60');wash.addColorStop(1,'#08679733');
    ctx.fillStyle=wash;ctx.fillRect(0,0,width,height);
    riverBed();
    ctx.save();ctx.globalCompositeOperation='screen';
    ctx.globalAlpha=.20;
    waterLayer(glints,zoom*1.10,sin(time*.23)*7*swell,cos(time*.20)*6*swell);
    ctx.globalAlpha=.095;
    waterLayer(glints,zoom*1.24+sin(time*.16)*.017,cos(time*.18)*13*swell,sin(time*.14)*14*swell);
    ctx.restore();
  }
  // Keep the waves in pond coordinates so the same water stays under the camera when zooming.
  let waves, lastStroke;
  function createWaves(){
    const cell=Math.max(Math.min(width,height)/216,Math.max(width,height)/424);
    const w=Math.max(4,Math.round(width/cell)),h=Math.max(4,Math.round(height/cell));
    let now=new Float32Array(w*h),old=new Float32Array(w*h);
    const drag=new Float32Array(w*h), map=new ImageData(w,h);
    let fraction=0,life=0,shade;
    // Absorb waves approaching the viewport boundary, as if the pond continues off screen.
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const edge=Math.min(x,y,w-1-x,h-1-y);
      drag[y*w+x]=.986-.32*Math.max(0,1-edge/14)**2;
    }
    function disturb(x,y,strength,radius){
      const cx=(.5+(x/width-.5)/zoom)*w-.5,cy=(.5+(y/height-.5)/zoom)*h-.5;
      const extent=radius*3;
      for(let j=Math.max(1,Math.ceil(cy-extent));j<=Math.min(h-2,cy+extent);j++){
        for(let i=Math.max(1,Math.ceil(cx-extent));i<=Math.min(w-2,cx+extent);i++){
          const q=((i-cx)**2+(j-cy)**2)/(radius*radius);
          const depression=strength*(1-.30*q)*Math.exp(-.5*q);
          const k=j*w+i;
          now[k]-=depression;
          old[k]-=.58*depression;
        }
      }
      life=4;
    }
    function step(){
      // Nine-point wave stencil keeps diagonal and axial wave speeds close.
      for(let y=1;y<h-1;y++){
        const end=(y+1)*w-1;
        for(let i=y*w+1;i<end;i++){
          const c=now[i];
          const sides=now[i-1]+now[i+1]+now[i-w]+now[i+w];
          const corners=now[i-w-1]+now[i-w+1]+now[i+w-1]+now[i+w+1];
          old[i]=c+drag[i]*(c-old[i])+.07*(4*sides+corners-20*c);
        }
      }
      const temp=old;old=now;now=temp;
    }
    function advance(dt,fallback){
      if(life<=0)return false;
      life-=dt;
      fraction+=dt*90;
      while(fraction>=1){step();fraction--;}
      const pixels=map.data,gain=Math.min(1,life*2)*128;
      for(let y=1;y<h-1;y++)for(let i=y*w+1;i<(y+1)*w-1;i++){
        const dx=(now[i-1]-now[i+1])*gain,dy=(now[i-w]-now[i+w])*gain;
        const focus=(now[i-1]+now[i+1]+now[i+w]+now[i-w]-4*now[i])*gain;
        const k=i*4;
        if(fallback){
          const l=focus*.68-(dx+dy)*.61;
          pixels[k]=l>0?231:0;pixels[k+1]=l>0?255:49;pixels[k+2]=l>0?255:56;pixels[k+3]=Math.abs(l);
        }else{
          pixels[k]=128+dx;pixels[k+1]=128+dy;pixels[k+2]=128+focus;pixels[k+3]=255;
        }
      }
      if(fallback){
        if(!shade){
          const layer=document.createElement('canvas');layer.width=w;layer.height=h;
          shade=layer.getContext('2d');
        }
        shade.putImageData(map,0,0);
        const origin=surface(0,0);
        ctx.drawImage(shade.canvas,origin.x,origin.y,width*zoom,height*zoom);
      }
      return true;
    }
    return {disturb,advance,map,cell};
  }
  function waterDrop(x,y,strength=1){
    if(reduced.matches)return;
    waves??=createWaves();
    waves.disturb(x,y,2.4*strength,2.25);
  }
  function skimWater(e,pressed){
    const x=e.clientX,y=e.clientY,at=e.timeStamp;
    const prev=lastStroke;
    lastStroke={x,y,at};
    if(!prev||at-prev.at>120||reduced.matches)return;
    const distance=Math.hypot(x-prev.x,y-prev.y);
    if(!distance)return;
    waves??=createWaves();
    // Deposit a continuous trail proportional to distance, independent of input event rate.
    const length=distance/(waves.cell*zoom),n=Math.min(96,Math.ceil(length/1.5));
    const force=(pressed?.30:.145)*length/n;
    for(let i=1;i<=n;i++){
      waves.disturb(prev.x+(x-prev.x)*i/n,prev.y+(y-prev.y)*i/n,force,1.65);
    }
  }
  const opticsCanvas=document.querySelector('#water-optics');
  let optics, triedOptics=false;
  function createOptics(){
    const gl=opticsCanvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:false});
    if(!gl||typeof gl.createShader!=='function')return null;
    const program=gl.createProgram();
    const vertex='attribute vec2 p; varying vec2 uv; void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    const fragment=`
      #ifdef GL_ES
      precision highp float;
      #endif
      varying vec2 uv;
      uniform sampler2D scene;
      uniform vec2 size;
      uniform float clock;
      uniform sampler2D waves;
      uniform float pondZoom;
      uniform vec4 wakes[4];
      void main(){
        float unit=min(size.x,size.y);
        vec2 aspect=size/unit;
        vec2 p=(uv-.5)*aspect;
        vec2 light=vec2(-.70,-.71);
        vec2 drift=.25*vec2(sin(11.*p.y+clock*.42),cos(8.*p.x-clock*.30));
        float f=13.*p.x+9.*p.y+1.55*sin(5.*p.y-.47*clock)+.42*clock;
        float g=18.*p.y-8.*p.x+1.2*cos(4.*p.x+.24*clock)-.33*clock;
        vec2 normal=.060*vec2(cos(f),cos(g))+.025*drift;
        vec2 crosswind=normalize(vec2(.86,-.51));
        float capillary=dot(p,crosswind)*69.+2.1*sin(g*.51)+clock*.72;
        normal+=crosswind*(.024*cos(capillary)+.012*cos(1.47*capillary-.31*clock));
        float glint=.009*pow(.5+.5*cos(f+g),8.);
        float caustic=0.;
        vec2 current=p+.023*vec2(sin(g),cos(f));
        float swell=dot(current,vec2(28.,31.))+.76*clock+sin(g*.69);
        normal+=.032*vec2(cos(swell),sin(swell+f*.3));
        // Read the local slope and curvature. The moving surface bends the pond bed and
        // catches the sky on one side of each crest, with light pooling in the trough.
        vec2 sampleUV=.5+(uv-.5+.014*normal/aspect)/pondZoom;
        vec4 field=texture2D(waves,sampleUV);
        vec3 wave=(field.rgb-field.a*(128./255.))*(255./128.);
        normal+=.32*wave.xy;
        caustic=.28*wave.z;
        glint+=.16*max(0.,dot(light,wave.xy));
        for(int i=0;i<4;i++){
          vec4 w=wakes[i];vec2 v=(uv-w.xy)*aspect;
          vec2 axis=vec2(cos(w.z),sin(w.z));float along=-dot(v,axis);
          float side=dot(v,vec2(-axis.y,axis.x));
          float edge=abs(side)-.36*along;
          float strength=smoothstep(0.,.025,along)*exp(-max(0.,along)*17.)*exp(-edge*edge/.00022)*w.w;
          normal+=vec2(-axis.y,axis.x)*sign(side)*cos(280.*edge-clock*1.5)*strength*.27;
        }
        float depth=.52+.24*uv.y+.15*sin(f*.33+g*.19);
        vec2 bend=normal*(.026*depth/aspect);
        vec3 color=texture2D(scene,clamp(uv+bend,vec2(.001),vec2(.999))).rgb;
        vec3 surfaceNormal=normalize(vec3(normal.x,normal.y,1.));
        vec3 viewDir=normalize(vec3(-p*.36,1.));
        vec3 reflected=reflect(-viewDir,surfaceNormal);
        float skyPatch=smoothstep(-.28,.48,reflected.y+.28*sin(reflected.x*5.));
        vec3 sky=mix(vec3(.19,.39,.37),vec3(.79,.91,.94),skyPatch);
        float fresnel=.021+.979*pow(1.-clamp(dot(surfaceNormal,viewDir),0.,1.),5.);
        float sunlight=pow(max(0.,dot(reflected,normalize(vec3(-.32,-.36,1.)))),115.);
        float lattice=abs(sin(swell+cos(f))+.7*sin(g*2.+sin(swell)));
        float rays=.058*exp(-lattice*12.);
        color*=vec3(.99,.995,1.)+caustic+rays;
        color=mix(color,sky,min(fresnel+.038*skyPatch,.48));
        color+=sunlight*vec3(.34,.38,.37)*(1.-.52*color.g);
        float facing=dot(normal,light);
        color+=vec3(1.,.99,.97)*(facing*.14+glint);
        color-=vec3(.022,.015,.008)*max(0.,-facing);
        gl_FragColor=vec4(clamp(color,0.,1.),1.);
      }`;
    const shaders=[];
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind);gl.shaderSource(shader,source);gl.compileShader(shader);
      shaders.push(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){shaders.forEach(s=>gl.deleteShader(s));gl.deleteProgram(program);return null;}
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);shaders.forEach(s=>gl.deleteShader(s));
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null;}
    gl.useProgram(program);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    for(const unit of [gl.TEXTURE1,gl.TEXTURE0]){
      gl.activeTexture(unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);
      for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
    }
    const loc=name=>gl.getUniformLocation(program,name);
    const sizeAt=loc('size'),clockAt=loc('clock'),zoomAt=loc('pondZoom'),wakesAt=loc('wakes[0]');
    gl.uniform1i(loc('scene'),0);
    gl.uniform1i(loc('waves'),1);
    const wakes=new Float32Array(16),flat=new ImageData(1,1);
    let previousMap;
    let texW=0,texH=0;
    return ()=>{
      if(gl.isContextLost())return;
      if(texW!==canvas.width||texH!==canvas.height){
        texW=canvas.width;texH=canvas.height;opticsCanvas.width=texW;opticsCanvas.height=texH;
        gl.viewport(0,0,texW,texH);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,texW,texH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      }
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
      const map=waves?.map||flat;
      if(map!==previousMap||waves){
        gl.activeTexture(gl.TEXTURE1);
        if(map!==previousMap)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map);
        else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,map);
        previousMap=map;
        gl.activeTexture(gl.TEXTURE0);
      }
      wakes.fill(0);
      [0,4,9,14].forEach((idx,i)=>{
        const s=swimmers[idx],p=surface(s.u,s.v);
        const trailing=pool.k*zoom*s.size*7;
        const force=reduced.matches||s.target?.gather&&s.boost===0?0:.36;
        wakes.set([(p.x-trailing*cos(s.angle))/width,(p.y-trailing*sin(s.angle))/height,s.angle,force],4*i);
      });
      gl.uniform2f(sizeAt,width,height);gl.uniform1f(clockAt,reduced.matches?0:time%3600);
      gl.uniform1f(zoomAt,zoom);gl.uniform4fv(wakesAt,wakes);gl.drawArrays(gl.TRIANGLES,0,3);
      opticsCanvas.hidden=false;
    };
  }
  function waterOptics(){
    if(!triedOptics){triedOptics=true;try{optics=createOptics();}catch{optics=null;}}
    if(optics){try{optics();}catch{optics=null;opticsCanvas.hidden=true;}}
  }
  opticsCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();optics=null;opticsCanvas.hidden=true;});
  opticsCanvas.addEventListener('webglcontextrestored',()=>{triedOptics=false;waves=null;refresh();});
  function pond(){
    pool=pondCamera();
    const dt=previousPondTime===null?0:clamp(time-previousPondTime,0,.15);
    previousPondTime=time;
    paintWater();
    for(const s of swimmers) if(dt)steer(s,dt);
    hitSwimmers=swimmers.map(swimmerView).sort((a,b)=>b.s.depth-a.s.depth);
    for(const v of hitSwimmers){
      ctx.save();ctx.shadowColor='rgba(47,57,57,.15)';ctx.shadowBlur=2*v.k;ctx.translate(v.shadowX,v.shadowY);ctx.rotate(v.s.angle);ctx.scale(v.k,v.k);
      ctx.scale(1,v.s.species.ry/v.s.species.rx);
      const r=v.s.species.rx;
      dot(0,0,r,radial(0,0,r,[[0,'#12415358'],[.5,'#15445331'],[1,'#15445300']]));ctx.restore();
    }
    for(const v of hitSwimmers){
      ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.s.angle);ctx.scale(v.k,v.k);
      ctx.globalAlpha=1-.17*v.s.depth;
      v.s.species.draw(v.s);
      if(chosen===v.s){
        ctx.beginPath();ctx.ellipse(0,0,v.s.species.rx+4,v.s.species.ry+5,0,0,tau);
        ctx.strokeStyle='#e1fcf1bb';ctx.lineWidth=.7;ctx.stroke();
      }
      ctx.restore();
    }
    if(waves&&(reduced.matches||!waves.advance(dt,!optics)))waves=null;
    garden();
    waterOptics();
  }
  function aim(s,u,v) {
    s.target={u:clamp(u,.06,.94),v:clamp(v,.05,.95)};s.boost=s.species.draw===fishBody?1.7:1;
    if(reduced.matches){
      s.angle=Math.atan2((s.target.v-s.v)*pool.h,(s.target.u-s.u)*pool.w);
      s.u=s.target.u;s.v=s.target.v;
    }
  }
  function highlightAnimal(s){
    chosen=s;picked.textContent=s.name;updateSceneControls();
  }
  function selectAnimal(s){
    highlightAnimal(s);
    const u=s.u+.12*cos(s.angle),v=s.v+.10*sin(s.angle);
    aim(s,u<.07||u>.93?s.u-.12*cos(s.angle):u,v<.06||v>.94?s.v-.10*sin(s.angle):v);
  }
  function gather(u,v){
    // Distribute the shoal around the click, leaving space at the centre for the turtle.
    let index=0;
    for(const s of swimmers){
      if(s.kind!=='turtle' && s.species.draw!==fishBody)continue;
      const angle=index*2.4;
      const radius=s.kind==='turtle'?0:pool.k*23*Math.sqrt(++index);
      const du=radius*cos(angle)/pool.w, dv=radius*sin(angle)/pool.h;
      const offsetU=u+du<.055||u+du>.945?-du:du;
      const offsetV=v+dv<.045||v+dv>.955?-dv:dv;
      aim(s,u+offsetU,v+offsetV);
      s.target.gather=true;
      s.target.until=time+10;
    }
    document.dispatchEvent(new CustomEvent('pond-swim',{detail:surface(u,v)}));
  }
  function touchPond(x,y){
    if(x<pool.left||x>pool.left+pool.w||y<pool.top||y>pool.top+pool.h)return;
    const u=.5+((x-pool.left)/pool.w-.5)/pool.z, v=.5+((y-pool.top)/pool.h-.5)/pool.z;
    let hit=null,best=Infinity;
    for(const a of hitSwimmers){
      const dx=x-a.x,dy=y-a.y,cs=cos(a.s.angle),sn=sin(a.s.angle);
      const d=((dx*cs+dy*sn)/Math.max(13,a.s.species.rx*a.k))**2+((dy*cs-dx*sn)/Math.max(10,a.s.species.ry*a.k))**2;
      if(d<1 && d<best){best=d;hit=a.s;}
    }
    if(hit)highlightAnimal(hit);
    else if(chosen && (chosen.kind==='jelly'||chosen.kind==='star'))aim(chosen,u,v);
    gather(u,v);
    document.dispatchEvent(new CustomEvent('pond-splash',{detail:hit?.78:1}));
  }

  const scenePicker=document.querySelector('#light-scenes');
  const lakeButton=document.querySelector('#choose-lake'),pondButton=document.querySelector('#choose-pond');
  const pondArt=[waterBed,glints,plantSprites,lotus];
  const sceneKey='light-background';
  function savedScene(){
    try{return localStorage.getItem(sceneKey)==='pond'?'pond':'lake';}
    catch{return 'lake';}
  }
  let lightScene=savedScene();
  const isLake=()=>!night&&lightScene==='lake';
  const isPond=()=>!night&&lightScene==='pond';
  function chooseScene(name){
    if(name===lightScene)return;
    softenSceneChange();
    lightScene=name;
    try{localStorage.setItem(sceneKey,name);}catch{}
    applyScene();
    if(expanded)canvas.focus({preventScroll:true});
  }
  lakeButton.onclick=()=>chooseScene('lake');
  pondButton.onclick=()=>chooseScene('pond');
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    const name=savedScene();
    if(name!==lightScene){
      lightScene=name;
      if(!night)applyScene();
    }
  });

  // Keep the site canvas as the input surface. The lake owns its own depth and reflection buffers.
  const lakeCanvas=document.querySelector('#lake-view');
  const aerial=document.querySelector('#lake-aerial'), guide=document.querySelector('#lake-guide');
  const initialBearing=()=>width/height<.84?-.83:-.66;
  const labels=[
    ['Mallital',-290,-613],['Tallital',246,693],['Mall Road',201,-105],
    ['Thandi Sadak',-65,93],['Naina Devi Temple',-464,-390]
  ].map(([name,x,z])=>{
    const node=document.createElement('span');
    node.className='lake-label';node.textContent=name;node.hidden=true;
    document.body.appendChild(node);
    return {node,x,z};
  });
  let labelPose='';
  function positionLabels(){
    const pose=expanded&&isLake()&&lake&&tilt>1.05?[width,height,yaw,tilt,zoom].join('/'):'';
    if(labelPose===pose)return;
    labelPose=pose;
    const placed=[];
    for(const {node,x,z} of labels){
      node.hidden=true;
      if(!pose)continue;
      const [u,v]=lake.projectLandmark(x,z);
      const a=u*width,b=v*height;
      if(a<57||a>width-57||b<90||(a<320&&b<(width<600?190:149))||b>height-(width<620?157:97))continue;
      if(placed.some(([X,Y])=>Math.abs(a-X)<121&&Math.abs(b-Y)<38))continue;
      placed.push([a,b]);node.hidden=false;node.style.left=a+'px';node.style.top=b+'px';
    }
  }
  const poster=new Image();
  let lake=null,loading=false,unavailable=false,posterPath='',lakeVersion=0;
  function script(name){
    return new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src=new URL(name,assetBase);s.onload=resolve;s.onerror=reject;document.head.appendChild(s);
    });
  }
  function prepareLake(){
    if(loading||unavailable||lake||!isLake())return;
    loading=true;
    const version=++lakeVersion;
    // A map is optional for offline previews. Never delay the night scene for the lake.
    const ready=window.NainiLake?Promise.resolve():
      script('nainital-map.js?v=1').catch(()=>{}).then(()=>script('nainital.js?v=1'));
    ready.then(()=>{
      if(version!==lakeVersion||!isLake())return;
      lake=window.NainiLake.create(lakeCanvas);
      unavailable=!lake;
    }).catch(error=>{
      console.warn('Naini Lake preview',error);unavailable=true;
    }).finally(()=>{
      if(version!==lakeVersion)return;
      loading=false;updateSceneControls();refresh();
    });
  }
  function drawLake(){
    if(lake){
      try{
        lake.render(width,height,yaw,tilt,zoom,time,reduced.matches);
        lakeCanvas.hidden=false;return;
      }catch(error){
        console.warn('Naini Lake preview',error);
        lake=null;unavailable=true;updateSceneControls();
      }
    }
    lakeCanvas.hidden=true;
    prepareLake();
    const path=width/height<.84?'nainital-portrait.webp':'nainital.webp';
    if(posterPath!==path){posterPath=path;poster.src=new URL(path,assetBase);}
    if(!poster.naturalWidth){ctx.fillStyle='#9fc6bd';ctx.fillRect(0,0,width,height);return;}
    const s=Math.max(width/poster.naturalWidth,height/poster.naturalHeight)*Math.max(1,zoom);
    const w=poster.naturalWidth*s,h=poster.naturalHeight*s;
    ctx.drawImage(poster,(width-w)*clamp(.5+(yaw-initialBearing())*.45,0,1),
      (height-h)*clamp(.5-tilt*.5,0,1),w,h);
  }
  poster.addEventListener('load',()=>{if(isLake()&&!lake)refresh();});
  lakeCanvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();lakeVersion++;lake=null;unavailable=true;loading=false;
    lakeCanvas.hidden=true;updateSceneControls();refresh();
  });
  lakeCanvas.addEventListener('webglcontextrestored',()=>{unavailable=false;refresh();});
  function splash(x,y,skim=false){
    if(!lake?.splash(x/width,y/height))return;
    if(skim){document.dispatchEvent(new Event('pond-skim'));return;}
    document.dispatchEvent(new CustomEvent('pond-splash',{detail:.84}));
    if(tilt<.36&&!reduced.matches)document.dispatchEvent(new CustomEvent('pond-swim',{detail:{x,y}}));
  }
  function moveLake(dx,dy){
    goalYaw+=dx;goalTilt=clamp(goalTilt+dy,-.2,1.55);
    if(reduced.matches){yaw=goalYaw;tilt=goalTilt;draw();}else if(!frame)refresh();
    updateSceneControls();
  }
  aerial.onclick=()=>{
    if(goalTilt>1){reset();return;}
    goalTilt=1.54;goalYaw=0;goalZoom=width/height<.8?.68:.97;
    if(reduced.matches){tilt=goalTilt;yaw=goalYaw;zoom=goalZoom;draw();}
    updateSceneControls();
  };
  function draw(){
    const dpr=canvas.width/width;ctx.setTransform(dpr,0,0,dpr,0,0);
    basis=[cos(yaw),sin(yaw),sin(tilt),cos(tilt)];
    const narrow=width<760;
    scale=night ? Math.min(height/570,width/(narrow?650:980))*zoom : Math.max(width/960,height/580)*zoom;
    cx=night&&!expanded&&!narrow?Math.max(width*.22,(width-570)*.43):width*.5;
    cy=height*(night?.52:.50);
    if(night)solar();else if(isPond())pond();else drawLake();
    positionLabels();
  }
  function loop(now){
    frame=0;
    if(document.hidden)return;
    const dt = lastFrame ? Math.min((now-lastFrame)/1000,.18) : 0;
    if (!reduced.matches) time += dt;
    const follow = reduced.matches ? 1 : 1-Math.exp(-17*dt);
    yaw += (goalYaw-yaw)*follow;
    tilt += (goalTilt-tilt)*follow;
    if (reduced.matches || Math.abs(Math.log(goalZoom/zoom)) < .001) zoom=goalZoom;
    else zoom *= Math.exp(Math.log(goalZoom/zoom) * (1-Math.exp(-6.8*dt)));
    if(isLake()){
      if(Math.abs(yaw-goalYaw)<.0003)yaw=goalYaw;
      if(Math.abs(tilt-goalTilt)<.0003)tilt=goalTilt;
    }
    lastFrame=now;draw();
    if(!reduced.matches&&(!isLake()||lake||goalZoom!==zoom||goalYaw!==yaw||goalTilt!==tilt))frame=requestAnimationFrame(throttle);
  }
  function throttle(now){
    if(now-lastFrame>=(isLake()?(expanded?30:39):(canvas.width*canvas.height>4000000?31:16)))loop(now);else frame=requestAnimationFrame(throttle);
  }
  function refresh(){if(frame)cancelAnimationFrame(frame);frame=0;lastFrame=0;loop(performance.now());}
  function reset(){
    yaw=goalYaw=night?-.26:isPond()?.04:initialBearing();
    tilt=goalTilt=night?.43:isPond()?1.13:.114;
    zoom=goalZoom=expanded&&area==='oort'?oortZoom:expanded&&area==='galaxy'?galaxyLimit:1;
    activePlanet=null;drag=null;touches.clear();
    waves=lastStroke=null;chosen=null;previousPondTime=null;
    if(isPond())swimmers.forEach((s,i)=>{[s.u,s.v]=starts[i];s.target=null;s.boost=0;});
    if(isLake())lake?.reset();
    document.dispatchEvent(new Event('pond-reset'));
    menu();refresh();
  }
  function resize(){
    waves=lastStroke=null;
    const bearing=initialBearing();
    width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);
    if(isLake()&&!expanded&&goalYaw===bearing)yaw=goalYaw=initialBearing();
    const density=Math.min(devicePixelRatio||1,3840/Math.max(width,height),Math.sqrt(3840*2160/(width*height)));
    canvas.width=Math.round(width*density);canvas.height=Math.round(height*density);refresh();
  }
  const veil=document.querySelector('#scene-veil');
  let veilAnimation;
  function softenSceneChange(){
    if(reduced.matches || !veil.animate || !lastFrame || document.hidden) return;
    if(veilAnimation) veilAnimation.cancel();
    veil.width=canvas.width; veil.height=canvas.height;
    const ink=veil.getContext('2d');
    if(!ink) return;
    if(isLake()&&lake&&!lakeCanvas.hidden){
      // The WebGL drawing buffer can be discarded between frames.
      lake.render(width,height,yaw,tilt,zoom,time,true);
      ink.drawImage(lakeCanvas,0,0,veil.width,veil.height);
    }else if(isPond()&&optics&&!opticsCanvas.hidden){
      waterOptics();
      ink.drawImage(opticsCanvas.hidden?canvas:opticsCanvas,0,0);
    }else ink.drawImage(canvas,0,0);
    veilAnimation=veil.animate([{opacity:1},{opacity:0}],{duration:620,easing:'cubic-bezier(.32,0,.2,1)'});
    veilAnimation.onfinish=()=>{veil.width=veil.height=1;veilAnimation=null;};
  }
  function theme(){
    softenSceneChange();
    night=document.documentElement.dataset.theme!=='light';
    applyScene();
  }
  function applyScene(){
    area='solar';selected='';
    if(!isLake())lakeCanvas.hidden=true;
    if(!isPond())opticsCanvas.hidden=true;
    if(isPond())pondArt.forEach(loadArt);
    if(night){loadArt(deepSky);loadArt(planetAtlas);updateVoyagers();}
    explore.title = night ? 'Explore the solar system, Milky Way and Andromeda' : isPond() ? 'Explore pond' : 'Explore Naini Lake, Nainital';
    explore.setAttribute('aria-label', explore.title);
    canvas.setAttribute('aria-label',night?'Explore the solar system, moons, Voyagers, Oort Cloud, Alpha Centauri, Milky Way and Andromeda. Choose a region, drag or use arrow keys to orbit. Use plus and minus to zoom.':isPond()?'Turquoise lotus pond with fish, a turtle, a jellyfish and a starfish. Tap the water to call the fish, turtle and swimmer. Use the arrow keys to choose an animal and Enter to move it.':'Naini Lake in Nainital. Drag or use arrow keys to turn and rise above the lake. Zoom with plus and minus. Tap the water to make ripples.');
    document.querySelector('#galaxy-view').hidden=!night;
    reset();
  }
  function setExpanded(on){
    softenSceneChange();expanded=on;document.body.classList.toggle('exploring',on);
    document.querySelector('.page').inert=on;controls.hidden=!on;explore.setAttribute('aria-expanded',String(on));
    canvas.tabIndex=on?0:-1;
    if(on)canvas.focus({preventScroll:true});else explore.focus({preventScroll:true});
    if(!on&&area!=='solar'){area='solar';zoom=goalZoom=1;}
    activePlanet=null;selected='';chosen=null;previousPondTime=null;
    if(isLake()&&!on)reset();else{menu();refresh();}
  }
  explore.onclick=()=>setExpanded(true);
  document.querySelector('#scene-close').onclick=()=>setExpanded(false);
  document.querySelector('#scene-reset').onclick=()=>{softenSceneChange();reset();};
  function updateSceneControls(){
    const distant=night&&!specialView()&&galacticProgress(goalZoom)>.35;
    const rank=companions[smallHost]?.[0];
    const companionHint=smallHost?smallHost+' · '+(['Named system','Mapped system','Confirmed system','Probable system','Catalogued system'][rank])+' · schematic':'No matching system';
    const hints={andromeda:'Andromeda · ≈1 trillion stars · time accelerated',companions:companionHint,belt:'Main belt · illustrative orbits',comets:'Comet paths · distances compressed',
      moons:host+' · '+satellites[host].length+' moons · illustrative orbits',
      voyagers:'Heliocentric map · rings at 30, 100 and 150 AU',centauri:'Binary orbit enlarged · Proxima separation compressed'};
    document.querySelector('#scene-hint').textContent=night?(area==='oort'?'Oort Cloud · proposed shell of icy bodies · distances compressed':specialView()?hints[area]:distant?'Milky Way · 100+ billion stars · time accelerated':'Drag to orbit · Choose a region or tap an object'):isPond()?(chosen?.species.aside || 'Tap the water to call the fish, turtle and swimmer'):lake?'Drag to look around · Tap the water':unavailable?'Naini Lake · Still view':'Naini Lake';
    scenePicker.hidden=night||!expanded;
    pondButton.setAttribute('aria-pressed',String(isPond()));
    lakeButton.setAttribute('aria-pressed',String(isLake()));
    guide.hidden=!isLake()||!expanded;
    aerial.hidden=!isLake()||!expanded||!lake;
    aerial.textContent=goalTilt>1?'Lake view':'Aerial view';
    document.body.classList.toggle('lake-high',isLake()&&(goalTilt>.36||goalTilt<.045));
    document.querySelector('#map-credit').hidden=!isLake()||expanded||!lake||!window.NainiMap?.ring;
    if(isLake()&&expanded){
      const geo=window.NainiMap;
      document.querySelector('#lake-credit').textContent=[
        geo?.ring&&lake?'© OpenStreetMap contributors':'Illustrated shoreline',
        geo?.heights&&lake?'Mapzen terrain':'Modelled hills'
      ].join(' · ');
    }
    document.querySelector('#zoom-out').disabled=goalZoom<=limitZoom();
    document.querySelector('#zoom-in').disabled=goalZoom>=maximumZoom();
    document.querySelector('#galaxy-view').hidden=!night||!expanded||specialView();
    document.querySelector('#galaxy-view').disabled=night&&goalZoom===galaxyLimit;
    if(distant){activePlanet=null;picked.textContent='';}
  }
  function changeZoom(factor){
    goalZoom=clamp(goalZoom*factor,limitZoom(),maximumZoom());
    if(night&&!specialView()){
      const region=goalZoom<=galaxyStart?'galaxy':goalZoom<=.65?'oort':'solar';
      if(region!==area){area=region;activePlanet=null;menu();}
    }
    if(night && !specialView() && goalZoom < galaxyStart) loadArt(galaxyDisk);
    updateSceneControls();
    if(reduced.matches){zoom=goalZoom;draw();}else if(!frame)refresh();
  }
  document.querySelector('#galaxy-view').onclick=()=>{if(night)go('galaxy');};
  document.querySelector('#zoom-in').onclick=()=>changeZoom(night?1.32:1.15);
  document.querySelector('#zoom-out').onclick=()=>changeZoom(1/(night?1.32:1.15));
  const touches = new Map();
  function pinchSpan(){
    const [a,b] = touches.values();
    return Math.max(1, Math.hypot(a.x-b.x,a.y-b.y));
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(expanded && e.pointerType==='touch'){
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(touches.size>1){
        drag=null;
        canvas.setPointerCapture(e.pointerId);
        return;
      }
    }
    if(isPond()&&pool){
      waterDrop(e.clientX,e.clientY);
      lastStroke={x:e.clientX,y:e.clientY,at:e.timeStamp};
    }
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerleave',()=>{lastStroke=null;});
  let lastSkim=0,skimX=0,skimY=0;
  canvas.addEventListener('pointermove',e=>{
    if(touches.has(e.pointerId)){
      const before=touches.size===2 ? pinchSpan() : 0;
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(before){
        changeZoom(pinchSpan()/before);
        return;
      }
    }
    if(!drag&&isPond()&&pool&&e.pointerType==='mouse'&&!reduced.matches){
      skimWater(e,false);
      if(e.timeStamp-lastSkim>145 && Math.hypot(e.clientX-skimX,e.clientY-skimY)>15){
        document.dispatchEvent(new Event('pond-skim'));
        lastSkim=e.timeStamp;skimX=e.clientX;skimY=e.clientY;
      }
      return;
    }
    if(!drag&&isLake()&&lake&&e.pointerType==='mouse'&&!reduced.matches){
      if(e.timeStamp-lastSkim>175&&Math.hypot(e.clientX-skimX,e.clientY-skimY)>22){
        splash(e.clientX,e.clientY,true);lastSkim=e.timeStamp;skimX=e.clientX;skimY=e.clientY;
      }
      return;
    }
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>4)drag.moved=true;
    if(night){goalYaw+=dx*.007;goalTilt=clamp(goalTilt+dy*.006,.09,1.46);if(reduced.matches){yaw=goalYaw;tilt=goalTilt;draw();}}
    if(isPond()&&pool&&drag.moved)skimWater(e,true);
    if(isPond()&&pool&&drag.moved&&e.timeStamp-(drag.splashAt??-1000)>105){
      const step=Math.hypot(e.clientX-(drag.splashX??drag.startX),e.clientY-(drag.splashY??drag.startY));
      if(step>=12){document.dispatchEvent(new CustomEvent('pond-splash',{detail:.36}));
        drag.splashAt=e.timeStamp;drag.splashX=e.clientX;drag.splashY=e.clientY;if(reduced.matches)draw();}
    }
    if(isLake()&&drag.moved){
      if(expanded)moveLake(-dx*.0045/zoom,dy*.004/zoom);
      else if(e.timeStamp-lastSkim>100){splash(e.clientX,e.clientY,true);lastSkim=e.timeStamp;}
    }
    drag.x=e.clientX;drag.y=e.clientY;
  });
  canvas.addEventListener('pointerup',e=>{
    lastStroke=null;
    touches.delete(e.pointerId);
    if(!drag||drag.id!==e.pointerId)return;
    const click=!drag.moved;drag=null;
    if(!click)return;
    if(night){
      const p=hitPlanets.slice().reverse().find(p=>Math.hypot(e.clientX-p.x,e.clientY-p.y)<=p.r);
      const near=chartHits.map(hit=>({hit,distance:Math.hypot(e.clientX-hit.x,e.clientY-hit.y)}))
        .filter(o=>o.distance<=o.hit.r).sort((a,b)=>a.distance-b.distance)[0]?.hit;
      if(near&&(!p||specialView())&&selectHit(near)){draw();return;}
      if(!specialView()){activePlanet=p?.name||null;picked.textContent=activePlanet||'';}
    } else if(isPond()){
      touchPond(e.clientX,e.clientY);
    } else {
      splash(e.clientX,e.clientY);
    }
    draw();
  });
  canvas.addEventListener('pointercancel',e=>{
    lastStroke=null;
    touches.delete(e.pointerId);
    drag=null;
  });
  canvas.addEventListener('wheel',e=>{
    if(expanded){e.preventDefault();changeZoom(Math.exp(-e.deltaY*.001));}
  },{passive:false});
  document.addEventListener('keydown',e=>{
    if(!expanded||['SELECT','INPUT'].includes(e.target?.tagName))return;
    if(e.key==='Escape')setExpanded(false);
    else if(e.key==='+'||e.key==='=')changeZoom(1.12);
    else if(e.key==='-')changeZoom(1/1.12);
    else if(isPond() && e.target===canvas && ['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){
      e.preventDefault();
      const index=swimmers.indexOf(chosen);
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        const next=index<0?0:(index+(e.key==='ArrowRight'?1:-1)+swimmers.length)%swimmers.length;
        highlightAnimal(swimmers[next]);
      } else {
        const s=chosen||swimmers[0];selectAnimal(s);const p=surface(s.u,s.v);waterDrop(p.x,p.y,.75);
        document.dispatchEvent(new CustomEvent('pond-splash',{detail:.72}));
      }
      draw();
    }
    else if(isLake()&&e.target===canvas&&e.key.startsWith('Arrow')){
      e.preventDefault();
      moveLake(e.key==='ArrowRight'?.14:e.key==='ArrowLeft'?-.14:0,e.key==='ArrowUp'?.095:e.key==='ArrowDown'?-.095:0);
    }else if(isLake()&&e.target===canvas&&(e.key==='Enter'||e.key===' ')){
      e.preventDefault();splash(width*.5,height*.68);draw();
    }
    else if(e.key.startsWith('Arrow')&&night&&e.target===canvas){e.preventDefault();if(e.key==='ArrowLeft')goalYaw-=.12;if(e.key==='ArrowRight')goalYaw+=.12;if(e.key==='ArrowUp')goalTilt=clamp(goalTilt+.08,.09,1.46);if(e.key==='ArrowDown')goalTilt=clamp(goalTilt-.08,.09,1.46);if(reduced.matches){yaw=goalYaw;tilt=goalTilt;draw();}}
  });
  new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  new ResizeObserver(resize).observe(canvas);
  for(const img of pondArt) img.addEventListener('load',()=>{if(isPond())refresh();});
  for(const img of [deepSky,planetAtlas,galaxyDisk]) img.addEventListener('load',refresh);
  reduced.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);
  night=document.documentElement.dataset.theme!=='light';
  width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);theme();resize();
})();
;
(() => {
  const layer=document.querySelector('#wanderers');
  const page=document.querySelector('.page');
  const [headerRule,footerRule]=page.querySelectorAll('.rule');
  const mainLandmark=()=>page.querySelector('.portrait, .chapter-title');
  const walker=layer.querySelector('#walker'), rabbit=layer.querySelector('#rabbit');
  const sprite=layer.querySelector('#walker-frame');
  const poses={"idle": [0, 1, 2], "walk": [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24], "sit": [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36], "jump": [37, 38, 39, 40], "climb": [41, 42, 43, 44, 45, 46, 47, 48]};
  const ears=layer.querySelector('#rabbit-ears');
  const birds=Array.from(layer.querySelectorAll('.bird'), group=>({group,wing:group.querySelector('.wing')}));
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const stage=layer.querySelector('#cast-stage');
  const traveler=layer.querySelector('#traveler');
  const rope=layer.querySelector('#climb-rope'),cord=rope.querySelector('.cord'),twist=rope.querySelector('.twist'),anchor=rope.querySelector('.anchor');
  const paddle=layer.querySelector('#kayak-paddle'), arm=layer.querySelector('#rowing-arm'), wake=layer.querySelector('#paddle-ripple');
  let route=[],routeLength=0,left,right,time=0,last=0,frame=0,atSea=0,pageBox;
  const cap=(n,a,b)=>Math.max(a,Math.min(b,n));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t*t*(3-2*t);
  function measure(){
    const box=page.getBoundingClientRect();
    pageBox=box;
    const top=headerRule.getBoundingClientRect(),bottom=footerRule.getBoundingClientRect();
    const portraitBottom=mainLandmark().getBoundingClientRect().bottom-box.top;
    left=top.left-box.left+5;right=top.right-box.left-5;
    const headerY=top.top-box.top, footerY=bottom.top-box.top;
    const shore=box.left>76 ? left-Math.min(70,box.left*.5) : mix(left,right,.70);
    const surfaces=[];
    for(const block of page.querySelectorAll('h1,.chapter-title,.bio-heading-text,.bio p,.bio h3')){
      if(block.closest('.bio-panel[inert]'))continue;
      const range=document.createRange();range.selectNodeContents(block);
      const rows=Array.from(range.getClientRects()).filter(r=>r.width>28&&r.height>0);
      if(!rows.length)continue;
      const ledges=rows.length>2 && surfaces.length<5 ? [rows[0],rows[rows.length-1]] : [rows[0]];
      for(const rect of ledges){
        const inset=Math.min(8,rect.width/6),em=parseFloat(getComputedStyle(block).fontSize);
        surfaces.push({l:cap(rect.left-box.left+inset,left,right),r:cap(rect.right-box.left-inset,left,right),
          y:rect.top-box.top+Math.max(0,(rect.height-em)*.51)+em*.18});
      }
    }
    // Ledges join at a common x. A level change always goes through a handhold.
    const old=route.length?position(time):null;
    let x=shore,y=headerY,face=1;
    route=[];routeLength=0;
    function add(action,endX,endY,seconds){
      const dx=endX-x,dy=endY-y;
      if(seconds===undefined){
        if(Math.abs(dx)+Math.abs(dy)<.8)return;
        seconds=Math.max(.45,Math.hypot(dx,dy)/(action==='climb'?28:24));
      }
      if(Math.abs(dx)>.5)face=Math.sign(dx);
      route.push({action,x,y,endX,endY,face,seconds,start:routeLength});
      routeLength+=seconds;x=endX;y=endY;
    }
    function level(newY){
      if(Math.abs(newY-y)<1)return;
      add('grip',x,y,1.0);
      add('climb',x,newY);
      add('settle',x,newY,1.0);
    }
    add('activity',x,y,13);
    const title=surfaces.shift();
    if(title){add('walk',title.r,y);level(title.y);add('text',title.l,y);add('sit',x,y,3);}
    level(headerY);add('walk',right,y);level(portraitBottom);add('walk',mix(left,right,.68),y);
    surfaces.forEach((line,i)=>{
      const edge=cap(x,line.l,line.r);
      add('walk',edge,y);level(line.y);
      add('text',Math.abs(edge-line.l)>Math.abs(edge-line.r)?line.l:line.r,y);
      if(i%3===1)add('activity',x,y,10);
      else if(i%3===2)add('sit',x,y,4);
    });
    level(footerY);add('walk',mix(left,right,.65),y);add('activity',x,y,12);
    add('walk',right,y);level(portraitBottom);level(headerY);add('walk',shore,y);
    if(old){
      const i=Math.min(old.index,route.length-1);
      time=route[i].start+Math.min(old.phase,.9999)*route[i].seconds;
    }
    align();drawFriends();
  }
  function position(clock){
    const t=((clock%routeLength)+routeLength)%routeLength;
    const index=route.findIndex(p=>t<p.start+p.seconds),part=route[Math.max(index,0)];
    const phase=(t-part.start)/part.seconds;
    let travel=phase;
    if(part.action==='climb'){
      // Each reach lifts the body, then the feet catch up underneath it.
      const holds=Math.max(1,Math.round(Math.abs(part.endY-part.y)/10));
      const step=phase*holds;
      travel=(Math.floor(step)+ease(step%1))/holds;
    }
    return {index,phase,x:mix(part.x,part.endX,travel),y:mix(part.y,part.endY,travel),
      distance:Math.abs(part.endX-part.x)*travel,dy:part.endY-part.y,face:part.face,action:part.action};
  }
  function align(){
    pageBox=page.getBoundingClientRect();
    stage.setAttribute('transform',page.inert?'translate(0 0)':'translate('+pageBox.left+' '+pageBox.top+')');
  }
  const talk = document.getElementById('travel-hit');
  const speech = document.getElementById('travel-speech');
  const sayings = [
    "I'm finding my space. Join me.",
    "Exploring alone is boring.",
    "Let's figure life out together.",
    "Still figuring things out. Come along.",
    "Curiosity is better shared.",
    "Let's get lost and discover something.",
    "Finding my place in this vast universe.",
    "Wandering with questions, not answers.",
    "Life is an exploration. Join me.",
    "Let's discover what we don't know.",
    "The unknown is better explored together.",
    "Finding meaning in the ordinary.",
    "Let's be curious together.",
    "Exploring everything, belonging nowhere.",
    "No destination, just discoveries.",
    "Come, let's make sense of the chaos.",
    "A little lost, endlessly curious.",
    "The world is too fascinating to explore alone.",
    "Searching for something I haven't named yet.",
    "Let's wander beyond the obvious.",
    "Figuring out life, one curiosity at a time.",
    "Somewhere between wandering and wondering.",
    "Finding clarity in a chaotic world.",
    "Let's explore the art of being human.",
    "Looking for fellow wanderers.",
    "Collecting perspectives, not possessions.",
    "Let's discover something worth remembering.",
    "Forever a student of existence.",
    "The journey is better with curious minds.",
    "Finding my orbit. Join me.",
    "Wondering universe.",
    "Wandering Earth."
];
  let deck=[], previousSaying, speechTimer, actorX=0, actorY=0, speechWidth=0, speechHeight=0;
  function placeTalk(x,y,size){
    actorX=x;actorY=y-16*size;
    talk.style.transform='translate3d('+Math.round(actorX-21)+'px,'+Math.round(actorY-22)+'px,0)';
    if(!speech.hasAttribute('data-open')) return;
    const sx=Math.max(8,Math.min(window.innerWidth-speechWidth-8,actorX-speechWidth/2));
    const sy=actorY-28-speechHeight>6?actorY-28-speechHeight:actorY+25;
    speech.style.transform='translate3d('+Math.round(sx)+'px,'+Math.round(sy)+'px,0)';
  }
  talk.addEventListener('click',()=>{
    if(!deck.length){
      deck=sayings.slice();
      for(let i=deck.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [deck[i],deck[j]]=[deck[j],deck[i]];
      }
      if(deck[deck.length-1]===previousSaying) [deck[0],deck[deck.length-1]]=[deck[deck.length-1],deck[0]];
    }
    previousSaying=deck.pop();speech.textContent=previousSaying;
    speech.setAttribute('data-open','');speechWidth=speech.offsetWidth;speechHeight=speech.offsetHeight;
    placeTalk(actorX,actorY+16,1);
    clearTimeout(speechTimer);
    speechTimer=setTimeout(()=>{speech.removeAttribute('data-open');speech.textContent='';},6500);
  });

  let swim=null;
  const swimArm=document.createElementNS(layer.namespaceURI,'path');
  swimArm.setAttribute('stroke','currentColor');
  swimArm.setAttribute('stroke-width','1.6');
  swimArm.setAttribute('stroke-linecap','round');
  swimArm.setAttribute('fill','none');
  traveler.append(swimArm);
  document.addEventListener('pond-swim',event=>{
    const {x,y}=event.detail;
    const clock=page.inert?atSea:time;
    const startX=cap(actorX,10,innerWidth-10);
    const startY=cap(actorY+16,18,innerHeight-6);
    const duration=cap(Math.hypot(x-startX,y-startY)/Math.max(innerWidth,innerHeight)*8,1.3,7);
    swim={x,y,startX,startY,duration,start:clock};
    drawFriends();
  });
  function endSwim(){swim=null;}
  document.addEventListener('pond-reset',endSwim);
  new MutationObserver(endSwim).observe(page,{attributes:true,attributeFilter:['inert']});
  function swimPosition(p,clock,explore){
    const {x,y,startX,startY,start,duration}=swim;
    const elapsed=clock-start;
    const travel=still.matches?1:ease(cap(elapsed/duration,0,1));
    const back=ease(cap((elapsed-duration-2)/duration,0,1));
    const left=explore?0:pageBox.left, top=explore?0:pageBox.top;
    const destinationX=mix(x-left,p.x,back);
    const destinationY=mix(y-top,p.y,back);
    p.face=(back>0?p.x+left-x:x-startX)<0?-1:1;
    p.x=mix(startX-left,destinationX,travel);
    p.y=mix(startY-top,destinationY,travel)+Math.sin(clock*5)*1.2;
    p.action='swim';
    if(back===1)swim=null;
  }
  function drawFriends(){
    if(!route.length)return;
    const explore=page.inert,light=document.documentElement.dataset.theme==='light';
    const clock=explore?atSea:time;
    const p=explore?{x:window.innerWidth*(light?.30:.19),y:window.innerHeight*(light?.62:.75),
      action:'activity',phase:(clock%26)/26,face:1,distance:0}:position(time);
    if(light && swim)swimPosition(p,clock,explore);
    const swimming=p.action==='swim';
    const activity=p.action==='activity',boat=activity&&light,scope=activity&&!light;
    const moving=p.action==='walk'||p.action==='text',climbing=p.action==='climb';
    const mag=explore?1.45:1;
    const excursion=explore?Math.min(window.innerWidth*.24,190):Math.min((right-left)*.09,35);
    const rowPhase=p.phase*Math.PI*2;
    const drift=boat?excursion*(1-Math.cos(rowPhase))*.5:0;
    const heading=boat?(p.phase<.5?1:-1):(scope?1:p.face);
    const ax=p.x+drift,ay=p.y+(boat?Math.sin(clock*1.15)*1.05:0);
    const climbingStep=!explore&&(climbing||p.action==='grip'||p.action==='settle');
    rope.style.display=climbingStep?'':'none';
    if(climbingStep){
      const j=p.action==='grip'?p.index+1:p.action==='settle'?p.index-1:p.index;
      const leg=route[j];
      if(leg?.action==='climb'){
        const knotX=leg.x+leg.face*2.8,top=Math.min(leg.y,leg.endY)-24,bottom=Math.max(leg.y,leg.endY)+3;
        const gripY=ay-19+Math.sin(clock*4)*1.35, handX=ax+heading*2.6;
        const sway=1.4*Math.sin(clock*2.1);
        const path='M'+knotX+' '+top+' Q'+(knotX+.4*sway)+' '+((gripY+top)/2)+' '+handX+' '+gripY+' Q'+(knotX+sway*2)+' '+((bottom+gripY)/2)+' '+(knotX+sway)+' '+bottom;
        cord.setAttribute('d',path);twist.setAttribute('d',path);
        anchor.setAttribute('d','M'+(knotX-3.3)+' '+(top+.3)+'h6.6m-3.3 0v3');
        rope.style.opacity=String(p.action==='grip'?p.phase:p.action==='settle'?1-p.phase:1);
      }else rope.style.display='none';
    }

    placeTalk(ax+(explore?0:pageBox.left),ay+(explore?0:pageBox.top),mag);
    traveler.setAttribute('transform','translate('+ax+' '+ay+') scale('+(heading*mag)+' '+mag+')');
    traveler.setAttribute('data-activity',swimming?'swim':boat?'kayak':scope?'telescope':'walking');
    const sequence=moving?poses.walk:climbing||p.action==='grip'?poses.climb:
      p.action==='settle'?poses.jump:boat||p.action==='sit'?poses.sit:poses.idle;
    let cellIndex=Math.floor(clock*2.2)%sequence.length;
    if(moving)cellIndex=Math.floor(p.distance/18*sequence.length)%sequence.length;
    if(climbing)cellIndex=Math.floor(clock*3.7)%sequence.length;
    if(p.action==='grip'||p.action==='settle')cellIndex=Math.min(sequence.length-1,Math.floor(p.phase*sequence.length));
    const cell=sequence[cellIndex];
    sprite.setAttribute('viewBox',(cell%8)*96+' '+Math.floor(cell/8)*160+' 96 160');
    walker.setAttribute('transform',scope?'translate(1 0) rotate(6) scale(.29)':boat?'translate(-2 -2) rotate('+(-3+Math.sin(clock*1.6)*3)+') scale(.29)':'scale(.29)');
    swimArm.style.display=swimming?'':'none';
    wake.parentNode.style.display=swimming?'inline':'';
    sprite.setAttribute('height',swimming?'54':'160');
    if(swimming){
      const stroke=Math.sin(clock*5);
      sprite.setAttribute('viewBox','0 0 96 54');
      walker.setAttribute('transform','translate(0 21) rotate(12 0 -24) scale(.30)');
      swimArm.setAttribute('d','M-1 -1 Q'+(3+stroke*5)+' '+(-4-3*Math.cos(clock*5))+' '+(4+stroke*8)+' 0');
      wake.setAttribute('opacity',String(.65+.3*stroke));
    }
    if(boat){
      const swing=-15+Math.sin(clock*1.6)*37, angle=(30+swing)*Math.PI/180;
      paddle.setAttribute('transform','translate(1 -8) rotate('+swing+')');
      arm.setAttribute('d','M-1 -15 Q-4 -10 '+(1-4*Math.cos(angle))+' '+(-8-4*Math.sin(angle))+
        ' M1 -15 Q4 -9 '+(1+4*Math.cos(angle))+' '+(-8+4*Math.sin(angle)));
      wake.setAttribute('opacity',String(.3+.5*Math.abs(Math.sin(clock*1.6))));
    }
    const r=explore?p:position(time-1.3);
    const hop=r.action==='walk'||r.action==='text'?Math.max(0,Math.sin(clock*3.8))*4:0;
    const rx=boat?ax-heading*13*mag:explore?ax-20:r.x-r.face*14;
    rabbit.setAttribute('transform','translate('+rx+' '+(boat?ay-1.8*mag:r.y-hop)+') scale('+((boat?heading:r.face)*.66*mag)+' '+(.66*mag)+')');
    ears.setAttribute('transform','rotate('+(hop+Math.max(0,Math.sin(clock*1.4))**8*6)+' 4 -8)');
    birds.forEach((bird,i)=>{
      const hovering=(moving||climbing||boat)?.74:Math.max(0,Math.sin(clock*.26+i*2.2));
      const bx=ax+(i?28:-31)*mag+Math.sin(clock*.67+i*2)*12*hovering;
      const by=ay-hovering*(16+9*Math.sin(clock*1.15+i)**2+i*3)*mag;
      const dx=bx-(bird.x??bx),dy=by-(bird.y??by);
      if(Math.abs(dx)>.045)bird.face=Math.sign(dx);
      const pitch=Math.abs(dx)+Math.abs(dy)>.08?cap(Math.atan2(dy,Math.max(.18,Math.abs(dx)))*180/Math.PI,-26,26):0;
      bird.x=bx;bird.y=by;bird.face??=1;
      bird.group.setAttribute('transform','translate('+bx+' '+by+') scale('+(bird.face*.70*mag)+' '+(.70*mag)+') rotate('+pitch+')');
      const flap=hovering? -3+4.5*Math.sin(clock*9+i):0;
      bird.wing.setAttribute('d','M1 -4 Q-1 '+(-4+flap)+' -5 '+(-4.8+flap*1.6)+' Q-3 -2 0 -2.5');
    });
  }
  function tick(now){
    frame=0;
    if(!last||now-last>=16){
      const dt=last?Math.min((now-last)/1000,.12):0;
      if(page.inert)atSea+=dt;else time+=dt;
      last=now;drawFriends();
    }
    frame=requestAnimationFrame(tick);
  }
  function resume(){
    cancelAnimationFrame(frame);frame=0;last=0;
    align();drawFriends();
    if(!still.matches&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  window.addEventListener('scroll',()=>{align();drawFriends();},{passive:true});
  const layout=new ResizeObserver(measure);
  function watchLayout(){
    layout.disconnect();
    for(const item of [page,mainLandmark(),headerRule,footerRule,page.querySelector('header')])layout.observe(item);
    measure();
  }
  document.addEventListener('site-navigation',watchLayout);
  watchLayout();
  new MutationObserver(resume).observe(page,{attributes:true,attributeFilter:['inert']});
  new MutationObserver(resume).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  still.addEventListener('change',resume);document.addEventListener('visibilitychange',resume);
  if(document.fonts)document.fonts.ready.then(measure);
  resume();
})();

// Keep the audio elements and the scene mounted across internal navigation.
(() => {
  const page = document.querySelector('.page');
  const site = new URL('../', document.currentScript.src);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pages = new Map();
  const description = document.querySelector('meta[name="description"]');
  let current = document.querySelector('main');
  let revision = 0;
  let transition, fade;
  const loading = new Map();

  function route(url) {
    const destination = new URL(url);
    if (['#thoughts','#minis','#shop','#home'].includes(destination.hash)) {
      const name = destination.hash.slice(1);
      return new URL(name === 'home' ? './' : name + '/', site);
    }
    // Use the same directory URLs for links, page caching and browser history.
    destination.pathname = destination.pathname.replace(/\/index\.html$/, '/');
    return destination;
  }

  function initGallery(gallery) {
    const images = gallery.querySelector('.product-images');
    const controls = gallery.querySelector('.gallery-controls');
    const [previous, next] = controls.querySelectorAll('button');
    const counter = controls.querySelector('output');
    const count = images.children.length;
    if (count < 2) return;

    function index() {
      return Math.max(0, Math.min(count - 1, Math.round(images.scrollLeft / images.clientWidth)));
    }
    function step(direction) {
      const target = (index() + direction + count) % count;
      images.scrollTo({left:target * images.clientWidth});
    }
    previous.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    images.addEventListener('scroll', () => {
      if (!images.clientWidth) return;
      const label = (index() + 1) + ' / ' + count;
      if (counter.value !== label) counter.value = label;
    });
    controls.hidden = false;
  }

  function prepare(doc, url) {
    const main = doc.querySelector('main');
    if (!main) throw new Error('Missing page content');
    // Resolve paths before pushState changes the document's base URL.
    for (const node of main.querySelectorAll('a[href], img[src]')) {
      const attr = node.tagName === 'IMG' ? 'src' : 'href';
      node.setAttribute(attr, new URL(node.getAttribute(attr), url).href);
    }
    main.querySelectorAll('.product-gallery').forEach(initGallery);
    const entry = {main, title:doc.title, description:doc.querySelector('meta[name="description"]')?.content};
    pages.set(url.pathname, entry);
    return entry;
  }

  function load(url) {
    const key = url.pathname;
    if (pages.has(key)) return Promise.resolve(pages.get(key));
    if (!loading.has(key)) {
      const pending = fetch(url).then(async response => {
        if (!response.ok) throw new Error('Page unavailable');
        const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
        return prepare(doc, url);
      }).finally(() => loading.delete(key));
      loading.set(key, pending);
    }
    return loading.get(key);
  }

  async function navigate(url, push) {
    const id = ++revision;
    if (push && pages.get(url.pathname)?.main !== current) window.pageTurn?.prepare();
    let next;
    try {
      next = await load(url);
    } catch {
      if (id === revision) location.assign(url);
      return;
    }
    if (id !== revision) return;
    if (current === next.main) {
      fade?.cancel();
      window.scrollTo({top:0, behavior:motion.matches?'instant':'smooth'});
      return;
    }
    transition?.skipTransition();
    fade?.cancel();
    window.pageTurn?.play();
    function swap() {
      if (id !== revision) return;
      if (push) history.pushState(null, '', url);
      current.replaceWith(next.main);
      current = next.main;
      document.title = next.title;
      description.content = next.description || next.title;
      if (current.matches('.home-content') && !next.ready) {
        initHome();
        next.ready = true;
      }
      window.scrollTo({top:0,behavior:'instant'});
      const heading = current.querySelector('#chapter-heading') || page.querySelector('h1');
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      document.dispatchEvent(new Event('site-navigation'));
    }
    if (motion.matches || document.hidden) return swap();
    if (document.startViewTransition) {
      root.classList.add('swapping');
      transition = document.startViewTransition(swap);
      const active = transition;
      active.finished.finally(() => {
        if (active !== transition) return;
        root.classList.remove('swapping');
        transition = null;
      });
      return;
    }
    if (!page.animate || !window.pageTurn?.fadeOut) return swap();
    fade = window.pageTurn.fadeOut(page);
    const outgoing = fade;
    await outgoing.finished.catch(()=>{});
    outgoing.cancel();
    if (id !== revision) return;
    swap();
    fade = window.pageTurn.fadeIn(page);
  }

  const initial = route(location.href.split('#')[0]);
  const first = prepare(document,initial);
  if (current.matches('.home-content')) {
    initHome();
    first.ready = true;
  }
  if (location.protocol === 'file:') return;
  for (const node of document.querySelectorAll('[data-source]')) {
    node.dataset.source = new URL(node.dataset.source, document.baseURI).href;
  }
  page.querySelector('h1 a').href = site.href;
  history.scrollRestoration = 'manual';
  const links = 'h1 a, .page-links a, .thought-entry a';
  function warmPage(event) {
    const link = event.target.closest(links);
    if (!link || navigator.connection?.saveData) return;
    const url = route(link.href);
    if (url.origin === location.origin) load(url).catch(()=>{});
  }
  page.addEventListener('pointerover',warmPage);
  page.addEventListener('focusin',warmPage);
  document.addEventListener('click',event=>{
    const link = event.target.closest(links);
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const url = route(link.href);
    if (url.origin !== location.origin) return;
    event.preventDefault();
    navigate(url, true);
  });
  window.addEventListener('popstate',()=>navigate(route(location.href),false));
  if (location.hash) navigate(route(location.href),false);
})();
