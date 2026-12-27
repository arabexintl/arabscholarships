// Shared by studyinuae, studyinkuwait and studyinoman.
// data-closes on an opportunity is the moment applications close, with its time zone.
// When a new intake is announced, change data-closes and the dates written in the page.
const ARABEX_WHATSAPP = '917994514263';
const DAY = 864e5;

function refreshStatus() {
  document.querySelectorAll('[data-closes]').forEach(el => {
    const left = Date.parse(el.dataset.closes) - Date.now();
    const closed = left <= 0;
    el.dataset.state = closed ? 'closed' : 'open';
    const days = Math.floor(left / DAY);
    const text = closed ? tr('Applications closed')
      : days < 1 ? tr('Closes within 24 hours') : days === 1 ? tr('Open, 1 day left') : tr('Open, {n} days left', { n: days });
    el.querySelectorAll('[data-status]').forEach(s => { if (s.textContent !== text) s.textContent = text; });
    el.querySelectorAll('[data-apply]').forEach(a => { a.hidden = closed; a.style.display = closed ? 'none' : ''; });
  });
}
refreshStatus();
setInterval(refreshStatus, 60000);
document.addEventListener('langchange', refreshStatus);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshStatus(); });

// The form builds a WhatsApp message. This site stores nothing: the visitor presses send in WhatsApp.
const form = document.getElementById('assist');
const $ = id => document.getElementById(id);

document.querySelectorAll('[data-ask]').forEach(a =>
  a.addEventListener('click', () => { $('opportunity').value = a.dataset.ask; }));

function errorFor(input) {
  const value = input.value.trim();
  if (!value) return input.dataset.error;
  if (input.id === 'phone') {
    const digits = value.replace(/\D/g, '');
    if (!/^\+?[\d\s().-]+$/.test(value) || digits.length < 8 || digits.length > 15) return 'Enter the full number with the country code.';
  }
  return '';
}
function setError(input, text) {
  $(input.id + '-err').textContent = tr(text);
  input.setAttribute('aria-invalid', !!text);
}

document.addEventListener('langchange', () =>
  form.querySelectorAll('[aria-invalid=true]').forEach(i => setError(i, errorFor(i))));
form.addEventListener('input', e => {
  $('sent').hidden = true;
  if (e.target.getAttribute('aria-invalid') === 'true') setError(e.target, errorFor(e.target));
});
form.addEventListener('submit', e => {
  e.preventDefault();
  let first;
  form.querySelectorAll('[data-error]').forEach(input => {
    const text = errorFor(input);
    setError(input, text);
    if (text && !first) first = input;
  });
  if (first) { first.focus(); return; }
  const lines = [`Hello Arabex, I need help with ${form.dataset.country}.`, ''];
  form.querySelectorAll('[data-label]').forEach(i => {
    if (i.value.trim()) lines.push(`${i.dataset.label}: ${i.value.trim()}`);
  });
  const text = lines.join('\n');
  const url = `https://wa.me/${ARABEX_WHATSAPP}?text=${encodeURIComponent(text)}`;
  $('preview').textContent = text;
  $('open-wa').href = url;
  $('sent').hidden = false;
  $('sent').focus();
  window.open(url, '_blank', 'noopener');
});
