/* =========================================================
   MOLOFY – Form validation
   Schemas are the single source of truth for field rules, used
   both for live form validation and for re-checking stored data.
   ========================================================= */
(function () {
  'use strict';

  const Molofy = (window.Molofy = window.Molofy || {});
  const { icon, $ } = Molofy;

  const RULES = {
    required: (v) => (typeof v === 'boolean' ? v : String(v).trim() !== ''),
    name: (v) => /^[\p{L}][\p{L}\s'.-]+$/u.test(v.trim()),
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    phone: (v) => {
      const digits = v.replace(/\D/g, '');
      return /^\+?[\d\s()./-]+$/.test(v.trim()) && digits.length >= 7 && digits.length <= 15;
    },
    street: (v) => /\p{L}{2,}/u.test(v) && /\d/.test(v),
    postalCity: (v) => /\d{3,}/.test(v) && /\p{L}{2,}/u.test(v),
    minlen: (v, n) => v.trim().length >= n,
    maxlen: (v, n) => v.trim().length <= n
  };

  const MESSAGES = {
    required: (f, kind) => (kind === 'select' ? `Please select ${f.label}.` : `Please enter ${f.label}.`),
    name: (f) => `Please enter a valid ${f.short || 'name'} (letters only, at least 2 characters).`,
    email: () => 'Please enter a valid email address, e.g. max@example.com.',
    phone: () => 'Please enter a valid phone number including country code, e.g. +49 170 1234567.',
    street: () => 'Please include your street name and house number, e.g. Musterstraße 12.',
    postalCity: () => 'Please enter your postal code and city, e.g. 80331 Munich.',
    minlen: (f, kind, n) => `Please enter at least ${n} characters.`,
    maxlen: (f, kind, n) => `Please keep this under ${n} characters.`
  };

  Molofy.schemas = {
    visitor: {
      firstName: { label: 'your first name', short: 'first name', rules: ['required', 'name'] },
      lastName: { label: 'your last name', short: 'last name', rules: ['required', 'name'] },
      email: { label: 'your email address', rules: ['required', 'email'] },
      phone: { label: 'your phone number', rules: ['required', 'phone'] },
      referral: { label: 'how you heard about us', rules: ['required'] },
      street: { label: 'your street and house number', rules: ['required', 'street'] },
      postalCity: { label: 'your postal code and city', rules: ['required', 'postalCity'] },
      country: { label: 'your country', rules: ['required'] },
      requests: { label: 'special requests', rules: ['maxlen:500'] },
      newsletter: { label: 'newsletter', rules: [] }
    },
    contact: {
      contactName: { label: 'your name', short: 'name', rules: ['required', 'name'] },
      contactEmail: { label: 'your email address', rules: ['required', 'email'] },
      contactMessage: { label: 'a message', rules: ['required', 'minlen:10', 'maxlen:1000'] }
    }
  };

  /* Returns an error message, or '' when the value is valid */
  Molofy.checkValue = function (value, field, kind) {
    const empty = typeof value === 'boolean' ? !value : String(value).trim() === '';
    for (const entry of field.rules) {
      const [rule, arg] = entry.split(':');
      if (rule !== 'required' && empty) continue;
      if (!RULES[rule](value, Number(arg))) return MESSAGES[rule](field, kind, Number(arg));
    }
    return '';
  };

  Molofy.validateData = function (data, schema) {
    return Object.keys(schema).every((name) => !Molofy.checkValue(data[name] == null ? '' : data[name], schema[name]));
  };

  class FormValidator {
    constructor(form, { schema, onSubmit }) {
      this.form = form;
      this.schema = schema;
      this.onSubmit = onSubmit;
      this.touched = new Set();
      this.alert = $('.form-alert', form);
      form.setAttribute('novalidate', '');

      form.addEventListener('focusout', (e) => {
        const name = e.target.name;
        if (!this.schema[name]) return;
        if (e.target.value !== '' || this.touched.has(name)) {
          this.touched.add(name);
          this.validateField(name);
        }
      });

      const live = (e) => {
        if (this.touched.has(e.target.name)) this.validateField(e.target.name);
      };
      form.addEventListener('input', live);
      form.addEventListener('change', (e) => {
        if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') this.touched.add(e.target.name);
        live(e);
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const invalid = this.validateAll();
        if (invalid.length) {
          if (this.alert) {
            this.alert.innerHTML = `${icon('alert')}<span>Please correct the ${invalid.length === 1 ? 'highlighted field' : `${invalid.length} highlighted fields`} below.</span>`;
            this.alert.hidden = false;
          }
          invalid[0].focus();
          invalid[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        if (this.alert) this.alert.hidden = true;
        this.onSubmit(this.getData());
      });
    }

    getData() {
      const data = {};
      Object.keys(this.schema).forEach((name) => {
        const el = this.form.elements[name];
        if (!el) return;
        data[name] = el.type === 'checkbox' ? el.checked : el.value.trim();
      });
      return data;
    }

    validateField(name) {
      const el = this.form.elements[name];
      if (!el) return '';
      const value = el.type === 'checkbox' ? el.checked : el.value;
      const kind = el.tagName === 'SELECT' ? 'select' : el.type;
      const message = Molofy.checkValue(value, this.schema[name], kind);
      this.showError(el, message, value);
      return message;
    }

    validateAll() {
      const invalid = [];
      Object.keys(this.schema).forEach((name) => {
        this.touched.add(name);
        if (this.validateField(name)) invalid.push(this.form.elements[name]);
      });
      if (!invalid.length && this.alert) this.alert.hidden = true;
      return invalid;
    }

    showError(el, message, value) {
      const field = el.closest('.field');
      if (!field) return;
      const id = `${el.id || el.name}-error`;
      let error = field.querySelector('.field-error');
      if (!error) {
        error = document.createElement('p');
        error.className = 'field-error';
        error.id = id;
        error.setAttribute('aria-live', 'polite');
        field.appendChild(error);
      }
      error.innerHTML = message ? `${icon('alert')}<span>${message}</span>` : '';
      error.hidden = !message;

      const describedBy = (el.getAttribute('aria-describedby') || '').split(' ').filter((x) => x && x !== id);
      if (message) describedBy.push(id);
      if (describedBy.length) el.setAttribute('aria-describedby', describedBy.join(' '));
      else el.removeAttribute('aria-describedby');

      el.setAttribute('aria-invalid', message ? 'true' : 'false');
      field.classList.toggle('has-error', Boolean(message));
      field.classList.toggle('is-valid', !message && el.type !== 'checkbox' && String(value).trim() !== '');
    }
  }
  Molofy.FormValidator = FormValidator;

  /* Home page contact form (simulated sending) */
  Molofy.initContactForm = function () {
    const form = $('#contactForm');
    if (!form) return;
    const success = $('#contactSuccess');
    new FormValidator(form, {
      schema: Molofy.schemas.contact,
      onSubmit(data) {
        const btn = $('button[type="submit"]', form);
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Sending…';
        setTimeout(() => {
          form.reset();
          Array.from(form.querySelectorAll('.field')).forEach((f) => f.classList.remove('is-valid'));
          btn.disabled = false;
          btn.innerHTML = `Send message ${icon('arrow-right')}`;
          success.innerHTML = `${icon('check-circle')}<span>Thank you, ${Molofy.escape(data.contactName.split(' ')[0])}! This is a demo, so your message was not sent — in the live site our team would reply within 24 hours.</span>`;
          success.hidden = false;
        }, 700);
      }
    });
  };
})();
