document.addEventListener('DOMContentLoaded', () => {
  const bookBtn = document.getElementById('bookTableBtn');
  if (!bookBtn) return;

  const { post, getUser, showToast } = window.CafeAPI;

  bookBtn.addEventListener('click', async () => {
    const user = getUser();
    let customerName = user?.name || prompt('Enter your name:');
    if (!customerName) return;

    let email = user?.email || prompt('Enter your email:');
    if (!email) return;

    const dateStr = prompt('Enter preferred date (YYYY-MM-DD):');
    if (!dateStr) return;

    bookBtn.disabled = true;
    bookBtn.textContent = 'Booking...';

    try {
      await post('/reservations', {
        customerName,
        email,
        date: new Date(dateStr).toISOString(),
        duration: 'Table booking',
        price: 0,
      });
      showToast('Table booking request submitted!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      bookBtn.disabled = false;
      bookBtn.textContent = "Book a Table";
    }
  });
});
