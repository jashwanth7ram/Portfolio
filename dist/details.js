(() => {
  const track = document.querySelector('.project-track');
  const stage = track.querySelector('.project-stage');
  const tabs = [...stage.querySelectorAll('.tabs a')];
  const panels = [...stage.querySelectorAll('article')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stops = panels.map((panel, index) => {
    const stop = document.createElement('span');
    stop.className = 'project-stop';
    stop.style.setProperty('--index', index);
    stop.setAttribute('aria-hidden', 'true');
    return stop;
  });
  // One natural scroll interval per change, with room to read the last panel.
  track.style.setProperty('--distance', panels.length - .45);
  let pinned, active, pinTop, interval, queued;

  function show(index) {
    if (active === index) return;
    active = index;
    panels.forEach((panel, i) => {
      panel.classList.toggle('is-up', pinned && i <= index);
      panel.inert = pinned && i !== index;
      if (i === Math.max(0, index)) tabs[i].setAttribute('aria-current', 'location');
      else tabs[i].removeAttribute('aria-current');
    });
  }

  function update() {
    queued = false;
    if (!pinned) {
      const current = panels.findLastIndex(p => p.getBoundingClientRect().top <= innerHeight * .55);
      show(Math.max(0, current));
      return;
    }
    const top = track.getBoundingClientRect().top;
    if (top > innerHeight * .94) return show(-1);
    if (top > innerHeight * .69 && active === -1) return;
    // A small dead zone prevents trackpad jitter from undoing a transition.
    const position = (pinTop - top) / interval;
    const bias = position > active ? -.045 : .045;
    show(Math.max(0, Math.min(panels.length - 1, Math.round(position + bias))));
  }

  function configure() {
    // Preserve normal article layout when a panel would exceed the screen.
    track.classList.toggle('is-pinned', !reducedMotion.matches);
    pinTop = parseFloat(getComputedStyle(stage).top);
    pinned = !reducedMotion.matches && stage.offsetHeight + pinTop <= innerHeight;
    track.classList.toggle('is-pinned', pinned);
    // Native hash links target points along the track, independent of the
    // moving art. This keeps the cards, selector, and browser history in sync.
    panels.forEach((panel, i) => {
      const id = tabs[i].hash.slice(1);
      if (pinned) {
        panel.removeAttribute('id');
        stops[i].id = id;
        track.insertBefore(stops[i], stage);
      } else {
        stops[i].remove();
        panel.id = id;
      }
    });
    if (pinned) interval = stops[1].offsetTop - stops[0].offsetTop;
    active = undefined;
    update();
  }
  configure();
  window.addEventListener('scroll', () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }, {passive:true});
  window.addEventListener('resize', configure);
  window.addEventListener('pageshow', update);
  reducedMotion.addEventListener('change', configure);
})();
