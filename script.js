/**
 * ============================================================================
 * OM JEWELLERS — LIVE CONFIGURATION
 * Update the values below before deploying to production.
 * ============================================================================
 */
const CONFIG = {
  // Google Apps Script Web App URL for saving Ad Leads to Google Sheets
  GOOGLE_SHEET_WEBAPP_URL:
    "https://script.google.com/macros/s/AKfycbxVahfvLb6K60zUzxgMBQaECKdOg4X8OsjbXMcJuxrBR2Ucgj6t5PTWnuuojhbBszvO/exec",

  // Enter OM Jewellers Instagram handle without @
  INSTAGRAM_USERNAME: "omjewellersbhiwani",

  // Showroom direct call number (change anytime here)
  PHONE_NUMBER: "+919255109436",

  // Meta (Facebook/Instagram) Pixel ID (initialized in index.html)
  META_PIXEL_ID: "1170965551967276",

  // Direct Google Business Profile pin link for OM Jewellers, Bhiwani
  GOOGLE_MAPS_URL: "https://www.google.com/maps/dir/?api=1&destination=28.7920196,76.1369",

  // Hero bridal jewellery photo path
  HERO_IMAGE_URL: "assets/bridal-necklace.jpg",
};

// Apply configured Hero Image with graceful fallback if missing
const heroImageEl = document.getElementById("heroImage");
if (heroImageEl && CONFIG.HERO_IMAGE_URL) {
  heroImageEl.src = CONFIG.HERO_IMAGE_URL;
  heroImageEl.addEventListener("error", () => {
    heroImageEl.style.display = "none";
  });
}

// Configure direct-call button from CONFIG and track Contact event
const directCallBtn = document.getElementById("directCallBtn");
if (directCallBtn) {
  if (CONFIG.PHONE_NUMBER) {
    directCallBtn.href = `tel:${CONFIG.PHONE_NUMBER}`;
  }
  directCallBtn.addEventListener("click", () => {
    if (typeof fbq === "function") {
      fbq("track", "Contact", { content_name: "Direct Phone Call" });
    }
  });
}

// Intent definitions for the 4 action buttons
const INTENT_FLOWS = {
  "lock-rate": {
    type: "form",
    serviceName: "Lock Today's Gold Rate",
    subtitle: "Share 2 quick details so our Bhiwani showroom team can prepare your quote.",
    field2Label: "Wedding Timeline",
    field2Key: "Timeline",
    field2Options: ["This Month", "Next 1–3 Months", "3–6 Months"],
    field3Label: "Approx. Jewellery Budget",
    field3Key: "Budget",
    field3Options: ["₹1L – ₹3L", "₹3L – ₹7L", "₹7L+"],
  },
  "bridal-preview": {
    type: "form",
    serviceName: "Book Bridal Jewellery Preview",
    subtitle: "Share 2 quick details so our Bhiwani showroom team can prepare your quote.",
    field2Label: "Wedding Timeline",
    field2Key: "Timeline",
    field2Options: ["This Month", "Next 1–3 Months", "3–6 Months"],
    field3Label: "Approx. Jewellery Budget",
    field3Key: "Budget",
    field3Options: ["₹1L – ₹3L", "₹3L – ₹7L", "₹7L+"],
  },
  "old-gold": {
    type: "form",
    serviceName: "Check Old Gold Exchange Value",
    subtitle: "Share 2 quick details so our Bhiwani showroom team can prepare your valuation.",
    field2Label: "Approx. Old Gold Weight",
    field2Key: "Old Gold Weight",
    field2Options: ["Under 20g", "20g – 50g", "50g+"],
    field3Label: "What are you looking for?",
    field3Key: "Looking For",
    field3Options: ["New Wedding Jewellery", "Gold Exchange Valuation"],
  },
  location: {
    type: "location",
    serviceName: "Showroom Location & Timings",
    subtitle: "Visit our family showroom at Bartan Bazar Chowk, Kapda Wali Bhidi Gali, Bhiwani.",
  },
};

const INSTAGRAM_ICON_SVG = `
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
`;

/**
 * Silently copies text to the clipboard as a backup without blocking
 * synchronous redirect in mobile in-app browsers.
 */
function copyToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(text).catch(() => {});
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  try {
    document.execCommand("copy");
  } catch (_) {
    // Ignore clipboard fallback errors
  }
  document.body.removeChild(textarea);
}

