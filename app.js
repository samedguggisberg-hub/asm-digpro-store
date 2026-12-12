// --- Live 2026+ Auto-FX Converter (USD -> GHS, 24h cached + offline fallback) ---
window.__ASM_USD_TO_GHS__ = 11.7;
async function initLiveFxRates() {
  const cacheKey = "asm_usd_ghs_rate_2026";
  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey) || "null");
    if (cached && cached.rate && (Date.now() - cached.ts) < 86400000) {
      window.__ASM_USD_TO_GHS__ = cached.rate;
    } else {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch("https://er-api.com/v6/latest/USD", { signal: ctrl.signal });
      clearTimeout(t);
      if (res.ok) {
        const j = await res.json();
        const r = j && j.rates && Number(j.rates.GHS);
        if (r && r > 1) {
          window.__ASM_USD_TO_GHS__ = r;
          localStorage.setItem(cacheKey, JSON.stringify({ rate: r, ts: Date.now() }));
        }
      }
    }
  } catch (_) {}

  // Update any rendered price badges on the page that contain '$<usd>'
  const rate = window.__ASM_USD_TO_GHS__ || 11.7;
  document.querySelectorAll(".price, .product-price, [data-price-usd]").forEach((el) => {
    const raw = el.textContent || "";
    const m = raw.match(/\$(\d+(?:\.\d+)?)/);
    if (m) {
      const usd = Number(m[1]);
      if (usd > 0) {
        const ghs = Math.round(usd * rate);
        el.textContent = `GHS ${ghs} / $${usd}`;
      }
    }
  });
}
window.addEventListener("DOMContentLoaded", () => {
  setTimeout(initLiveFxRates, 400);
  setTimeout(initLiveFxRates, 1800);
});

// --- Live Auto-FX Converter (USD -> GHS, 24h cached with offline fallback) ---
async function getLiveUsdToGhsRate() {
  const cacheKey = "asm_usd_ghs_fx_v1";
  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey) || "null");
    if (cached && cached.rate && (Date.now() - cached.ts) < 86400000) {
      return cached.rate;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    const res = await fetch("https://er-api.com", { signal: ctrl.signal });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const rate = json && json.rates && Number(json.rates.GHS);
      if (rate && rate > 1) {
        localStorage.setItem(cacheKey, JSON.stringify({ rate, ts: Date.now() }));
        return rate;
      }
    }
  } catch (_) {}
  try {
    const stale = JSON.parse(localStorage.getItem(cacheKey) || "null");
    if (stale && stale.rate) return stale.rate;
  } catch (_) {}
  return 11.7; // Safe offline fallback (~$3 = GHS 35)
}

function formatUsdToGhsPrice(priceUsd, rate) {
  const usd = Number(priceUsd) || 0;
  if (usd <= 0) return "Free";
  const ghs = Math.round(usd * rate);
  return `GHS ${ghs} / $${usd}`;
}

// --- Live Auto-FX Converter (GHS -> USD, 24h cached with offline fallback) ---
async function getLiveGhsToUsdRate() {
  const cacheKey = "asm_ghs_usd_fx_v1";
  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey) || "null");
    if (cached && cached.rate && (Date.now() - cached.ts) < 86400000) {
      return cached.rate;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    const res = await fetch("https://er-api.com", { signal: ctrl.signal });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const rate = json && json.rates && Number(json.rates.USD);
      if (rate && rate > 0) {
        localStorage.setItem(cacheKey, JSON.stringify({ rate, ts: Date.now() }));
        return rate;
      }
    }
  } catch (_) {}
  try {
    const stale = JSON.parse(localStorage.getItem(cacheKey) || "null");
    if (stale && stale.rate) return stale.rate;
  } catch (_) {}
  return 0.085; // Safe offline fallback (~11.8 GHS/USD)
}

function formatAutoPrice(priceGhs, rate) {
  const ghs = Number(priceGhs) || 0;
  if (ghs <= 0) return "Free";
  const usdRaw = ghs * rate;
  const usdDisplay = usdRaw < 1 ? "$" + usdRaw.toFixed(2) : "$" + Math.round(usdRaw);
  return `GHS ${ghs} / ${usdDisplay}`;
}

const SUPABASE_URL = "https://yjbfpdanyqnkozharony.supabase.co";
const LEAD_ENDPOINT = `${SUPABASE_URL}/functions/v1/submit-lead`;
const STORE_URL = "https://selar.com/m/M_Abdul_Somed";

