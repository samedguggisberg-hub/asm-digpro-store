const SUPABASE_URL = "https://yjbfpdanyqnkozharony.supabase.co";
const SUPABASE_ANON_KEY = "$anonKey = (Get-Clipboard).Trim() if (-not ($anonKey.StartsWith("eyJ") -or $anonKey.StartsWith("sb_publishable_"))) { Write-Host "STOP: Your clipboard does NOT contain a valid Supabase anon key! Copy ONLY the 'anon public' key from Supabase first." -ForegroundColor Red } else { $jsPath = "C:\Users\LENOVO\asm_storefront\app.js" $js = Get-Content $jsPath -Raw -Encoding UTF8 $js = $js -replace '(?m)^const SUPABASE_ANON_KEY = .*
const STORE_URL = "https://selar.com/m/M_Abdul_Somed";
const AGENCY_URL = "https://asm-agency-studio.streamlit.app/";

const params = new URLSearchParams(window.location.search);
const utmSource = (params.get("utm_source") || "direct_storefront").replace(/[^a-zA-Z0-9_-]/g, "");
if (params.get("utm_source")) {
  const banner = document.getElementById("utm-banner");
  banner.textContent = "Welcome from " + utmSource + "!";
  banner.classList.remove("hidden");
}

let CATALOG = [];

