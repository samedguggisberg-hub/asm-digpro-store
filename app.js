const ASM_FALLBACK_PRODUCTS = [
  {
    "id": "inv-tracker",
    "title": "Small Business Inventory Tracker (4-in-1 Bundle)",
    "badge": "Excel & Google Sheets",
    "badgeTone": "emerald",
    "priceGhs": "GHS 30",
    "priceUsd": "$3",
    "ctaText": "Buy on Selar →",
    "checkoutUrl": "https://selar.com/asgdigpro",
    "category": "sheets",
    "image": "images/tracker-cover.svg?v=4",
    "description": "4 ready-to-use trackers in one bundle: General Shop, Provisions & Food (with expiry alerts), Clothing & Shoes (size/color), and Phones & Electronics (serial/warranty).",
    "previewHighlights": [
      "4 Industry Editions Included: General Shop, Provisions & Food, Clothing & Shoes, Phones & Electronics",
      "Auto Stock, Profit, Expiry Countdown & Red/Amber Restock Dashboard",
      "Built-In Row-Check Error Catcher + Locked Formula Cells (300 Products / 3,000 Logs)"
    ],
    "bullets": [
      "Works offline in Microsoft Excel & online in Google Sheets",
      "Sample data + step-by-step 'How to use' tab included",
      "One-time payment via MTN MoMo, Telecel Cash, or Card"
    ]
  },
  {
    "id": "growth-agent",
    "title": "AI Product Growth & Ad Copy Agent",
    "badge": "AI Marketing Helper",
    "badgeTone": "sky",
    "priceGhs": "GHS 45",
    "priceUsd": "$4",
    "ctaText": "Open Tool →",
    "checkoutUrl": "https://asm-growth-agent.streamlit.app/",
    "category": "ai",
    "image": "images/agent-cover.svg?v=4",
    "description": "A practical web helper that checks buyer search topics in Ghana or globally and drafts X, LinkedIn, WhatsApp Status, and blog copy with UTM tracking links.",
    "previewHighlights": [
      "Channel-Specific Copy Generator (X, LinkedIn, WhatsApp Status, Facebook, SEO)",
      "Automatic UTM Link Builder for Tracking Which Post Brings Clicks",
      "Localized for Ghana (MoMo/GHS) & Global Buyers"
    ],
    "bullets": [
      "Honest, spam-free educational copy templates",
      "Saves hours of daily social media caption writing",
      "Browser-based — works on phone or laptop"
    ]
  },
  {
    "id": "automation-playbook",
    "title": "AI & Spreadsheet Automation Playbook",
    "badge": "Practical Guide",
    "badgeTone": "amber",
    "priceGhs": "GHS 25",
    "priceUsd": "$2",
    "ctaText": "Get Guide →",
    "checkoutUrl": "https://selar.com/m/M_Abdul_Somed",
    "category": "ebook",
    "image": "images/ebook-cover.svg?v=4",
    "description": "A clear, step-by-step handbook with copy-paste AI prompts and simple spreadsheet workflows for shop owners, students, and freelancers.",
    "previewHighlights": [
      "25+ Copy-and-Paste Prompts for Daily Sales, Stock & Customer Replies",
      "Simple Guide to Organizing Shop Records Without Complex Software",
      "Quick-Reference Checklists for Mobile & Desktop"
    ],
    "bullets": [
      "Written in plain, practical everyday language",
      "Affordable one-time download for students & SMEs",
      "Mobile-friendly PDF format"
    ]
  }
];

const SUPABASE_URL = "https://yjbfpdanyqnkozharony.supabase.co";
const LEAD_ENDPOINT = `${SUPABASE_URL}/functions/v1/submit-lead`;
const STORE_URL = "https://selar.com/m/M_Abdul_Somed";

const params = new URLSearchParams(window.location.search);
const utmSource = (params.get("utm_source") || "direct_storefront").replace(/[^a-zA-Z0-9_-]/g, "");
if (params.get("utm_source")) {
  const banner = document.getElementById("utm-banner");
  banner.textContent = "Welcome from " + utmSource + "!";
  banner.classList.remove("hidden");
}

