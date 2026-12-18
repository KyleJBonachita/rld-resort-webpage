import { CATEGORIES } from '../data/curated.js';

const EMAIL = 'rldresort2024@gmail.com';
// Set VITE_SUGGEST_ENDPOINT (e.g. a Cloudflare Worker or form service URL) to collect tips without email.
const ENDPOINT = import.meta.env.VITE_SUGGEST_ENDPOINT || `https://formsubmit.co/ajax/${EMAIL}`;
const VIA_FORMSUBMIT = ENDPOINT.includes('formsubmit.co/');

export function initSuggest(explorer) {
  const form = document.querySelector('[data-suggest]');
  if (!form) return;
  const status = form.querySelector('.form__status');
  const submit = form.querySelector('[data-suggest-submit]');
  const pickBtn = form.querySelector('[data-pick]');
  const pickValue = form.querySelector('[data-pick-value]');
  let pin = null;

  form.querySelector('[data-suggest-cats]').insertAdjacentHTML('beforeend', CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join(''));

  form.querySelectorAll('.field').forEach((field, i) => {
    const input = field.querySelector('input, select, textarea');
    const err = field.querySelector('.field__err');
    if (!input || !err) return;
    err.id = `suggest-err-${i}`;
    input.setAttribute('aria-describedby', err.id);
  });

  const showPin = () => {
    pickValue.innerHTML = pin ? `${pin.lat.toFixed(5)}, ${pin.lng.toFixed(5)} <button type="button" class="pin-field__clear" data-clear>Clear</button>` : 'No pin yet';
  };
  pickBtn.addEventListener('click', () => {
    if (!explorer) return;
    pickValue.textContent = 'Tap the map where your spot is…';
    explorer.startPick((latlng) => {
      pin = { lat: latlng.lat, lng: latlng.lng };
      showPin();
    });
  });
  pickValue.addEventListener('click', (e) => {
    if (!e.target.closest('[data-clear]')) return;
    pin = null;
    explorer?.clearPick();
    showPin();
  });

  const fail = (input, text) => {
    const field = input.closest('.field');
    field.classList.add('has-error');
    input.setAttribute('aria-invalid', 'true');
    field.querySelector('.field__err').textContent = text;
    return input;
  };
  form.addEventListener('input', (e) => {
    const field = e.target.closest?.('.field');
    if (!field) return;
    field.classList.remove('has-error');
    e.target.removeAttribute('aria-invalid');
    const err = field.querySelector('.field__err');
    if (err) err.textContent = '';
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    status.classList.remove('is-error');
    if (form.company.value) return;
    const bad = [];
    if (!form.place.value.trim()) bad.push(fail(form.place, 'Add the name of the place.'));
    if (!form.category.value) bad.push(fail(form.category, 'Choose the closest category.'));
    if (!form.area.value.trim()) bad.push(fail(form.area, 'Tell us roughly where it is, like a town or landmark.'));
    if (form.why.value.trim().length < 10) bad.push(fail(form.why, 'Share a sentence on why you love it (at least 10 characters).'));
    if (bad.length) {
      bad[0].focus();
      status.textContent = 'Please check the highlighted fields.';
      status.classList.add('is-error');
      return;
    }

    const tip = {
      place: form.place.value.trim(),
      category: form.category.value,
      area: form.area.value.trim(),
      lat: pin?.lat ?? null,
      lng: pin?.lng ?? null,
      why: form.why.value.trim(),
      when: form.when.value.trim(),
      from: form.from.value.trim() || 'Anonymous',
      contact: form.contact.value.trim(),
      submittedAt: new Date().toISOString(),
    };

    submit.disabled = true;
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(VIA_FORMSUBMIT ? formsubmitPayload(tip) : tip),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) === 'false') throw new Error(data.message || res.status);
      form.reset();
      pin = null;
      explorer?.clearPick();
      showPin();
      status.textContent = 'Thank you! The RLD team will review your tip.';
    } catch {
      status.innerHTML = `We couldn’t send it right now. Try again in a moment, or <a href="${mailto(tip)}">email the tip instead</a>.`;
      status.classList.add('is-error');
    } finally {
      submit.disabled = false;
    }
  });
}

function details(tip) {
  const cat = CATEGORIES.find((c) => c.id === tip.category)?.label || tip.category;
  return [
    ['Place', tip.place],
    ['Category', cat],
    ['Where', tip.area],
    ['Map pin', tip.lat != null ? `https://www.google.com/maps/search/?api=1&query=${tip.lat},${tip.lng}` : null],
    ['Why', tip.why],
    ['Best time', tip.when],
    ['From', tip.from],
    ['Contact', tip.contact],
  ].filter(([, value]) => value);
}

function formsubmitPayload(tip) {
  const reply = /^\S+@\S+\.\S+$/.test(tip.contact) ? { email: tip.contact } : {};
  return { _subject: `Island guide tip: ${tip.place}`, _template: 'table', _captcha: 'false', ...Object.fromEntries(details(tip)), ...reply };
}

function mailto(tip) {
  const body = details(tip).map(([label, value]) => `${label}: ${value}`).join('\n');
  return `mailto:${EMAIL}?subject=${encodeURIComponent(`Island guide tip: ${tip.place}`)}&body=${encodeURIComponent(body)}`;
}