async function saveLeadToSupabase(payload) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return false;
  try {
    const res = await fetch(SUPABASE_URL + "/rest/v1/agency_leads", {
      method: "POST",
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch (_) {
    return false;
  }
}

function openPreview(productId) {
  const item = CATALOG.find(p => p.id === productId);
  if (!item) return;
  document.getElementById("modal-title").textContent = item.title + " — Inside Preview";
  document.getElementById("modal-img").src = item.image;
  document.getElementById("modal-img").alt = item.title;
  document.getElementById("modal-highlights").innerHTML = item.previewHighlights.map(h => "<li>&#10003; " + h + "</li>").join("");
  document.getElementById("modal-cta").href = item.checkoutUrl;
  document.getElementById("modal-cta").textContent = item.ctaText + " (" + item.priceGhs + " / " + item.priceUsd + ")";
  document.getElementById("preview-modal").showModal();
}

function renderCatalog(items) {
  const grid = document.getElementById("product-grid");
  document.getElementById("product-count").textContent = "Showing " + items.length + " of " + CATALOG.length + " digital systems";
  grid.innerHTML = items.map(p => {
    const badgeCls = "badge badge-" + (p.badgeTone || "sky");
    const ctaCls = p.category === "ai" ? "btn btn-primary" : "btn btn-fuchsia";
    const bullets = p.bullets.map(b => "<li>&#10003; " + b + "</li>").join("");
    return '<article class="card" data-category="' + p.category + '">' +
      '<div>' +
        '<img src="' + p.image + '" alt="' + p.title + '" width="800" height="450" loading="lazy" />' +
        '<span class="' + badgeCls + '">' + p.badge + '</span>' +
        '<h3>' + p.title + '</h3>' +
        '<p>' + p.description + '</p>' +
        '<ul>' + bullets + '</ul>' +
      '</div>' +
      '<div class="card-footer">' +
        '<div><span class="muted" style="display:block;font-size:0.72rem;">Instant Access</span>' +
        '<span class="price">' + p.priceGhs + ' <small>/ ' + p.priceUsd + '</small></span></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-ghost" onclick="openPreview(\'' + p.id + '\')">Preview</button>' +
          '<a href="' + p.checkoutUrl + '" target="_blank" rel="noopener noreferrer" class="' + ctaCls + '">' + p.ctaText + '</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }).join("");
}

function filterProducts(category, btnEl) {
  document.querySelectorAll(".filter-btn").forEach(b => b.setAttribute("aria-pressed", "false"));
  if (btnEl) btnEl.setAttribute("aria-pressed", "true");
  renderCatalog(category === "all" ? CATALOG : CATALOG.filter(p => p.category === category));
}

async function handleFreeKitSignup(e) {
  e.preventDefault();
  const name = document.getElementById("lead-name").value.trim();
  const email = document.getElementById("lead-email").value.trim();
  const fb = document.getElementById("signup-feedback");
  fb.textContent = "Saving your free starter request & opening Selar download...";
  fb.classList.remove("hidden");
  await saveLeadToSupabase({
    client_name: name,
    business_type: "Storefront Visitor (" + utmSource + ")",
    service_requested: "Free Starter Cashflow Mini-Sheet",
    budget_ghs_usd: "GHS 0 / Free",
    contact_email: email,
    status: "New"
  });
  setTimeout(() => { window.open(STORE_URL + "?utm_source=" + encodeURIComponent(utmSource) + "&lead=" + encodeURIComponent(email), "_blank"); }, 600);
}

async function handleInquirySubmit(e) {
  e.preventDefault();
  const name = document.getElementById("inq-name").value.trim();
  const email = document.getElementById("inq-email").value.trim();
  const topic = document.getElementById("inq-topic").value;
  const msg = document.getElementById("inq-message").value.trim();
  const fb = document.getElementById("inq-feedback");
  fb.textContent = "Logging your inquiry to ASM Agency Studio cloud database...";
  fb.classList.remove("hidden");
  const saved = await saveLeadToSupabase({
    client_name: name,
    business_type: "Custom Request (" + utmSource + ")",
    service_requested: topic + " — " + msg.slice(0, 140),
    budget_ghs_usd: "Custom Quote",
    contact_email: email,
    status: "New"
  });
  fb.textContent = saved ? "Saved to ASM Cloud! Opening ASM Agency Studio..." : "Thank you, " + name + "! Opening ASM Agency Studio...";
  setTimeout(() => { window.open(AGENCY_URL, "_blank"); }, 800);
}

fetch("products.json?v=4").then(r => r.json()).then(data => { CATALOG = data; renderCatalog(CATALOG); });, "const SUPABASE_ANON_KEY = `"$anonKey`";" [System.IO.File]::WriteAllText($jsPath, $js, (New-Object System.Text.UTF8Encoding($false)))  Push-Location "C:\Users\LENOVO\asm_storefront" git add app.js git commit -m "Set valid Supabase public anon key in app.js" git push origin main Pop-Location Write-Host "Updated app.js with valid Supabase anon key and pushed to GitHub!" -ForegroundColor Green } ";
const STORE_URL = "https://selar.com/m/M_Abdul_Somed";
const AGENCY_URL = "https://asm-agency-studio.streamlit.app/";

const params = new URLSearchParams(window.location.search);
const utmSource = (params.get("utm_source") || "direct_storefront").replace(/[^a-zA-Z0-9_-]/g, "");
if (params.get("utm_source")) {
  const banner = document.getElementById("utm-banner");
  banner.textContent = "Welcome from " + utmSource + "!";
  banner.classList.remove("hidden");
}

let CATALOG = [];

async function saveLeadToSupabase(payload) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return false;
  try {
    const res = await fetch(SUPABASE_URL + "/rest/v1/agency_leads", {
      method: "POST",
      headers: {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch (_) {
    return false;
  }
}

function openPreview(productId) {
  const item = CATALOG.find(p => p.id === productId);
  if (!item) return;
  document.getElementById("modal-title").textContent = item.title + " — Inside Preview";
  document.getElementById("modal-img").src = item.image;
  document.getElementById("modal-img").alt = item.title;
  document.getElementById("modal-highlights").innerHTML = item.previewHighlights.map(h => "<li>&#10003; " + h + "</li>").join("");
  document.getElementById("modal-cta").href = item.checkoutUrl;
  document.getElementById("modal-cta").textContent = item.ctaText + " (" + item.priceGhs + " / " + item.priceUsd + ")";
  document.getElementById("preview-modal").showModal();
}

function renderCatalog(items) {
  const grid = document.getElementById("product-grid");
  document.getElementById("product-count").textContent = "Showing " + items.length + " of " + CATALOG.length + " digital systems";
  grid.innerHTML = items.map(p => {
    const badgeCls = "badge badge-" + (p.badgeTone || "sky");
    const ctaCls = p.category === "ai" ? "btn btn-primary" : "btn btn-fuchsia";
    const bullets = p.bullets.map(b => "<li>&#10003; " + b + "</li>").join("");
    return '<article class="card" data-category="' + p.category + '">' +
      '<div>' +
        '<img src="' + p.image + '" alt="' + p.title + '" width="800" height="450" loading="lazy" />' +
        '<span class="' + badgeCls + '">' + p.badge + '</span>' +
        '<h3>' + p.title + '</h3>' +
        '<p>' + p.description + '</p>' +
        '<ul>' + bullets + '</ul>' +
      '</div>' +
      '<div class="card-footer">' +
        '<div><span class="muted" style="display:block;font-size:0.72rem;">Instant Access</span>' +
        '<span class="price">' + p.priceGhs + ' <small>/ ' + p.priceUsd + '</small></span></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-ghost" onclick="openPreview(\'' + p.id + '\')">Preview</button>' +
          '<a href="' + p.checkoutUrl + '" target="_blank" rel="noopener noreferrer" class="' + ctaCls + '">' + p.ctaText + '</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }).join("");
}

function filterProducts(category, btnEl) {
  document.querySelectorAll(".filter-btn").forEach(b => b.setAttribute("aria-pressed", "false"));
  if (btnEl) btnEl.setAttribute("aria-pressed", "true");
  renderCatalog(category === "all" ? CATALOG : CATALOG.filter(p => p.category === category));
}

async function handleFreeKitSignup(e) {
  e.preventDefault();
  const name = document.getElementById("lead-name").value.trim();
  const email = document.getElementById("lead-email").value.trim();
  const fb = document.getElementById("signup-feedback");
  fb.textContent = "Saving your free starter request & opening Selar download...";
  fb.classList.remove("hidden");
  await saveLeadToSupabase({
    client_name: name,
    business_type: "Storefront Visitor (" + utmSource + ")",
    service_requested: "Free Starter Cashflow Mini-Sheet",
    budget_ghs_usd: "GHS 0 / Free",
    contact_email: email,
    status: "New"
  });
  setTimeout(() => { window.open(STORE_URL + "?utm_source=" + encodeURIComponent(utmSource) + "&lead=" + encodeURIComponent(email), "_blank"); }, 600);
}

async function handleInquirySubmit(e) {
  e.preventDefault();
  const name = document.getElementById("inq-name").value.trim();
  const email = document.getElementById("inq-email").value.trim();
  const topic = document.getElementById("inq-topic").value;
  const msg = document.getElementById("inq-message").value.trim();
  const fb = document.getElementById("inq-feedback");
  fb.textContent = "Logging your inquiry to ASM Agency Studio cloud database...";
  fb.classList.remove("hidden");
  const saved = await saveLeadToSupabase({
    client_name: name,
    business_type: "Custom Request (" + utmSource + ")",
    service_requested: topic + " — " + msg.slice(0, 140),
    budget_ghs_usd: "Custom Quote",
    contact_email: email,
    status: "New"
  });
  fb.textContent = saved ? "Saved to ASM Cloud! Opening ASM Agency Studio..." : "Thank you, " + name + "! Opening ASM Agency Studio...";
  setTimeout(() => { window.open(AGENCY_URL, "_blank"); }, 800);
}

fetch("products.json?v=4").then(r => r.json()).then(data => { CATALOG = data; renderCatalog(CATALOG); });