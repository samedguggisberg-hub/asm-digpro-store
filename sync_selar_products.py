# -*- coding: utf-8 -*-
"""Interactive helper to add/remove Selar products in products.json and bump sw.js cache."""
import datetime
import json
import os
import re

STORE_DIR = os.path.dirname(os.path.abspath(__file__))
PRODUCTS_FILE = os.path.join(STORE_DIR, "products.json")
SW_FILE = os.path.join(STORE_DIR, "sw.js")


def load_products():
    with open(PRODUCTS_FILE, encoding="utf-8") as f:
        return json.load(f)


def save_products(items):
    with open(PRODUCTS_FILE, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2, ensure_ascii=False)
        f.write("\n")
    ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    with open(SW_FILE, encoding="utf-8") as f:
        sw = f.read()
    sw = re.sub(r'const CACHE_NAME = "asm-digpro-pwa-[^"]+";', f'const CACHE_NAME = "asm-digpro-pwa-{ts}";', sw, count=1)
    with open(SW_FILE, "w", encoding="utf-8") as f:
        f.write(sw)
    print(f"[OK] Saved {len(items)} product(s) to products.json and bumped sw.js cache ({ts}).")


def main():
    items = load_products()
    print("\n=== CURRENT STOREFRONT PRODUCTS ===")
    for i, p in enumerate(items, 1):
        print(f"  {i}. [{p['id']}] {p['title']} -> {p['checkoutUrl']} ({p.get('priceUsd', '')} / {p.get('priceGhs', '')})")
    print("\nOptions: [1] Add Selar Product  [2] Remove Product  [3] Exit")
    choice = input("Select option (1/2/3): ").strip()
    if choice == "1":
        pid = input("Short ID (e.g. momo-tracker): ").strip()
        title = input("Exact Selar Product Title: ").strip()
        url = input("Exact Selar Checkout URL (https://selar.com/...): ").strip()
        usd = input("USD Price (e.g. $3): ").strip() or "$3"
        ghs = input("GHS Price label (e.g. GHS 35): ").strip() or "GHS 35"
        ghs_num = int(re.sub(r"[^0-9]", "", ghs) or "35")
        desc = input("Short 1-sentence description: ").strip()
        items.append({
            "id": pid,
            "name": title,
            "title": title,
            "category": "sheets",
            "badge": "Excel & Google Sheets",
            "badgeTone": "emerald",
            "priceGhs": ghs,
            "price_ghs": ghs_num,
            "priceUsd": usd,
            "ctaText": "Buy Now →",
            "checkoutUrl": url,
            "image": "images/tracker-cover.svg?v=4",
            "description": desc,
            "previewHighlights": [
                "Instant Digital Download via Selar (MTN MoMo, Telecel Cash & Cards)",
                "Locked Formula Cells + Built-in Step-by-Step Setup Guide"
            ],
            "bullets": [
                "Works offline in Excel & online in Google Sheets",
                "Zero monthly subscriptions"
            ]
        })
        save_products(items)
    elif choice == "2":
        idx = int(input("Enter product number to remove: ").strip()) - 1
        if 0 <= idx < len(items):
            removed = items.pop(idx)
            print(f"Removed: {removed['title']}")
            save_products(items)
        else:
            print("Invalid product number.")


if __name__ == "__main__":
    main()
