/* ==========================================================
   Riverbend Yoga Studio - form.js
   JavaScript validation for the "Request a Spot" form.
   - Blocks submission while any field is invalid.
   - Shows a clear message right under each field with a problem.
   - Re-checks a field as the user fixes it (no restart needed).
   - Pre-fills the class choice saved on the Home page.
   ========================================================== */

const CLASS_STORAGE_KEY = "riverbendClassType";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\d{3}-\d{3}-\d{4}$/;

/* ---------- Helpers ---------- */
function isGroup(field) {
  return field instanceof RadioNodeList;   // radio buttons share one name
}

function getCheckedValue(form, name) {
  const checked = form.querySelector('input[name="' + name + '"]:checked');
  return checked ? checked.value : "";
}

/* ---------- Rules: each returns an error message, or "" if valid ---------- */
const rules = {
  name: function (form) {
    const value = form.elements.name.value.trim();
    if (value === "") {
      return "Please enter your full name.";
    }
    if (value.length < 2 || value.length > 60) {
      return "Your name should be between 2 and 60 characters.";
    }
    return "";
  },

  email: function (form) {
    const value = form.elements.email.value.trim();
    if (value === "") {
      return "Please enter your email address.";
    }
    if (!EMAIL_PATTERN.test(value)) {
      return "Please enter an email like name@example.com.";
    }
    return "";
  },

  phone: function (form) {
    const value = form.elements.phone.value.trim();
    const method = getCheckedValue(form, "contact-method");
    const needsPhone = method === "phone" || method === "text";
    if (value === "" && needsPhone) {
      return "Please add a phone number so we can call or text you.";
    }
    if (value !== "" && !PHONE_PATTERN.test(value)) {
      return "Please use the format 555-555-5555.";
    }
    return "";
  },

  interest: function (form) {
    if (form.elements.interest.value === "") {
      return "Please choose a class or event.";
    }
    return "";
  },

  experience: function (form) {
    if (getCheckedValue(form, "experience") === "") {
      return "Please choose your experience level.";
    }
    return "";
  },

  "contact-method": function (form) {
    if (getCheckedValue(form, "contact-method") === "") {
      return "Please choose how you'd like us to contact you.";
    }
    return "";
  }
};

/* ---------- Showing and clearing messages ---------- */
function getErrorBox(form, fieldName) {
  const id = fieldName + "-error";
  let box = document.getElementById(id);
  if (!box) {
    box = document.createElement("span");
    box.id = id;
    box.className = "field-error";
    box.setAttribute("aria-live", "polite");

    const field = form.elements[fieldName];
    if (isGroup(field)) {
      field[0].closest("fieldset").appendChild(box);
    } else {
      field.insertAdjacentElement("afterend", box);
    }
  }
  return box;
}

function setFieldState(form, fieldName, message) {
  const field = form.elements[fieldName];
  const inputs = isGroup(field) ? Array.from(field) : [field];
  const box = getErrorBox(form, fieldName);

  box.textContent = message;
  inputs.forEach(function (input) {
    input.setAttribute("aria-invalid", message ? "true" : "false");
    input.setAttribute("aria-describedby", box.id);
  });
}

function validateField(form, fieldName) {
  const message = rules[fieldName](form);
  setFieldState(form, fieldName, message);
  return message === "";
}

function validateForm(form) {
  let firstInvalid = null;
  Object.keys(rules).forEach(function (fieldName) {
    const isValid = validateField(form, fieldName);
    if (!isValid && !firstInvalid) {
      firstInvalid = fieldName;
    }
  });
  return firstInvalid;
}

function focusField(form, fieldName) {
  const field = form.elements[fieldName];
  (isGroup(field) ? field[0] : field).focus();
}

/* ---------- Success message ---------- */
function showSuccess(form) {
  const name = form.elements.name.value.trim().split(" ")[0];
  const status = document.getElementById("form-status");
  status.textContent = "Thank you, " + name + "! Your request is ready. " +
    "We'll reach out within two business days.";
  status.hidden = false;
  status.focus();
}

/* ---------- Saved class choice from the Home page ---------- */
function prefillInterest(form) {
  const saved = localStorage.getItem(CLASS_STORAGE_KEY);
  const select = form.elements.interest;
  const hasOption = Array.from(select.options).some(function (option) {
    return option.value === saved;
  });
  if (saved && hasOption && select.value === "") {
    select.value = saved;
  }
}

/* ---------- Setup ---------- */
function initFormValidation() {
  const form = document.getElementById("request-form");
  if (!form) {
    return;
  }

  form.noValidate = true;          // JavaScript takes over from the browser's pop-ups
  prefillInterest(form);
  let attempted = false;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    attempted = true;
    const firstInvalid = validateForm(form);
    if (firstInvalid) {
      focusField(form, firstInvalid);
      return;
    }
    showSuccess(form);
  });

  /* After the first submit attempt, re-check fields as the user fixes them */
  form.addEventListener("input", function (event) {
    if (attempted && rules[event.target.name]) {
      validateField(form, event.target.name);
    }
  });

  form.addEventListener("change", function (event) {
    if (!attempted) {
      return;
    }
    if (rules[event.target.name]) {
      validateField(form, event.target.name);
    }
    if (event.target.name === "contact-method") {
      validateField(form, "phone");   // phone becomes required for call or text
    }
  });
}

document.addEventListener("DOMContentLoaded", initFormValidation);