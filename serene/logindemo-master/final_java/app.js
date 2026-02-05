// Improved app.js
// - Defensive DOM access
// - Accessible toasts & errors
// - Centralized validation helpers
// - Safer navigation / no alert()

/* Helpers */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from((c || document).querySelectorAll(s));

/* -----------------------
   Utility helpers
   ----------------------- */
function ensureErrorEl(field) {
  if (!field || !field.parentElement) return null;
  let err = field.parentElement.querySelector('.error');
  if (!err) {
    // Create an error container if missing (keeps behavior robust)
    err = document.createElement('small');
    err.className = 'error';
    field.parentElement.appendChild(err);
  }
  // ensure id for aria-describedby
  if (!err.id) {
    err.id = `err-${Math.random().toString(36).slice(2, 9)}`;
  }
  field.setAttribute('aria-describedby', err.id);
  return err;
}

function showError(field, msg = '') {
  const err = ensureErrorEl(field);
  if (err) err.textContent = msg;
  if (msg) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }
}

function validateEmail(email) {
  // Lightweight but practical email validation
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validatePhone(phone) {
  return typeof phone === 'string' && /^[0-9 +()-]{8,}$/.test(phone.trim());
}

/* -----------------------
   Mobile nav
   ----------------------- */
const navToggle = $('#navToggle');
const navMenu = $('#navMenu');
if (navToggle && navMenu) {
  // ensure aria-controls matches id
  navToggle.setAttribute('aria-controls', navMenu.id || 'navMenu');

  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  // Close on nav link click (mobile)
  $$('#navMenu a').forEach(a => a.addEventListener('click', () => {
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }));
}

/* -----------------------
   Theme toggle
   ----------------------- */
const themeToggle = $('#themeToggle');
const root = document.documentElement;
try {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) root.setAttribute('data-theme', savedTheme);
  else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    // Respect system preference if no saved preference
    root.setAttribute('data-theme', 'dark');
  }
} catch (err) {
  // localStorage can throw in some privacy modes — fail gracefully
  console.warn('Could not access localStorage for theme:', err);
}
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (err) { /* no-op */ }
    themeToggle.setAttribute('aria-pressed', String(next === 'dark'));
  });
}

/* -----------------------
   Year in footer
   ----------------------- */
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* -----------------------
   Reveal on scroll
   ----------------------- */
const revealEls = $$('[data-reveal]');
if (revealEls.length) {
  const io = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => io.observe(el));
}

/* -----------------------
   Accordion animation stub (accessible)
   ----------------------- */
$$('[data-accordion]').forEach(d => {
  // these are expected to be <details> elements
  d.addEventListener('toggle', () => {
    // Keep as a hook for custom animations. No heavy operations here.
    // Could animate height using Web Animations API if desired.
  });
});

/* -----------------------
   Demo button -> non-blocking toast (no alert)
   ----------------------- */
const demoBtn = $('[data-open-demo]');
if (demoBtn) {
  demoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    // Use the page's toast if available; fallback to alert if not present
    const siteToast = document.querySelector('.toast');
    if (siteToast) {
      siteToast.hidden = false;
      const text = siteToast.querySelector('.toast-text');
      if (text) text.textContent = 'Interactive demo would open here — demo placeholder.';
      // focus for screen reader announcement
      siteToast.setAttribute('role', 'status');
      siteToast.setAttribute('aria-live', 'polite');
      siteToast.tabIndex = -1;
      siteToast.focus({ preventScroll: true });
      // auto-hide after a short interval
      setTimeout(() => { siteToast.hidden = true; }, 2200);
    } else {
      // Very last resort
      // eslint-disable-next-line no-alert
      alert('Interactive demo would open here (placeholder).');
    }
  });
}

/* -----------------------
   Lead form validation + toast (index)
   ----------------------- */
const leadForm = $('#leadForm');
const leadToast = document.querySelector('.toast');

