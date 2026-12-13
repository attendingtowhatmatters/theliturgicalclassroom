// Review form: inline validation, then send to Adam's Google Apps Script (source: scripts/review-email.gs),
// which emails adam@attendingtowhatmatters.com the review with a CSV attached.
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbz-58oZsVdA54zMg1VL3OUN9VK8XxpggfmzeRiO2qWP8AU8NsugRiRYA72vrYsiqkZf/exec';

const form = document.getElementById('review-form');
if (form) {
  const status = document.getElementById('v-status');
  const button = form.querySelector('button[type=submit]');
  const show = (id, bad, field) => {
    document.getElementById(id).hidden = !bad;
    if (field) {
      field.setAttribute('aria-invalid', String(bad));
      if (bad) field.setAttribute('aria-describedby', id); else field.removeAttribute('aria-describedby');
    }
    return bad;
  };
  const checks = () => {
    const { name, email, review } = form.elements;
    const ratings = [...form.querySelectorAll('input[name=rating]')];
    return [
      show('v-name-err', !name.value.trim(), name) && name,
      show('v-email-err', !email.validity.valid || !email.value, email) && email,
      show('v-rating-err', !ratings.some(r => r.checked)) && ratings[0],
      show('v-text-err', review.value.trim().length < 10, review) && review,
    ].filter(Boolean);
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = checks();
    if (bad.length) { bad[0].focus(); status.textContent = ''; return; }
    if (!ENDPOINT) { status.textContent = 'Preview only: this form isn’t connected to email yet.'; return; }
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', body: new URLSearchParams(new FormData(form)) });
      const out = await res.json();
      if (!out.ok) throw new Error(out.error);
      form.reset();
      status.textContent = 'Thank you! Your review is on its way to me, and I’ll read it personally.';
    } catch (err) {
      status.textContent = 'Sorry, that didn’t send. Please check your connection and try again.';
    } finally {
      button.disabled = false;
    }
  });
  form.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true' || e.target.name === 'rating') checks();
  });
}
