// Original slow pentatonic score. The drone, plucked strings, flute and room are
// synthesised on demand. No audio files, streaming services or autoplay needed.
const score = (() => {
  let ctx, bus, space, out, playing = false, loop, next, beat = 0, fadeOut;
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
  function queue(){
    while(next<ctx.currentTime+.55){
      const pos=beat%64;
      if(beat%2===0)note(next,[165,220,220.25,110][beat/2%4],6.8,.072,'string');
      if(beat%16===0)note(next,beat%32===0?660:440,8,.037,'bell');
      const n=melody.find(m=>m[0]===pos);
      if(n)note(next+.14,220*Math.pow(2,n[1]/12),n[2]*step,.125,'flute');
      next+=step;beat++;
    }
  }
  function volume(value){
    if(out) out.gain.setTargetAtTime(playing ? Number(value)*.01 : 0,ctx.currentTime,.14);
  }
  async function toggle(value){
    if(!ctx) connect();
    clearTimeout(fadeOut);
    clearInterval(loop);
    if(!playing) {
      await ctx.resume();
      playing=true;
      if(!next || next<ctx.currentTime) next=ctx.currentTime+.05;
      queue();loop=setInterval(queue,250);
    } else {
      playing=false;
      fadeOut=setTimeout(()=>ctx.suspend(),700);
    }
    volume(value);
    return playing;
  }
  return {toggle,volume};
})();
