# The Seed Company — Pre-launch checklist

_Snapshot taken 2026-12-09. Store: `theseedcompany-b4wg09xf.myshopify.com` (ZAR). Live theme: **theseedcompanytheme/main**. All recent work is on the **dev** theme/branch and is **not yet live**._

Tick items with `[x]`. Grouped by priority: **blockers** first, then settings, then the go-live sequence.

---

## ✅ Theme branding — done (on dev)

- [x] Homepage (bespoke Frond sections)
- [x] Header + image mega-menu
- [x] Product pages / buy-box (Kit template + reusable method)
- [x] Collection page (Frond header + browser/filter)
- [x] Search, 404, Cart
- [x] Customer accounts (branded live via the Checkout-and-accounts editor)
- [x] Password / "coming soon" page
- [x] Policy pages styling (`.shopify-policy__*` + shared `.seed-prose`)
- [x] Content-page template (`page.json`: header band + prose) — ready for About/FAQ
- [x] Contact page (branded header + Frond form)
- [x] Gift-card page (Frond restyle; QR / copy / Apple Wallet intact)

> Everything above is on **dev**. It reaches customers only when dev is merged to **main** (see Go-live).

---

## 🚩 Blockers — fix before launch

- [ ] **Stock not received yet — set real quantities when it arrives.** All ~53 active products are *tracked* but at `0`, and overselling is **on** (`inventoryPolicy: CONTINUE`), so they are **not** shown as sold out and _can_ be ordered. That's fine while the store is password-gated, but it means the moment the password comes off, customers could order packets you can't ship yet. **Action:** once stock lands, set real quantities (I can bulk-set them in one pass), and decide whether to switch to **stop selling at 0** (`DENY`) so future stock-outs are handled honestly instead of overselling. _Don't open the store before stock is in and quantities are set (unless you deliberately want pre-orders)._
- [ ] **Store policies — only Privacy is written.** Add in **Settings → Policies** (they'll pick up the branded styling automatically): Refund/Returns, Terms of Service, Shipping, Contact information.
- [x] **Timezone fixed → (GMT+02:00) Johannesburg (SAST).** Was EST (US); set in Settings → General on 2026-12-09. Affects order timestamps, reports and date logic.
- [ ] **Custom domain.** Store is on `*.myshopify.com`. Connect/verify the real domain and set it primary (Settings → Domains) before removing the password.

---

## 🎨 Theme & content polish

- [ ] **Store logo not set** (`settings.logo`). Add it in the theme's **Theme settings → Logo** — this also fills the gift-card image and the checkout/accounts header (currently the generic card graphic shows).
- [ ] **Contact page details are blank** — add support email / phone / hours (on the "Contact form" section, or tell me the values and I'll set them).
- [ ] **Product images** — verify the **Kit** and **Jiffy** products have images (seed packets are done; those two were noted pending).
- [ ] **Draft products (2)** — confirm they're meant to stay unpublished, or finish + publish them. Total catalogue: 60 (53 active, 2 draft, ~5 archived).
- [ ] **Collections (9)** — confirm each is populated and surfaced in the header mega-menu / footer.
- [ ] **Navigation** — click every header mega-menu + footer link on dev and confirm none 404s.
- [ ] **Content pages** — if you want About / FAQ / Growing-guide pages, create them (they'll use the branded `page.json` template). Optional.

---

## ⚙️ Store settings & operations (outside the theme)

- [ ] **Shipping** — zones + rates set for your delivery areas (Settings → Shipping).
- [ ] **Payments** — a live payment provider connected and in live (not test) mode.
- [ ] **Taxes** — VAT settings correct for ZA.
- [ ] **Checkout test** — place one real end-to-end test order (and refund it) once payments are live.
- [ ] **Email notifications** — order/shipping/gift-card emails reviewed and on-brand.
- [ ] **Favicon** — set in theme settings.
- [ ] **Analytics** — Google Analytics / Meta pixel / Shopify analytics in place if wanted.
- [ ] **SEO basics** — homepage title + meta description, social share image.

---

## 🚀 Go-live sequence (in order)

1. [ ] Resolve all blockers above (inventory especially).
2. [ ] Final review of the **dev** theme (desktop + mobile), ideally across a couple of real pages.
3. [ ] **Merge `dev` → `main`** (open a PR, review, merge). The GitHub-connected **main** theme is the live one, and it's currently behind dev — merging is what ships the new design.
4. [ ] Confirm **theseedcompanytheme/main** now shows the new design (preview it before removing the password).
5. [ ] Connect/verify the **custom domain** and set it primary.
6. [ ] **Disable the storefront password** (Settings → Preferences) — this is what actually opens the shop.
7. [ ] Smoke test the live site: browse, add to cart, checkout a test order, submit the contact form, redeem flow.
8. [ ] Announce (the password page's newsletter sign-ups are your launch list).

---

### Quick status

| Area | State |
|---|---|
| Theme design | ✅ Built on dev, not live |
| Inventory | ⏳ Awaiting stock — set real qty on arrival (overselling currently on) |
| Policies | 🚩 1 of ~5 (Privacy only) |
| Domain | ⬜ Verify/connect |
| Timezone | ✅ Africa/Johannesburg (SAST) |
| Go live | ⬜ Merge dev → main, then drop password |
