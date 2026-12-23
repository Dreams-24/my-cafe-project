document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const { post, showToast } = window.CafeAPI;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = form.querySelector('#contactName')?.value.trim();
    const email = form.querySelector('#contactEmail')?.value.trim();
    const message = form.querySelector('#contactMessage')?.value.trim();
    const termsAccepted = form.querySelector('#contactTerms')?.checked;
    const submitBtn = form.querySelector('#contactSubmit');

    if (!name || !email || !message) {
      showToast('Please fill in all fields', 'error');
      return;
    }
    if (!termsAccepted) {
      showToast('You must accept the Terms', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      await post('/contacts', { name, email, message, termsAccepted });
      showToast('Message sent successfully!');
      form.reset();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit';
    }
  });
});