const params = new URLSearchParams(window.location.search);
const utmSource = (params.get("utm_source") || "").replace(/[^a-zA-Z0-9_-]/g, "") || "direct_storefront";
if (params.has("utm_source")) {
  const banner = document.getElementById("utm-banner");
  banner.textContent = "Welcome from " + (utmSource === "direct_storefront" ? "our storefront" : utmSource) + "!";
  banner.classList.remove("hidden");
}

const updatesNotice = document.getElementById("latest-updates");
const UPDATES_VERSION = "2026-12-12.1";
function hideUpdatesNotice() {
  if (!updatesNotice) return;
  updatesNotice.hidden = true;
  updatesNotice.classList.add("hidden");
  updatesNotice.style.setProperty("display", "none", "important");
}
try {
  if (window.localStorage.getItem("asm-storefront-updates-dismissed") === UPDATES_VERSION) {
    hideUpdatesNotice();
  }
} catch (error) {
  console.warn("Could not read the storefront update preference.", error);
}
document.addEventListener("click", (evt) => {
  const btn = evt.target && evt.target.closest ? evt.target.closest("#dismiss-updates, .update-dismiss") : null;
  if (!btn) return;
  evt.preventDefault();
  hideUpdatesNotice();
  try {
    window.localStorage.setItem("asm-storefront-updates-dismissed", UPDATES_VERSION);
  } catch (error) {
    console.warn("Could not save the storefront update preference.", error);
  }
});

let CATALOG = [];

async function saveLeadToSupabase(payload) {
  try {
    const res = await fetch(LEAD_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch (error) {
    console.error("Could not submit storefront lead.", error);
    return false;
  }
}

function safeWebUrl(value) {
  try {
    const url = new URL(value, window.location.href);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function updateProductSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "ASM DigPro Digital Templates & AI Agents",
    "url": "https://samedguggisberg-hub.github.io/asm-digpro-store/",
    "itemListElement": CATALOG.map((product, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": product.category === "ai" ? "SoftwareApplication" : "Product",
        "name": product.title,
        "description": product.description,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "GHS",
          "price": product.priceGhs.replace(/[^\d.]/g, ""),
          "availability": "https://schema.org/InStock",
          "url": safeWebUrl(product.checkoutUrl)
        }
      }
    }))
  };
  let script = document.getElementById("product-schema");
  if (!script) {
    script = document.createElement("script");
    script.id = "product-schema";
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schema);
}

function openPreview(productId) {
  const item = CATALOG.find(p => p.id === productId);
  if (!item) return;
  document.getElementById("modal-title").textContent = item.title + " — Inside Preview";
  document.getElementById("modal-img").src = safeWebUrl(item.image);
  document.getElementById("modal-img").alt = item.title;
  const highlights = document.getElementById("modal-highlights");
  highlights.replaceChildren();
  item.previewHighlights.forEach(highlight => {
    const li = document.createElement("li");
    li.textContent = "✓ " + highlight;
    highlights.appendChild(li);
  });
  document.getElementById("modal-cta").href = safeWebUrl(item.checkoutUrl);
  document.getElementById("modal-cta").textContent = item.ctaText + " (" + item.priceGhs + " / " + item.priceUsd + ")";
  document.getElementById("preview-modal").showModal();
}

function renderCatalog(items) {
  const grid = document.getElementById("product-grid");
  const count = document.getElementById("product-count");
  count.classList.remove("status-error");
  count.textContent = `Showing ${items.length} of ${CATALOG.length} digital systems`;
  grid.replaceChildren();
  if (!items.length) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "No products match this filter yet. Choose another category.";
    grid.appendChild(emptyState);
    return;
  }
  for (const product of items) {
    const article = document.createElement("article");
    article.className = "card";
    article.dataset.category = product.category;

    const details = document.createElement("div");
    const image = document.createElement("img");
    image.src = safeWebUrl(product.image);
    image.alt = product.title;
    image.width = 800;
    image.height = 450;
    image.loading = "lazy";
    details.appendChild(image);

    const badge = document.createElement("span");
    const badgeTone = ["emerald", "sky", "amber"].includes(product.badgeTone)
      ? product.badgeTone
      : "sky";
    badge.className = `badge badge-${badgeTone}`;
    badge.textContent = product.badge;
    details.appendChild(badge);

    const title = document.createElement("h3");
    title.textContent = product.title;
    details.appendChild(title);
    const description = document.createElement("p");
    description.textContent = product.description;
    details.appendChild(description);

    const bullets = document.createElement("ul");
    for (const text of product.bullets) {
      const li = document.createElement("li");
      li.textContent = "✓ " + text;
      bullets.appendChild(li);
    }
    details.appendChild(bullets);
    article.appendChild(details);

    const footer = document.createElement("div");
    footer.className = "card-footer";
    const price = document.createElement("div");
    const accessLabel = document.createElement("span");
    accessLabel.className = "muted instant-access-label";
    accessLabel.textContent = "Instant Access";
    const priceValue = document.createElement("span");
    priceValue.className = "price";
    priceValue.textContent = product.priceGhs + " / " + product.priceUsd;
    price.appendChild(accessLabel);
    price.appendChild(priceValue);
    footer.appendChild(price);

    const actions = document.createElement("div");
    actions.className = "card-actions";
    const preview = document.createElement("button");
    preview.type = "button";
    preview.className = "btn btn-ghost";
    preview.textContent = "Preview";
    preview.addEventListener("click", () => openPreview(product.id));
    actions.appendChild(preview);

    const checkoutUrl = safeWebUrl(product.checkoutUrl);
    if (checkoutUrl) {
      const checkout = document.createElement("a");
      checkout.href = checkoutUrl;
      checkout.target = "_blank";
      checkout.rel = "noopener noreferrer";
      checkout.className = product.category === "ai" ? "btn btn-primary" : "btn btn-fuchsia";
      checkout.textContent = product.ctaText;
      actions.appendChild(checkout);
    }
    footer.appendChild(actions);
    article.appendChild(footer);
    grid.appendChild(article);
  }
}

