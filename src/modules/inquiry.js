const WHATSAPP = '639753769041';
const EMAIL = 'rldresort2024@gmail.com';
const MESSENGER = 'https://m.me/rld.resorts.siq';
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL}`;
const CHANNEL_LABEL = { messenger: 'Messenger', whatsapp: 'WhatsApp', email: 'Email' };

export function initInquiry() {
  const form = document.querySelector('[data-inquiry]');
  if (!form) return;
  const submit = form.querySelector('[data-submit]');
  const status = form.querySelector('.form__status');
  const submitLabel = submit.firstChild;

  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  form.date.min = today.toISOString().slice(0, 10);

  // Wire up error messages for assistive tech.
  form.querySelectorAll('.field').forEach((field, i) => {
    const input = field.querySelector('input, select, textarea');
    const err = field.querySelector('.field__err');
    if (!err) return;
    err.id = `err-${i}`;
    input.setAttribute('aria-describedby', err.id);
  });

  // "Plan an event" / "Check availability" buttons prefill the form.
  document.querySelectorAll('[data-visit]').forEach((link) =>
    link.addEventListener('click', () => {
      form.visit.value = link.dataset.visit;
      clearError(form.visit);
      if (link.dataset.note && !form.message.value) form.message.value = `Interested in: ${link.dataset.note}`;
    }),
  );

  const syncLabel = () => {
    const channel = form.channel.value;
    submitLabel.textContent = channel === 'email' ? 'Send by email ' : `Continue to ${CHANNEL_LABEL[channel]} `;
  };
  form.addEventListener('change', (e) => {
    if (e.target.name === 'channel') syncLabel();
  });
  form.addEventListener('input', (e) => clearError(e.target));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    status.classList.remove('is-error');
    if (form.company.value) return; // honeypot

    const invalid = validate(form);
    if (invalid.length) {
      invalid[0].focus();
      status.textContent = 'Please check the highlighted fields.';
      status.classList.add('is-error');
      return;
    }

    const msg = compose(form);
    const channel = form.channel.value;
    if (channel === 'whatsapp') {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      status.textContent = 'Opening WhatsApp with your details filled in. Just press send.';
    } else if (channel === 'email') {
      const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(`Reservation inquiry: ${form.name.value.trim()}`)}&body=${encodeURIComponent(msg)}`;
      submit.disabled = true;
      status.textContent = 'Sending your inquiry…';
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(emailPayload(form)),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || String(data.success) === 'false') throw new Error(data.message || res.status);
        form.reset();
        syncLabel();
        status.textContent = 'Sent! RLD Resort will reply by text or email to confirm availability.';
      } catch {
        status.innerHTML = `We couldn’t send it right now. Try again in a moment, choose Messenger or WhatsApp, or <a href="${mailto}">email us directly</a>.`;
        status.classList.add('is-error');
      } finally {
        submit.disabled = false;
      }
    } else {
      let copied = false;
      try {
        await navigator.clipboard.writeText(msg);
        copied = true;
      } catch {}
      window.open(MESSENGER, '_blank', 'noopener');
      status.textContent = copied
        ? 'Your message is copied. Paste it into the Messenger chat and send.'
        : 'Messenger is opening. We could not copy your message automatically, so choose WhatsApp or Email to send it prefilled.';
      if (!copied) status.classList.add('is-error');
    }
  });
}

function validate(form) {
  const bad = [];
  const fail = (input, text) => {
    input.closest('.field').classList.add('has-error');
    input.setAttribute('aria-invalid', 'true');
    input.closest('.field').querySelector('.field__err').textContent = text;
    bad.push(input);
  };
  if (!form.name.value.trim()) fail(form.name, 'Enter your name so the resort knows who to reply to.');
  if (!form.date.value) fail(form.date, 'Choose your preferred date.');
  else if (form.date.value < form.date.min) fail(form.date, 'Pick a date from today onward.');
  if (form.email.value && !form.email.checkValidity()) fail(form.email, 'Check the email format, e.g. name@example.com.');
  if (!/^\+?[\d\s()-]{7,}$/.test(form.phone.value.trim())) fail(form.phone, 'Enter a mobile number, e.g. 0917 123 4567.');
  if (!form.visit.value) fail(form.visit, 'Choose the type of visit.');
  const guests = Number(form.guests.value);
  if (!guests || guests < 1) fail(form.guests, 'Enter how many guests are coming (1 or more).');
  return bad;
}

function clearError(input) {
  const field = input.closest?.('.field');
  if (!field) return;
  field.classList.remove('has-error');
  input.removeAttribute('aria-invalid');
  const err = field.querySelector('.field__err');
  if (err) err.textContent = '';
}

function prettyDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-PH', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
}

function emailPayload(form) {
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const notes = form.message.value.trim();
  return {
    _subject: `New RLD Resort reservation inquiry from ${name}`,
    _template: 'table',
    _captcha: 'false',
    name,
    'preferred date': prettyDate(form.date.value),
    'type of visit': form.visit.value,
    guests: form.guests.value,
    mobile: form.phone.value.trim(),
    ...(email && { email }),
    ...(notes && { notes }),
  };
}

function compose(form) {
  return [
    'Hello RLD Resort! I would like to inquire.',
    '',
    `Name: ${form.name.value.trim()}`,
    `Preferred date: ${prettyDate(form.date.value)}`,
    `Type of visit: ${form.visit.value}`,
    `Guests: ${form.guests.value}`,
    `Mobile: ${form.phone.value.trim()}`,
    form.email.value ? `Email: ${form.email.value.trim()}` : null,
    form.message.value.trim() ? `Notes: ${form.message.value.trim()}` : null,
  ]
    .filter((line) => line !== null)
    .join('\n');
}
