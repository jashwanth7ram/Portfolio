// The rise and fan follow the scroll position, including when scrolling back up.
// Use the untransformed row for measurement so moving the cards cannot feed
// back into the calculation. No CSS scroll timeline support is required.
const work = document.querySelector('#work');
const row = work.querySelector('.row');
const tiles = [...row.children];
const phone = matchMedia('(max-width:760px)');
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const clamp = n => Math.max(0, Math.min(n, 1));
const title = work.querySelector('header');
let progress, frame, lastTime;
let previousKey;

function renderCards(now) {
  frame = 0;
  const height = window.innerHeight;
  const top = row.getBoundingClientRect().top;
  const bounds = work.getBoundingClientRect();
  const bottom = bounds.bottom;
  // Delay the two title lines until the panel has actually scrolled in.
  if (bounds.top < height * .65 && !title.classList.contains('entering')) title.className = 'entering';
  else if ((bounds.top >= height * .88 || !title.className) && !title.classList.contains('waiting')) title.className = 'waiting';
  const start = 1.02 * height;
  const finish = (phone.matches ? .41 : .54) * height;
  const instant = reduced.matches || row.matches(':focus-within');
  const target = instant ? 1 : clamp((start - top) / (start - finish));
  // Keep a quick trackpad swipe visible while still tracking a slow drag.
  if (progress === undefined || instant || bottom <= 0 || top >= start) {
    progress = target;
  } else {
    const dt = Math.min(48, now - lastTime);
    progress += (target - progress) * (1 - Math.exp(-dt / 135));
  }
  lastTime = now;
  if (Math.abs(progress - target) < .001) progress = target;
  // Avoid rewriting offscreen transforms while scrolling later sections.
  const key = [progress, height, phone.matches].join(':');
  if (progress === target && previousKey === key) return;
  previousKey = key;
  const remaining = 1 - progress;
  const stacked = phone.matches;
  tiles.forEach((tile, i) => {
    // Desktop cards start on top of one another and fan out horizontally.
    // In the vertical layout the three layers lift in close succession.
    const x = stacked ? 0 : (1 - i) * 82 * remaining ** 1.18;
    const y = height * (stacked ? .21 + i * .14 : .26) * remaining;
    tile.style.setProperty('--slide-x', x.toFixed(2) + '%');
    tile.style.setProperty('--slide-y', y.toFixed(2) + 'px');
    tile.style.setProperty('--art-y', (remaining * 22).toFixed(2) + '%');
  });
  if (progress !== target) frame = requestAnimationFrame(renderCards);
}
function queueCards() {
  if (!frame) {
    lastTime = performance.now() - 16;
    frame = requestAnimationFrame(renderCards);
  }
}
renderCards(performance.now());
addEventListener('scroll', queueCards, {passive:true});
addEventListener('resize', queueCards);
row.addEventListener('focusin', queueCards);
row.addEventListener('focusout', queueCards);
reduced.addEventListener('change', queueCards);

// Let the remaining reveals finish even after scrolling stops, as in the film.
for (const group of document.querySelectorAll('.skills dl, .nodes, .map .row')) {
  [...group.children].forEach((el, i) => el.style.setProperty('--index', i));
}
// Observe the fixed containers, never a child moving through the viewport.
if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const section = entry.target;
      if (entry.intersectionRatio >= .15 || entry.boundingClientRect.top <= 0) {
        section.classList.remove('waiting');
        section.classList.add('entering');
      } else if (!entry.isIntersecting) {
        section.classList.remove('entering');
        section.classList.add('waiting');
      }
    }
  }, {threshold: [0, .15]});
  document.querySelectorAll('.skills, .map h2, .nodes, .map .row, #details h2, #contact')
    .forEach(section => {
      section.classList.add('waiting');
      reveals.observe(section);
    });
}
