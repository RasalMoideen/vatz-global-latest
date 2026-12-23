/**
 * VATZ Global — pages/contact.js
 * Contact page only (page-templates/contact.html). Loaded with `defer`, after main.js.
 * Client-side checks are UX only — real validation must happen server-side.
 * With no data-endpoint (static build) a valid form opens a pre-filled email instead of posting.
 */
(function () {
  'use strict';

  function initContactForm() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;

    var status = form.querySelector('[data-form-status]');
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var TO = 'vatzglobal@gmail.com';

    function setError(field, msg) {
      var err = document.getElementById(field.id + '-err');
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg;
    }

    function check(field) {
      var v = field.value.trim();
      var msg = '';
      if (field.name === 'name' && !v) msg = 'Please tell us your name.';
      if (field.name === 'email') {
        if (!v) msg = 'Please add your email so we can reply.';
        else if (!EMAIL_RE.test(v)) msg = 'That email doesn’t look quite right.';
      }
      if (field.name === 'message' && v.length < 10) msg = 'A line or two about the project helps us reply properly.';
      setError(field, msg);
      return !msg;
    }

    var required = form.querySelectorAll('[required]');
    required.forEach(function (field) {
      field.addEventListener('blur', function () { if (field.value) check(field); });
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true') check(field);
      });
    });

    function checkedValues(name) {
      var out = [];
      form.querySelectorAll('input[name="' + name + '"]:checked').forEach(function (el) { out.push(el.value); });
      return out;
    }

    form.addEventListener('submit', function (e) {
      var firstBad = null;
      required.forEach(function (field) {
        if (!check(field) && !firstBad) firstBad = field;
      });
      if (firstBad) {
        e.preventDefault();
        firstBad.focus();
        return;
      }

      // Honeypot filled → likely a bot; drop silently
      var hp = form.querySelector('[name="website"]');
      if (hp && hp.value) { e.preventDefault(); return; }

      if (form.getAttribute('data-endpoint')) return; // let the real handler receive the POST

      e.preventDefault();
      var services = checkedValues('services');
      var engagement = checkedValues('engagement');
      var lines = [
        'Name: ' + form.elements.name.value.trim(),
        'Company: ' + (form.elements.company.value.trim() || '-'),
        'Email: ' + form.elements.email.value.trim(),
        'Phone: ' + (form.elements.phone.value.trim() || '-'),
        'Interested in: ' + (services.length ? services.join(', ') : '-'),
        'Engagement: ' + (engagement.length ? engagement.join(', ') : '-'),
        '',
        form.elements.message.value.trim()
      ];
      var subject = 'Project enquiry — ' + form.elements.name.value.trim();
      window.location.href = 'mailto:' + TO +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));
      if (status) status.textContent = 'Opening your email app with your message ready to send. If nothing opens, email us at ' + TO + '.';
    });
  }

  initContactForm();
})();
