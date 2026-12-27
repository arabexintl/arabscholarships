// Builds a WhatsApp message from the assistance form. Nothing is stored or sent by this site:
// the visitor sends the message from their own WhatsApp.
const ARABEX_WHATSAPP = '917994514263';
const PROGRAMS = {
  "Master's": ['Public Health', 'Nutrition', 'Biomedical Sciences', 'Pharmacy', 'Computing', 'Materials Science and Technology'],
  PhD: ['Health Sciences', 'Biological and Environmental Sciences', 'Computer Science', 'Computer Engineering', 'Electrical Engineering', 'Civil Engineering'],
};
const GRADE_AGES = { 7: [12, 14], 8: [13, 15], 9: [14, 16], 10: [15, 17], 11: [16, 18] };

const form = document.getElementById('assist');
const $ = id => document.getElementById(id);
const chosen = () => form.querySelector('input[name=opportunity]:checked')?.value || '';
const school = $('school'), graduate = $('graduate'), contact = $('contact');

function fillPrograms() {
  const list = PROGRAMS[$('level').value] || [];
  $('program').replaceChildren(
    new Option(tr(list.length ? 'Choose a program' : 'Choose a level first'), ''),
    ...list.map(p => new Option(tr(p), p)));
}

// A disabled fieldset is skipped by validation and by the message.
function show(el, on) { el.hidden = !on; el.disabled = !on; }

function showFields() {
  const opp = chosen();
  show(school, opp === 'ri');
  show(graduate, opp !== '' && opp !== 'ri');
  show(contact, opp !== '');
  const qu = opp === 'qu';
  $('program-field').hidden = $('program').disabled = !qu;
  $('subject-field').hidden = $('subject').disabled = qu;
  $('phone-label').textContent = tr(opp === 'ri' ? "Parent or guardian's WhatsApp number" : 'Your WhatsApp number');
}

function checkEligibility() {
  const notes = [];
  const range = GRADE_AGES[$('grade').value], age = Number($('age').value), mark = $('mark').value;
  if (range && age && (age < range[0] || age > range[1])) {
    notes.push(tr('Grade {grade} is for ages {from} to {to}, counted in September 2027.', { grade: $('grade').value, from: range[0], to: range[1] }));
  }
  if (mark !== '' && Number(mark) < 80) notes.push(tr('The Institute asks for at least 80% in the last school certificate.'));
  if ($('resident').value === 'Yes') notes.push(tr('The student and his father must not be resident in Qatar.'));
  $('eligibility').hidden = !notes.length;
  $('eligibility').textContent = notes.length ? notes.join(' ') + ' ' + tr('You can still send the form and ask us.') : '';
}

function errorFor(input) {
  if (input.type === 'checkbox') return input.checked ? '' : input.dataset.error;
  const value = input.value.trim();
  if (input.required && !value) return input.dataset.error;
  if (input.id === 'phone' && !/^\+?[\d\s().-]+$/.test(value)) return 'Use digits only, starting with the country code.';
  if (input.id === 'phone') {
    const digits = value.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) return 'Enter the full number with the country code.';
  }
  if (input.type === 'number' && !input.checkValidity()) return tr('Enter a number from {min} to {max}.', { min: input.min, max: input.max });
  return '';
}

function setError(input, text) {
  $(input.id + '-err').textContent = tr(text);
  input.setAttribute('aria-invalid', !!text);
}

const checked = () => [...form.querySelectorAll('[data-error]')].filter(i => !i.matches(':disabled'));

function buildMessage() {
  const opp = chosen();
  const val = id => $(id).value.trim();
  const lines = ['Hello Arabex, I need help with Study in Qatar.', '',
    ['Opportunity', opp === 'any' ? "Not sure yet (Master's or PhD)" : OPPORTUNITIES[opp].name]];
  if (opp === 'ri') {
    lines.push(
      ['Filled in by', `${val('guardian')} (${val('relation')} of the student)`],
      ['Student', val('student')], ['Nationality', val('s-nationality')], ['Lives in', val('s-country')],
      ['Grade applying for', val('grade')], ['Age in September 2027', val('age')],
      ['Last school certificate', val('mark') + '%'], ['Student or father resident in Qatar', val('resident')],
      ['Speaks, reads and writes Arabic well', val('arabic')]);
  } else {
    lines.push(
      ['Name', val('name')], ['Nationality', val('nationality')], ['Lives in', val('country')], ['Level', val('level')],
      opp === 'qu' ? ['Program', val('program')] : ['Subject', val('subject')],
      ['Highest qualification', val('degree')], ['English proof', val('english')], ['Score', val('score')]);
  }
  lines.push(['WhatsApp', val('phone')], ['Message', val('message')]);
  return lines.filter(l => !Array.isArray(l) || l[1]).map(l => Array.isArray(l) ? `${l[0]}: ${l[1]}` : l).join('\n');
}

form.addEventListener('change', e => {
  if (e.target.name === 'opportunity') { $('opportunity-err').textContent = ''; showFields(); $('sent').hidden = true; }
  if (e.target.id === 'level') fillPrograms();
  if (school.contains(e.target)) checkEligibility();
});
form.addEventListener('input', e => {
  $('sent').hidden = true;
  if (e.target.getAttribute('aria-invalid') === 'true') setError(e.target, errorFor(e.target));
});

form.addEventListener('submit', e => {
  e.preventDefault();
  refreshStatus();
  if (!chosen()) {
    $('opportunity-err').textContent = tr('Choose what you need help with.');
    form.querySelector('input[name=opportunity]:not(:disabled)').focus();
    return;
  }
  let first;
  checked().forEach(input => {
    const text = errorFor(input);
    setError(input, text);
    if (text && !first) first = input;
  });
  if (first) { first.focus(); return; }

  const text = buildMessage();
  const url = `https://wa.me/${ARABEX_WHATSAPP}?text=${encodeURIComponent(text)}`;
  $('preview').textContent = text;
  $('open-wa').href = url;
  $('sent').hidden = false;
  $('sent').focus();
  window.open(url, '_blank', 'noopener');
});

// Links from the other pages can preselect an opportunity and program.
const wanted = new URLSearchParams(location.search);
const pick = form.querySelector(`input[name=opportunity][value="${CSS.escape(wanted.get('for') || '')}"]`);
if (pick && !pick.disabled) pick.checked = true;
if (PROGRAMS[wanted.get('level')]) $('level').value = wanted.get('level');
fillPrograms();
if (PROGRAMS[$('level').value]?.includes(wanted.get('program'))) $('program').value = wanted.get('program');
showFields();

// Rewrite what this script wrote, and keep what the visitor chose.
document.addEventListener('langchange', () => {
  const program = $('program').value;
  fillPrograms();
  $('program').value = program;
  showFields();
  checkEligibility();
  form.querySelectorAll('[aria-invalid=true]').forEach(i => setError(i, errorFor(i)));
  if ($('opportunity-err').textContent) $('opportunity-err').textContent = tr('Choose what you need help with.');
});
