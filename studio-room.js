/* Real Blender renders; no data collection, no autoplay, no third-party viewer. */
(() => {
  const section = document.querySelector('.studio-room');
  if (!section) return;
  const modes = section.querySelector('.room-modes');
  const stage = section.querySelector('.room-stage');
  const night = stage.querySelector('[data-room-mode="night"]');
  const full = section.querySelector('.room-status a');
  const status = section.querySelector('.room-narration');
  const buttons = [...modes.querySelectorAll('button[data-mode]')];
  const sources = {day:full.getAttribute('href'),night:night.dataset.src};
  let desired = 'day', request = 0;
  function show(mode) {
    if (!sources[mode]) return;
    const id = ++request; desired = mode;
    if (mode === 'night' && !night.getAttribute('src')) night.src = sources.night;
    const commit = () => {
      if (id !== request || desired !== mode) return;
      stage.dataset.lighting = mode;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      full.href = sources[mode];
      status.textContent = mode === 'day' ? 'Golden hour · soft sunlight and amber wood.' : 'After hours · paper lanterns and moonlight.';
    };
    if (mode === 'day' || (night.complete && night.naturalWidth > 0)) { commit(); return; }
    status.textContent = 'Preparing the after-hours view…';
    night.decode().then(commit).catch(() => {
      if (id !== request) return;
      desired = 'day';
      status.textContent = 'After-hours view could not load. Golden hour is still available.';
      night.removeAttribute('src');
    });
  }
  buttons.forEach(button => button.addEventListener('click', () => show(button.dataset.mode)));
  modes.hidden = false;
})();
