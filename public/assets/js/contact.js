/**
 * Cropodile — Contact Form Client-Side Validation & mailto: Builder
 * Works with zero backend or paid form APIs.
 */
(function () {
  'use strict';

  const CONTACT_EMAIL = 'pawwa9n@gmail.com';

  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const subjectInput = document.getElementById('contact-subject');
    const messageInput = document.getElementById('contact-message');
    const errorBox = document.getElementById('contact-error');
    const successBox = document.getElementById('contact-success');
    const mailtoAnchor = document.getElementById('contact-mailto-link');

    function isValidEmail(val) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      errorBox.hidden = true;
      successBox.hidden = true;

      const name = (nameInput.value || '').trim();
      const email = (emailInput.value || '').trim();
      const subject = (subjectInput.value || '').trim();
      const message = (messageInput.value || '').trim();

      const errors = [];
      if (name.length < 2) errors.push('Please enter your name (at least 2 characters).');
      if (!isValidEmail(email)) errors.push('Please enter a valid email address.');
      if (subject.length < 3) errors.push('Please enter a brief subject line.');
      if (message.length < 10) errors.push('Please write a message of at least 10 characters.');

      if (errors.length) {
        errorBox.textContent = errors.join(' ');
        errorBox.hidden = false;
        return;
      }

      const bodyText = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const href = `mailto:${encodeURIComponent(CONTACT_EMAIL)}?subject=${encodeURIComponent(
        `[Cropodile] ${subject}`
      )}&body=${encodeURIComponent(bodyText)}`;

      mailtoAnchor.setAttribute('href', href);
      successBox.hidden = false;

      // Trigger email client draft cleanly
      window.location.href = href;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContactForm);
  } else {
    initContactForm();
  }
})();
