const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
const mobile = matchMedia('(max-width: 760px)');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.hidden = mobile.matches && !open;
}
setMenu(false);
mobile.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', event => {
  if (mobile.matches && event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
for (const root of document.querySelectorAll('[data-filter-area]')) {
  const buttons = [...root.querySelectorAll('[data-filter]')];
  const items = [...root.querySelectorAll('[data-group]')];
  function select(active) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button === active));
    for (const item of items) {
      item.hidden = active.dataset.filter !== 'all' && active.dataset.filter !== item.dataset.group;
    }
  }
  for (const button of buttons) button.addEventListener('click', () => select(button));
  if (buttons.length) select(buttons[0]);
}
const viewer = document.querySelector('.viewer');
const viewerImg = viewer.querySelector('img');
const caption = viewer.querySelector('.viewer-caption');
const images = [...document.querySelectorAll('[data-enlarge]')];
let current;
let sequence = [];

function show(link) {
  current = link;
  const preview = link.querySelector('img');
  viewerImg.src = link.getAttribute('href');
  viewerImg.alt = preview.alt;
  caption.textContent = preview.alt;
}
function move(by) {
  const i = sequence.indexOf(current);
  show(sequence[(i + by + sequence.length) % sequence.length]);
}
for (const link of images) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (typeof viewer.showModal !== 'function') return;
    event.preventDefault();
    sequence = images.filter(candidate => candidate.closest('section') === link.closest('section'));
    for (const button of viewer.querySelectorAll('[data-step]')) button.hidden = sequence.length < 2;
    show(link);
    viewer.showModal();
  });
}
for (const button of viewer.querySelectorAll('[data-step]')) {
  button.addEventListener('click', () => move(Number(button.dataset.step)));
}
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'ArrowRight') move(1);
});
viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const {left,right,top,bottom} = viewer.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) viewer.close();
});
const dimensions = document.querySelector('[data-dimensions]');
if (dimensions) {
  const paper = document.querySelector('.paper');
  const sizes = {small:'10 × 15 см',a4:'21 × 29,7 см',a3:'29,7 × 42 см'};
  for (const input of document.querySelectorAll('[name=size]')) {
    input.addEventListener('change', () => {
      paper.dataset.size = input.value;
      dimensions.textContent = sizes[input.value];
    });
  }
}

const dots=[...document.querySelectorAll('.dots button')]
const slides=[...document.querySelectorAll('.slides a')]
let index=0
function choose(n){
 index=(n+dots.length)%dots.length
 dots.forEach((dot,i)=>{
 dot.setAttribute('aria-pressed',String(index===i))
 slides[i].classList.toggle('current',index===i)
 slides[i].inert=index!==i
 })
}
choose(0)
dots.forEach((dot,i)=>dot.onclick=()=>choose(i))
const deck=document.querySelector('.slides')
let x,y
deck.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
deck.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>Math.max(45,Math.abs(e.changedTouches[0].clientY-y)))choose(index-Math.sign(dx))}
document.querySelector('.show').onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){choose(index+(e.key==='ArrowRight'?1:-1));dots[index].focus()}}
