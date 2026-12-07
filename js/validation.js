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
    required: (f, kind) => (kind === 'select' ? `Bitte wählen Sie ${f.label}.` : `Bitte geben Sie ${f.label} ein.`),
    name: (f) => `Bitte geben Sie einen gültigen ${f.short || 'Namen'} ein (nur Buchstaben, mindestens 2 Zeichen).`,
    email: () => 'Bitte geben Sie eine gültige E-Mail-Adresse ein, z. B. max@example.com.',
    phone: () => 'Bitte geben Sie eine gültige Telefonnummer mit Ländervorwahl ein, z. B. +49 170 1234567.',
    street: () => 'Bitte geben Sie Ihren Straßennamen und Ihre Hausnummer an, z. B. Musterstraße 12.',
    postalCity: () => 'Bitte geben Sie Ihre PLZ und Ihren Ort ein, z. B. 80331 München.',
    minlen: (f, kind, n) => `Bitte geben Sie mindestens ${n} Zeichen ein.`,
    maxlen: (f, kind, n) => `Bitte halten Sie diesen Text auf höchstens ${n} Zeichen.`
  };

  Molofy.schemas = {
    visitor: {
      firstName: { label: 'Ihren Vornamen', short: 'Vornamen', rules: ['required', 'name'] },
      lastName: { label: 'Ihren Nachnamen', short: 'Nachnamen', rules: ['required', 'name'] },
      email: { label: 'Ihre E-Mail-Adresse', rules: ['required', 'email'] },
      phone: { label: 'Ihre Telefonnummer', rules: ['required', 'phone'] },
      referral: { label: 'aus, wie Sie auf uns aufmerksam geworden sind', rules: ['required'] },
      street: { label: 'Ihre Straße und Hausnummer', rules: ['required', 'street'] },
      postalCity: { label: 'Ihre PLZ und Ihren Ort', rules: ['required', 'postalCity'] },
      country: { label: 'Ihr Land', rules: ['required'] },
      requests: { label: 'Besondere Wünsche', rules: ['maxlen:500'] },
      newsletter: { label: 'Newsletter', rules: [] }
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
            this.alert.innerHTML = `${icon('alert')}<span>Bitte korrigieren Sie ${invalid.length === 1 ? 'das markierte Feld' : `die ${invalid.length} markierten Felder`} unten.</span>`;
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
})();