function buildConclusionMessage(intentKey, { name, phone, val2, val3 }) {
  if (intentKey === "lock-rate") {
    return `Hi OM Jewellers, I want to lock today's gold rate for wedding jewellery (Free Gold Coin offer). My wedding is in ${val2} and my approx. budget is ${val3}. Name: ${name}, Phone: ${phone}. Please guide me on the next steps.`;
  }
  if (intentKey === "old-gold") {
    return `Hi OM Jewellers, I want to check old gold exchange value at your Bhiwani showroom. Approx. old gold weight is ${val2} and I am looking for ${val3}. Name: ${name}, Phone: ${phone}. Please share details.`;
  }
  return `Hi OM Jewellers, I would like to book a private bridal jewellery preview at your showroom. Wedding is in ${val2} with an approx. budget of ${val3}. Name: ${name}, Phone: ${phone}. Please share available timings.`;
}

function sendLeadToGoogleSheet(fullNameValue, phoneValue, conclusionMessage) {
  const webAppUrl = (CONFIG.GOOGLE_SHEET_WEBAPP_URL || "").trim();
  if (!webAppUrl) return;

  fetch(webAppUrl, {
    method: "POST",
    mode: "no-cors",
    keepalive: true,
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({
      name: fullNameValue,
      phno: phoneValue,
      message: conclusionMessage,
    }),
  }).catch(() => {});
}

function redirectToInstagramDM(conclusionMessage, selectedServiceTitle) {
  copyToClipboard(conclusionMessage);

  if (typeof fbq === "function") {
    fbq("track", "Lead", {
      content_name: selectedServiceTitle,
      content_category: "Wedding Jewellery",
    });
  }

  window.location.href = `https://ig.me/m/${CONFIG.INSTAGRAM_USERNAME}`;
}

const drawerBackdrop = document.getElementById("drawerBackdrop");
const drawerTitle = document.getElementById("drawerTitle");
const drawerSubtitle = document.getElementById("drawerSubtitle");
const drawerBody = document.getElementById("drawerBody");
const drawerClose = document.getElementById("drawerClose");

let activeIntentKey = null;

function openDrawer(intentKey, buttonTitle) {
  const flow = INTENT_FLOWS[intentKey];
  if (!flow) return;

  activeIntentKey = intentKey;
  drawerTitle.textContent = buttonTitle;
  drawerSubtitle.textContent = flow.subtitle;

  if (flow.type === "location") {
    renderLocationDrawer();
  } else {
    renderQualificationForm(flow);
  }

  drawerBackdrop.hidden = false;
  requestAnimationFrame(() => {
    drawerBackdrop.classList.add("is-open");
  });
  document.body.style.overflow = "hidden";
}

function closeDrawer() {
  drawerBackdrop.classList.remove("is-open");
  document.body.style.overflow = "";
  setTimeout(() => {
    if (!drawerBackdrop.classList.contains("is-open")) {
      drawerBackdrop.hidden = true;
      drawerBody.innerHTML = "";
    }
  }, 240);
}

function buildPillGroup(name, options) {
  return `
    <div class="pill-grid" role="radiogroup" data-group="${name}">
      ${options
        .map(
          (opt) =>
            `<button type="button" class="pill-btn" data-value="${opt}" aria-checked="false" role="radio">${opt}</button>`
        )
        .join("")}
    </div>
  `;
}

