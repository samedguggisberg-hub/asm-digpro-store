// ASM DigPro Storefront — Strongly Typed TypeScript Source (compiles to app.js)

                        
             
                
                
                     
                   
                   
                   
                     
                     
                      
                    
                              
                  
                      
                
 

                        
               
             
 

                                 
                      
                        
                            
                         
                        
                
                  
 

                               
                        
                                         
 

                
                    
                                
   
 

// --- Live 2026+ Auto-FX Converter (Anchors on GHS -> Live USD, 24h Cached) ---
window.__ASM_GHS_TO_USD__ = 0.085; // Safe offline fallback (~11.8 GHS = $1)

function parseGhsAmount(priceGhsStr        )         {
  const num = Number(String(priceGhsStr || "").replace(/[^\d.]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

function formatLiveUsdFromGhs(priceGhsStr        , fallbackUsdStr        )         {
  const ghs = parseGhsAmount(priceGhsStr);
  if (ghs <= 0) return fallbackUsdStr || "Free";
  const rate = Number(window.__ASM_GHS_TO_USD__) || 0.085;
  const usdRaw = ghs * rate;
  const roundedCents = Math.round(usdRaw * 100) / 100;
  if (Math.abs(roundedCents - Math.round(roundedCents)) < 0.015) {
    return "$" + Math.round(roundedCents);
  }
  return "$" + roundedCents.toFixed(2);
}

async function initLiveGhsToUsdFx()                {
  const cacheKey = "asm_ghs_to_usd_live_v2";
  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey) || "null")                       ;
    if (cached && cached.rate && (Date.now() - cached.ts) < 86400000) {
      window.__ASM_GHS_TO_USD__ = cached.rate;
    } else {
      const ctrl = new AbortController();
      const t = window.setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch("https://open.er-api.com/v6/latest/GHS", { signal: ctrl.signal });
      window.clearTimeout(t);
      if (res.ok) {
        const j = (await res.json())                                      ;
        const r = j && j.rates && Number(j.rates.USD);
        if (r && r > 0 && r < 5) {
          window.__ASM_GHS_TO_USD__ = r;
          localStorage.setItem(cacheKey, JSON.stringify({ rate: r, ts: Date.now() }                       ));
        }
      }
    }
  } catch {
    // Keep offline fallback rate silently
  }

  document.querySelectorAll             ("[data-ghs-anchor]").forEach((el) => {
    const ghsLabel = el.getAttribute("data-ghs-anchor") || "";
    const fallbackUsd = el.getAttribute("data-usd-fallback") || "";
    el.textContent = ghsLabel + " / " + formatLiveUsdFromGhs(ghsLabel, fallbackUsd);
  });
}
window.addEventListener("DOMContentLoaded", () => { window.setTimeout(() => void initLiveGhsToUsdFx(), 250); });

const SUPABASE_URL = "https://yjbfpdanyqnkozharony.supabase.co";
const LEAD_ENDPOINT = `${SUPABASE_URL}/functions/v1/submit-lead`;
const STORE_URL = "https://selar.com";

const params = new URLSearchParams(window.location.search);
const utmSource = (params.get("utm_source") || "").replace(/[^a-zA-Z0-9_-]/g, "") || "direct_storefront";
if (params.has("utm_source")) {
  const banner = document.getElementById("utm-banner");
  if (banner) {
    banner.textContent = "Welcome from " + (utmSource === "direct_storefront" ? "our storefront" : utmSource) + "!";
    banner.classList.remove("hidden");
  }
}

const updatesNotice = document.getElementById("latest-updates")                      ;
const UPDATES_VERSION = "2026-12-20.1";
document.getElementById("toggle-update-history")?.addEventListener("click", () => {
  const hl = document.getElementById("update-history-list");
  const hb = document.getElementById("toggle-update-history");
  if (!hl || !hb) return;
  const open = hl.style.display === "none";
  hl.style.display = open ? "block" : "none";
  hb.setAttribute("aria-expanded", open ? "true" : "false");
  hb.textContent = open ? "Hide History" : "History";
});
function hideUpdatesNotice()       {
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
document.addEventListener("click", (evt            ) => {
  const target = evt.target instanceof Element ? evt.target : null;
  const btn = target ? target.closest("#dismiss-updates, .update-dismiss") : null;
  if (!btn) return;
  evt.preventDefault();
  hideUpdatesNotice();
  try {
    window.localStorage.setItem("asm-storefront-updates-dismissed", UPDATES_VERSION);
  } catch (error) {
    console.warn("Could not save the storefront update preference.", error);
  }
});

let CATALOG                 = [];

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_TStJg-tFWmgJIP4_HRMA8A_g1r4fnk7";

async function saveLeadToSupabase(payload) {
  if (payload && payload.website) return true;
  const cleanBody = {
    client_name: String(payload.client_name || "").trim().slice(0, 120),
    business_type: String(payload.business_type || "").trim().slice(0, 120),
    service_requested: String(payload.service_requested || "").trim().slice(0, 160),
    budget_ghs_usd: String(payload.budget_ghs_usd || "").trim().slice(0, 80),
    contact_email: String(payload.contact_email || "").trim().slice(0, 160),
    status: "New"
  };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_PUBLISHABLE_KEY,
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(cleanBody)
    });
    return res.ok;
  } catch (error) {
    console.error("Could not submit storefront lead.", error);
    return false;
  }
}

