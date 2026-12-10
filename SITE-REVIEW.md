# The Seed Company — Full site review

_Reviewed 2026-12-09 on the **dev** theme (`theseedcompanytheme/dev`, id 169921609947) via the theme-editor preview, desktop + mobile. Store is still password-gated; nothing here is live yet. Live goes out when dev → main is merged._

## Verdict

The storefront is in **strong shape**. The Frond aesthetic is applied consistently across every template, the bespoke features (region selector, sow-now filtering, sowing-facts, the region × month sowing calendar) are genuinely good, and mobile is well handled (sticky add-to-cart, hamburger nav). What remains before launch is mostly **content gaps and a few copy/UX fixes** — no structural problems found.

---

## What's working well

- **Homepage** — cohesive: hero ("GROW IT FROM SEED"), region selector, "Shop by category" arched tiles (Vegetables/Herbs/Flowers), seed + Jiffy product rows, "How it works" steps, "What you can count on" trust row, region-aware newsletter, full footer.
- **Collection** — breadcrumb, big Anton title on sage band, working filter rail (Category, Beginner-friendly, Container-suitable, Sowable-now), sort, consistent 3-up packet grid, active nav underline on "SEEDS".
- **Seed PDP** — clean buy box (image, Anton title, R 37.95, region "when to sow" prompt, qty, Add to cart + Buy it now), full **sowing-facts grid**, and a standout **region × month "When to sow this" calendar** with the current month ringed "NOW" (accurate now the timezone is fixed to SAST).
- **Kit PDP** — tag, price "R 299.00 · 10 packets", linked **"What's inside"** list of all 10 component seeds, gift-note option, "Who it's for", trust line.
- **Cart** (empty state), **Search** ("7 results for 'tomato'", sorted, cross-type), and a bespoke **404** ("NOTHING GROWING HERE" + search + jump-pills).
- **Policy** pages render in the branded prose style; **Contact** form is cleanly styled (green-bordered fields).
- **Mobile** — hamburger + centred logo header, stacked hero with full-width pill buttons, stacked collection filters, and a **sticky bottom Add-to-cart bar** on the PDP.

---

## Issues to fix

### Content gaps (fix before launch)

1. **Kit products have no images.** Every kit shows the empty seedling **placeholder** — on the kit PDP (a large empty left column), in search, and anywhere kits appear. Add kit photos or a branded kit graphic. (4 active kits: Western Cape Autumn, Highveld Autumn & Winter, KZN Coast & Lowveld, Container & Herb.)
2. **Featured-guide image missing (homepage).** The "How to sow seed in trays" feature shows the seedling placeholder instead of a photo. Set an image.
3. **Homepage kit block is empty for first-time visitors.** "Sowing kits for your region" shows _"Regional kits will be listed here soon."_ until an area is set — even though 4 active kits exist. Confirm this region-gated behaviour is intended, or show a default set of kits so the block never looks empty.
4. **Contact page has no details.** Below the intro line the left column is empty — no email / phone / hours. Fill them in (Contact-form section settings) or they stay blank.
5. **Footer links to unwritten policies.** Footer lists **Terms of service** and **Refund policy**, which aren't written yet → those links land on empty/404 policy pages. (Tracked as the policies blocker — only Privacy exists.)

### Copy / consistency

6. **Price inconsistency.** Homepage "How it works" Step 2 says _"Kirchhoffs packets at R35 each"_, but packets are **R37.95** everywhere else. Update the copy (or the price).
7. **Legal entity mismatch.** Footer credits _"DC Labworks (Pty) Ltd"_, but the Shopify business entity is **"NICHED PROP (PTY) LTD"**. Reconcile which is correct for the footer / legal line.
8. **Contact email + domain.** Footer shows `hello@theseedcompany.co.za` and the `theseedcompany.co.za` domain. Confirm that inbox is monitored and connect the domain before launch (domain is a known blocker; the store contact email is currently `shopify@tdmc.co.za`).
9. **Privacy policy wording.** Body reads _"theseedcompany operates this store…"_ — the lowercase store handle rather than **"The Seed Company"**. Tidy the store name or the policy text.

### UX / polish (nice-to-have)

10. **Kit PDP desktop CTA is low.** The primary Add-to-cart sits below a long narrative (What's inside / When to sow / Who it's for). Mobile already has a sticky add-to-cart; consider a sticky or secondary CTA on desktop too.
11. **Mobile hero contrast.** Subtext dips in contrast where it crosses the lighter part of the hero photo — a subtle scrim/overlay would harden it.
12. **Mobile collection filters** stack above the grid (products pushed well down) — a collapsible "Filter" drawer would lift products higher on phones.
13. **Store logo not set** (`settings.logo`) — recurring: also fills the gift-card image and the checkout/accounts header. (Known.)

### Couldn't verify in this pass — test on the live storefront

- **Header mega-menu** (desktop hover) and the **mobile menu drawer** — the theme editor intercepts hover, so these couldn't be opened here. Verify each menu opens and every link resolves.
- **Populated cart** — line items, quantity change, gift-note, totals and the **Checkout** button (the editor can't add to cart).
- **End-to-end checkout via PayFast** — once payments are live.
- **Click every header + footer link** for 404s.

---

### Priority order for launch

1. Kit images (#1) · Featured-guide image (#2) · Contact details (#4)
2. Write the missing policies (#5) + fix the R35/R37.95 copy (#6)
3. Reconcile legal entity (#7) · domain + inbox (#8) · policy wording (#9)
4. Live-storefront checks (menus, cart, checkout, link sweep) once the password is off in a staging pass
5. Polish: kit desktop CTA, mobile hero scrim, mobile filter drawer (#10–12)
