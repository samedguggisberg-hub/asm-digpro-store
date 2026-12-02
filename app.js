const SUPABASE_URL = "https://yjbfpdanyqnkozharony.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlqYmZwZGFueXFua296aGFyb255Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NDcwMjk4MiwiZXhwIjoyMTEwMjc4OTgyfQ.lvkBHz1Lc6hC38GLZ1JLWVbIa1KePS6hhlZYh8ILeIE";
const STORE_URL = "https://selar.com/m/M_Abdul_Somed";
const AGENCY_URL = "https://asm-agency-studio.streamlit.app/";

const params = new URLSearchParams(window.location.search);
const utmSource = (params.get("utm_source") || "direct_storefront").replace(/[^a-zA-Z0-9_-]/g, "");
if (params.get("utm_source")) {
  const banner = document.getElementById("utm-banner");
  banner.textContent = "Welcome from " + utmSource + "!";
  banner.classList.remove("hidden");
}

const FALLBACK_CATALOG = [{"title": "Small Business Inventory & Sales Tracker", "ctaText": "Buy Now →", "priceGhs": "GHS 35", "checkoutUrl": "https://selar.com/m/M_Abdul_Somed", "category": "sheets", "description": "Track daily stock levels, automatic low-stock alerts, profit margins, and daily MoMo/cash sales without expensive monthly software.", "badgeTone": "emerald", "priceUsd": "$3", "id": "inv-tracker", "previewHighlights": ["Automated Stock Reorder Alerts (Red/Amber/Green status)", "Daily MTN MoMo, Telecel Cash & Physical Cash Reconciliation", "Instant Gross & Net Profit Margin Calculator per SKU"], "bullets": ["Works offline in Excel & online in Google Sheets", "Ideal for retail shops, pharmacies & mini-marts", "Includes step-by-step setup guide"], "image": "images/tracker-cover.svg?v=4", "badge": "Excel & Google Sheets"}, {"title": "AI Product Growth & Ad Copy Agent", "ctaText": "Launch Agent →", "priceGhs": "GHS 150", "checkoutUrl": "https://asm-growth-agent.streamlit.app/", "category": "ai", "description": "Research live buyer pain points in Ghana & globally, generate X threads, LinkedIn posts & SEO articles with UTM tracking links.", "badgeTone": "sky", "priceUsd": "$12", "id": "growth-agent", "previewHighlights": ["Live Search Demand Discovery for Ghana (gl: gh) & Global Markets", "Generates 3-Post X Threads, LinkedIn Authority Posts & WhatsApp Status Copy", "Automatic UTM Attribution Links + Cloud Campaign Logging"], "bullets": ["Human-in-the-loop approval before posting", "Localized for Ghana (GHS/MoMo) & Global buyers", "Auto-logs campaigns to Google Sheets"], "image": "images/agent-cover.svg?v=4", "badge": "AI Agent & Automation"}, {"title": "AI & Spreadsheet Automation Playbook", "ctaText": "Get Guide →", "priceGhs": "GHS 50", "checkoutUrl": "https://selar.com/m/M_Abdul_Somed", "category": "ebook", "description": "A practical handbook showing entrepreneurs, students, and freelancers how to turn simple spreadsheets and AI prompts into daily income.", "badgeTone": "amber", "priceUsd": "$5", "id": "automation-playbook", "previewHighlights": ["25+ Ready-to-Use AI Prompts for Accounting, Sales & Operations", "Step-by-Step Guide to Packaging & Selling Templates via Selar", "Printable Cheat Sheets for Daily Business Workflows"], "bullets": ["Copy-and-paste business & productivity prompts", "Pricing & selling digital products in Africa", "Mobile-friendly PDF format"], "image": "images/ebook-cover.svg?v=4", "badge": "E-Book & Action Guide"}];
let CATALOG = FALLBACK_CATALOG;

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
  setTimeout(() => { window.location.assign(STORE_URL + "?utm_source=" + encodeURIComponent(utmSource) + "&lead=" + encodeURIComponent(email)); }, 600);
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
  setTimeout(() => { window.location.assign(AGENCY_URL); }, 800);
}

if (typeof renderProducts === "function" && Array.isArray(CATALOG) && CATALOG.length) {
  renderProducts("all");
}

if (typeof renderProducts === "function" && Array.isArray(CATALOG) && CATALOG.length) {
  renderProducts("all");
}