function filterProducts(category, btnEl) {
  document.querySelectorAll(".filter-btn").forEach(b => b.setAttribute("aria-pressed", "false"));
  if (btnEl) btnEl.setAttribute("aria-pressed", "true");
  renderCatalog(category === "all" ? CATALOG : CATALOG.filter(p => p.category === category));
}

async function loadCatalog() {
  const grid = document.getElementById("product-grid");
  grid.setAttribute("aria-busy", "true");
  try {
    const response = await fetch("products.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`);
    const products = await response.json();
    if (!Array.isArray(products) || !products.every(p =>
      p && typeof p.id === "string" && typeof p.title === "string" &&
      typeof p.badge === "string" && typeof p.priceGhs === "string" &&
      typeof p.priceUsd === "string" && typeof p.ctaText === "string" &&
      typeof p.checkoutUrl === "string" && typeof p.category === "string" &&
      typeof p.image === "string" && typeof p.description === "string" &&
      Array.isArray(p.bullets) && p.bullets.every(text => typeof text === "string") &&
      Array.isArray(p.previewHighlights) && p.previewHighlights.every(text => typeof text === "string")
    )) {
      throw new Error("Catalog data has an invalid shape.");
    }
    CATALOG = products;
    updateProductSchema();
    filterProducts("all", document.querySelector(".filter-btn[aria-pressed='true']"));
  } catch (error) {
    console.error("Could not load products.json.", error);
    const count = document.getElementById("product-count");
    count.classList.add("status-error");
    count.textContent = "The product catalog could not be loaded. Please refresh the page to try again.";
  } finally {
    grid.setAttribute("aria-busy", "false");
  }
}

function startFormSubmission(event, feedback, message) {
  const form = event.currentTarget;
  if (form.dataset.submitting === "true") return null;
  form.dataset.submitting = "true";
  form.setAttribute("aria-busy", "true");
  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) submitButton.disabled = true;
  feedback.textContent = message;
  feedback.classList.remove("hidden");
  feedback.classList.remove("status-error");
  return { form, submitButton };
}

function finishFormSubmission(form, submitButton) {
  delete form.dataset.submitting;
  form.removeAttribute("aria-busy");
  if (submitButton) submitButton.disabled = false;
}