function renderQualificationForm(flow) {
  drawerBody.innerHTML = `
    <form id="leadForm" novalidate>
      <div class="form-group">
        <label class="form-label" for="customerName">Full Name *</label>
        <input
          id="customerName"
          class="form-input"
          type="text"
          placeholder="Enter your full name"
          autocomplete="name"
          required
        />
      </div>

      <div class="form-group">
        <label class="form-label" for="customerPhone">Phone / WhatsApp Number *</label>
        <input
          id="customerPhone"
          class="form-input"
          type="tel"
          inputmode="numeric"
          maxlength="10"
          pattern="[0-9]{10}"
          placeholder="Enter 10-digit mobile number"
          autocomplete="tel-national"
          required
        />
      </div>

      <div class="form-group">
        <span class="form-label">${flow.field2Label} *</span>
        ${buildPillGroup("field2", flow.field2Options)}
      </div>

      <div class="form-group">
        <span class="form-label">${flow.field3Label} *</span>
        ${buildPillGroup("field3", flow.field3Options)}
      </div>

      <div id="formError" class="form-error" role="alert"></div>

      <button type="submit" id="leadSubmitBtn" class="btn-primary-ig">
        ${INSTAGRAM_ICON_SVG}
        <span>Continue to Instagram DM →</span>
      </button>
      <p id="dmStatus" class="dm-status" aria-live="polite"></p>
    </form>
  `;

  // Keep phone input digits-only for clean mobile entry
  const phoneInput = document.getElementById("customerPhone");
  phoneInput.addEventListener("input", () => {
    phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 10);
    document.getElementById("formError").textContent = "";
  });

  // Wire pill selection
  const pillButtons = drawerBody.querySelectorAll(".pill-btn");
  pillButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.closest(".pill-grid");
      group.querySelectorAll(".pill-btn").forEach((b) => {
        b.classList.remove("is-selected");
        b.setAttribute("aria-checked", "false");
      });
      btn.classList.add("is-selected");
      btn.setAttribute("aria-checked", "true");
      document.getElementById("formError").textContent = "";
    });
  });

  // Wire form submission synchronously for reliable mobile Instagram DM redirect
  const leadForm = document.getElementById("leadForm");
  leadForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("customerName");
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const field2Selected = drawerBody.querySelector('[data-group="field2"] .pill-btn.is-selected');
    const field3Selected = drawerBody.querySelector('[data-group="field3"] .pill-btn.is-selected');
    const errorEl = document.getElementById("formError");
    const statusEl = document.getElementById("dmStatus");

    if (!name) {
      errorEl.textContent = "Please enter your full name.";
      nameInput.focus();
      return;
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      errorEl.textContent = "Please enter a valid 10-digit mobile number.";
      phoneInput.focus();
      return;
    }
    if (!field2Selected) {
      errorEl.textContent = `Please select ${flow.field2Label.toLowerCase()}.`;
      return;
    }
    if (!field3Selected) {
      errorEl.textContent = `Please select ${flow.field3Label.toLowerCase()}.`;
      return;
    }

    const val2 = field2Selected.dataset.value;
    const val3 = field3Selected.dataset.value;

    const conclusionMessage = buildConclusionMessage(activeIntentKey, {
      name,
      phone,
      val2,
      val3,
    });

    sendLeadToGoogleSheet(name, phone, conclusionMessage);
    redirectToInstagramDM(conclusionMessage, flow.serviceName);
  });
}

function renderLocationDrawer() {
  const directionsMessage =
    "Hi OM Jewellers (Shriram Gorakhram Sarraf), I am planning to visit your showroom at Bartan Bazar Chowk, Kapda Wali Bhidi Gali, Bhiwani. Please confirm if you are open.";

  drawerBody.innerHTML = `
    <div class="location-box">
      <p><strong>OM Jewellers (Shriram Gorakhram Sarraf)</strong></p>
      <p>Bartan Bazar Chowk, Kapda Wali Bhidi Gali, Bhiwani, Haryana</p>
      <p style="margin-top:6px;"><strong>Showroom Hours:</strong> Open Daily • 10:30 AM – 7:00 PM</p>
    </div>

    <div class="location-actions">
      <a
        id="mapsNavigateBtn"
        href="https://www.google.com/maps/dir/?api=1&destination=28.7920196,76.1369"
        target="_blank"
        rel="noopener noreferrer"
        class="maps-btn"
      >
        📍 Navigate via Google Maps
      </a>
      <button
        type="button"
        id="igDirectionsBtn"
        class="btn-primary-ig"
      >
        ${INSTAGRAM_ICON_SVG}
        <span>Message on Instagram DM for Directions</span>
      </button>
    </div>
  `;

  const mapsNavigateBtn = document.getElementById("mapsNavigateBtn");
  if (mapsNavigateBtn) {
    mapsNavigateBtn.addEventListener("click", () => {
      if (typeof fbq === "function") {
        fbq("track", "FindLocation", { content_name: "Bartan Bazar Showroom" });
      }
    });
  }

  const igDirectionsBtn = document.getElementById("igDirectionsBtn");
  if (igDirectionsBtn) {
    igDirectionsBtn.addEventListener("click", () => {
      redirectToInstagramDM(directionsMessage, "Showroom Location & Directions");
    });
  }
}

// Attach click listeners to the 4 intent buttons
document.querySelectorAll(".action-card").forEach((btn) => {
  btn.addEventListener("click", () => {
    openDrawer(btn.dataset.intent, btn.dataset.title);
  });
});

// Close drawer interactions
drawerClose.addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", (e) => {
  if (e.target === drawerBackdrop) closeDrawer();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !drawerBackdrop.hidden) closeDrawer();
});
