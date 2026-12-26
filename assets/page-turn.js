// One quiet paper rustle for site navigation and the illustrated reader.
window.pageTurn = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let context, paper, last = -Infinity;

  function prepare() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      context ??= new Audio();
      if (context.state === 'suspended') context.resume().catch(() => {});
      if (paper) return;
      paper = context.createBuffer(1, Math.ceil(context.sampleRate * .16), context.sampleRate);
      const samples = paper.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const t = i / samples.length;
        const envelope = Math.sin(Math.PI * t) ** 2 * (1 - t);
        samples[i] = (Math.random() * 2 - 1) * envelope;
      }
    } catch { /* Navigation still works without audio. */ }
  }

  function play(level = 1) {
    if (!level || document.hidden || performance.now() - last < 170) return;
    prepare();
    if (!paper || context.state === 'closed') return;
    try {
      rustle(level);
      last = performance.now();
    } catch { /* Audio is optional, including after a device change. */ }
  }

  function rustle(level) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = paper;
    filter.type = 'bandpass';
    filter.Q.value = .8;
    filter.frequency.setValueAtTime(2400, context.currentTime);
    filter.frequency.exponentialRampToValueAtTime(550, context.currentTime + paper.duration);
    gain.gain.value = .09 * level;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
  }

  // The reader is a separate document. Let the cue finish before unloading it.
  let departure;
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-reader], .site-nav a, a.back');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.altKey || event.shiftKey || link.target ||
        link.hasAttribute('download') || link.origin !== location.origin) return;
    event.preventDefault();
    if (departure) return;
    play();
    if (!reduced.matches) {
      document.body.animate?.([{opacity:1}, {opacity:.8}, {opacity:1}], {duration:400, easing:'ease-in-out'});
    }
    departure = setTimeout(() => {
      departure = null;
      location.assign(link.href);
    }, 180);
  });
  window.addEventListener('pagehide', () => {
    clearTimeout(departure);
    departure = null;
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') play();
  });
  return {prepare, play};
})();
