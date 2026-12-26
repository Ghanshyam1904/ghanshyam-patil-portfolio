const nav = document.querySelector('#menu');
const toggle = document.querySelector('.menu-toggle');
function setMenu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
});
matchMedia('(max-width:800px)').addEventListener('change', () => setMenu(false));
const sections = Array.from(nav.querySelectorAll('a'), link => [link, document.querySelector(link.hash)]);
function followScroll() {
  const nearEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  const active = nearEnd ? sections.at(-1) : sections.filter(([,s]) => s.getBoundingClientRect().top <= 135).at(-1);
  for (const pair of sections) {
    if (active === pair) pair[0].setAttribute('aria-current','location');
    else pair[0].removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',followScroll,{passive:true});
window.addEventListener('resize',followScroll);
followScroll();

const address = document.querySelector('#email').textContent;
const copyStatus = document.querySelector('#copy-status');
let clearStatus;
document.querySelector('#copy').addEventListener('click', async () => {
  clearTimeout(clearStatus);
  try {
    await navigator.clipboard.writeText(address);
    copyStatus.textContent = 'Email address copied.';
  } catch {
    const selection = getSelection();
    selection.selectAllChildren(document.querySelector('#email'));
    copyStatus.textContent = 'Email address selected. Use Copy to save it.';
  }
  clearStatus = setTimeout(() => {copyStatus.textContent = '';},3500);
});

const form = document.querySelector('#message');
const statusLine = document.querySelector('#send-status');
const send = form.querySelector('button[type="submit"]');
const sendLabel = send.querySelector('span');
const fields = ['name', 'email', 'phone', 'message'].map(key => form.elements.namedItem(key));

form.hidden = false;

function showStatus(state, message, reference = '') {
  statusLine.dataset.state = state;
  statusLine.textContent = message;
  if (reference) statusLine.append(' Reference ' + reference + '.');
  if (state === 'error') {
    const link = document.createElement('a');
    const [name, email, phone, note] = fields.map(field => field.value);
    const subject = 'Portfolio inquiry ' + reference;
    const body = [note, '', name, email, phone].join('\r\n').trim();
    link.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    link.textContent = 'Email Ghanshyam directly';
    statusLine.append(' ', link, '.');
  }
}

function makeReference() {
  return 'GP-' + Array.from(crypto.getRandomValues(new Uint8Array(5)),
    byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
}

async function submitContact(data, signal) {
  const response = await fetch(form.action, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data), credentials: 'omit', signal
  });
  const result = await response.json();
  if (result.state === 'invalid') return 'invalid';
  if (result.reference !== data.reference) return 'unconfirmed';
  if (!response.ok) return result.state === 'rejected' ? 'rejected' : 'unconfirmed';
  return result.state;
}

let pendingReference;
form.addEventListener('input', event => {
  pendingReference = undefined;
  event.target.setCustomValidity('');
  if (!send.disabled) showStatus('', '');
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (send.disabled) return;
  if (form.elements.namedItem('_honeypot').value) {
    showStatus('error', 'The form could not be verified.');
    return;
  }
  for (const field of fields) {
    field.value = field.value.trim();
    if (field.required && !field.value) field.setCustomValidity('Please fill in this field.');
    if (field.name === 'phone' && field.value && !/^\+?\d{7,15}$/.test(field.value.replace(/[ ().-]/g, ''))) {
      field.setCustomValidity('Enter a mobile number with 7 to 15 digits, including any country code.');
    }
  }
  if (!form.reportValidity()) return;

  const reference = pendingReference ||= makeReference();
  const data = { reference, _honeypot: '' };
  fields.forEach(field => { data[field.name] = field.value; });
  send.disabled = true;
  sendLabel.textContent = 'Sending…';
  fields.forEach(field => { field.readOnly = true; });
  showStatus('', '');
  const controller = new AbortController();
  const slow = setTimeout(() => showStatus('waiting', 'Still sending. Please keep this page open.'), 6000);
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const state = await submitContact(data, controller.signal);
    if (state === 'accepted' || state === 'sent') {
      pendingReference = undefined;
      form.reset();
      showStatus('success', 'Thanks! Your message was accepted for delivery.', reference);
    } else if (state === 'invalid') {
      showStatus('error', 'Please check your name, email, mobile number and message.');
    } else if (state === 'rejected') {
      showStatus('error', 'The email service could not send this message.', reference);
    } else {
      showStatus('error', 'Email sending was not confirmed. Your text is still here.', reference);
    }
  } catch {
    showStatus('error', 'The connection was interrupted. Email sending was not confirmed.', reference);
  } finally {
    clearTimeout(slow);
    clearTimeout(timer);
    fields.forEach(field => { field.readOnly = false; });
    send.disabled = false;
    sendLabel.textContent = 'Send message';
  }
});

for (const link of document.querySelectorAll('[data-for]')) {
  const modal = document.getElementById(link.dataset.for);
  link.addEventListener('click', () => modal.showModal());
  modal.addEventListener('click', e => {
    if (e.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) modal.close();
  });
}
