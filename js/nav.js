document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const links = btn.closest('.site-navbar')?.querySelector('.nav-links');
      links?.classList.toggle('open');
    });
  });

  document.querySelectorAll('.site-navbar .nav-links a').forEach((link) => {
    link.addEventListener('click', () => {
      document.querySelectorAll('.site-navbar .nav-links.open').forEach((el) => {
        el.classList.remove('open');
      });
    });
  });
});
