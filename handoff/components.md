# Health Connect · component spec for developers

Source of truth: `StyleGuide.dc.html` (section numbers in brackets). Tokens: `tokens.css` / `tailwind.config.js`.
Stack assumed: Next.js App Router + Tailwind v3. Props are TypeScript-ish. "Boards" = design files that use the component (snapshot, Nov 2026; `M*` = mobile 390 boards).

Global rules
- Colours only from tokens. Brand green `#37B34A` = logo only. Brand red `#E3262B` (`--hc-brand-red`, `hc.brandRed`) = cart and logo only; no other red except the sale / error status colours.
- Layout (BRIEF4 §1): one purpose per section, one primary button per card, section spacing 48–64 desktop / 24–32 mobile, card padding 16–20, border OR shadow (not both), no bordered boxes inside bordered boxes, 4–8 chips per row max (rest behind More / dropdown / sheet). Inputs, selects, buttons 44–48; chips 36–40 desktop, 44 on mobile.
- Min text 12 px (Bangla 13 px). Touch targets ≥ 44×44 on mobile, 8 px apart.
- Focus: `:focus-visible` 2 px `#1E6B43`, offset 2 (on deep bands `#7FD38C`). Text fields: primary border + 3 px `#D6E2D8` ring. Never `outline: none` alone.
- Disabled button: bg `#D6E2D8`, text `#636F68`, `disabled` + `aria-disabled="true"`.
- Inline error: field border 1.5 px `#A3341F`, message 13 px/600 `#A3341F` below, `role="alert"`, field `aria-invalid` + `aria-describedby`.
- Success feedback: toast with `role="status"`.
- Breakpoints: 360 (min) · 768 (nav/table switch) · 1024 · 1280 (container).

---

## Foundations already in the guide

| Component | Section | Notes |
|---|---|---|
| Button | 04 | Variants `primary · secondary · dark · soft · ghost`; sizes 44 / 50 / 54; radius 12 (44) or 14. Hover primary → `#17573A`. On deep: white fill, or outline `#7FD38C`. |
| TextInput / SearchBar / OTP | 05 | Height 50, radius 12, label 12/700 above. |
| Badge / StockPill | 06 | Sale, Rx, Best seller, New; In stock / Only few left / Out of stock. |
| Alert | 07 | `info · success · warning · error`; error uses `role="alert"`. |
| Icon | 08 | 24 viewBox, 2 px stroke, `aria-hidden`. |
| ProductCard, PackSelector, QuantityStepper | 09 | Card radius 18; stepper keys 44–48. |
| DeliveryTimeline | 10 | Medicine delivery track (vertical). |

---