const FALLBACK_CATALOG = [{"title": "Small Business Inventory & Sales Tracker", "ctaText": "Buy Now →", "priceGhs": "GHS 35", "checkoutUrl": "https://selar.com/m/M_Abdul_Somed", "category": "sheets", "description": "Track daily stock levels, automatic low-stock alerts, profit margins, and daily MoMo/cash sales without expensive monthly software.", "badgeTone": "emerald", "priceUsd": "$3", "id": "inv-tracker", "previewHighlights": ["Automated Stock Reorder Alerts (Red/Amber/Green status)", "Daily MTN MoMo, Telecel Cash & Physical Cash Reconciliation", "Instant Gross & Net Profit Margin Calculator per SKU"], "bullets": ["Works offline in Excel & online in Google Sheets", "Ideal for retail shops, pharmacies & mini-marts", "Includes step-by-step setup guide"], "image": "images/tracker-cover.svg?v=4", "badge": "Excel & Google Sheets"}, {"title": "AI Product Growth & Ad Copy Agent", "ctaText": "Launch Agent →", "priceGhs": "GHS 150", "checkoutUrl": "https://asm-growth-agent.streamlit.app/", "category": "ai", "description": "Research live buyer pain points in Ghana & globally, generate X threads, LinkedIn posts & SEO articles with UTM tracking links.", "badgeTone": "sky", "priceUsd": "$12", "id": "growth-agent", "previewHighlights": ["Live Search Demand Discovery for Ghana (gl: gh) & Global Markets", "Generates 3-Post X Threads, LinkedIn Authority Posts & WhatsApp Status Copy", "Automatic UTM Attribution Links + Cloud Campaign Logging"], "bullets": ["Human-in-the-loop approval before posting", "Localized for Ghana (GHS/MoMo) & Global buyers", "Auto-logs campaigns to Google Sheets"], "image": "images/agent-cover.svg?v=4", "badge": "AI Agent & Automation"}, {"title": "AI & Spreadsheet Automation Playbook", "ctaText": "Get Guide →", "priceGhs": "GHS 50", "checkoutUrl": "https://selar.com/m/M_Abdul_Somed", "category": "ebook", "description": "A practical handbook showing entrepreneurs, students, and freelancers how to turn simple spreadsheets and AI prompts into daily income.", "badgeTone": "amber", "priceUsd": "$5", "id": "automation-playbook", "previewHighlights": ["25+ Ready-to-Use AI Prompts for Accounting, Sales & Operations", "Step-by-Step Guide to Packaging & Selling Templates via Selar", "Printable Cheat Sheets for Daily Business Workflows"], "bullets": ["Copy-and-paste business & productivity prompts", "Pricing & selling digital products in Africa", "Mobile-friendly PDF format"], "image": "images/ebook-cover.svg?v=4", "badge": "E-Book & Action Guide"}];
let CATALOG = ASM_FALLBACK_PRODUCTS;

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
  document.getElementById("product-count").textContent = "Showing " + items.length + " of " + CATALOG.length + " digital systems";
  grid.replaceChildren();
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
    price.innerHTML = '<span class="muted" style="display:block;font-size:0.72rem;">Instant Access</span>';
    const priceValue = document.createElement("span");
    priceValue.className = "price";
    priceValue.textContent = product.priceGhs + " / " + product.priceUsd;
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
  let loaded = false;
  try {
    const response = await fetch("products.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`);
    const products = await response.json();
    if (!Array.isArray(products) || !products.every(p =>
      p && typeof p.id === "string" && typeof p.title === "string" &&
      Array.isArray(p.bullets) && Array.isArray(p.previewHighlights)
    )) {
      throw new Error("Catalog data has an invalid shape.");
    }
    CATALOG = products;
    loaded = true;
  } catch (error) {
    console.error("Could not load products.json; using the built-in catalog.", error);
  }
  filterProducts("all", document.querySelector(".filter-btn[aria-pressed='true']"));
  if (!loaded) {
    document.getElementById("product-count").textContent =
      "Showing the saved catalog copy; live catalog could not be loaded.";
  }
}

async function handleFreeKitSignup(e) {
  e.preventDefault();
  const name = document.getElementById("lead-name").value.trim();
  const email = document.getElementById("lead-email").value.trim();
  const fb = document.getElementById("signup-feedback");
  fb.textContent = "Unlocking your Daily Business Cashflow Mini-Sheet...";
  fb.classList.remove("hidden");
  const saved = await saveLeadToSupabase({
    client_name: name,
    business_type: "Storefront Visitor (" + utmSource + ")",
    service_requested: "Free Starter Cashflow Mini-Sheet",
    budget_ghs_usd: "GHS 0 / Free",
    contact_email: email,
    status: "New",
    website: e.currentTarget.elements.namedItem("website")?.value || ""
  });
  const csvRows = [
    "Date,Category,Description,Payment_Channel,Cash_In_GHS,Cash_Out_GHS,Net_Cashflow_GHS",
    "2026-12-07,Sales,Daily Shop & MoMo Sales,MTN MoMo,850.00,0.00,850.00",
    "2026-12-07,Inventory,Wholesale Stock Restock,Telecel Cash,0.00,320.00,-320.00",
    "2026-12-07,Operations,Rider Delivery & Packaging,Cash,0.00,45.00,-45.00"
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
  const downloadLink = document.createElement("a");
  downloadLink.href = dlUrl;
  downloadLink.download = "ASM_Daily_Business_Cashflow_Mini_Sheet.csv";
  downloadLink.textContent = "Click here if the download didn't start.";
  fb.appendChild(downloadLink);
  if (e && e.target) { e.target.reset(); }
}

async function handleInquirySubmit(e) {
  e.preventDefault();
  const name = document.getElementById("inq-name").value.trim();
  const email = document.getElementById("inq-email").value.trim();
  const topic = document.getElementById("inq-topic").value;
  const msg = document.getElementById("inq-message").value.trim();
  const fb = document.getElementById("inq-feedback");
  fb.textContent = "Sending your inquiry...";
  fb.classList.remove("hidden");
  const saved = await saveLeadToSupabase({
    client_name: name,
    business_type: "Custom Request (" + utmSource + ")",
    service_requested: topic + " — " + msg.slice(0, 140),
    budget_ghs_usd: "Custom Quote",
    contact_email: email,
    status: "New",
    website: e.currentTarget.elements.namedItem("website")?.value || ""
  });
  fb.textContent = saved
    ? "Thank you! Your inquiry has been received. Our team will reply shortly."
    : "We couldn't save your inquiry. Please try again or contact us directly.";
  if (saved && e.currentTarget) e.currentTarget.reset();
}

loadCatalog();