async function handleFreeKitSignup(e) {
  e.preventDefault();
  const fb = document.getElementById("signup-feedback");
  const submission = startFormSubmission(
    e,
    fb,
    "Preparing your Daily Business Cashflow Mini-Sheet..."
  );
  if (!submission) return;
  const { form, submitButton } = submission;
  try {
    const name = document.getElementById("lead-name").value.trim();
    const email = document.getElementById("lead-email").value.trim();
    const website = form.elements.namedItem("website")?.value || "";
    if (website) {
      fb.textContent = "Please leave the website verification field empty and try again.";
      fb.classList.add("status-error");
      return;
    }
    const saved = await saveLeadToSupabase({
      client_name: name,
      business_type: "Storefront Visitor (" + utmSource + ")",
      service_requested: "Free Starter Cashflow Mini-Sheet",
      budget_ghs_usd: "GHS 0 / Free",
      contact_email: email,
      status: "New",
      website
    });
    const sampleDate = new Date().toISOString().slice(0, 10);
    const csvRows = [
      "Date,Category,Description,Payment_Channel,Cash_In_GHS,Cash_Out_GHS,Net_Cashflow_GHS",
      `${sampleDate},Sales,Daily Shop & MoMo Sales,MTN MoMo,850.00,0.00,850.00`,
      `${sampleDate},Inventory,Wholesale Stock Restock,Telecel Cash,0.00,320.00,-320.00`,
      `${sampleDate},Operations,Rider Delivery & Packaging,Cash,0.00,45.00,-45.00`
    ].join("\n");
    const blob = new Blob([csvRows], { type: "text/csv;charset=utf-8;" });
    const dlUrl = URL.createObjectURL(blob);
    window.setTimeout(() => URL.revokeObjectURL(dlUrl), 60_000);
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = "ASM_Daily_Business_Cashflow_Mini_Sheet.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    fb.replaceChildren(document.createTextNode(
      saved
        ? "Unlocked! Your CSV is downloading. "
        : "Your CSV is downloading, but we couldn't save your signup. "
    ));
    fb.classList.toggle("status-error", !saved);
    const downloadLink = document.createElement("a");
    downloadLink.href = dlUrl;
    downloadLink.download = "ASM_Daily_Business_Cashflow_Mini_Sheet.csv";
    downloadLink.textContent = "Click here if the download didn't start.";
    fb.appendChild(downloadLink);
    form.reset();
  } catch (error) {
    console.error("Could not prepare the free cashflow download.", error);
    fb.textContent = "We couldn't prepare the download. Please refresh the page and try again.";
    fb.classList.add("status-error");
  } finally {
    finishFormSubmission(form, submitButton);
  }
}

async function handleInquirySubmit(e) {
  e.preventDefault();
  const fb = document.getElementById("inq-feedback");
  const submission = startFormSubmission(e, fb, "Sending your inquiry...");
  if (!submission) return;
  const { form, submitButton } = submission;
  try {
    const name = document.getElementById("inq-name").value.trim();
    const email = document.getElementById("inq-email").value.trim();
    const topic = document.getElementById("inq-topic").value;
    const msg = document.getElementById("inq-message").value.trim();
    const website = form.elements.namedItem("website")?.value || "";
    if (website) {
      fb.textContent = "Please leave the website verification field empty and try again.";
      fb.classList.add("status-error");
      return;
    }
    const saved = await saveLeadToSupabase({
      client_name: name,
      business_type: "Custom Request (" + utmSource + ")",
      service_requested: topic + " — " + msg.slice(0, 140),
      budget_ghs_usd: "Custom Quote",
      contact_email: email,
      status: "New",
      website
    });
    fb.textContent = saved
      ? "Thank you! Your inquiry has been received. Our team will reply shortly."
      : "We couldn't save your inquiry. Please try again or contact us directly.";
    fb.classList.toggle("status-error", !saved);
    if (saved) form.reset();
  } catch (error) {
    console.error("Could not submit the storefront inquiry.", error);
    fb.textContent = "We couldn't send your inquiry. Please try again or contact us directly.";
    fb.classList.add("status-error");
  } finally {
    finishFormSubmission(form, submitButton);
  }
}

function updateRoiEstimate() {
  const messages = Number.parseInt(document.getElementById("roi-msgs").value, 10) || 25;
  const orderValue = Number.parseInt(document.getElementById("roi-order").value, 10) || 80;
  document.getElementById("roi-msgs-val").textContent = messages;
  document.getElementById("roi-order-val").textContent = `GHS ${orderValue}`;
  const hoursSaved = Math.round((messages * 4.3 * 30) / 60);
  const recoveredSales = Math.round(messages * 30 * 0.15 * orderValue);
  const paybackDays = Math.max(1, Math.round(650 / Math.max(1, recoveredSales / 30)));
  document.getElementById("roi-hours").textContent = `${hoursSaved} hrs/mo`;
  document.getElementById("roi-rev").textContent = `+GHS ${recoveredSales.toLocaleString("en-GH")}/mo`;
  document.getElementById("roi-payback").textContent = `~${paybackDays} days`;
}

document.querySelector(".filters").addEventListener("click", event => {
  const button = event.target instanceof Element
    ? event.target.closest(".filter-btn")
    : null;
  if (button) filterProducts(button.dataset.category, button);
});
document.getElementById("free-kit-form").addEventListener("submit", handleFreeKitSignup);
document.getElementById("inquiry-form").addEventListener("submit", handleInquirySubmit);
document.getElementById("roi-msgs").addEventListener("input", updateRoiEstimate);
document.getElementById("roi-order").addEventListener("input", updateRoiEstimate);
document.getElementById("modal-close").addEventListener("click", () => {
  document.getElementById("preview-modal").close();
});
document.getElementById("preview-modal").addEventListener("click", event => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => {
      console.error("Could not register the storefront service worker.", error);
    });
  });
}

loadCatalog();
