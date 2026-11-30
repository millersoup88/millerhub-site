(() => {
  const form = document.querySelector('[data-optin-form="true"]');
  const result = document.querySelector('[data-optin-result="true"]');
  const resetBtn = document.querySelector('[data-optin-reset="true"]');

  if (!form || !result) return;

  function showThankYou() {
    form.hidden = true;
    result.hidden = false;
    result.focus();
  }

  function reset() {
    form.reset();
    result.hidden = true;
    form.hidden = false;
    const first = form.querySelector("input");
    if (first) first.focus();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    showThankYou();
  });

  if (resetBtn) resetBtn.addEventListener("click", reset);
})();