if (leadForm) {
  leadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#name');
    const email = $('#email');
    const phone = $('#phone');

    let ok = true;

    if (!name || !name.value.trim()) { showError(name, 'Please enter your name'); ok = false; } else showError(name, '');
    if (!email || !validateEmail(email.value)) { showError(email, 'Enter a valid email'); ok = false; } else showError(email, '');
    if (phone && phone.value && !validatePhone(phone.value)) { showError(phone, 'Enter a valid phone'); ok = false; } else if (phone) showError(phone, '');

    if (!ok) {
      // focus first invalid field for accessibility
      const firstInvalid = leadForm.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (leadToast) {
      leadToast.hidden = false;
      const text = leadToast.querySelector('.toast-text');
      if (text) text.textContent = 'Redirecting to Financial Questionnaire...';
      leadToast.setAttribute('role', 'status');
      leadToast.setAttribute('aria-live', 'polite');
      leadToast.tabIndex = -1;
      leadToast.focus({ preventScroll: true });
    }

    // navigate (no early form.reset to avoid race)
    // Use location.assign to make navigation explicit in history
    setTimeout(() => { window.location.assign('finance-form.html'); }, 900);
  });
}

/* Close toast with Esc anywhere */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const visibleToasts = $$('.toast').filter(t => !t.hidden);
    visibleToasts.forEach(t => t.hidden = true);
  }
});

/* -----------------------
   Finance form handler (finance-form.html)
   ----------------------- */
const financeForm = document.querySelector('#financeForm');
/* -------- Progress Tracker + Autosave -------- */
const progressBar = document.querySelector('#progressBar');
const progressText = document.querySelector('#progressText');
const formInputs = financeForm ? financeForm.querySelectorAll('input, textarea, select') : [];

function updateProgress() {
  const total = formInputs.length;
  let filled = 0;
  formInputs.forEach(el => {
    if (el.value && el.value.trim() !== '') filled++;
  });
  const percent = Math.round((filled / total) * 100);
  if (progressBar) progressBar.value = percent;
  if (progressText) progressText.textContent = `${percent}%`;
  if (financeToast) {
    financeToast.setAttribute('aria-live', 'polite');
  }
}

formInputs.forEach(el => {
  el.addEventListener('input', () => {
    updateProgress();
    // Save locally for resume later
    const formData = {};
    formInputs.forEach(f => formData[f.id] = f.value);
    localStorage.setItem('financeFormData', JSON.stringify(formData));
  });
});

// Restore saved data on load
window.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('financeFormData');
  if (saved) {
    const data = JSON.parse(saved);
    Object.keys(data).forEach(k => {
      const input = document.getElementById(k);
      if (input) input.value = data[k];
    });
    updateProgress();
  }
});

const financeToast = document.querySelector('body .toast'); // finance page's toast

/* -------- Review Answers Modal -------- */
const reviewModal = document.getElementById('reviewModal');
const reviewData = document.getElementById('reviewData');
const editBtn = document.getElementById('editBtn');
const confirmBtn = document.getElementById('confirmBtn');

if (financeForm) {
  financeForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Stop instant submit

    // Build review summary
    reviewData.innerHTML = '';
    const formData = new FormData(financeForm);
    formData.forEach((value, key) => {
      const item = document.createElement('div');
      item.classList.add('review-item');
      item.innerHTML = `<span>${key}</span><span>${value || '-'}</span>`;
      reviewData.appendChild(item);
    });

    // Show modal
    reviewModal.classList.add('show');
  });

  editBtn.addEventListener('click', () => {
    reviewModal.classList.remove('show');
  });

  confirmBtn.addEventListener('click', () => {
    reviewModal.classList.remove('show');
    financeForm.submit(); // Proceed with real submission
  });
}

// Close modal when background is clicked
reviewModal?.addEventListener('click', (e) => {
  if (e.target === reviewModal) reviewModal.classList.remove('show');
});

/* -------- Existing Finance Form Handler -------- */
if (financeForm) {
  financeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    // (existing validation and toast logic here)
  });
}


