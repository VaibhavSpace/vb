// Original slow pentatonic score. The drone, plucked strings, flute and room are
// synthesised on demand. Recorded pieces stream only on selection.
const score = (() => {
  let ctx, bus, space, out, playing = false, loop, next, beat = 0, fadeOut;
  let current = 'original', generation = 0;
  const recordings = new Map();
  const step = 1.25;
  const melody = [
    [0,0,2.1],[3,2,1.1],[4,4,2.6],[7,7,1.8],[9,4,1.4],[11,2,2.9],
    [16,-3,1.4],[18,0,2.4],[21,2,1.3],[23,4,2.1],[26,2,1.5],[28,0,2.8],
    [32,7,2.6],[35,9,1.1],[36,7,1.6],[38,4,2.7],[42,2,1.3],[43,4,1.5],[45,7,2],
    [49,4,1.7],[51,2,1.1],[52,0,2.8],[56,-5,1.6],[58,-3,1.2],[60,0,3]
  ];
  function connect(){
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    bus = ctx.createGain();
    out = ctx.createGain();
    out.gain.value = 0;
    // The live score and each recording have separate gain controls for crossfades.
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass'; soft.frequency.value = 2800;
    bus.connect(soft).connect(out).connect(ctx.destination);
    space = ctx.createConvolver();
    const room = ctx.createBuffer(2,Math.floor(ctx.sampleRate*4.8),ctx.sampleRate);
    for(let c=0;c<2;c++){
      const data = room.getChannelData(c);
      for(let k=0;k<data.length;k++) data[k]=(Math.random()*2-1)*Math.pow(1-k/data.length, 3.2);
    }
    space.buffer = room;
    const wet = ctx.createGain();
    wet.gain.value=.62;
    bus.connect(space).connect(wet).connect(soft);
    // Two gently beating pairs underpin the melody.
    for(const [freq,level] of [[110,.078],[110.14,.047],[165,.044],[220.12,.028]]){
      const osc=ctx.createOscillator(), gain=ctx.createGain();
      osc.frequency.value=freq;
      gain.gain.value=level;
      osc.connect(gain).connect(bus);
      osc.start();
    }
  }
  function note(t,hz,duration,level,voice){
    const pan=ctx.createStereoPanner();
    pan.pan.value=voice==='flute' ? .13 : -.24;
    pan.connect(bus);
    const envelope=ctx.createGain(), gain=envelope.gain;
    const attack=voice==='flute' ? .34 : .095;
    gain.setValueAtTime(0,t);
    gain.linearRampToValueAtTime(level,t+attack);
    if(voice==='flute') gain.linearRampToValueAtTime(level*.77,t+duration*.65);
    gain.exponentialRampToValueAtTime(.00004,t+duration);
    envelope.connect(pan);
    const partials=voice==='flute'?[1,.13,.045]:[1,.32,.09,.06,.026,.016];
    partials.forEach((amount,i)=>{
      const o=ctx.createOscillator(), g=ctx.createGain();
      g.gain.value=amount;
      o.connect(g).connect(envelope);
      const f=hz*(i+1);
      o.frequency.setValueAtTime(f*(voice==='flute'?.974:1.003),t);
      o.frequency.exponentialRampToValueAtTime(f,t+attack*.82);
      if(voice==='flute' && i===0) {
        const vibrato=ctx.createOscillator(), depth=ctx.createGain();
        vibrato.frequency.value=4.7;
        depth.gain.setValueAtTime(0,t);
        depth.gain.linearRampToValueAtTime(5,t+.65);
        vibrato.connect(depth).connect(o.detune);
        vibrato.start(t);vibrato.stop(t+duration);
      }
      o.start(t);o.stop(t+duration+.03);
    });
  }
  // A slower live meditation for four gently overlapping drone strings.
  function tanpura(t, position) {
    const string = position % 4;
    const hz = [165,220,220.25,110][string];
    const pan = ctx.createStereoPanner();
    pan.pan.value = [-.18,-.05,.08,.18][string];
    pan.connect(bus);
    const voice = ctx.createGain();
    voice.connect(pan);
    const level = [.065,.053,.052,.07][string];
    voice.gain.setValueAtTime(0,t);
    voice.gain.linearRampToValueAtTime(level,t+.09);
    voice.gain.exponentialRampToValueAtTime(.00002,t+9);
    [1,.48,.33,.19,.13,.08,.045,.028,.015].forEach((amplitude,i) => {
      const tone = ctx.createOscillator(), partial = ctx.createGain();
      const center = hz*(i+1);
      tone.frequency.setValueAtTime(center*1.004,t);
      tone.frequency.exponentialRampToValueAtTime(center,t+.35);
      partial.gain.setValueAtTime(amplitude,t);
      partial.gain.exponentialRampToValueAtTime(amplitude/(1+i),t+4);
      tone.connect(partial).connect(voice);
      tone.start(t);
      tone.stop(t+9.1);
    });
    if (position % 24 === 0) note(t+.24,position % 48 ? 660 : 440,10,.027,'bell');
  }
  function queue(){
    // Skip missed scheduling windows after a background tab wakes up.
    if (next < ctx.currentTime - .55) next = ctx.currentTime+.05;
    while(next<ctx.currentTime+.55){
      if (current === 'meditation') {
        tanpura(next,beat);
        next += [1.63,1.33,1.48,2.38][beat++ % 4];
        continue;
      }
      const pos=beat%64;
      if(beat%2===0)note(next,[165,220,220.25,110][beat/2%4],6.8,.072,'string');
      if(beat%16===0)note(next,beat%32===0?660:440,8,.037,'bell');
      const n=melody.find(m=>m[0]===pos);
      if(n)note(next+.14,220*Math.pow(2,n[1]/12),n[2]*step,.125,'flute');
      next+=step;beat++;
    }
  }
  function recording(name) {
    if (!recordings.has(name)) {
      const audio = new Audio('audio/'+name+'.mp3');
      audio.loop = true;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);
      recordings.set(name,{audio,gain});
    }
    return recordings.get(name);
  }
  function volume(value) {
    if (!ctx) return;
    const target = playing ? Number(value)*.01 : 0;
    out.gain.setTargetAtTime(recordings.has(current) ? 0 : target,ctx.currentTime,.11);
    recordings.forEach(({gain},name) => {
      gain.gain.setTargetAtTime(name === current ? target : 0,ctx.currentTime,.11);
    });
  }
  async function set(name,value,play) {
    if (!ctx) connect();
    const ticket = ++generation;
    const file = name !== 'original' && name !== 'meditation';
    clearTimeout(fadeOut);
    if (play) {
      // Start from the interaction itself so mobile playback is permitted.
      const resume = ctx.resume();
      const stream = file ? recording(name).audio.play() : undefined;
      try {
        await Promise.all([resume,stream]);
      } catch (error) {
        if (generation !== ticket) return;
        if (file) recordings.get(name).audio.pause();
        if (!playing) ctx.suspend();
        throw error;
      }
      if (generation !== ticket) return;
    }
    clearInterval(loop);
    if (current !== name) { next = 0; beat = 0; }
    current = name;
    playing = play;
    if (playing && !file) {
      if (!next || next<ctx.currentTime) next=ctx.currentTime+.05;
      queue();
      loop=setInterval(queue,250);
    }
    volume(value);
    fadeOut=setTimeout(()=>{
      recordings.forEach(({audio},key) => {
        if (!playing || key !== current) audio.pause();
      });
      if (!playing) ctx.suspend();
    },650);
    return playing;
  }
  return {set,volume};
})();