## Header [12] — Arogga-style (updated 25 Nov 2026)
Purpose: global navigation, search, cart. One shared header on every page (`header.hc-header` + `nav.hc-bottom`); Search, Checkout, PaymentStatus, Login, Signup and Home call keep their own focused headers. The old dark top strip is removed (clean white header).
Anatomy (≥ 1024):
1. **Row 1** — Logo · DeliverTo ("Deliver to / Banasree, Dhaka ▾", opens the LocationPicker) · SearchBar (placeholder "Search medicine, products and tests", green "Search" button, soft grey field, green focus ring) · Upload prescription (icon tile + "Upload / Prescription") · Account (icon tile + "Hello, sign in / Account & orders") · **Cart (Amazon pattern)**.
2. **Row 2 — ServiceTabs, centred, on their own line** (Arogga): All `/` · Store `/store` · Lab tests `/lab-test` · Doctor `/online-doctor-consultation`. Each = 32 px soft icon tile + label 15/600; active = green text 700, tinted tile `#E1F1E6`, 3 px green bar under the tab, `aria-current="page"`. Left: "Offers: up to 15% off medicine" (amber bolt). Right: Health tips · Order by phone 09606-990000 (phone link hidden < 1280).
3. **Row 3 — CategoryBar** (only on All and Store pages): Home · Medicine ▾ · Healthcare · Beauty · Sexual wellness · Baby & mom care · Herbal · Home care · Supplements · Food & nutrition · Devices · Pet care · Homeopathy (last four hidden 1024–1279). **Medicine mega menu**: opens on hover and on keyboard focus (`:focus-within`), 300 px panel, 12 therapeutic classes (All medicine, Pain and fever, Gastric and acidity, Allergy and cold, Diabetes, Heart and blood pressure, Antibiotics, Vitamins and minerals, Asthma and breathing, Skin care medicine, Eye and ear, Women's health) each with icon tile + chevron. In production also open it on click/Enter and close on Esc.
Tablet (768–1023): DeliverTo, Upload, Account text, offer and right links hidden; tabs centred; CategoryBar scrolls sideways, no mega menu.
Mobile (< 768): row 1 = Hamburger, Logo, Account icon, Cart (Amazon pattern); row 2 = full-width search; row 3 = ServiceTabs as 4 equal columns (36 px icon tile above label, 13 px); row 4 = CategoryBar scroll row (All/Store pages). Header is not sticky on phones (sticky ≥ 768).
**Cart (Amazon pattern)**: outline cart glyph 44 × 34 (ink `#14231B`, stroke 2.4) with the **item count sitting in the basket in brand red `#E3262B`, 17/800**, and the word "Cart" 15/700 beside it. Red is used only for the count (and the logo). `aria-label="Cart, N items"`. Count = 0 → hide the number.
Colours: everything soft — white header, `#F5F7F5` search field, `#EEF6F0` icon tiles, ink text `#3F4D45`; no loud fills.
```ts
type HeaderProps = {
  cartCount: number;
  user?: { name: string } | null;
  deliverTo: string;               // "Banasree, Dhaka"
  activeTab?: 'all' | 'store' | 'lab' | 'doctor' | 'account';   // sets aria-current="page"
  showCategoryBar?: boolean;       // true on All + Store pages
  activeCategory?: string;         // 'home' on /, category slug on listing pages
  onOpenMenu?: () => void;
};
```
Active tab: Main → all; Store, Category, Product, HealthProduct, Brand, Generic, Offers, Cart, Wishlist, Prescription, DoctorRx → store; LabTests, LabTestDetail → lab; Services, DoctorProfile → doctor; Account, Orders, Tracking, Notifications → none (account icon).
A11y: `<nav aria-label="Services">` for tabs, `<nav aria-label="Shop by category">` for the bar; search has a visually hidden label; hamburger `aria-label="Open menu"`.
Boards: every desktop board (generated by the shell script); `M*` boards use the mobile pattern (MHome, MCategory, MLabTests, MDoctors show the 4 tabs under the header; MHome also shows category chips).

## BottomNav (mobile) [12]
Phones (< 768): `nav.hc-bottom`, fixed, 5 items: **Home · Categories · Upload Rx · Cart · Account** (the service tabs now live at the top, Arogga-style, so the bottom bar is for shopping). Cart shows a red count bubble (`#E3262B`, white 12/800). 56 px items + safe-area inset; active `#1E6B43`/700 + `aria-current="page"`; labels 12 px. `body` gets 72 px bottom padding; sticky CTA bars sit at `bottom: 64px`. Same items on all `M*` boards.

## ProductCard (Arogga pattern, Amazon stepper) — home + store
Anatomy: image area (150 px; medicine = pack photo on white, other products = soft tinted tile with line pictogram) · "% OFF" badge (green `#1E6B43`, white 12/800) top-left · "Rx" badge top-right when a prescription is needed · "24h delivery" chip (teal tint) · name (2 lines max) · pack · rating (amber star, value, count) · MRP struck through above the price · **Add** button (outline green, 44 px) to the right of the price.
In cart → the Add button becomes an **Amazon-style stepper** (pill, 50 px, soft red tint `#FFF6F6`, border `#F2C4C6`): left button = trash icon when qty is 1 (removes) or minus when qty > 1 · centre "**N** in cart" with **N in red `#E3262B`** · right "+" button. Buttons 44 px, white, round. The header cart count updates at the same time, and an "Added to cart" flyout (product name, items in cart, Go to cart, close) appears top-right (desktop) / above the bottom bar (phone).
The same product shown on several shelves shares one cart quantity.

## Round 4 (25 Nov 2026, CEO review) — Home + Store finishing
**Colour:** deep green reduced. Primary actions on Home, Store and the shared header use `#2E7D55` (hover `#256B48`; white text 5:1). No large dark-green blocks: PrimeRx story, "Why families trust", Auto refill are light mint (`#E6F3EA → #F6FAF7`) with ink text. % OFF badges are a soft tint (`#E3F2E8` / `#1F6B45`). Lab and Doctor pages still use `#1E6B43` and will be moved in the next round.
**CategoryTile (image):** cream tile `#FFF6E3`, radius 16, aspect 1.35 (Home) or 1 (Store, phones). Three kinds: (1) product photo collage, 2–3 pack shots blended with `mix-blend-mode: multiply` so the white pack background disappears; (2) a crop of a photo via `background-size/position`; (3) an illustration from `assets/cat/*.svg` (beauty, baby, personal, women, sexual, herbal, food, homecare, pet). **All images are Health Connect's own** (pack photos and the "Essential medicine & equipment" banner) or drawn for this project. Do not copy Arogga's category images. Replace with your own product photography when ready (same slots).
**Medicine mega menu:** two levels. Hover or focus a class to open its sub-list to the right (e.g. Gastric and acidity → Omeprazole, Esomeprazole, Antacids, Anti-vomiting).
**Search dropdown:** opens when the search field has focus. Contents: tabs Store / Lab / Doctor, recent searches (chips + Clear), trending medicine, trending lab tests. In production, fill it from search analytics, and show live suggestions after 2 characters.
**Cart drawer (Home + Store, Arogga pattern):** opens from the header cart and from "Go to cart" in the added-to-cart flyout. Width 420 on desktop, full screen on phones. `role="dialog"` `aria-modal`, closes with Esc, the X button or the backdrop.
- **Header:** "Cart (N lines)".
- **Tabs:** Store (n) / Lab (n).
- **Store tab:** Select all (checkbox), remove selected, one row per item (checkbox, image with % off, name, pack, MRP and price, Rx, remove, stepper with the quantity in red), Delivery to (address + Change), You may also like (3 items with Add), Flash sale link.
- **Lab tab:** tests with their centre and mode, plus a note that the patient and time are chosen at checkout.
- **Free-delivery bar:** dynamic, admin threshold (the sample uses 999, the same as the Cart page).
- **Footer:** Payable, Saved, "Checkout (selected)" or "Book N tests".
- **Shared cart:** the sample cart matches the Cart page (Seclo ×2, Napa ×1; CBC, Vitamin D, HbA1c). The checkbox is a `button role="checkbox"` with `aria-checked`.

**Store page (/store):**
1. Soft hero (3 slides) and promise strip.
2. Shop by category: 16 image tiles (8 per row on desktop, 4 on phones, 12 shown on phones).
3. **Medicine browser:**
   - Health-need tiles with pack photos: All, Pain and fever, Gastric, Allergy and cold, Diabetes, Heart and BP, Cholesterol, Asthma, Vitamins, Muscle and joint. These filter the grid.
   - "By generic" chips with pack thumbnails that link to the generic page.
   - Filters panel: Price, Prescription (OTC/Rx), Discount, Clear all. Radio buttons use `role="radio"`. On phones the panel becomes chip rows.
   - Sort: Popularity, price low→high, high→low, Discount.
   - Grid: 4 columns, 3 on tablet, 2 on phones. The result count is `aria-live`. Empty state; Load more.
4. Offers.
5. Shelves on soft tints: Stock-up deals, Diabetes care, Baby and mom, Personal care and beauty, Medical devices.
6. Auto refill (light).
7. Brands.
8. Generic compare.
9. SEO and FAQ.
API: `GET /products?category=medicine&class=gastric&price=100-500&rx=otc&minDiscount=10&sort=price_asc&page=1`.

## Round 5 (25 Nov 2026) — store focus: cart rail, strips, images, icons
- **Icons:** every icon on the shared header, Home and Store now comes from **Lucide** (ISC licence, free for commercial use; lucide.dev). In React use `lucide-react` with the same names: layout-grid, store, flask-conical, stethoscope, user-round, house, shapes, file-up, shopping-cart, zap, phone, book-open, map-pin, search, menu, chevron-*, pill, trending-up, check, x, plus, minus, trash-2, truck, shield-check, banknote, percent, message-square-text, message-circle, users, info. Stroke 2 (1.7–2.6 in tight places).
- **Product images:** medicine uses pack photos. Other products use packshot-style placeholders in `assets/prod/*.svg` (bottles, tubes, tins, packs, devices, lab-test tiles). **These are design placeholders: production images come from the catalogue API (`product.images[]`).** Cards and the cart always show an image; the line icon is only a fallback.
- **Medicine sold by strip (Arogga):** on medicine cards, "Add" opens **Select quantity**. Options are "10 Tablets (1 Strip)", "20 Tablets (2 Strips)" … up to 10 strips, or up to 5 pots or boxes. Build the labels from `pack.unitsPerPack`, `pack.unitName` and `form`. After picking, the stepper shows "**2** Strips" (the number in red) and the cart line shows "20 Capsules (2 Strips)". Other products keep "+ Add" → "N in cart".
- **Cart rail (Amazon + Arogga):**
  - **≥ 1280 px:** adding any product opens the cart as a **persistent right rail** (420 px, non-modal, no backdrop). The page content moves left (`main.hc-railon` padding 420 px). Product rails then show 4 cards, the store grid 3. The rail stays open while the user keeps shopping and closes with X or Esc. The header cart toggles it.
  - **< 1280 px:** a small "Added: … · View cart" bar appears (above the bottom nav on phones), and the cart opens as a sheet.
  - **Lab tab, grouped by centre:** "Lab: Farazy Hospital · Bhaban 1 · Home sample collection · Change". Each test shows its image, a short description, price, "Includes 1 test", "1 patient ▾" and remove. Below: "Add more tests", "Sample collection from" address + Change. Footer: Payable, Saved, Checkout (n).
- **Sliders:** every product and category slider (product shelves, flash sale, store health-need tiles, generic chips) has **← → buttons at the right of its heading**, next to "See all". Scrollbars are hidden. The buttons scroll the rail by about 85% of its width. Swipe still works on touch.
- **Calmer green:** the Add button is now a tint (`#EEF7F1`, border `#B9DCC6`, text `#1F6B45`). Solid green is kept only for the main actions: Search, the hero CTA, Checkout and Book. Medicine detail and Healthcare product pages use the same `#2E7D55`. Their dark "Questions about this medicine?" band is now light mint.
- **Prices aligned:** medicine is 10% off on Home, Store, Medicine detail and Cart alike (Napa Extend 665: strip of 24, ৳ 48; Tufnil ৳ 100; Nexum ৳ 70.20).
- **Footer:** the "Text size A / A+" control has been removed from the footer. The mobile menu (MMenu) keeps it as a setting.

## Footer [13]
Anatomy: brand column, Shop, Help, Contact; bottom row (©, legal line, payment methods). Grid auto-fit 200 px.
Legal line (real, fixed — keep exactly): **"Trade licence TRAD/DSCC/033977/2023 · Drug licence DC-12962 · Copyright CRA-30609"**.
```ts
const LEGAL = { businessName: 'Health Connect', tradeLicence: 'TRAD/DSCC/033977/2023', drugLicence: 'DC-12962', copyright: 'CRA-30609' } as const;
```
Business name is "Health Connect" (no "Ltd."). Never name the pharmacy that holds the drug licence. Contact column: Hotline 09606-990000, WhatsApp +880 1313-362101, support@healthconnectbd.com, House 45, Road 1, Block E, Banasree, Rampura, Dhaka 1219 (office; not a partner branch address).
```ts
type FooterProps = { showTextSize?: boolean };   // English only; optional Text size A / A+ control
```
Links: Track order → Tracking, Help → Help, About, Refund, Delivery, Terms, Privacy, All policies → Policies, Contact, Health tips → Blog, Offers.
States: link `#3F4D45` / hover `#123A29` underline / focus ring. A11y: `<footer>` landmark, headings as text spans (or `h2` visually styled). Boards: all desktop boards.

## Modal / Dialog [14]
Purpose: confirmations (change branch, remove item, cancel order), short forms.
Anatomy: scrim `--hc-scrim`; panel 440 (560 forms), radius 20, `shadow-hc-popover`, padding 24; title H3, 44 px close button, body, actions right-aligned (secondary + primary). < 768: bottom sheet, full width, top radius 20.
```ts
type DialogProps = {
  open: boolean; title: string; description?: ReactNode;
  primary: { label: string; onClick(): void; tone?: 'primary' | 'dark' };
  secondary?: { label: string; onClick(): void };
  onClose(): void; size?: 'sm' | 'md';
};
```
States: open/closed, primary loading/disabled. A11y: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`; focus first control, trap Tab, Esc closes, restore focus to trigger, lock body scroll. Destructive actions use the dark button, never red fill.
Boards: StyleGuide (pattern); to be used by Cart (change branch), OrderDetail (cancel), Account (delete address).

## Toast [15]
```ts
type ToastProps = {
  tone: 'success' | 'neutral' | 'error';
  title: string; text?: string;
  action?: { label: string; onClick(): void; href?: string }; // View cart, Undo, Try again
  onDismiss(): void; autoHideMs?: number; // 5000 for success/neutral, none for error
};
```
Styles: success = surface + `line-soft` border + popover shadow + tint check; neutral = `#F1F2EE` (Undo); error = sale bg + `#EFD3CC` border.
Placement: desktop top-right 24 px, max 420; mobile bottom, above BottomNav (bottom 92). One at a time; pause timer on hover/focus.
A11y: success/neutral `role="status"`, error `role="alert"`; dismiss button 44 with `aria-label="Dismiss"`.
Boards: Cart, MCart, LabTests, LabTestDetail, Product, Account, Contact, Wishlist, Notifications and others.

## EmptyState [16]
```ts
type EmptyStateProps = {
  icon: IconName; title: string; text: string;
  primary?: { label: string; href: string }; secondary?: { label: string; href: string };
  variant?: 'page' | 'compact';
};
```
Page: 72 tint circle icon, H 22/700, text 15 muted (max 420), 50 px buttons. Compact: page-bg row, 44 icon tile, one action. Never a dead end.
Boards: Cart, MCart, Wishlist, Notifications, Tracking, MPrescription, Search (no results), LabTests (no tests match).

## Skeleton [17]
```ts
type SkeletonProps = { shape: 'productCard' | 'listRow' | 'text' | 'block'; count?: number; label?: string };
```
Blocks `#F0F1EC` with the real element's radius, `.hc-skel` pulse (off under reduced motion). Container `aria-busy="true"` + visually hidden "Loading …"; blocks `aria-hidden`. Show after 300 ms.
Boards: Search, MOrders, DoctorRx, LabTests, plus "State: Loading and could not load" boxes on Category, MCategory, Services, MDoctors, Account, MAccount, Tracking, MTracking, Product, MProduct, HealthProduct, MHealthProduct.

## Pagination [18]
```ts
type PaginationProps = {
  page: number; pageSize: number; total: number | '1000+';
  itemLabel: string;           // "tests", "products"
  hrefFor(page: number): string;
  variant?: 'full' | 'compact'; // compact below 768: Previous · Page X of Y · Next
};
```
Summary line: "Showing 1–20 of 1,000+ tests". Buttons 44×44, radius 12. States: default / hover (tint, `line-soft`) / focus / current (primary fill, `aria-current="page"`) / disabled (`#D6E2D8`).
A11y: `<nav aria-label="Pagination">`, page in URL (`?page=2`), move focus to list heading after change.
Boards: LabTests, MLabTests, Category, Brand, Services.

## Tabs [19]
```ts
type TabsProps = { items: { id: string; label: string; disabled?: boolean }[]; value: string; onChange(id: string): void; ariaLabel: string };
```
Tab 52 tall, 15/700, 3 px bottom indicator. Default `#3F4D45` / hover `#14231B` + `line-soft` indicator / selected `#1E6B43` + primary indicator / focus ring (inset). Row scrolls sideways on mobile.
A11y: `role="tablist"/"tab"/"tabpanel"`, `aria-selected`, `aria-controls`, roving tabindex, ←/→ Home/End.
Boards: Product, Offers, Notifications, MOrders.

## Accordion [20]
```ts
type AccordionProps = { items: { id: string; title: string; content: ReactNode }[]; multiple?: boolean; defaultOpen?: string[] };
```
Row button min 60, 16/700, 32 px tint circle with +/−. Closed `#FFFFFF`, hover/open `#F7F7F4`.
A11y: heading wraps `<button aria-expanded aria-controls>`; panel `role="region"`. No-JS: `<details><summary>`.
Boards: Help, LabTestDetail, Tracking, MTracking, MProduct, MAccount, Prescription, Category / Search (mobile "Filters"), Wishlist.

## Breadcrumb [21]
```ts
type BreadcrumbProps = { items: { label: string; href?: string }[] }; // last item = current page
```
13 px; links `#3F4D45` → hover `#123A29`; separators `/` `aria-hidden`; current `#14231B`/600 `aria-current="page"`. < 768: single 44 px "‹ Parent" back link.
Boards: Product, Category, Cart, Checkout, LabTestDetail, OrderDetail, GenericDetail, Brand, policy pages, Help, Blog/Article and others.

## FilterChips [22]
```ts
type ChipProps = { label: string; selected: boolean; disabled?: boolean; count?: number; onToggle(): void };
type ChipGroupProps = { mode: 'multi' | 'single'; ariaLabel: string; chips: ChipProps[] };
type AppliedFilter = { id: string; label: string; onRemove(): void };
```
44 tall, pill, 14/600. Default (`line`, white, `#3F4D45`) / hover (primary border) / selected (primary border, tint, `#123A29`, check icon) / focus / disabled (`#F1F2EE`, muted). Applied filters: tint chip with ×, plus "Clear all".
A11y: multi → `aria-pressed`; single → `role="radio"` + `aria-checked` inside `role="radiogroup"`; remove buttons `aria-label="Remove filter: X"`. Mobile: horizontal scroll row.
Boards: Category, MCategory, LabTests, MLabTests, Services, MDoctors, Brand, Blog, Wishlist, Account and others.

## LanguageToggle (EN / বাংলা) [23] — NOT USED (site is English only since 24 Nov 2026; kept for a future Bangla release)
```ts
type LanguageToggleProps = { value: 'en' | 'bn'; onChange(v: 'en' | 'bn'): void; variant: 'segmented' | 'link' };
```
Segmented: track `#F1F2EE` radius 12, 3 px padding; segment 44×84, selected white + `shadow-hc-segment` + ink; unselected `#4D5A52`; Bangla in Hind Siliguri 15. Link variant (top bar): shows the other language in its script, `#E6F2E8` on deep, focus `#7FD38C`.
A11y: segmented `role="group"` + `aria-labelledby`, buttons `aria-pressed`; Bangla text `lang="bn"`; switching sets `<html lang>`, keeps the page, persists (cookie).
Boards: MMenu, MAccount (segmented); top bar on every desktop board (link).

## Checkbox / Radio [24]
```ts
type CheckboxProps = { label: ReactNode; checked: boolean; disabled?: boolean; error?: string; onChange(v: boolean): void };
type RadioGroupProps<T> = { legend: string; value?: T; options: { value: T; label: ReactNode; hint?: string; disabled?: boolean }[]; error?: string; onChange(v: T): void };
```
Native inputs 20×20, `accent-color: #1E6B43`; whole label row ≥ 44, 15/600. Hover row `#F7F7F4`. Disabled label `#636F68`. Error: red outline on control / 1.5 px red fieldset border + message `role="alert"`.
A11y: `<fieldset><legend>` for groups; `aria-invalid`, `aria-describedby`.
Boards: Account, Checkout, Signup, Tracking; collection method radios in Checkout/MCheckout.

## Textarea / Select [25]
```ts
type TextareaProps = { id: string; label: string; value: string; maxLength?: number; rows?: number; error?: string; disabled?: boolean; placeholder?: string };
type SelectProps = { id: string; label: string; value: string; options: { value: string; label: string; disabled?: boolean }[]; error?: string; disabled?: boolean };
```
Same frame as TextInput: radius 12, 1 px `line`, hover `line-soft`, focus primary 1.5 px + 3 px `#D6E2D8` ring, error red border + message, disabled `#F1F2EE` / muted. Textarea min-height 96, vertical resize, optional counter "0 / 200". Select height 50 (44 in cart lines). For the 1,000+ test catalogue use search, not a select.
Boards: textarea → Contact, Prescription, MPrescription, Services, MHomeCall, OrderDetail; select → Checkout, MCheckout, Cart, Account, Signup, header search scope, sort selects on listing pages.

## DataTable + mobile card mode [26]
```ts
type Column<T> = { key: keyof T | string; header: string; align?: 'left' | 'right'; render?(row: T): ReactNode; hideLabelOnMobile?: boolean };
type DataTableProps<T> = { caption: string; columns: Column<T>[]; rows: T[]; mobile: 'cards' | 'scroll'; rowKey(row: T): string };
```
Header row `#F7F7F4`, 12/700 caps muted; rows 1 px `line`, hover `#F7F7F4`; numbers 800; container radius 20.
Mobile (< 768): `mobile="cards"` → wrapper `.hc-table-cards`, every `<td data-label="Column">`, rows become 14-radius cards with label above value. `mobile="scroll"` (comparison grids) → `.hc-table-wrap` + visible "Swipe to see more →".
A11y: real `<table>`, `<caption>` (visually hidden ok), `<th scope="col">`, action column header visually hidden ("Action"); row buttons say the row ("Add CBC to cart").
Boards: LabTests (tests with per-branch price), Account (orders), OrderDetail, Notifications, Prescription.

## DiagnosticCenterPicker [27]
Purpose: choose the diagnostic center (location → provider → branch) for a lab test. UI label is always "Diagnostic center". The platform is multi-provider and provider-neutral: every provider uses the same card, weight and colours (no "featured" styling). Flow: Location select (Dhaka default, Moulvibazar, …) → providers in that location → branches. Default selection = first branch by `sortOrder` in the default location (sample: Farazy Hospital · Bhaban 1), preselected but styled like the others. Sample partners in the boards: Dhaka — Farazy Hospital Bhaban 1 & 2; Moulvibazar — Insania Hospital, Modern Hospital (sample addresses, replace with real ones). Muted line at the end: "More cities and partners coming soon".
Anatomy: label + area filter (`<select>`) + "Sort by distance" action → provider header (44 tint tile, provider name 16/700, "N branches") → radio cards per branch (radio dot, branch name 15/700, full address 13 muted, note 12/600 primary "Hospital visit or Home collection + ৳ 100", price 18/800 right) → dashed coming-soon line. Unavailable branch: dashed `line-soft` border, page bg, muted text, neutral pill "Not available at this branch", price "—". Compact variant: 44 px `<select>` labelled "Diagnostic center" ("Farazy Bhaban 1 · ৳ 1,200") in cart lines, plus "Use this centre for all tests".
Names: long "Farazy Hospital · Bhaban 1 (Main Branch)", short chip "Farazy Bhaban 1".
```ts
type DiagnosticCenterPickerProps = {
  test: LabTest;
  providers: Provider[];
  branches: Branch[];                          // grouped by providerId in the UI
  value?: BranchId;
  onChange(id: BranchId): void;
  onApplyToAll?(id: BranchId): void;           // "Use this centre for all tests" (cart)
  variant: 'cards' | 'compact';
  areaFilter?: string;
  userLocation?: { lat: number; lng: number }; // when set, sort by distance and show "1.2 km"
};
```
States: default / hover (`line-soft`, page bg) / selected (primary border, tint, filled dot) / focus ring / not available (disabled, `aria-disabled`, reason in words).
Ordering: grouped by provider; inside, last used → A–Z; distance when location shared. Must work with 10+ centres (list, not a toggle). Listing cards show "from ৳ X" = lowest available price.
A11y: `role="radiogroup"` + `aria-labelledby` (label + provider name); cards `role="radio"` + `aria-checked`; arrow keys move selection; disabled branches stay in the reading order.
Boards: LabTestDetail, MLabTestDetail, LabTests, MLabTests (book panel), Cart, MCart (compact), Checkout, MCheckout.

## LocationPicker (district) + CentrePicker — scales to 64 districts
Never render locations as segmented pills or centres as a wall of big cards; the network will cover all 64 districts with many centres each.
- **LocationPicker trigger:** one 44 px button: pin + district name + chevron ("📍 Dhaka ▾"). Opens a popover (desktop, 340–360 px wide, max-height 440 px, scrolls inside) or a full-height sheet (mobile).
- **Panel order:** "Search district" (handles spelling variants: Chattogram/Chittagong, Cumilla/Comilla, Bogura/Bogra, Jashore/Jessore, Barishal/Barisal), "Use my current location", Recently used (≤ 3), **Available now** (districts that have active branches, each with "N centres · M doctors"), then **All districts** grouped by the 8 divisions (collapsible; flat list while searching). Districts with no branch are muted "Coming soon".
- **CentrePicker:** compact radio rows (~60 px): initials/logo tile, "Provider · Branch", area, then the price (lab) or next slot (doctor) on the right. When there are more than 4 rows: "Search centre or area", sort (Price · Nearest · Report time / Earliest slot), first 4 rows plus "Show all N centres". Rows that are unavailable are muted and sorted last.
- **Tight places** (cart group, checkout, booking summary): one line "Provider · Branch · District — Change", which opens the same panel.
- **Directory sections** ("Hospitals near you", "Hospitals and diagnostic centres"): heading + "Showing centres in Dhaka ▾" trigger + horizontal card rail + "View all N centres in Dhaka".
```ts
type District = { id: string; name: string; division: 'Dhaka'|'Chattogram'|'Rajshahi'|'Khulna'|'Barishal'|'Sylhet'|'Rangpur'|'Mymensingh'; aliases?: string[]; branchCount: number; doctorCount: number };
type LocationPickerProps = { districts: District[]; value: string; recent?: string[]; allowAll?: boolean; onChange(id: string): void; onUseMyLocation?(): void };
type CentrePickerProps = { branches: (Branch & { provider: Provider; price?: number; nextSlot?: string; available: boolean; distanceKm?: number })[]; value?: BranchId; sort: 'price'|'distance'|'turnaround'|'slot'; collapsedCount?: number /* 4 */; onChange(id: BranchId): void };
```
API: `GET /locations?withCounts=1` (64 rows, cached), `GET /branches?district=dhaka&service=lab|doctor&testIds=…` (paged, sorted on the server).
Free-delivery threshold is an admin setting (`settings.freeDeliveryMin`). Never hard-code "over ৳ 999" in copy; only the cart shows the live "Add ৳ X more for free delivery".

## CartGroupHeader [28]
```ts
type CartGroupHeaderProps =
  | { kind: 'medicine'; itemCount: number; subtotal: number }
  | { kind: 'lab'; branch: Branch; provider: Provider; testCount: number; subtotal: number;
      serviceType: ServiceType; collectionFee: number;              // 100 for home_collection, 0 for hospital_visit
      patient?: Patient;
      onChangeServiceType(t: ServiceType): void; onChangeBranch(): void; onChangePatient(): void;
      issues?: { lineId: string; message: string; fix?: { label: string; onClick(): void } }[] };
```
Anatomy: icon (truck, or flask in 44 tint tile), H3 18/700 "Lab tests · Farazy Bhaban N", meta 13 muted, "Change center" 44 link, service type choice (two 52 px toggle cards "Hospital visit" / "Home collection + ৳ 100", `aria-pressed`), patient row (section 33), warning row (warning bg) when a line is unavailable at its branch — checkout disabled until fixed.
Order of groups: Medicines (home delivery) first, then one group per diagnostic center branch.
Boards: Cart, MCart, Checkout, MCheckout (with date + time slot per group), OrderDetail, Tracking.

## LabStatusPill + LabTrack [29]
Pill mapping: Booked = info · Sample collected = tint/primary · Processing = tint/primary · Report ready = deep `#123A29` / white · Cancelled = neutral. Pill: 13/700, 6×12 padding, 8 px dot, radius 999 (small 12 px in tables).
Track: 4 steps, horizontal ≥ 768 (28 px dots, 2 px connectors), vertical below (same as DeliveryTimeline). Done = primary fill + check; current = white fill, primary ring, primary title, `aria-current="step"`; todo = `line` ring, muted title.
Report ready row: tint panel + primary 44 button "Download report" (`href` to the PDF, `download`).
```ts
type LabTrackProps = { status: LabOrderStatus; timestamps: Partial<Record<LabOrderStatus, string>>; reportUrl?: string; branch: Branch; patient: Patient; tests: string[] };
```
Boards: Tracking, MTracking, OrderDetail, Account / MOrders (pills), Notifications.

## OrderStatusPill / PaymentStatusPill [30]
Order: Pending = warning · Confirmed, Processing, Packed, Delivered = tint/primary · Out for delivery = info · Cancelled = neutral.
Payment: Paid = tint · Cash on delivery = neutral · Payment pending = warning · Payment failed = sale · Refunded = info.
Always word + dot, never colour alone; not interactive. Boards: Account, MOrders, OrderDetail, Tracking, MTracking, PaymentStatus, MPaymentStatus.

## Focus ring [31] · Touch target & min text [32]
See global rules. Utility: `.hc-on-deep` wrapper switches focus colour to `#7FD38C`. Icon buttons: 24 icon in a 44 box. Nothing below 12 px.

## PatientSelector [33]
Row: 64 px button, 44 icon tile, label "Patient" 12/700 muted, "Name · Relation" 15/700, "Patient ID: FH-1023456" 13 muted, chevron right. Empty: "Select patient". Error: sale border + `role="alert"` "Choose who this booking is for".
Sheet: bottom sheet on mobile, dialog on desktop (`role="dialog"`, focus to title, Esc closes). Radio cards per patient (name, relation · gender, age, "Patient ID: …"), dashed "+ Add patient", primary "Confirm patient". Add patient form: full name, relation, gender, date of birth or age, blood group (optional), phone (optional).
```ts
type PatientSelectorProps = { patients: Patient[]; value?: PatientId; onChange(id: PatientId): void; onAdd(p: NewPatient): Promise<Patient>; invalid?: boolean };
```
Required on every lab group and every doctor appointment; not used for medicine orders. Boards: LabTestDetail, Cart, Checkout, MCheckout, DoctorProfile, MDoctorProfile, Account (Patients).

## GuestCheckoutOtp [34]
Name + phone → "Send OTP" → 6 boxes (44 × 52, auto-advance, paste fills all), "Resend code in 0:45", primary "Verify and continue" disabled until 6 digits. Tint note: "We'll save this booking to your phone number. Sign in later with the same number to see your reports and Patient ID." Existing account: info row "This number already has an account — continue to sign in" + primary 44 "Continue to sign in" (same OTP). Wrong code: `role="alert"` sale text.
Boards: Checkout, MCheckout, DoctorProfile booking (signed out).

## ConsultationModeBadge / ModeChips [35]
Badges 12/700 with icon: "Online" info `#EEF2F7` / `#2E4A6B` (video icon), "Chamber" tint `#EEF4EF` / `#1E6B43` (building icon); both may show, Online first. Filter chips All / Online / Chamber (`aria-pressed`). Booking mode choice: radio cards "Online consultation · Video call from home" / "Chamber visit", fee on the right (fees may differ by mode). Chamber → location select (Farazy Bhaban 1, Farazy Bhaban 2, partner chambers).
Boards: Services (doctor list), MDoctors, DoctorProfile, MDoctorProfile, Account / MOrders (My appointments).

## JoinVideoCallButton [36]
Online appointments only. Disabled (`disabled` + `aria-disabled`, `#D6E2D8` / `#636F68`) until 15 min before the slot, with "Opens at 7:45 PM" helper; active = primary 48; hover `#17573A`; focus ring; after the slot a neutral "Call ended" label. Helper copy: "You'll get a video link by SMS and in My appointments 15 minutes before." Chamber appointments show address + "Arrive 15 minutes early" instead.


## AccountMenu [37]
Left sidebar on desktop (≥ 768), full-width list on mobile where each item opens its own page. Profile card on top: avatar (photo or initials on tint), name 16/700, phone 13 muted (English only — no language toggle). Items are cards: 52 px tall, 1 px `#E6E8E2`, radius 14, 20 px icon, label 15/600, chevron. Active: bg `#EEF4EF`, border `#D6E2D8`, icon/label/chevron `#1E6B43` 700, `aria-current="page"`. Never show a competitor name or logo.

| # | Item | Route | Notes |
|---|---|---|---|
| 1 | Health Connect Cash | `/account/cash` | balance + `CashLedger` history |
| 2 | Refer and earn | `/account/refer` | `Referral` link, copy, share (WhatsApp, Messenger, Facebook, Email, X) |
| 3 | My orders | `/account/orders` | status, reorder |
| 4 | My products | `/account/products` | previously bought, re-add, Notify if out of stock |
| 5 | Notified products | `/account/notified` | back-in-stock requests; empty state |
| 6 | Wishlist | `/account/wishlist` | tabs Products / Doctors |
| 7 | Prescriptions | `/account/prescriptions` | tabs My uploads / From doctors; consent banner |
| 8 | Lab reports | `/account/lab-reports` | `LabReport` rows matched by phone / Patient ID |
| 9 | My appointments | `/account/appointments` | online / chamber |
| 10 | Patients | `/account/patients` | MIS Patient ID, "Profile incomplete", + Add patient, edit |
| 11 | Suggest a product | `/account/suggest` | name*, company, image ≤ 2 MB |
| 12 | Delivery addresses | `/account/addresses` | default radio, ••• edit / delete |
| 13 | Product reviews | `/account/product-reviews` | To review / Already reviewed; "Medicines can't be reviewed" |
| 14 | Rider reviews | `/account/rider-reviews` | To review / Already reviewed; empty state |
| 15 | Notifications | `/account/notifications` | |
| 16 | Rate us | external | `https://play.google.com/store/apps/details?id=com.farazymaxit.open_mrs_mobileapp&pcampaignid=web_share`, `target="_blank"`, external icon |
| 17 | Help & FAQ · Health tips · Terms · Privacy · Return & refund · Careers | `/help`, `/blog`, `/terms`, `/privacy`, `/refund`, `mailto:careers@healthconnectbd.com` | |
| 18 | Profile | `/account/profile` | photo, full name*, gender, DOB, email (verified tick), mobile (verified, read-only) |
| 19 | Log out | action | `#A3341F` text, no chevron |

```ts
type AccountSection = 'cash' | 'refer' | 'orders' | 'products' | 'notified' | 'wishlist' | 'prescriptions' | 'lab-reports'
  | 'appointments' | 'patients' | 'suggest' | 'addresses' | 'product-reviews' | 'rider-reviews' | 'notifications' | 'profile';
type AccountMenuItem = { id: AccountSection | 'rate' | 'help' | 'tips' | 'terms' | 'privacy' | 'refund' | 'careers' | 'logout';
  label: string; icon: string; href: string /* `/account/${id}` for sections */; external?: boolean; badge?: string /* "৳ 150" */; danger?: boolean };
type AccountMenuProps = { items: AccountMenuItem[]; active: AccountSection; profile: { name: string; phone: string; avatarUrl?: string } };
```
Boards: Account, MAccount, MMenu.

## PrescriptionCard + SourceBadge + ConsentBanner [38]
Source badges 12/700 with icon: `primerx_hospital` → "Farazy Hospital · Chamber" (hospital name from `hospitalName`, tint), `primerx_online` → "Health Connect · Online consultation" (info), `upload` → "My upload" (neutral). Card: doctor + specialty, badge, patient + Patient ID, date, short diagnosis, medicines count, actions View / Download PDF, "Order these medicines" (adds all to cart), "Book follow-up". Upload cards: status Pending review (warning) / Verified by pharmacist (tint) / Rejected (sale tone + reason), "Order medicines".
ConsentBanner (From doctors tab) off: info note "Prescriptions from hospitals that use our MIS appear here when you allow sharing." + primary "Allow sharing"; on: tint "Sharing on" + "Manage" link. Toggles `shareHospitalRecords`.

## LabReportRow [39]
Test(s), patient + Patient ID, centre, invoice no., date, status pill (Processing = tint, View disabled · Report ready = deep, View + Download PDF · Payment due = warning with lock, primary "Pay ৳ X to view"). Header copy: "Reports for tests done at Farazy Hospital with 01711-234567 appear here automatically." Filters: patient, centre, date. Empty: "No lab reports yet".

## CashBalanceCard + CashHistoryRow [40]
Deep `#123A29` card, label on-deep-muted, amount 32/800 white, rule line on-deep. Rows: earned (tint "+", primary amount) / used (neutral "−", ink amount) with order no., payment ID, transaction ID, date.

## EmptyState (account sections) [41]
96 × 72 illustration (icon on a 56 tint tile), bold line 16/700 ink, muted line 14 `#636F68`, centred, optional single action. For full-page empties use EmptyState [16].

## FilterBar [42] (Doctors, Lab tests, Category — desktop ≥ 768)
One compact bar above results: SearchField (flex 1, min 240) + 3–4 `FilterDropdown` buttons (e.g. Specialty, Location, Day, Sort) + one `SegmentedControl` for the most important binary choice (Mode: All / Online / Chamber). All controls 44 tall, radius 12, white, 1 px `#E6E8E2`, 14/600. A dropdown with a value: tint `#EEF4EF` bg, `#1E6B43` border, label shows value or count ("Specialty · 2"). Segmented: track `#F0F1EC` radius 12, padding 3; selected segment white, `#123A29` 700, `shadow-hc-segment`; `role="radiogroup"` + `role="radio"`/`aria-checked`.
Active chips row (directly under the bar): result count first ("18 doctors", 14/700, `role="status"`), then removable chips (36 tall, pill, tint, `#123A29` 13/600, × button 32 × 32 with `aria-label="Remove filter X"`), then text button "Clear all" (primary 13/700). Max 4–8 chips; more collapse into "+N more". Removing a chip updates results and count immediately.
Long-list pages (catalogue) may use a left sidebar with collapsible groups (Category, Brand with search, Price range, Discount) instead of the bar.
```ts
type FilterBarProps = {
  query: string; onQuery(q: string): void;
  dropdowns: FilterDropdownProps[];                     // 3–4
  segment?: { ariaLabel: string; options: string[]; value: string; onChange(v: string): void };
  applied: { id: string; label: string; onRemove(): void }[];
  resultCount: number; resultNoun: string;              // "doctors", "tests", "products"
  onClearAll(): void;
};
```

## FilterDropdown [42]
Button toggles an absolutely positioned panel (state-driven, not a native select): `aria-haspopup="true"`, `aria-expanded`, `aria-controls`. Panel 280–320 wide, top = button bottom + 8, radius 14, 1 px `#E6E8E2`, `shadow-hc-popover`, padding 12, z above results. Contents: optional search input (44) for lists > 8, checkbox (multi) or radio (single) rows 44 tall with optional count right (12 muted), selected row tint; list scrolls after ~5 rows (max-height 228). Footer (top line): "Reset" text button left, primary "Apply" 44 right. Selections are a draft until Apply; Esc / outside click closes without applying and returns focus to the button.
```ts
type FilterDropdownProps = {
  id: string; label: string;                            // "Specialty"
  mode: 'multi' | 'single';
  options: { value: string; label: string; count?: number }[];
  value: string[];                                      // applied
  searchable?: boolean;
  onApply(v: string[]): void; onReset?(): void;
};
```

## FilterSheet (mobile < 768) [43]
Sticky row under the 60 px header (`top: 60`): SegmentedControl (flex 1) + button "Filters (n)" 44 tall (n = active filters; tinted with primary border when n > 0, `aria-haspopup="dialog"`). Below it, applied chips scroll sideways in one line + "Clear all".
Sheet: full height, `role="dialog"` + `aria-labelledby`, focus to title, Esc / × closes without applying. Header 60 ("Filters" 18/700 + 44 close). Body scrolls; groups are `fieldset`/`legend` 15/700, 24 apart. Multi-select = pill toggles 44 tall (`aria-pressed`); single-select = radio rows 48 tall with hairline `#F0F1EC`. 4–6 options visible, rest behind "+ N more". Sticky footer (popover shadow up): "Reset" text + primary "Show N results" (48, flex 1, live count). N = 0 → "No results — change filters", disabled (`#D6E2D8` / `#636F68`).
```ts
type FilterSheetProps = { open: boolean; groups: { id: string; label: string; mode: 'multi' | 'single'; options: { value: string; label: string }[]; value: string[] }[];
  resultCount: number; onChange(groupId: string, v: string[]): void; onReset(): void; onApply(): void; onClose(): void };
```
Boards: Services/MDoctors, LabTests/MLabTests, Category/MCategory.

## Account vs Patient rule [44]
- **Sign-up is NOT a patient.** The person who signs up may be a carer or just shopping. Login (OTP) → Complete profile creates only the **account profile**: full name *, gender, date of birth (optional), email (optional), default delivery address (optional, can skip). Mobile number = login, read-only.
- Sign-up / login / profile screens never show a Patient ID, "You are patient 1", "Patient ID (Farazy Hospital MIS)", "Myself" patient cards or "Show this ID at the hospital".
- Complete-profile success: "Profile saved" + two next steps — primary "Start shopping" (→ home) and secondary "Go to my account" — plus one quiet line: "Booking a test or doctor for someone? You'll add the patient at booking."
- Patients are created only (a) at booking of a lab test or doctor appointment — step "Who is this for?" → Myself / existing family member / + Add new (Myself pre-fills from the account profile) — or (b) in Account → Patients. The MIS issues `misPatientId` when a patient is saved.
- A Patient ID appears only on patient records (Account → Patients), booking receipts / order detail and lab reports / prescriptions.
- Login copy: "Sign in or create an account with your mobile number." No "one number holds several patients" wording.
```ts
interface AccountProfile {                  // Signup / MSignup / Account → Profile
  fullName: string;                         // required, ≥ 2 letters
  gender?: 'female' | 'male' | 'other';
  dateOfBirth?: string;                     // ISO, past
  email?: string;
  defaultAddress?: { district: string; area: string; line: string } | null;   // skippable
}
// Account.patients starts EMPTY at sign-up; the first Patient is created at the first lab/doctor booking.
```

---

## Data model (multi-provider)

Health Connect is an independent platform with its own hospital MIS. It is multi-provider and provider-neutral: Farazy Hospital Ltd is the first partner, and other hospitals, diagnostic centres and chambers (sample: Insania Hospital and Modern Hospital, Moulvibazar) are added as `Location` / `Provider` / `Branch` rows with no code change. Nothing in the client may assume a single provider or give one provider special styling or copy; only `Location.defaultBranchId` decides what is preselected.

```ts
type AccountId = string; type PatientId = string; type ProviderId = string; type BranchId = string;

// One phone number = one account = one login (OTP).
interface Account {
  id: AccountId;
  phone: string;                            // unique, E.164, login ID
  name?: string;                            // account profile (see AccountProfile [44]); NOT a patient
  patients: PatientId[];                    // empty after sign-up; filled at first lab/doctor booking or in Account → Patients
  createdVia: 'signup' | 'guest_checkout';
}

// Many patients per account. Patient ID comes from the hospital MIS.
interface Patient {
  id: PatientId;
  accountId: AccountId;
  misPatientId?: string;                    // "FH-1023456"; issued by MIS when saved, shown as "Patient ID: …"
  fullName: string;
  gender: 'female' | 'male' | 'other';
  dateOfBirth?: string;                     // or age
  age?: number;
  relation: 'self' | 'father' | 'mother' | 'child' | 'spouse' | 'sibling' | 'other';
  bloodGroup?: string;                      // optional
  phone?: string;                           // optional
}

interface Location {                        // city / district used for physical services
  id: string;                               // 'dhaka', 'moulvibazar'
  name: string;                             // "Dhaka"
  defaultBranchId?: BranchId;               // preselected centre/hospital (sample: 'farazy-bhaban-1' for Dhaka)
  homeCollection: boolean;                  // home sample collection offered in this city
  sortOrder: number;
}

interface Provider {
  id: ProviderId;                           // 'farazy-hospital', 'insania-hospital', 'modern-hospital'
  name: string;                             // "Farazy Hospital Ltd"
  initials: string;                         // "FH" for the neutral logo tile when no logo is uploaded
  logoUrl?: string;
  kind: 'hospital' | 'diagnostic_centre' | 'chamber_institution';
  active: boolean;                          // no "isPartner"/"featured" flag: all providers render the same
}

interface Branch {
  id: BranchId;                             // 'farazy-bhaban-1', 'farazy-bhaban-2', …
  providerId: ProviderId;
  locationId: string;                       // 'dhaka'
  name: string;                             // "Bhaban 1 (Main Branch)"
  shortName: string;                        // "Farazy Bhaban 1" (chip)
  nameBn?: string;
  area: string;                             // "Banasree, Rampura, Dhaka"
  address: string;                          // "House# 15-19, Block-E, Banasree Main Road, Rampura, Dhaka-1219"
  geo?: { lat: number; lng: number };       // for distance sort
  phone?: string;
  serviceTypes: ServiceType[];              // which of hospital_visit / home_collection it offers
  homeCollectionFee: number;                // BDT, 100 (live app value)
  hasLab: boolean;                          // diagnostic center
  hasChamber: boolean;                      // doctors can sit here
  openingHours?: string;                    // "Sat–Thu, 5:00 PM – 9:00 PM" (sample)
  active: boolean;
  sortOrder: number;
}
// Sample data (Dhaka):       Farazy Hospital Ltd → Bhaban 1 (Main Branch), House# 15-19, Block-E, Banasree Main Road, Rampura, Dhaka-1219
//                                                → Bhaban 2, House# 61/1, Road# 03, Block# G, Banasree, Rampura, Dhaka-1219
// Sample data (Moulvibazar): Insania Hospital → Main, Sylhet Road, Moulvibazar 3200 (sample address)
//                            Modern Hospital  → Main, Kusumbag, Moulvibazar 3200 (sample address)
// Sample prices (৳, B1 / B2 / Insania / Modern): CBC 400/420/350/380 · Lipid 1,200/1,250/1,100/1,150 · HbA1c 1,000/950/950/1,000
//   TSH 800/850/750/800 · LFT 1,400/1,450/1,300/1,350 · Vitamin D 3,500/—/—/3,200

interface LabTest {
  id: string;                               // MIS test code
  name: string;                             // "Lipid profile"
  nameBn?: string;
  category: string;                         // "Heart", "Diabetes", …
  sampleType: 'blood' | 'urine' | 'stool' | 'swab' | 'imaging' | 'other';
  fastingRequired: boolean;
  fastingHours?: number;
  preparation?: string;
  fromPrice?: number;                       // derived: min(price) over available BranchPrice → "from ৳ X"
}

interface BranchPrice {                     // one row per test per branch
  testId: string;
  branchId: BranchId;
  available: boolean;                       // false → "Not available at this branch"
  price?: number;                           // BDT, required when available
  mrp?: number;                             // optional strike-through price
  reportTurnaroundHours?: number;
}

type ServiceType = 'hospital_visit' | 'home_collection';   // UI: "Hospital visit" / "Home collection"

type CartLine =
  | { id: string; kind: 'medicine'; productId: string; packId: string; qty: number; unitPrice: number; rx: boolean; prescriptionId?: string }
  | { id: string; kind: 'lab'; testId: string; branchId: BranchId; patientId?: PatientId;
      price: number;                        // snapshot of BranchPrice for that branch
      available: boolean };                 // re-validated on every cart load

type CartGroup =
  | { kind: 'medicine'; id: 'medicine'; lines: CartLine[]; subtotal: number; deliveryFee: number; address?: string }
  | { kind: 'lab'; id: `lab:${BranchId}`; branchId: BranchId; lines: CartLine[];
      serviceType: ServiceType;
      collectionFee: number;                // 100 when home_collection, 0 when hospital_visit; once per group
      patientId?: PatientId;                // required before checkout
      slot?: { date: string; timeFrom: string; timeTo: string }; // chosen at checkout
      address?: string;                     // required only for home_collection
      subtotal: number; hasUnavailable: boolean };

interface Cart {
  lines: CartLine[];
  groups: CartGroup[];      // derived: medicine group first, then one lab group per branchId
  total: number;
  canCheckout: boolean;     // false if a lab line is unavailable at its branch, or a lab group lacks patient / slot / (home) address
}
```

Grouping rule: `groups = [medicine (if any medicine lines), ...uniqueBranchIds(labLines).map(lab group)]`. Changing a line's `branchId` moves it to that branch's group and re-prices it from `BranchPrice`. "Use this centre for all tests" sets every lab line's `branchId` (lines not available there keep their branch and show the warning).

### Doctors and appointments

```ts
type ConsultMode = 'online' | 'chamber';   // UI: "Consult online" / "Hospital visit"

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  degrees: string;
  experienceYears: number;
  languages: string[];                      // "Bangla", "English", "Hindi"
  modes: ConsultMode[];
  // ONE doctor record, MANY chambers. A doctor who sits in Bhaban 1 and Bhaban 2 has two chamber rows.
  chambers: { branchId: BranchId; days: string[]; timeFrom: string; timeTo: string; fee: number }[];
  online?: {
    days: string[]; timeFrom: string; timeTo: string;   // stored in UTC; always DISPLAYED in Bangladesh time (BST, UTC+6)
    fee: number;                            // BDT
    country: string;                        // "India" — online doctors can be anywhere
    city?: string;                          // "Kolkata"
  };
}
// Sample: Dr. Mohammad Rafiqul Islam — Bhaban 1 (Sat, Mon, Wed 5–9 PM, ৳1,200), Bhaban 2 (Sun, Tue 6–9 PM, ৳1,200), Insania Hospital, Moulvibazar (Thu 3 PM, ৳1,000), Online (daily 9–11 PM, ৳800).
// Profile groups chambers by district: the user's district first (max 3, then "Show N more chambers in <district>"), other districts collapsed, Online last.

interface Appointment {
  id: string;
  doctorId: string;
  patientId: PatientId;
  mode: ConsultMode;
  branchId?: BranchId;                      // chamber only
  slot: { date: string; time: string };
  fee: number;
  videoLink?: string;                       // online only; sent by SMS and shown 15 min before
  joinOpensAt?: string;                     // slot − 15 min; "Join video call" disabled until then
  status: 'booked' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
}
```
Doctor page (Apollo247 pattern): two top tabs **Hospital visit** | **Consult online**.
- Hospital visit: Location (default from `Location`, sample Dhaka) → Hospital (default `defaultBranchId`, or "All hospitals in <city>") → Date → Speciality. Results = doctors with at least one chamber matching; the matching chamber is shown first and the card says "N chambers in <city>" when there are more.
- Consult online: never asks for location. Search, Speciality, Date, Country, Language. Card shows country/city and the next slot in BST.
- Card primary button carries the next slot: "Hospital visit · Available tomorrow at 5:30 PM" / "Consult online · Available today at 9:00 PM".
- Doctor profile: "Choose how to see the doctor" lists every chamber (provider · branch, address, days, hours, fee, next slot) plus Online if offered; the slot picker and fee follow the chosen option.
Booking flow: mode → (hospital visit: chamber) → date → slot → patient → payment (step 6, see "Doctor booking payment step") → booked.

### Routes
See **Page and route inventory** below (all 58 boards). Medicine detail is `/medicine/[slug]` (Product); healthcare products are `/product/[slug]` (HealthProduct).

### Home call (standalone)

```ts
interface HomeCallRequest {                 // no account, cart, patient or checkout link
  id: string;
  name: string;
  phone: string;
  area: string;
  address: string;
  service: 'doctor' | 'nurse' | 'physiotherapy' | 'other';
  preferredTime?: string;
  note?: string;
  createdAt: string;
  status: 'new' | 'called' | 'scheduled' | 'closed';
}
```
Home call lives on its own page (HomeCall / MHomeCall) with its own header, form and confirmation ("Our team will call you within 15 minutes"). Other pages may link to it from navigation only; it never links into cart, doctor or lab flows.

### Guest checkout rules
- Allowed for lab bookings, doctor appointments and medicine orders.
- Guest enters name + phone → OTP verification at checkout → patient details (lab / doctor only).
- On verify: if the phone has no account, create `Account { createdVia: 'guest_checkout' }` and the `Patient` (MIS issues `misPatientId`); the booking is saved to that account. Copy: "We'll save this booking to your phone number. Sign in later with the same number to see your reports and Patient ID."
- If the phone already has an account: show "This number already has an account — continue to sign in"; the same OTP signs in, then the customer picks or adds a patient.
- Reports and Patient IDs are only visible after OTP sign-in with that phone.

### Lab order status

```ts
enum LabOrderStatus {
  Booked = 'booked',
  SampleCollected = 'sample_collected',
  Processing = 'processing',
  ReportReady = 'report_ready',
  Cancelled = 'cancelled',   // terminal, outside the 4-step track
}

interface LabOrderGroup {
  id: string;
  branchId: BranchId;
  patientId: PatientId;
  tests: { testId: string; name: string; price: number; reportUrl?: string }[];
  serviceType: ServiceType;
  collectionFee: number;
  slot: { date: string; timeFrom: string; timeTo: string };
  status: LabOrderStatus;
  history: { status: LabOrderStatus; at: string }[];
}
```
Medicine orders keep their own enum: `pending · confirmed · processing · packed · out_for_delivery · delivered · cancelled`.

### Account, prescriptions, lab reports, cash and referral (BRIEF3)

**Matching rule.** Hospital prescriptions and lab reports are not created on the web: they come from the hospital MIS (and PrimeRx, the doctors' e-prescription system connected to it) and are attached to the account by **phone number** and/or **MIS Patient ID**. Every patient whose MIS record carries the account phone, or whose `misPatientId` is linked to the account, contributes reports and prescriptions — including walk-in tests at a Farazy branch that were never booked online. Hospital (chamber) prescriptions are only shown when the account holder has `shareHospitalRecords = true`; online-consultation prescriptions are always shown.

```ts
// Added to Account (and optionally overridable per Patient)
interface Account {
  // …fields above
  shareHospitalRecords: boolean;            // consent: show PrimeRx prescriptions from hospitals on our MIS; default false
  shareHospitalRecordsAt?: string;          // when consent was given / changed (audit)
  cashBalance: number;                      // derived from CashLedger
  referralCode: string;                     // "RAHIM50"
}
interface Patient {
  // …fields above
  shareHospitalRecords?: boolean;           // per-patient override; falls back to Account.shareHospitalRecords
  profileComplete: boolean;                 // false → "Profile incomplete"
}

interface Prescription {
  id: string;
  source: 'upload' | 'primerx_hospital' | 'primerx_online';
  hospitalName?: string;                    // primerx_hospital: "Farazy Hospital" or another hospital on our MIS
  doctorId?: string;                        // primerx_* only
  patientId: PatientId;
  misPatientId: string;                     // "FH-1023459"; key used to match MIS / PrimeRx records
  date: string;                             // ISO
  status: 'pending_review' | 'verified' | 'rejected' | 'issued';  // uploads use the first three; PrimeRx = 'issued'
  rejectReason?: string;
  diagnosis?: string;                       // short line on the card
  medicines?: { productId?: string; name: string; dose: string; durationDays?: number }[];
  fileUrl: string;                          // image/PDF (upload) or generated PDF (PrimeRx)
  consentRequired: boolean;                 // true for primerx_hospital → hidden unless shareHospitalRecords
}

interface LabReport {
  invoiceNo: string;                        // "FH-INV-884512"
  branchId: BranchId;
  patientId: PatientId;
  misPatientId?: string;
  tests: { code: string; name: string }[];
  date: string;
  status: 'processing' | 'ready' | 'payment_due';
  amountDue?: number;                       // payment_due → "Pay ৳ X to view"; report locked until paid
  pdfUrl?: string;                          // only when status === 'ready'
  matchedBy: 'phone' | 'patientId';
}

interface CashLedgerEntry {
  id: string;
  accountId: AccountId;
  type: 'earned' | 'used' | 'referral' | 'expired' | 'adjustment';
  amount: number;                           // BDT, positive; sign from type
  orderNo?: string;                         // "HC-261118-0432"
  paymentId?: string;
  txnId?: string;                           // "SSL261124A9F3K2"
  date: string;
}
interface CashLedger { accountId: AccountId; balance: number; entries: CashLedgerEntry[] }
// Rules (sample): 1 point = ৳ 1; earn 1% of every order; usable only with online payment (min ৳ 20); not with cash on delivery.

interface Referral {
  code: string;                             // "RAHIM50"
  link: string;                             // "https://healthconnectbd.com/r/RAHIM50"
  referrerAccountId: AccountId;
  referrerReward: number;                   // ৳ 50 when the friend places a first order
  friendDiscount: number;                   // ৳ 50 off first order over ৳ 500
  friendMinOrder: number;                   // 500
  invites: { phone: string; status: 'invited' | 'ordered' | 'rewarded'; at: string }[];
}
```

### Sample data to replace
All names, numbers, dates, fees and licence values on the boards are realistic **sample data to replace** before launch (BRIEF3 §B): account Rahim Uddin 01711-234567; patients FH-1023456…459; orders HC-261124-0571 etc.; invoices FH-INV-884512/3; policy dates 24 Nov 2026 (effective 1 Dec 2026); trade licence TRAD/DSCC/033977/2023; drug licence DC-12962; support hours every day 8:00 AM – 11:00 PM.

## Page and route inventory (all 58 boards)
Desktop boards are responsive pages (360 / 768 / 1024 / 1440). `M*` boards are the < 768 layout of the **same route** (not separate URLs); build one responsive page per route and use the `M*` board as the mobile reference. Dashed boxes titled "State: …" (`data-dev-state` / `data-dev-note`) are developer documentation, not UI. A "state switcher" (row of dark chips under a "State:" label) is also design-only — drive those states from data in production.

| Board | Route | Purpose | Key components | States shown |
|---|---|---|---|---|
| StyleGuide | — | Design system: tokens, components, patterns [00–44] | everything below | all component states |
| Main · MHome | `/` | "All" home, Arogga-style e-commerce (medicine first, soft tints): hero (4 equal slides) + promise strip, Best picks, All you need (18 tiles incl. lab test, doctor, upload Rx), Everyday medicine, offers, Gastric and acidity, Flash sale (countdown), Diabetes/heart/BP, Consult a doctor (online + hospital visit + specialties), Vitamins, Baby and mom, Personal care and beauty, Popular lab tests, Devices, Healthcare essentials, PrimeRx story, partner centres, order by phone, trust, tips + FAQ | Header, ServiceTabs, HeroCarousel, CategoryTile, ProductCard, ProviderRail + LocationPicker, FAQ, BottomNav | hero autoplay / paused; "Who is this for?" chips; text size A / A+ |
| Store | `/store` | Medicine-first store, all products | SearchBar, QuickTiles, ConditionTiles, ProductCard rails, BrandTiles, LabTeaser, FAQ | rail scroll; add → stepper |
| Category · MCategory | `/category/[slug]` (MCategory also renders `/search?q=` results on mobile) | Catalogue with category tree, filters, sort, pagination | CategoryTree, FilterSidebar / FilterSheet, SortDropdown, ProductCard, Pagination | **no results** ("No results, change filters" + clear all), **loading + could not load** (State box), out of stock card, filter sheet open |
| Search | `/search?q=` | Typeahead and grouped results (medicines, generics, products, lab tests, doctors) | SearchBar, SuggestionGroups, RecentSearches | empty query, typing, **no results** ("We could not find …"), loading, **could not load** (State box) |
| Product · MProduct | `/medicine/[slug]` | Medicine detail (see spec below) | Gallery, PackSelector, StockPill, RxRule, AutoRefill, SameGenericAlternatives, InfoAccordions, FAQ, sticky BuyBar | in stock / only 3 left / **out of stock** (State box) / Rx needed, **loading + could not load** (State box) |
| HealthProduct · MHealthProduct | `/product/[slug]` | Healthcare product detail (see spec below) | Gallery, VariantSelector, StockPill, BuyBar, FrequentlyBoughtTogether, Accordions, Reviews, SimilarProducts | in stock / only 2 left / **out of stock variant** (Small cuff → Notify me), added toast, **loading + could not load** (State box) |
| GenericDetail | `/generic/[slug]` | Compare brands of one generic | BrandCompareTable (cards < 768), ProductCard | sort by price; add |
| Brand | `/brand/[slug]` | Company page and its products | BrandHeader, ProductCard grid | add → stepper |
| Offers | `/offers` | Coupons, bank offers, discounted items | CouponCard (copy code), ProductCard (per-item discount %), LabOfferCard | tabs All / Medicine / Healthcare / Lab tests; code copied toast |
| Cart · MCart | `/cart` | One cart: medicines (home delivery) + one group per diagnostic centre | FreeDeliveryProgress, CartLine, CartGroupHeader, CentrePicker, PatientSelector, ServiceType, CouponField, OrderSummary | **empty cart**, Rx needed, **item went out of stock** (State box), test not available at centre, coupon ok / min order / invalid |
| Checkout · MCheckout | `/checkout` | Address, delivery, lab slots, payment, guest OTP | GuestCheckoutOtp, AddressForm, SlotPicker, PaymentMethods, OrderSummary | guest / signed in, **OTP error** ("Enter the 6-digit code"), existing account, Place order disabled until ready |
| PaymentStatus · MPaymentStatus | `/checkout/status?order=` | Result after the gateway | StatusHero, OrderSummary, LabGroupSummary | success, guest order, **payment failed** (retry / change method / COD), payment pending |
| Tracking · MTracking | `/orders/[no]/track` | Medicine delivery track + lab track per centre | DeliveryTimeline, LabTrack, RiderCard, Reorder | out for delivery, report ready / processing, guest order, **loading + could not load** (State box) |
| OrderDetail | `/orders/[no]` | Order detail and invoice | InvoiceTable (cards < 768), LabRows, ReturnRequest | delivered / refund request / guest |
| MOrders | `/account/orders` (mobile) | Orders and lab bookings list | OrderCard, Tabs | **no orders yet** (State box), report download, **Reorder** on delivered medicine orders |
| Prescription · MPrescription | `/upload-prescription` | Upload Rx (camera / gallery / PDF) and follow review status | UploadDropzone, PageThumbs, WhoIsThisFor, ReviewTimeline | form, uploading, pharmacist reviewing, unreadable photo, needs clarification, approved · cart ready, confirmed (state switcher) |
| DoctorRx · MDoctorRx | `/rx/[code]` (SMS link `hc.bd/rx/AB12CD`) | PrimeRx e-prescription → order medicines, book tests | JourneyStrip, RxHeader, RxMedicineRow, SubstituteOffer, RxTestRow + CentrePicker, FollowUpCard | ready, loading, OTP gate (guest), partly out of stock, already ordered, expired 30+ days, order placed (state switcher) |
| LabTests · MLabTests | `/lab-test` | 1,000+ tests: search, A–Z / category, per-centre price, packages | FilterBar / FilterSheet, LocationPicker, CentrePicker, TestRow, PackageCard, Pagination | loading, no tests match, **not available at this centre**, change centre sheet |
| LabTestDetail · MLabTestDetail | `/lab-test/[slug]` | Test / package detail with centre choice | CentrePicker, ServiceType, PatientSelector, AddToCart | not available at centre (muted row), added |
| Services · MDoctors | `/online-doctor-consultation` | Doctor search: Hospital visit / Consult online | ModeTabs, QuickBookBar, SpecialityRow, ProviderRail, DoctorCard, FilterSheet | **no doctors found** (with hint), speciality search no match, **loading + could not load** (State box) |
| DoctorProfile · MDoctorProfile | `/doctor/[slug]` | Profile and booking: chamber → date → slot → patient → **payment** → booked | ChamberSelector, DateStrip, SlotGrid, PatientSelector, GuestCheckoutOtp, PaymentMethodRadio, BookingSummary | slot needed, guest OTP, **payment failed** (first Card attempt in the demo), booked (online / chamber) |
| HomeCall · MHomeCall | `/home-call` | Standalone home visit request (no cart / account) | own header + footer, RequestForm, CoverageList, Confirmation | field errors, request sent |
| Account · MAccount | `/account/[section]` | Account hub (19 menu items) incl. orders, reports, prescriptions, patients, support | AccountMenu, OrderCard, LabReportRow, PrescriptionCard, PatientCard, SupportTicket, ComplaintForm | empty sections, consent off / on, payment due report, ticket open / waiting / resolved, complaint field errors, **loading + could not load** (State box) |
| Wishlist | `/account/wishlist` | Saved products and doctors | ProductCard, DoctorRow | out of stock → Notify me, moved to cart toast, empty |
| Notifications | `/account/notifications` | Orders, reports, prescriptions (PrimeRx SMS equivalent), offers | NotificationRow, FilterTabs | unread / read, mark all read, empty ("You are all caught up") |
| Login · MLogin | `/login` | Phone + OTP sign-in | PhoneField, OtpBoxes, ResendTimer | invalid phone, **OTP error** (short code / wrong code `000000` in the demo), verifying, new user → Signup |
| Signup · MSignup | `/signup` | Complete account profile after first OTP (no Patient ID) | ProfileForm | field errors, Save disabled until name entered |
| MMenu | drawer (no route) | Mobile navigation drawer | MenuList, AccountShortcut | signed in / out |
| About | `/about` | Brand story, network, pharmacist team, PrimeRx | ProviderRail + LocationPicker, StatsRow | — |
| Help | `/help` | Help centre and FAQ | TopicCards, Accordion, ContactCards | — |
| Contact | `/contact` | Contact channels, office, partner centres | ContactCards, ContactForm, ProviderList | form errors, sent |
| Blog · Article | `/blog`, `/blog/[slug]` | Health tips and article | ArticleCard, CategoryTabs, ReviewerByline, RelatedProducts | category filter |
| Policies · Terms · Privacy · Refund · Delivery | `/policies`, `/terms`, `/privacy`, `/refund`, `/delivery-policy` | Legal pages | LegalLayout (TOC + sections) | — (English only) |
| NotFound | 404 | Not found with ways out | EmptyState, SearchBar | — |

## Medicine detail vs Healthcare product detail
Routing rule: the product type decides the page. `product.kind === 'medicine'` → `/medicine/[slug]` (Product / MProduct). Every other kind (device, baby care, personal care, supplement, nutrition…) → `/product/[slug]` (HealthProduct / MHealthProduct). Every ProductCard, rail, search result, wishlist row and cart line uses `productHref(p)`; never hard-code the page.
```ts
type ProductKind = 'medicine' | 'device' | 'personal_care' | 'baby_mom' | 'supplement' | 'nutrition' | 'beauty' | 'home_care' | 'herbal' | 'other';
const productHref = (p: { kind: ProductKind; slug: string }) => p.kind === 'medicine' ? `/medicine/${p.slug}` : `/product/${p.slug}`;

interface Medicine {                       // Product board
  kind: 'medicine'; slug: string; brand: string;          // "Seclo 20 mg"
  generic: { id: string; name: string; strength: string }; // links to /generic/[slug]
  dosageForm: 'tablet' | 'capsule' | 'syrup' | 'suspension' | 'injection' | 'cream' | 'drops' | 'inhaler' | 'other';
  packs: { id: 'unit' | 'strip' | 'box'; label: string; units: number; mrp: number }[];
  manufacturer: { id: string; name: string };
  rxRequired: boolean;                     // Rx badge + "Prescription needed — upload at checkout or our pharmacist calls"
  stock: { status: 'in' | 'low' | 'out'; left?: number };
  discountPct: number;                     // per item; sample 10
  autoRefill: boolean;                     // every 15 / 30 / 60 days
  info: { indications: string; dosage: string; sideEffects: string; precautions: string; interactions: string; pregnancy: string; storage: string };
}
interface HealthProduct {                  // HealthProduct board — NO dosage / indications / side effects / Rx blocks
  kind: Exclude<ProductKind, 'medicine'>; slug: string; brand: { id: string; name: string }; name: string;
  variants: { group: string; options: { id: string; name: string; sub?: string; mrp?: number; stockLeft: number }[] }[]; // "Cuff size", "Pack", "Size"
  discountPct: number;                     // per item. Omron HEM-7120: 12 → ৳ 4,840 (MRP ৳ 5,500)
  description: string; features: string[]; howToUse: string[];
  specs: [label: string, value: string][]; // devices: model, warranty, power, what's in the box
  safety?: string[];
  returnRule: string;                      // "Unopened items within 7 days" (approved Refund policy)
  rating: { average: number; ratings: number; reviews: number };   // "4.6 · 128 ratings · 46 reviews"
}
```
Price rule everywhere: `price = round2(mrp × (100 − discountPct) / 100)`; the badge shows the same `discountPct`. Do not apply a flat 10% to non-medicine items.
Out of stock: Medicine → "Out of stock — notify me" + same-generic alternatives. HealthProduct → the selected variant's stock is 0: variant tile shows "Out of stock", BuyBar is replaced by "Notify me when back" (`aria-pressed`) + note; other variants stay orderable.

## PrimeRx journey and DoctorRx
Story: a doctor at a partner hospital writes the e-prescription in **PrimeRx** → the patient agreed to share with Health Connect → SMS "Your prescription from Dr. X (Hospital) is ready. Order medicines or book tests: hc.bd/rx/AB12CD" → DoctorRx (web or app) → pharmacist check → delivered / test booked. All partner hospitals are treated the same.

**JourneyStrip (5 steps).** 1 Doctor writes in PrimeRx · 2 You get an SMS · 3 Review on web or app · 4 Pharmacist checks · 5 Delivered or test booked. Horizontal on desktop, vertical list on mobile; the current step is primary with `aria-current="step"`, done steps tinted with a tick, future steps muted. Shown on DoctorRx / MDoctorRx (top) and in the StyleGuide; the home page PrimeRx band uses the same five labels.

**States** (DoctorRx state switcher — design only): Ready · Loading (skeleton rows) · OTP gate (guest: "Enter the code we sent to 017••-•••567" — access only for the phone on the prescription) · Partly out of stock (Bizoran low stock, Nexum out → substitute offer) · Already ordered (rows locked, link to the order) · Expired (older than 30 days → "Ask a pharmacist", ordering off) · Order placed.
```ts
interface ERxItem {                         // one prescribed medicine, as written in PrimeRx
  id: string;
  brand: string;                            // "Comet XR 500 mg" (brand the doctor wrote)
  generic: string;                          // "Metformin 500 mg"
  strength: string;                         // "500 mg"
  form: string;                             // "Extended-release tablet"
  instruction: string;                      // text exactly as written: "1+0+1 · After meal"
  perDay: number;                           // parsed from the dose pattern: "1+0+1" → 2
  durationDays: number;                     // 30
  packSize: number;                         // units per strip / box: 10
  productId?: string;                       // matched catalogue item; missing → pharmacist matches
  stock: { status: 'in' | 'low' | 'out'; left?: number };
  substitute?: { productId: string; brand: string; maker: string; mrp: number; sameGeneric: true; sameStrength: true };
  substitution?: { requested: boolean; approvedBy?: string; approvedAt?: string; status: 'not_needed' | 'pending' | 'approved' | 'rejected' };
}
// Quantity: unitsNeeded = perDay × durationDays; packs = ceil(unitsNeeded / packSize)  → "60 tablets = 6 strips of 10".
// Customer may change packs (1 … 3 × packs); copy then says "You chose N strips. The full course needs M strips."
// Low stock: packs capped at stock; "We send it now and the pharmacist arranges the rest within 2 days."
// Out of stock: row unchecked; SubstituteOffer "Same generic, same strength: Sergel 20 mg" — selecting it sets
// substitution.requested = true; a pharmacist approves before packing (status pending → approved / rejected).
interface ERx {
  code: string;                             // "AB12CD" (SMS short link)
  primerxNo: string;                        // "PRX-2611-31207"
  doctor: { id: string; name: string; specialty: string };
  hospital: { providerId: string; branchId?: string; name: string };   // any partner
  patient: { name: string; misPatientId: string };                     // "Abdul Karim · FH-1023459"
  issuedAt: string; validDays: 30;
  diagnosis: string;
  items: ERxItem[];
  tests: { testId: string; name: string; defaultBranchId?: string }[]; // default = prescribing hospital's centre if it has a lab
  followUp?: { afterDays: number; doctorId: string };                  // "Follow-up in 2 weeks — book with Dr. X"
  pdfUrl: string;
  orderedOrderNo?: string;                  // set → "Already ordered" state
}
```
Ordering from DoctorRx needs no prescription upload (already verified). Account → Prescriptions → From doctors cards and the Notifications row ("Your prescription from Dr. … is ready") open DoctorRx.

## Prescription upload review statuses
Upload (Prescription / MPrescription): Camera / Gallery / PDF, several pages (10 MB each), "Who is this for?" (account holder or a family patient), note. After submit the page shows a ReviewTimeline.
```ts
type RxUploadStatus =
  | 'uploading'            // progress per file; Cancel
  | 'reviewing'            // "Pharmacist reviewing · average 15 minutes"
  | 'unreadable'           // photo blurred / cut → "Retake photo" (keeps other pages)
  | 'needs_clarification'  // pharmacist calls the customer; "We will call 01711-234567"
  | 'approved'             // cart ready → "Review your cart"
  | 'confirmed'            // order placed from the prescription
  | 'rejected';            // with reason (Account → Prescriptions → My uploads)
```
Timeline: Uploaded → Pharmacist reviewing → Cart ready / Pharmacist will call → Confirmed. Account → My uploads shows the same record as Pending review (warning) / Verified by pharmacist (tint, "Valid until …") / Rejected (sale tone + reason).

## Doctor booking payment step (DoctorProfile / MDoctorProfile)
Step "6. Payment" after Select patient: radio cards in a 2-column grid. Hospital visit: Pay at hospital (default) · bKash · Nagad · Card. Consult online: bKash (default) · Nagad · Card (online must be paid before the call). Button: "Confirm booking" (pay at hospital) or "Confirm and pay ৳ X". Gateway failure keeps the customer on the booking card with an inline `role="alert"` message ("bKash did not confirm the payment: “Transaction declined by the issuing bank.” No money was taken. Try again or choose another method.") — same copy as PaymentStatus "Payment failed". Booked summary adds a Payment row: "Paid ৳ 800 by bKash · Txn SSL261124A9F3K2" or "Pay ৳ 1,200 at the hospital counter". Online payment holds the slot for 30 minutes.

## SupportTicket (Account → Help & support)
Tabs: My tickets (filter Open / Closed) · Raise a complaint. SLA copy: "We reply within 24 hours". Mobile: stacked cards.
```ts
interface SupportTicket {
  id: string;                               // "TK-261123-027"
  orderNo?: string;                         // "HC-261118-0432"
  reason: 'wrong_item' | 'damaged' | 'missing_item' | 'expired' | 'late_delivery' | 'rider_behaviour' | 'payment_refund' | 'other';
  subject: string;
  description: string;                      // min 5 characters
  photos: string[];                         // optional, JPG/PNG
  contactBy: 'call' | 'whatsapp' | 'sms';
  status: 'open' | 'waiting_for_customer' | 'resolved' | 'closed';
  updatedAt: string;
  lastMessage: string;                      // shown on the card
  messages: { from: 'customer' | 'support'; text: string; at: string }[];
}
```
Status pill: Open = warning · Waiting for you = info · Resolved = tint · Closed = neutral. Card: subject 15/700, "Order … · Reason" muted, last message, updated date, one action ("View and reply" / "Reply now" / "View"). Complaint form: order picker*, reason chips*, photo (optional), description*, contact preference; errors inline with `role="alert"`; success toast "Complaint sent. Ticket TK-… · we reply within 24 hours." and the new ticket appears first in Open.

## Developer state boxes and audit notes (24 Nov 2026)
- Dashed "State: …" boxes (`data-dev-state`) were added for: Loading + could not load (Category, MCategory, Services, MDoctors, Account, MAccount, Tracking, MTracking, Product, MProduct, HealthProduct, MHealthProduct) and Item went out of stock (Cart, MCart). Build them as real states; never ship the dashed box.
- Muted text token is now `#636F68` (was `#66726B`) so muted text passes 4.5:1 on tint `#EEF4EF` (4.7:1) and well `#F0F1EC` (4.6:1). Disabled buttons keep `#D6E2D8` / muted (inactive controls are exempt from contrast rules).
- Touch targets: plain text links get a ≥ 44 px hit area on mobile (padding + equal negative margin in the boards' `a11y-touch` CSS block, layout-neutral). Card title links (product, doctor, test names) are secondary to the card's 44+ px image link / button; in production give the title link the same 44 px hit area (e.g. a positioned `::after` over the card row) or make the whole card one link.
- HCWEB10: 10% of items + tests (delivery and collection fees excluded), max ৳ 200, min. order ৳ 500 — same rule in Cart, MCart, Checkout, MCheckout.
- Free delivery minimum is `settings.freeDeliveryMin` (sample ৳ 999); only the cart shows "Add ৳ X more for free delivery".

## Open questions for the business
1. **HCWEB10 scope**: should the 10% apply to lab tests as well as products (the design does both, fees excluded)? Is it one use per phone number?
2. **Free delivery minimum**: confirm the value (sample ৳ 999) and whether it also applies outside Dhaka.
3. **Office address**: footers use "House 45, Road 1, Block E, Banasree, Rampura, Dhaka 1219". Confirm this is the registered office. It must not be the Farazy Bhaban 1 address, because Farazy is not to be highlighted.
4. **Outside-Dhaka delivery promise**: the site says "2–4 days" everywhere. Confirm this with the courier SLA.
5. **Doctor payments**: may chamber visits be paid at the hospital, and is there a no-show or cancellation fee? Is 30 minutes the right slot hold for online payment?
6. **Medicine substitution**: when a prescribed brand is out of stock, does the pharmacist approve the same-generic switch alone, or must the customer also confirm by call? Is there a maximum price difference?
7. **PrimeRx rules**: is 30 days the right ordering validity? Can a prescription be ordered more than once (refills)? Which medicines (controlled drugs, antibiotics) need an extra check?
8. **Device returns**: "Unopened within 7 days" vs faulty-on-arrival devices. Who handles warranty claims: Health Connect or the distributor?
9. **Back-in-stock alerts**: is SMS acceptable, how often, and should the restock estimate be shown ("usually 5–7 days")?
10. **Reviews**: verified purchases only? Who moderates?
11. **Muted colour token**: approve the change from #66726B to #636F68 for accessibility. It is visually the same, but the token changed.
12. **Bangla**: the site is English only. Terms and Privacy still contain an unused Bangla version in their logic. Keep it for a later Bangla release, or remove it?
13. **Partner data**: confirm addresses, phone numbers and opening hours for Insania Hospital and Modern Hospital (Moulvibazar). Current values are samples.
14. **Online doctors abroad**: confirm the fee currency (৳ only?), the payment gateway for foreign doctors' payouts, and the video-call provider.
15. **Lab reports**: can a report be partial (some tests ready)? What does the "Payment due" lock cover for walk-in patients?
16. **Hospital MIS / PrimeRx API**: how consent (`shareHospitalRecords`) is passed, whether matching uses phone, Patient ID or both, and when a `misPatientId` is issued.
17. **Home collection fee**: will the ৳ 100 fee differ by centre or provider once more partners join?
18. **Branch phones**: phone numbers for Farazy Bhaban 1 and 2. Chamber hours currently use sample values.

## Round 6 — Arogga order flow (1 Dec 2026): separate Store and Lab orders, popups, gaps filled
Reviewed on arogga.com (desktop 1440 and phone 390, signed in, stopped before "Place order"). Built on Main, Store and MHome (generator `hcgen`: `shop.logic.js`, `gen.js` MODALS, `page.css` r6).

**Arogga behaviour we now follow**
- Store and Lab are **two separate orders**. The cart drawer has Store / Lab tabs; each tab has its own Checkout button. Checkout opens as a **popup** over the page (full-screen sheet below 768 px), not a separate page.
- Store checkout only uses **selected** lines (checkboxes, Select all). Checkout is disabled with "Select at least one item" when nothing is selected.
- Lab: **one diagnostic centre per lab order**. "Book test" opens a popup: test summary, patients stepper (1–5), current centre first, other centres with their own price, Add to cart. Changing the centre moves every test in the lab cart (the popup says so).
- Lab cart: centre header with Change (popup with totals per centre), per-test patients selector (popup, 1–5), delete, Add more tests, Sample collection address.
- Lab checkout: collection address + note (120 chars), date (7 days) and time slots, printed report toggle (+৳ 100), coupon, payment, summary (MRP, test discount, home collection ৳ 100, printed report, coupon), agreement, Place order.
- Store checkout: delivery address + note, delivery method (Regular / Express), coupon, payment (COD, bKash, Nagad, Card), monthly auto refill, summary with item list, agreement, Place order.
- Mobile: header cart and bottom-nav Cart open the same drawer full screen (no page change).

**Gaps on Arogga that the design fills**
1. **Who is the patient** (account ≠ patient): lab checkout asks who each patient is (family chips + Add a family member); store checkout asks "Medicine is for" when Rx items are selected.
2. **Prescription at checkout**: Upload a photo now / Use a saved prescription / Pharmacist calls me. Place order is blocked only if "Upload" is chosen without a file.
3. **Centres that cannot serve the order are disabled with the reason** ("No home collection at your address yet", "This test is not offered here", "Other tests in your cart are not offered here"). Arogga lists every lab.
4. **Fasting**: tests that need fasting show a warning in Book test, the lab cart and checkout; morning slots are tagged "Best for fasting". Full slots are shown struck through with "Full".
5. **Express delivery** is disabled with the reason when the address is outside Dhaka city (Arogga only says "Not available").
6. **Coupon errors are specific** (invalid code / "Add ৳ X more to use HCWEB10"); success shows the saving and a Remove link.
7. **Success screen** with order ID, what/when, payable, next step (fasting or pharmacist call) and Track order. If the other cart still has items it offers "Check out lab tests" / "Check out store items".
8. **Correct active tab**: Arogga keeps "Lab" highlighted on the medicine page; our tabs follow the page.
9. **Address choice is remembered** and shown in both cart tabs (Change opens the checkout popup with the address list).

**API notes**
- `POST /cart/lab { testId, centreId, patients }` — if `centreId` differs from the lab cart's centre, move all lab lines (reject with the list of tests not offered there).
- `GET /lab/tests/{id}/centres?addressId=` → `[{ centreId, mrp, price, canCollect, reason }]`.
- `GET /lab/slots?centreId&date` → `[{ label, full, fastingFriendly }]`.
- `POST /orders/store { lineIds[], addressId, note, rx: { mode: upload|saved|call, fileId?, prescriptionId? }, patientId?, speed, coupon?, payment, autoRefill }`.
- `POST /orders/lab { centreId, addressId, note, date, slot, patients: [{ slot, patientId }], printedReport, coupon?, payment }`.
- Fees from settings: `freeDeliveryMin` (৳ 999), regular ৳ 60 Dhaka / ৳ 120 outside, express ৳ 100 (Dhaka only), home collection ৳ 100, printed report ৳ 100, lab offer 10%.

**Still on the old flow (next step if approved):** Cart, Checkout, MCart, MCheckout pages and the Product / HealthProduct / LabTests / LabTestDetail boards still link to the old combined cart page. Point them to the drawer + popups when those pages are restyled.

## Round 7 — Lab tests and Doctor pages, design-state boxes removed (1 Dec 2026)
- **Dashed "State: …" boxes removed from every board** (29 boxes in 26 boards: loading/could not load, out of stock, guest order, payment failed/pending, empty orders, upload errors, designer state switchers). They are kept for developers in `handoff/dev-states.html`. Build them as real states; they never show on the live page.
- **Lab tests page** (LabTests, MLabTests — now generated by `hcgen`, Arogga lab home): section links · hero · trust row · "You can also order by" WhatsApp / Call / Upload prescription · Most booked tests (rail) · Browse by centre (every centre the same card; "Home collection at your address" vs "Hospital visit only") · Health packages (rail) · Browse by health concern (8 tiles) · Checkups by vital organ (6 tiles) · Recommended for women / men (rails) · All tests and packages with concern + centre filters and sort · How it works · FAQ.
- **Lab card** (Arogga): image, name, "Includes N tests", centre initials (+N), price + MRP, report time, booked count, Book test → Book test popup (Round 6). In cart → "In cart" (opens the popup to change).
- New sample data: 11 single tests + 8 packages with per-centre prices (`TESTS` in `shop.logic.js`; API: `GET /lab/tests?concern&centreId&sort`).
- **Doctor page** (Services, MDoctors, Arogga doctor home): hero with 4 promises · two options: **Instant consultation** (general doctor, ৳ 300, shows doctors online + average wait) and **Book a specialist** · specialties grid · doctor list with specialty chips and Video / Hospital visit / Abroad filter · doctor at home + prescription banners · how instant consultation works · "Are you a doctor? Join" · FAQ.
- **Instant consultation popup** (Arogga steps, gaps filled): patient chips (+ add family member) · reason chips + description (required: a reason or a few words) · attach old report · online payment (bKash / Nagad / card) · emergency warning · Pay and consult → queue screen (queue number, wait, booking ID, waiting room).
- **Book appointment popup** (Arogga shows "Coming soon"; we built it): doctor header · Video call or Hospital visit (with hospital choice when the doctor has several chambers) · dates from the doctor’s days · time slots (booked ones struck through) · patient · reason · payment (hospital visit can be paid at the hospital) · Confirm → serial number / booking ID with where and when.
- API: `GET /doctors?specialty&mode`, `GET /doctors/{id}/slots?mode&chamberId&date`, `POST /consult/instant { patientId, reasons[], note, fileId?, payment }` → `{ queueNo, waitMin }`, `POST /appointments { doctorId, mode, chamberId?, date, slot, patientId, note, payment }` → `{ serial | bookingId }`.
- Cart drawer, Book test, Change centre and checkout popups work on Home, Store, Lab and Doctor pages (desktop and phone).
- Still old: Product, HealthProduct, LabTestDetail, DoctorProfile and the full Cart / Checkout pages use the earlier layout and cart page.

## Round 8 — Expert panel review and fixes (1 Dec 2026)
Five reviewers checked the boards at 1440 and 390 px: a senior developer, a hospital owner, a UI/UX consultant, a pharmacist (operations) and a customer who orders for elderly parents.

**Fixed in the boards**
- Book test popup showed program code instead of "Includes N tests" (duplicate key). Fixed on all 7 generated boards.
- Lab prices: card shows **"from ৳ X"** using only centres that can collect at the customer's address. The Book test popup preselects the **lowest-priced centre near the address** (the cart's centre if the cart already has tests). Cards say "Available at N centres" instead of centre codes.
- Lab checkout asks **"Who is each test for?"** (one person per test and per patient). An address outside the collection area (Jamalpur) **blocks the order** with a clear message and the hotline.
- **Printed report is opt-in** (off by default). **Agreement boxes start unticked** in all checkouts and doctor popups.
- **Rx compliance**: no Rx option preselected. The options are Upload / Use a saved prescription (shows the patient, doctor, date and Verified) / Send it later (the pharmacist calls the shown number). Rx orders end on "Order received: waiting for prescription check", with the full-refund rule. Product FAQ: "No. Seclo is a prescription medicine… we pack it only after our pharmacist has checked a valid prescription." The "skip it" wording is gone.
- **Returns**: medicine returns only if wrong, damaged or expired, within 7 days. The badge now reads "Wrong or damaged? Replaced free within 7 days". Auto refill on Rx medicine: "Each refill needs a valid prescription".
- **One cart count**: lines in Store + Lab, the same in the header badge, the drawer title, the toast and the bottom nav. The bottom-nav Cart opens the drawer on drawer boards.
- Drawer lines show **line totals** (৳108.00 for 2 strips), and the footer shows delivery fees upfront. The drawer closes when checkout opens. After a store order, the drawer switches to the Lab tab if tests remain. The empty states have a Browse button.
- Delivery strings: Regular "Dhaka 12–48 hours · free over ৳999", "Outside Dhaka 2–4 days", Express "Dhaka only, 2–6 hours if ordered before 6 PM". The free threshold is ৳999 everywhere. "(sample)" labels removed.
- **Store totals use 2 decimals** everywhere (৳178.80, saved ৳13.20).
- **Neutrality**: patient IDs are HC-…, not FH-…. "(Main branch)" removed. Doctors are listed mixed across centres. Chambers show area and district.
- Doctor cards show the BMDC number. The appointment popup has visit type (New / Follow-up / Report showing, with fees) and a **serial number** for hospital visits. Instant consult shows which number gets the video call, says the doctor's name and BMDC appear before the call, and gives a 15-minute no-doctor refund. A red **Emergency (999)** strip sits on the Doctor page. Specialty icons are now unique.
- Same patient data everywhere: Amena Begum is "Mother" on every board. Omenix is a Strip of 10 at ৳50 MRP, as in the catalogue.
- Phone: wider lab cards, shorter home hero.

**For engineering (not visible in boards)**
- **Lab data model (replaces the older "lab group per branch" text above):** `LabCart { centreId, lines: [{ testId, patientIds[] }] }`. One centre per order. Moving centre is rejected if any test is not offered there. `POST /orders/lab { centreId, addressId, date, slot, lines[], printedReport, coupon?, payment }`.
- **Payments**: bKash, Nagad and card return `{ paymentIntentId, redirectUrl }`. Add pending and failed states (see `handoff/dev-states.html`). The consult queue number and the appointment serial are assigned only after the payment webhook.
- **Modal primitive**: move focus into the dialog on open, trap Tab, close on Escape at document level, and return focus to the trigger. The cart drawer is `role="dialog" aria-modal="true"` below 1280 px and a non-modal rail at 1280 px and wider.
- `POST /appointments` adds `visitType: new | follow_up | report`. Doctor and chamber data comes from one source (`GET /doctors/{id}`) for Services and DoctorProfile.
- Antibiotic and cold-chain flags per SKU. Antibiotics need an uploaded or verified prescription (no "send later"). Cold-chain items are Dhaka only and non-returnable.
- Retire the separate Cart, MCart, Checkout and MCheckout pages, or redirect them to the drawer and popups. Product, HealthProduct, LabTestDetail and DoctorProfile headers should open the drawer.

**Must do before launch**
- Replace the medicine pack photos: they carry a "MedEx" watermark. Use the company's own pack shots or manufacturer images with permission.
- Use real Bangladeshi photos for doctors, patients and centres. The current lifestyle photos are Unsplash placeholders (see `assets/photo/CREDITS.txt`).
- Show only real booking counts ("Booked N times"), or remove them.

## Round 9 — Sign in, Healthcare menu, strip picker, cart on every page (1 Dec 2026)
- **Sign in / register (Arogga)**: one flow in a popup from the header Account button (and on Login, Signup, MLogin and MSignup):
  - mobile number (+88) and an optional referral code → 6-digit SMS code (Change number, Resend) → a name step for new numbers (optional email) → Welcome.
  - "Continue with Google". The terms are agreed by continuing, so there is no pre-ticked box.
  - Rule: one mobile number = one account; family members live inside it.
  - API: `POST /auth/otp { phone, referral? }`, `POST /auth/verify { phone, code }` → `{ isNew, token }`, `POST /auth/profile { name, email? }`.
- **Category bar**: Home · Medicine ▾ · **Healthcare ▾** · Best sellers · Flash sale · Brands · Upload prescription. The Healthcare mega menu holds every non-medicine category, each with its subcategories:
  - Medical devices; Beauty and skin care; Sexual wellness; Baby and mom
  - Personal care; Vitamins and supplements; Food and nutrition
  - Herbal and homeopathy; First aid and home care; Pet care
- **Medicine detail (Product, MProduct)**: the +/- stepper is replaced by an Arogga-style **Qty picker by strip**, e.g. "10 Capsules (1 Strip)" … "100 Capsules (10 Strips)", or by box ("1 Box (100 Capsules)"). It uses neutral colours.
- **Cart on every page (Amazon)**: all boards now carry the same cart drawer, checkout, Book test and sign-in popups, injected from the generator (`hcgen/out`, `inject10.js`).
  - The header cart and the bottom-nav Cart open the drawer instead of a page.
  - At ≥ 1280 px it is a rail on the right and the page moves left. Below 1280 px it is an overlay or full-screen sheet.
  - "Add to cart" on Product and HealthProduct adds the item to the shared cart and opens the rail.
  - One cart count on every board (`shopCount`).
- **Footer**: drug licence removed. The footer shows "Trade licence TRAD/DSCC/033977/2023 · Copyright CRA-30609".
- **Emergency**: doctor pages show "Emergency? Call our 24/7 ambulance" with a **Call ambulance · 09606-990000** button. 999 is no longer shown. Confirm the dedicated ambulance number before launch.
- Fixed:
  - "Join Health Connect" button text alignment.
  - "Show all 22 doctors" is now centred, with its text aligned.
  - Quantity picker fits at 360 px.

## Round 11 (1 Dec 2026): follow Arogga fully

- **Add to cart (every product card, search row, alternative brand, product page):** "Add" opens the Arogga "Select quantity" list. Medicine is listed by strip ("20 Capsules (2 Strips)"). Other products are listed by piece or pack ("2 × 50 ml tube"). After adding, the button turns solid green and shows the chosen quantity. Tapping it reopens the list, which also has "Remove from cart". The old +/- stepper is gone.
- **Cart drawer:** each line has a "Qty: N ▾" button that opens the same list. There is no per-item patient selection; the "Select all" checkbox at the top is the only selection. There is one "Upload prescription" box. The address row uses the app pattern: a green pin circle, the title, one line of address and "Change ›". "You may also like" and the flash-sale box were removed.
- **Checkout popup:**
  - Address card with the app pin icon.
  - One note field (Arogga "Write additional information").
  - One prescription upload box, the same file as in the cart. An order with Rx items cannot be placed until it is uploaded.
  - Payment has two options only: Online Payment and Cash On Delivery.
  - "Medicine is for" chips were removed.
- **Product page (Product, HealthProduct, MProduct, MHealthProduct):** now generated from ONE template (hcgen/prod.logic.js + prodMain in labdoc.part.js) for medicine and other products.
  - Left: image card, then the overview card.
  - Right: an info card containing:
    - Views and share
    - Name and form
    - Manufacturer or brand, generic or maker, and stock
    - Pack line, price and the Add to cart / quantity button
    - Rx note
    - About this item
    - Alternative brands (medicine) or Similar products
  - Below: a "Customers also bought" shelf.
- **Store:** the left filter panel (price, prescription, discount) was removed. Medicine shows 6 cards a row under the health-need tiles.
- **Search (Search.dc.html):** generated with:
  - Arogga tabs: Store (n), Lab (n), Doctor (n)
  - Sort menu
  - List / grid view
  - List rows with image, name, pack, maker, price, MRP, % OFF, Rx, 24h and Add
  - No side filters
- **Figma:** new parts use flex and grid only (no absolute layout except popovers and badges), so they convert to auto layout.
