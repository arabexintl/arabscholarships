// English and Malayalam. The pages are written in English; the data-dict file next to each section
// holds the Malayalam. It is loaded only when Malayalam is chosen.
// Each entry is the English text of one block. Tags inside it are written <1>text</1>, or <1/> when
// the tag is translated on its own (dates, live status, nested tags).
// If the English changes and its entry does not, that block simply shows in English.
// A page link with ?lang=ml opens in Malayalam.
(() => {
  const root = document.documentElement;
  const dictUrl = new URL(document.currentScript.dataset.dict, document.baseURI).href;
  const KEY = 'arabex-lang';
  const MONTHS = { January: 'ജനുവരി', February: 'ഫെബ്രുവരി', March: 'മാർച്ച്', April: 'ഏപ്രിൽ', May: 'മേയ്', June: 'ജൂൺ',
    July: 'ജൂലൈ', August: 'ഓഗസ്റ്റ്', September: 'സെപ്റ്റംബർ', October: 'ഒക്ടോബർ', November: 'നവംബർ', December: 'ഡിസംബർ' };
  let dict = null, lang = 'en', undo = [];

  const squeeze = s => s.replace(/\s+/g, ' ').trim();
  const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
  function lookup(key) {
    if (dict[key]) return dict[key];
    const d = /^(?:(\d{1,2}) )?([A-Z][a-z]+) (\d{4})$/.exec(key);
    return d && MONTHS[d[2]] ? `${d[3]} ${MONTHS[d[2]]}${d[1] ? ' ' + d[1] : ''}` : null;
  }
  // For text the page scripts write: tr('Open, {n} days left', { n: 5 })
  window.tr = (s, vars) => fill(lang === 'ml' && dict && lookup(s) || s, vars);

  // Written by the page scripts, which translate it themselves with tr().
  const LIVE = '[data-live],.err,pre,script,style,svg,noscript,.langs,[data-opp] [data-status],[data-closes] [data-status]';
  const whole = el => !el.matches(LIVE) && el.localName !== 'time' && el.localName !== 'input' && !el.children.length;

  function keyOf(el) {
    let n = 0;
    return squeeze([...el.childNodes].map(c => {
      if (c.nodeType === 3) return c.data;
      if (c.nodeType !== 1) return '';
      n++;
      return whole(c) ? `<${n}>${squeeze(c.textContent)}</${n}>` : `<${n}/>`;
    }).join(''));
  }
  function setText(el, text) {
    const old = el.textContent;
    el.textContent = text;
    undo.push(() => { el.textContent = old; });
  }
  function translate(el) {
    const kids = [...el.children];
    const ml = lookup(keyOf(el));
    if (!ml) return false;
    if (el.localName === 'option' && !el.hasAttribute('value')) el.setAttribute('value', el.value);
    const before = [...el.childNodes];
    const parts = ml.split(/(<\d+>.*?<\/\d+>|<\d+\/>)/).filter(Boolean).map(p => {
      const m = /^<(\d+)(?:\/>|>(.*?)<\/\d+>)$/.exec(p);
      if (!m) return document.createTextNode(p);
      const kid = kids[m[1] - 1];
      if (m[2] !== undefined) setText(kid, m[2]);
      return kid;
    });
    el.replaceChildren(...parts);
    undo.push(() => el.replaceChildren(...before));
    return true;
  }
  function walk(el) {
    for (const name of ['aria-label', 'alt', 'placeholder']) {
      const old = el.getAttribute(name), ml = old && lookup(old);
      if (ml) { el.setAttribute(name, ml); undo.push(() => el.setAttribute(name, old)); }
    }
    if (el.matches(LIVE)) return;
    const hasText = [...el.childNodes].some(c => c.nodeType === 3 && c.data.trim());
    if (hasText) translate(el);
    [...el.children].forEach(walk);
  }
  function render() {
    while (undo.length) undo.pop()();
    root.lang = lang;
    if (lang === 'ml') { walk(document.body); translate(document.querySelector('title')); }
    document.querySelectorAll('.langs button').forEach(b => b.setAttribute('aria-pressed', b.lang === lang));
    document.dispatchEvent(new Event('langchange'));
  }
  const loadDict = () => dict ? Promise.resolve() : new Promise((ok, fail) => {
    window.arabexDict = d => { dict = d; };
    const s = document.createElement('script');
    s.src = dictUrl; s.onload = () => (dict ? ok() : fail()); s.onerror = fail;
    document.head.append(s);
  });
  const ready = new Promise(ok => {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ok, { once: true }); else ok();
  });
  async function choose(next) {
    if (next === 'ml') await loadDict();
    await ready;
    lang = next;
    render();
  }

  const asked = new URLSearchParams(location.search).get('lang');
  let start = asked;
  try {
    if (asked === 'ml' || asked === 'en') localStorage.setItem(KEY, asked);
    start = asked || localStorage.getItem(KEY);
  } catch {}
  if (start === 'ml') {
    // Keep the English from flashing first, for two seconds at most.
    root.classList.add('lang-wait');
    const show = () => root.classList.remove('lang-wait');
    setTimeout(show, 2000);
    choose('ml').catch(() => {}).then(show);
  }
  ready.then(() => document.querySelectorAll('.langs button').forEach(b => b.addEventListener('click', () => {
    choose(b.lang).then(() => { try { localStorage.setItem(KEY, b.lang); } catch {} }, () => {});
  })));
})();