function safeWebUrl(value        )         {
  try {
    const url = new URL(value, window.location.href);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function updateProductSchema()       {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "ASM DigPro Digital Templates & AI Agents",
    "url": "https://github.io",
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
          "availability": "https://schema.org",
          "url": safeWebUrl(product.checkoutUrl)
        }
      }
    }))
  };
  let script = document.getElementById("product-schema")                            ;
  if (!script) {
    script = document.createElement("script");
    script.id = "product-schema";
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schema);
}

function openPreview(productId        )       {
  const item = CATALOG.find((p) => p.id === productId);
  if (!item) return;
  const modalTitle = document.getElementById("modal-title");
  const modalImg = document.getElementById("modal-img")                           ;
  const highlights = document.getElementById("modal-highlights");
  const modalCta = document.getElementById("modal-cta")                            ;
  const previewModal = document.getElementById("preview-modal")                            ;

  if (modalTitle) modalTitle.textContent = item.title + " — Inside Preview";
  if (modalImg) {
    modalImg.src = safeWebUrl(item.image);
    modalImg.alt = item.title;
  }
  if (highlights) {
    highlights.replaceChildren();
    item.previewHighlights.forEach((highlight) => {
      const li = document.createElement("li");
      li.textContent = "✓ " + highlight;
      highlights.appendChild(li);
    });
  }
  if (modalCta) {
    modalCta.href = safeWebUrl(item.checkoutUrl);
    modalCta.textContent = item.ctaText + " (" + item.priceGhs + " / " + formatLiveUsdFromGhs(item.priceGhs, item.priceUsd) + ")";
  }
  if (previewModal && typeof previewModal.showModal === "function") {
    previewModal.showModal();
  }
}

