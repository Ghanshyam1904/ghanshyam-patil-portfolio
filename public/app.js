const header = document.querySelector('.header');
const menu = document.querySelector('.menu');
const navItems = [...document.querySelectorAll('#nav a')];
const sections = navItems.map(a => document.querySelector(a.hash));
const footer = document.querySelector('#contact');

function toggleNav(open) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => toggleNav(!header.classList.contains('expanded')));
document.addEventListener('click', e => {
  if (header.classList.contains('expanded') && !menu.contains(e.target)) toggleNav(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('expanded')) {
    toggleNav(false);
    menu.focus();
  }
});
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) toggleNav(false);
});
matchMedia('(max-width:800px)').addEventListener('change', () => toggleNav(false));

let lastActive = -2;
function updateNav() {
  header.classList.toggle('scrolled', window.scrollY > 24);
  const line = Math.max(100, window.innerHeight * .3);
  let index = sections.reduce((found,s,i) => s.getBoundingClientRect().top <= line ? i : found, 0);
  const atEnd = footer.getBoundingClientRect().bottom <= window.innerHeight + 2;
  if (atEnd) index = location.hash === '#about' ? sections.length - 1 : -1;
  if (index !== lastActive) {
    navItems.forEach((a,i) => i === index ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
    lastActive = index;
  }
}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('resize',updateNav);
window.addEventListener('pageshow',updateNav);
window.addEventListener('hashchange',updateNav);
updateNav();

const modal = document.querySelector('#detail');
const modalContent = modal.querySelector('#detail-content');
const closeButton = modal.querySelector('.close');
document.querySelectorAll('.card').forEach(card => {
  card.querySelector('.details').addEventListener('click', () => {
    modal.querySelector('h2').textContent = card.querySelector('h3').textContent;
    modalContent.replaceChildren(card.querySelector('template').content.cloneNode(true));
    modal.showModal();
    modal.querySelector(".modal").scrollTop = 0;
  });
});
closeButton.addEventListener('click',() => modal.close());
modal.addEventListener('click',e => {
  if (e.target === modal) modal.close();
});

const email = document.querySelector('#email');
const message = document.querySelector('#copy-result');
let dismissMessage;
document.querySelector('#copy-email').addEventListener('click', async () => {
  clearTimeout(dismissMessage);
  try {
    await navigator.clipboard.writeText(email.textContent);
    message.textContent = 'Email copied';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(email);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    if (copied) selection.removeAllRanges();
    message.textContent = copied ? 'Email copied' : 'Email selected. Use Copy to save it.';
  }
  dismissMessage = setTimeout(() => { message.textContent = ''; }, 3000);
});
