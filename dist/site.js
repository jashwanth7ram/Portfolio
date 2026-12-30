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

const graph=document.querySelector('.map svg');
function connect(){
 const w=graph.clientWidth,h=graph.clientHeight;
 graph.replaceChildren();
 for(const [i,j,lane] of [[0,0,.3],[0,2,.76],[1,0,.56],[1,2,.43],[2,1,.5],[3,2,.64],[4,2,.27]]){
  const x=w*(i+.5)/5,end=w*(j+.5)/3,y=h*lane;
  const path=document.createElementNS(graph.namespaceURI,'path');
  path.setAttribute('d','M'+x+' 0 V'+(y-13)+' Q'+x+' '+y+' '+(x+Math.sign(end-x)*9)+' '+y+' H'+(end-Math.sign(end-x)*9)+' Q'+end+' '+y+' '+end+' '+(y+13)+' V'+h);
  path.setAttribute('fill','none');path.setAttribute('pathLength','1');
  path.style.setProperty('--index',i);path.dataset.target=j;graph.append(path);
 }
}
new ResizeObserver(connect).observe(graph);
document.querySelectorAll('.map a').forEach((a,j)=>{
 function mark(on){
  for(const path of graph.children){
   path.style.opacity=on && Number(path.dataset.target)!==j?'.13':'1';
   path.style.strokeWidth=on && Number(path.dataset.target)===j?'2.5':'1';
  }
 }
 for(const e of ['mouseenter','focus']) a.addEventListener(e,()=>mark(true));
 for(const e of ['mouseleave','blur']) a.addEventListener(e,()=>mark(false));
});

const hero = document.querySelector('.hero');
const portrait = hero.querySelector('video');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
window.addEventListener('resize',updatePage);
function updatePage() {
  if (!motion.matches && portrait.readyState >= 2 && !portrait.seeking) {
    const progress = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
    const time = progress * (portrait.duration - 0.05);
    if (Math.abs(time - portrait.currentTime) > 0.025) portrait.currentTime = time;
  }
  document.querySelector('.dock').classList.toggle('opening',hero.getBoundingClientRect().bottom>76);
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
