(() => {
  const SUPPORT_EMAIL = "millersoup88+hub@gmail.com";
  const SUBJECT = "MillerHub family signup";

  function formatDate(d) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function buildMailto({ name, email, mobile, consentChecked, consentText, dateStr }) {
    const lines = [
      "MillerHub family signup request",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
    ];

    if (consentChecked) {
      lines.push(`Mobile: ${mobile}`, "", "SMS consent: CHECKED", `Consent text: ${consentText}`, "", `Date: ${dateStr}`);
    } else {
      lines.push("", "SMS consent: not given");
    }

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
  const resultBody = document.querySelector('[data-optin-result-body="true"]');
  const resetBtn = document.querySelector('[data-optin-reset="true"]');
  const consentBox = document.querySelector("#consent");
  const consentLabel = document.querySelector('label[for="consent"]');
  const mobileInput = document.querySelector("#mobile");
  const mobileHint = document.querySelector("#mobile-required-hint");

  if (!form || !result) return;

  const BASE_SUCCESS =
    "Your email app should open with your signup request. Send it to finish. Signups are reviewed by hand, usually within 2 business days.";
  const SMS_SUCCESS_SUFFIX = " You'll get a confirmation text once your signup is approved.";

  function syncMobileRequired() {
    const checked = !!(consentBox && consentBox.checked);
    if (mobileInput) {
      if (checked) {
        mobileInput.setAttribute("required", "");
      } else {
        mobileInput.removeAttribute("required");
      }
    }
    if (mobileHint) {
      mobileHint.hidden = !checked;
    }
  }

  if (consentBox) {
    consentBox.addEventListener("change", syncMobileRequired);
    syncMobileRequired();
  }

  function showThankYou(smsOptIn) {
    if (resultBody) {
      resultBody.textContent = BASE_SUCCESS + (smsOptIn ? SMS_SUCCESS_SUFFIX : "");
    }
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
    syncMobileRequired();
    const first = form.querySelector("input");
    if (first) first.focus();
  }

  form.addEventListener("submit", (e) => {
    syncMobileRequired();
    if (!form.checkValidity()) return;

    e.preventDefault();

    const name = getFieldValue("name");
    const email = getFieldValue("email");
    const mobile = getFieldValue("mobile");
    const consentChecked = !!(consentBox && consentBox.checked);

    if (consentChecked && !mobile) {
      if (mobileInput) {
        mobileInput.setCustomValidity(
          "Enter a mobile number to opt in to text messages, or uncheck the SMS consent box.",
        );
        mobileInput.reportValidity();
        mobileInput.setCustomValidity("");
      }
      return;
    }

    const consentText =
      consentChecked && consentLabel && consentLabel.textContent
        ? consentLabel.textContent.replace(/\s+/g, " ").trim()
        : "";

    const mailto = buildMailto({
      name,
      email,
      mobile,
      consentChecked,
      consentText,
      dateStr: formatDate(new Date()),
    });

    form.setAttribute("action", mailto);

    window.location.href = mailto;
    showThankYou(consentChecked);
  });

  if (resetBtn) resetBtn.addEventListener("click", reset);
})();