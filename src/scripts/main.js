/* =========================================================
   Chris Gandiko — Portfolio
   Scroll-spy nav + contact form (Web3Forms)
   ========================================================= */
(function () {
  'use strict';

  /* ---- Active-section highlight in the nav ---- */
  const navLinks = Array.from(document.querySelectorAll('.nav__link[data-nav]'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  if (navLinks.length && sections.length && 'IntersectionObserver' in window) {
    const setActive = (id) => {
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.nav === id);
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    sections.forEach((section) => observer.observe(section));
  }

  /* ---- Contact form submission via Web3Forms ---- */
  const form = document.getElementById('contact-form');
  const success = document.getElementById('contact-success');

  if (form && success) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const button = form.querySelector('button[type="submit"]');
      const originalLabel = button ? button.textContent : '';
      if (button) { button.disabled = true; button.textContent = 'Sending…'; }

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(form),
        });
        const data = await response.json();

        if (response.ok && data.success) {
          form.hidden = true;
          success.hidden = false;
          success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          throw new Error(data.message || 'Submission failed');
        }
      } catch (error) {
        if (button) { button.disabled = false; button.textContent = originalLabel; }
        alert('Sorry — something went wrong sending that. Please reach me on WhatsApp or email instead.');
        console.error('Contact form error:', error);
      }
    });
  }
})();
