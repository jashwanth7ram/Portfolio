for (const button of document.querySelectorAll('[data-dialog]')) {
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => document.getElementById(button.dataset.dialog).showModal());
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close-button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

const mailForm = document.querySelector('.mail-form');
const message = mailForm.elements.message;
message.addEventListener('input', () => message.setCustomValidity(''));
mailForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!message.value.trim()) {
    message.setCustomValidity('Please enter a message.');
    message.reportValidity();
    return;
  }
  const sender = mailForm.elements.sender.value.trim();
  const email = mailForm.elements.email.value.trim();
  const subject = encodeURIComponent('Portfolio inquiry from ' + sender);
  const body = encodeURIComponent([message.value.trim(), '', sender, email].join('\n').replace(/\n/g, '\r\n'));
  window.location.href = mailForm.action + '?subject=' + subject + '&body=' + body;
});

const hero = document.querySelector('.hero');
const portrait = hero.querySelector('video');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const links = [...document.querySelectorAll('.dock a')];
function updatePage() {
  if (!motion.matches && portrait.readyState >= 2 && !portrait.seeking) {
    const progress = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
    const time = progress * (portrait.duration - 0.05);
    if (Math.abs(time - portrait.currentTime) > 0.025) portrait.currentTime = time;
  }
  const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atBottom ? links.at(-1) : links.findLast(link =>
    document.querySelector(link.hash).getBoundingClientRect().top <= innerHeight * 0.42
  ) || links[0];
  for (const link of links) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
function setMotion() {
  if (motion.matches) portrait.removeAttribute('src');
  else portrait.src = 'assets/portrait-open.mp4';
  portrait.load();
}
motion.addEventListener('change', setMotion);
portrait.addEventListener('seeked', updatePage);
portrait.addEventListener('loadeddata', updatePage);
window.addEventListener('scroll', updatePage, {passive:true});
window.addEventListener('hashchange', updatePage);
setMotion();
updatePage();

const sparks = document.querySelector('.blueprint-particles');
if (!motion.matches) {
  for (let i = 0; i < 38; i++) {
    const spark = document.createElement('i');
    spark.style.left = (i * 37 + 11) % 100 + '%';
    spark.style.top = (i * 23 + i * i * 3) % 100 + '%';
    spark.style.setProperty('--spark-delay', (i % 11) * 0.065 + 's');
    spark.style.setProperty('--spark-size', i % 6 === 0 ? '4px' : '2px');
    sparks.append(spark);
  }
}
