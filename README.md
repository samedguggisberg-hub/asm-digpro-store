# 🛍️⚡ ASM DigPro — Digital Products & AI Systems Storefront

A fast, zero-CDN, mobile-first digital product storefront built in Ghana for entrepreneurs, professionals, and students worldwide.

🔗 **Live Storefront:** [https://samedguggisberg-hub.github.io/asm-digpro-store/](https://samedguggisberg-hub.github.io/asm-digpro-store/)  
🛒 **Checkout & Instant Delivery:** [Selar Storefront](https://selar.com/m/M_Abdul_Somed)

---

## ✨ Architecture & Features

- **Modular JSON Catalog (products.json):** Update prices (priceGhs, priceUsd), preview highlights, cover graphics, or individual Selar product checkout URLs (checkoutUrl) without editing HTML.
- **Zero-CDN Lightweight CSS (styles.css):** Custom, responsive dark-mode stylesheet (<8 KB) built for instant loading on mobile data in Ghana and globally.
- **Closed-Loop Attribution & Lead Capture (pp.js):** Detects ?utm_source=... campaign parameters, powers interactive category filtering and **Inside Preview** modals, and logs Free Starter Kit signups and Custom Requests directly to Supabase (gency_leads).
- **WCAG AA & HCI Compliant (index.html):** Semantic landmarks, 44px+ Fitts's Law touch targets, skip navigation links, ria-live status banners, and official inline vector SVG logos.

---

## 📁 Project Structure

- index.html — Semantic, WCAG AA-compliant storefront markup
- styles.css — Lightweight static stylesheet (zero external CDN dependencies)
- pp.js — Dynamic catalog renderer, preview modal, and Supabase lead capture
- products.json — Editable product catalog, pricing, and individual Selar checkout links
- images/ — Custom SVG product cover illustrations (	racker-cover.svg, gent-cover.svg, book-cover.svg)

---

## 🛠 Updating Products & Checkout Links

Edit **products.json** and push to main—GitHub Pages updates automatically within ~30 seconds.