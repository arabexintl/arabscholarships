// Application windows. "closes" is the last day to apply, counted in Qatar time (UTC+3).
// "expected" marks a date the institution has not confirmed, so no countdown is shown.
// Update these dates, and the matching text in the pages, for each new intake.
const OPPORTUNITIES = {
  ri: { name: 'Religious Institute, Doha', closes: '2026-12-31', expected: true },
  di: { name: 'Doha Institute for Graduate Studies', closes: '2027-01-15' },
  hb: { name: 'Hamad Bin Khalifa University (HBKU)', closes: '2027-02-01' },
  qu: { name: 'Qatar University graduate scholarships', closes: '2027-02-28' },
};
const DAY = 864e5;
const SEASON = [Date.parse('2026-09-01T00:00+03:00'), Date.parse('2027-03-01T00:00+03:00')];

// Days left after today; negative once the deadline day has ended in Qatar.
function daysLeft(key) {
  const end = Date.parse(OPPORTUNITIES[key].closes + 'T00:00+03:00') + DAY;
  return Math.ceil((end - Date.now()) / DAY) - 1;
}
const isClosed = key => daysLeft(key) < 0;

function statusText(key) {
  const n = daysLeft(key);
  if (OPPORTUNITIES[key].expected) {
    return tr(n < 0 ? 'Expected closing date has passed' : 'Open, closing date not confirmed');
  }
  if (n < 0) return tr('Applications closed');
  if (n === 0) return tr('Closes today');
  return n === 1 ? tr('Open, 1 day left') : tr('Open, {n} days left', { n });
}

function refreshStatus() {
  document.querySelectorAll('[data-opp]').forEach(el => {
    const key = el.dataset.opp;
    el.dataset.state = isClosed(key) ? 'closed' : 'open';
    el.querySelectorAll('[data-status]').forEach(s => {
      const text = statusText(key);
      if (s.textContent !== text) s.textContent = text;
    });
    const radio = el.querySelector('input[name=opportunity]');
    if (radio) {
      radio.disabled = isClosed(key);
      if (radio.disabled && radio.checked) {
        radio.checked = false;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
  });
  const now = (Date.now() - SEASON[0]) / (SEASON[1] - SEASON[0]);
  document.querySelectorAll('[data-today]').forEach(el => {
    el.hidden = now < 0 || now > 1;
    el.style.left = now * 100 + '%';
  });
}
refreshStatus();
setInterval(refreshStatus, 60000);
document.addEventListener('langchange', refreshStatus);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshStatus(); });

// Phone menu
const menu = document.querySelector('.menu');
const nav = document.querySelector('.top nav');
const setMenu = open => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
};
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});

// Program filter
const filters = document.querySelector('.filters');
if (filters) {
  const showPrograms = () => {
    const level = filters.querySelector('[aria-pressed=true]').dataset.level;
    let shown = 0;
    document.querySelectorAll('.progs li').forEach(li => {
      li.hidden = level !== 'all' && li.dataset.level !== level;
      if (!li.hidden) shown++;
    });
    document.getElementById('count').textContent = tr('Showing {n} programs', { n: shown });
  };
  filters.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
    showPrograms();
  });
  document.addEventListener('langchange', showPrograms);
}
