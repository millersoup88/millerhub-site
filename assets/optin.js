(() => {
  const SUPPORT_EMAIL = "millersoup88+hub@gmail.com";
  const SUBJECT = "MillerHub text opt-in";

  function formatDate(d) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function buildMailto({ name, mobile, consentText, dateStr }) {
    const lines = [
      "MillerHub text opt-in request",
      "",
      `Name: ${name}`,
      `Mobile: ${mobile}`,
      "",
      "Consent checkbox: CHECKED",
      `Consent text: ${consentText}`,
      "",
      `Date: ${dateStr}`,
    ];
    const body = lines.join("\n");

    const qs = new URLSearchParams({
      subject: SUBJECT,
      body,
    });
    return `mailto:${SUPPORT_EMAIL}?${qs.toString()}`;
  }

  // Expose for simple local testing.
  try {
    window.MillerHubOptIn = { buildMailto };
  } catch {
    // ignore
  }

  const form = document.querySelector('[data-optin-form="true"]');
  const result = document.querySelector('[data-optin-result="true"]');
  const resetBtn = document.querySelector('[data-optin-reset="true"]');
  const consentBox = document.querySelector("#consent");
  const consentLabel = document.querySelector('label[for="consent"]');

  if (!form || !result) return;

  function showThankYou() {
    form.hidden = true;
    result.hidden = false;
    result.focus();
  }

  function getFieldValue(name) {
    const el = form.querySelector(`[name="${CSS.escape(name)}"]`);
    return el && "value" in el ? String(el.value || "").trim() : "";
  }

  function reset() {
    form.reset();
    result.hidden = true;
    form.hidden = false;
    const first = form.querySelector("input");
    if (first) first.focus();
  }

  form.addEventListener("submit", (e) => {
    // If required fields aren't satisfied, let native validation handle it.
    if (!form.checkValidity()) return;

    // With JS: build a mailto link with structured content.
    // Without JS: the form's mailto: action acts as a fallback.
    e.preventDefault();

    const name = getFieldValue("name");
    const mobile = getFieldValue("mobile");
    const consentChecked = !!(consentBox && consentBox.checked);
    if (!consentChecked) return;

    const consentText = (consentLabel && consentLabel.textContent ? consentLabel.textContent : "")
      .replace(/\s+/g, " ")
      .trim();

    const mailto = buildMailto({
      name,
      mobile,
      consentText,
      dateStr: formatDate(new Date()),
    });

    // Keep fallback action roughly aligned with the generated mailto.
    form.setAttribute("action", mailto);

    // Trigger the user's email client.
    window.location.href = mailto;
    showThankYou();
  });

  if (resetBtn) resetBtn.addEventListener("click", reset);
})();