if (financeForm) {
  financeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    // Collect all required controls inside the form
    const controls = financeForm.querySelectorAll('input[required], textarea[required], select[required]');
    controls.forEach(el => {
      const value = (el.value || '').toString().trim();
      const errEl = ensureErrorEl(el);
      if (!value) {
        if (errEl) errEl.textContent = 'This field is required';
        el.setAttribute('aria-invalid', 'true');
        valid = false;
      } else {
        if (errEl) errEl.textContent = '';
        el.removeAttribute('aria-invalid');
      }
    });

    if (!valid) {
      const firstInvalid = financeForm.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (financeToast) {
      financeToast.hidden = false;
      const ttext = financeToast.querySelector('.toast-text');
      if (ttext) ttext.textContent = 'Thank you! Redirecting to main page...';
      financeToast.setAttribute('role', 'status');
      financeToast.setAttribute('aria-live', 'polite');
      financeToast.tabIndex = -1;
      financeToast.focus({ preventScroll: true });
    }
    
    const reviewModal = document.getElementById('reviewModal');
const closeReviewBtn = document.getElementById('closeReviewBtn');

// Show review page
function showReview() {
  reviewModal.classList.add('show');
  document.body.classList.add('modal-open');
}

// Hide review page when button clicked
closeReviewBtn.addEventListener('click', () => {
  reviewModal.classList.remove('show');
  document.body.classList.remove('modal-open');
});

// Example: call showReview() when form is submitted or quiz ends
// For example:
document.getElementById('leadForm').addEventListener('submit', e => {
  e.preventDefault();
  showReview();
});
  
    // Simulate UX: give user a small moment to see toast then go back
    setTimeout(() => { window.location.assign('index.html#top'); }, 1400);
  });
  // References
const reviewModal = document.getElementById('reviewModal');
const confirmReviewBtn = document.getElementById('confirmReviewBtn');
const resultsModal = document.getElementById('resultsModal');
const closeResultsBtn = document.getElementById('closeResultsBtn');
const financeAdvice = document.getElementById('financeAdvice');

// Example: show the review modal when the form is submitted
const form = document.getElementById('leadForm');
form.addEventListener('submit', e => {
  e.preventDefault();
  showReview();
});

// Show review modal
function showReview() {
  reviewModal.classList.add('show');
  document.body.classList.add('modal-open');
}

// Show results modal after confirm
confirmReviewBtn.addEventListener('click', () => {
  reviewModal.classList.remove('show');
  document.body.classList.remove('modal-open');

  // Example user data (replace with real form data)
  const data = {
    annualIncome: 600000,
    investAmount: 120000,
    goal: 'Retirement Planning'
  };

  showResults(data);
});

// Close results modal
closeResultsBtn.addEventListener('click', () => {
  resultsModal.classList.remove('show');
  document.body.classList.remove('modal-open');
});

// Show Results + Chart + Advice
function showResults(data) {
  resultsModal.classList.add('show');
  document.body.classList.add('modal-open');

  // Load Chart.js dynamically
  if (typeof Chart === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    script.onload = () => renderChart(data);
    document.body.appendChild(script);
  } else {
    renderChart(data);
  }

  generateAdvice(data);
}

// Render Pie Chart
function renderChart(data) {
  const ctx = document.getElementById('financeChart');
  const savings = data.investAmount;
  const expenses = data.annualIncome - data.investAmount;

  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Expenses', 'Investments'],
      datasets: [{
        data: [expenses, savings],
        backgroundColor: ['#9fd9e1', '#2fa4b7']
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

// Generate Financial Advice
function generateAdvice(data) {
  const { annualIncome, investAmount, goal } = data;
  let advice = `<h3>Personalized Advice</h3>`;

  const ratio = investAmount / annualIncome;

  if (ratio < 0.1) {
    advice += `<p>You're investing less than 10% of your income. Try to raise this to at least 20% to ensure steady wealth growth.</p>`;
  } else if (ratio < 0.3) {
    advice += `<p>You're on a healthy track! Diversify between mutual funds, equity, and long-term deposits.</p>`;
  } else {
    advice += `<p>Excellent investment ratio! Ensure you maintain liquidity and have insurance + emergency funds covered.</p>`;
  }

  if (goal.toLowerCase().includes('retire')) {
    advice += `<p>For retirement, consider SIPs in index funds and NPS contributions for consistent compounding.</p>`;
  }

  financeAdvice.innerHTML = advice;
}

}