function renderCatalog(items                )       {
  const grid = document.getElementById("product-grid");
  const count = document.getElementById("product-count");
  if (!grid || !count) return;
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
    const badgeTone = product.badgeTone && ["emerald", "sky", "amber"].includes(product.badgeTone)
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
    priceValue.setAttribute("data-ghs-anchor", product.priceGhs);
    priceValue.setAttribute("data-usd-fallback", product.priceUsd);
    priceValue.textContent = product.priceGhs + " / " + formatLiveUsdFromGhs(product.priceGhs, product.priceUsd);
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

function filterProducts(category        , btnEl                )       {
  document.querySelectorAll(".filter-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
  if (btnEl) btnEl.setAttribute("aria-pressed", "true");
  renderCatalog(category === "all" ? CATALOG : CATALOG.filter((p) => p.category === category));
}

function isValidStoreProduct(p         )                    {
  if (!p || typeof p !== "object") return false;
  const item = p                           ;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.badge === "string" &&
    typeof item.priceGhs === "string" &&
    typeof item.priceUsd === "string" &&
    typeof item.ctaText === "string" &&
    typeof item.checkoutUrl === "string" &&
    typeof item.category === "string" &&
    typeof item.image === "string" &&
    typeof item.description === "string" &&
    Array.isArray(item.bullets) &&
    item.bullets.every((text) => typeof text === "string") &&
    Array.isArray(item.previewHighlights) &&
    item.previewHighlights.every((text) => typeof text === "string")
  );
}

async function loadCatalog()                {
  const grid = document.getElementById("product-grid");
  if (!grid) return;
  grid.setAttribute("aria-busy", "true");
  try {
    const response = await fetch("products.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`);
    const products          = await response.json();
    if (!Array.isArray(products) || !products.every(isValidStoreProduct)) {
      throw new Error("Catalog data has an invalid shape.");
    }
    CATALOG = products;
    updateProductSchema();
    filterProducts("all", document.querySelector(".filter-btn[aria-pressed='true']"));
  } catch (error) {
    console.error("Could not load products.json.", error);
    const count = document.getElementById("product-count");
    if (count) {
      count.classList.add("status-error");
      count.textContent = "The product catalog could not be loaded. Please refresh the page to try again.";
    }
  } finally {
    grid.setAttribute("aria-busy", "false");
  }
}

function startFormSubmission(event             , feedback             , message        )                             {
  const form = event.currentTarget                          ;
  if (!form || form.dataset.submitting === "true") return null;
  form.dataset.submitting = "true";
  form.setAttribute("aria-busy", "true");
  const submitButton = form.querySelector                   ('button[type="submit"]');
  if (submitButton) submitButton.disabled = true;
  feedback.textContent = message;
  feedback.classList.remove("hidden");
  feedback.classList.remove("status-error");
  return { form, submitButton };
}

function finishFormSubmission(form                 , submitButton                          )       {
  delete form.dataset.submitting;
  form.removeAttribute("aria-busy");
  if (submitButton) submitButton.disabled = false;
}

async function handleFreeKitSignup(e             )                {
  e.preventDefault();
  const fb = document.getElementById("signup-feedback");
  if (!fb) return;
  const submission = startFormSubmission(
    e,
    fb,
    "Preparing your Daily Business Cashflow Mini-Sheet..."
  );
  if (!submission) return;
  const { form, submitButton } = submission;
  try {
    const name = (document.getElementById("lead-name")                    ).value.trim();
    const email = (document.getElementById("lead-email")                    ).value.trim();
    const websiteField = form.elements.namedItem("website")                           ;
    const website = websiteField?.value || "";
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

async function handleInquirySubmit(e             )                {
  e.preventDefault();
  const fb = document.getElementById("inq-feedback");
  if (!fb) return;
  const submission = startFormSubmission(e, fb, "Sending your inquiry...");
  if (!submission) return;
  const { form, submitButton } = submission;
  try {
    const name = (document.getElementById("inq-name")                    ).value.trim();
    const email = (document.getElementById("inq-email")                    ).value.trim();
    const topic = (document.getElementById("inq-topic")                     ).value;
    const msg = (document.getElementById("inq-message")                       ).value.trim();
    const websiteField = form.elements.namedItem("website")                           ;
    const website = websiteField?.value || "";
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

function updateRoiEstimate()       {
  const msgsInput = document.getElementById("roi-msgs")                           ;
  const orderInput = document.getElementById("roi-order")                           ;
  const messages = Number.parseInt(msgsInput?.value || "25", 10) || 25;
  const orderValue = Number.parseInt(orderInput?.value || "80", 10) || 80;
  const msgsVal = document.getElementById("roi-msgs-val");
  const orderVal = document.getElementById("roi-order-val");
  const hoursEl = document.getElementById("roi-hours");
  const revEl = document.getElementById("roi-rev");
  const paybackEl = document.getElementById("roi-payback");

  if (msgsVal) msgsVal.textContent = String(messages);
  if (orderVal) orderVal.textContent = `GHS ${orderValue}`;
  const hoursSaved = Math.round((messages * 4.3 * 30) / 60);
  const recoveredSales = Math.round(messages * 30 * 0.15 * orderValue);
  const paybackDays = Math.max(1, Math.round(650 / Math.max(1, recoveredSales / 30)));
  if (hoursEl) hoursEl.textContent = `${hoursSaved} hrs/mo`;
  if (revEl) revEl.textContent = `+GHS ${recoveredSales.toLocaleString("en-GH")}/mo`;
  if (paybackEl) paybackEl.textContent = `~${paybackDays} days`;
}

document.querySelector(".filters")?.addEventListener("click", (event       ) => {
  const button = event.target instanceof Element
    ? event.target.closest             (".filter-btn")
    : null;
  if (button) filterProducts(button.dataset.category || "all", button);
});
document.getElementById("free-kit-form")?.addEventListener("submit", (e) => void handleFreeKitSignup(e               ));
document.getElementById("inquiry-form")?.addEventListener("submit", (e) => void handleInquirySubmit(e               ));
document.getElementById("roi-msgs")?.addEventListener("input", updateRoiEstimate);
document.getElementById("roi-order")?.addEventListener("input", updateRoiEstimate);
document.getElementById("modal-close")?.addEventListener("click", () => {
  (document.getElementById("preview-modal")                            )?.close();
});
document.getElementById("preview-modal")?.addEventListener("click", (event            ) => {
  if (event.target === event.currentTarget) (event.currentTarget                     ).close();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("Could not register the storefront service worker.", error);
    });
  });
}

void loadCatalog();

const ASM_WHATSAPP_NUMBER = "233554044168";
window.addEventListener("DOMContentLoaded", () => {
  const waBtn = document.getElementById("inq-whatsapp-btn");
  if (!waBtn) return;
  const syncWaHref = () => {
    const name = (document.getElementById("inq-name")?.value || "").trim();
    const topic = (document.getElementById("inq-topic")?.value || "Custom Template / AI Agent").trim();
    const details = (document.getElementById("inq-message")?.value || "").trim();
    const parts = [
      name ? `Hello ASM DigPro, I'm ${name}.` : "Hello ASM DigPro,",
      `I'm interested in: ${topic}.`,
      details ? `Details: ${details.slice(0, 260)}` : ""
    ].filter(Boolean);
    waBtn.href = `https://wa.me/${ASM_WHATSAPP_NUMBER}?text=${encodeURIComponent(parts.join(" "))}`;
  };
  ["inq-name", "inq-topic", "inq-message"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", syncWaHref);
    if (el) el.addEventListener("change", syncWaHref);
  });
  syncWaHref();
});
