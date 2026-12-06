# Health Connect web: Product Requirements (PRD)

Version 1.0 · Audience: developers and tech lead · Companion docs: [developer-guide.md](developer-guide.md) (tokens, components, stack, routes, API) and [ERD.md](ERD.md) (data model).

## 1. Overview and goals

Health Connect is a Bangladesh online pharmacy and health marketplace: medicine and health products (Phase 1), plus lab tests and doctor consultation (Phase 2). This PRD turns the design boards (`*.dc.html`, `M*` = phone) into buildable requirements.

| # | Goal | Measure |
|---|---|---|
| G1 | Customers find and buy medicine and health products fast | Search-to-cart under 60 s; checkout conversion tracked |
| G2 | Prescription (Rx) medicine is sold safely | 100% of Rx orders verified by a pharmacist before packing |
| G3 | One account manages a whole family's care | Patients (family members) selectable at checkout, Rx upload, lab booking |
| G4 | Fair, provider-neutral marketplace | No lab or hospital featured, pre-selected or ranked by payment |
| G5 | Works well on low-end phones | Pages usable at 360 px; LCP under 2.5 s on 4G |

## 2. Personas

| Persona | Need | Key screens |
|---|---|---|
| Family caregiver (30-50) | Reorder chronic medicine for parents; upload Rx; track delivery | Prescription, Cart, Checkout, Orders, Account (Patients) |
| Young professional (20-35) | Quick buys of healthcare, beauty, supplements; coupons | Main, Category, HealthProduct, Offers, Cart |
| Patient needing a test (Phase 2) | Compare lab tests and partners neutrally; home sample collection | LabTests, LabTestDetail, LabCategory |
| Patient seeking a doctor (Phase 2) | Find specialist, book video/home call, receive digital Rx | Services, DoctorProfile, HomeCall, DoctorRx |
| Pharmacist / ops (back office) | Verify Rx, pack, dispatch, update tracking | Admin (not in boards; API only in Phase 1) |

## 3. Scope

| Phase | In scope | Out of scope |
|---|---|---|
| **Phase 1** | Home, Store, 12 category homes, product pages (medicine + other), generic and brand pages, search (Store tab), offers, cart (drawer + page), checkout, payment status, tracking, orders, order detail, account and patients, addresses, prescriptions upload, wishlist, notifications, login/signup (OTP), blog, policy pages, 404 | Lab, doctor, admin UI, native apps |
| **Phase 2** (later revision) | Lab tests (listing, category, detail, lab cart, booking per patient), doctors (listing, profile, slots, consultation, home call, digital Rx), Search Lab/Doctor tabs | — |

Phase 2 boards are designed and modelled in the ERD so the schema does not need breaking changes later. Phase 1 must hide or show "Coming soon" for Lab and Doctor entry points (decision: see Open questions).

## 4. Page inventory

| Board (desktop / phone) | Route | Purpose | Key components | Phase |
|---|---|---|---|---|
| Main / MHome | `/` | Home: tabs, search, banners, shelves | Header, tab row, search, banner carousel, product shelf, category tiles | 1 |
| Store / MHome (Store tab) | `/store` | Store home across 12 departments | Department tiles, shelves, brands | 1 |
| Category / MCategory | `/category/[slug]` | Category home (no sidebar/filters) | Banners, shelves, brands, tiles, chips, grid, about, FAQ | 1 |
| Product / MProduct | `/product/[id]/[slug]` | Medicine detail | Pack selector (unit/strip/box), per-unit price, Rx badge, generic link, alternatives | 1 |
| HealthProduct / MHealthProduct | `/product/[id]/[slug]` | Non-medicine detail | Gallery, variants, reviews, Notify me | 1 |
| GenericDetail | `/generic/[slug]` | Generic info + brands list | Indications, dosage, brand list | 1 |
| Brand | `/brand/[slug]` | Brand / manufacturer catalogue | Grid, sort | 1 |
| Offers | `/offers` | Coupons and deals | Coupon card, copy code | 1 |
| Search | `/search?q=&tab=` | Results by tab (Store; Lab/Doctor Phase 2) | Tabs, result grid, empty state | 1 |
| Cart / MCart | `/cart` + drawer | Review cart; Store and Lab tabs | Cart drawer/right rail, qty stepper, coupon field, summary | 1 |
| Checkout / MCheckout | `/checkout` | Address, patient, Rx, payment | Address picker, patient picker, Rx upload, payment methods | 1 |
| PaymentStatus / MPaymentStatus | `/payment/[orderId]` | Success / failure / pending | Status card, retry | 1 |
| Tracking / MTracking | `/track/[id]` | Shipment timeline | Stepper timeline | 1 |
| Orders / MOrders, OrderDetail | `/account/orders`, `/orders/[id]` | Order history and detail | Order card, reorder, invoice | 1 |
| Account / MAccount / MMenu | `/account/[section]` | Profile, patients, addresses, prescriptions | Side nav (account only), patient cards | 1 |
| Prescription / MPrescription | `/upload-prescription` | Upload Rx for a patient | Uploader, patient picker, notes | 1 |
| Wishlist | `/wishlist` | Saved products | Product grid | 1 |
| Notifications | `/notifications` | Order, Rx, offer alerts | List, read/unread | 1 |
| Login / Signup (+ M) | `/login`, `/signup` | Phone OTP auth | OTP input | 1 |
| Blog / Article | `/blog`, `/blog/[slug]` | Health content (SEO) | Article card | 1 |
| About, Help, Contact, Delivery, Policies, Privacy, Refund, Terms | same names | Static pages | Footer | 1 |
| NotFound | `*` | 404 | Search, home link | 1 |
| LabTests / MLabTests | `/lab-test` | Test & package listing (filters allowed) | Filters, test card, partner list (neutral) | 2 |
| LabCategory / MLabCategory | `/lab-test/category/[slug]` | Tests by health concern | Grid, filters | 2 |
| LabTestDetail / MLabTestDetail | `/lab-test/[id]/[slug]` | Test detail, partner prices | Partner price table (neutral sort), add to lab cart | 2 |
| Services / MDoctors | `/doctors` | Doctor listing | Specialty chips, doctor card | 2 |
| DoctorProfile / MDoctorProfile | `/doctors/[id]` | Profile and slots | Slot picker, fee | 2 |
| HomeCall / MHomeCall | `/home-call` | Doctor home visit request | Form, patient picker | 2 |
| DoctorRx / MDoctorRx | `/account/prescriptions/[id]` | Digital Rx view | Rx document, order medicines | 2 |
| StyleGuide | — | Tokens reference (not a route) | — | — |

## 5. Functional requirements

Priority: **M** = must, **S** = should. Acceptance criteria (AC) are testable.

### 5.1 Navigation and home (NAV)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-001 | Global header: logo, location selector, search, account, cart with count | M | Cart count is a red #E3262B badge; updates without reload on add/remove |
| FR-002 | Home tabs (Store, Lab, Doctor) on their own header row | M | Tabs on a separate row under the main header; Lab/Doctor follow Phase 1 decision |
| FR-003 | Location-first: user sets delivery area before seeing availability/ETA | M | First visit prompts area; choice persists in account or local storage |
| FR-004 | Home banners, category tiles, product shelves from CMS (`Banner`, `CategoryHomeSection`) | M | Content editable without deploy; empty sections hidden |
| FR-005 | Footer with hotline, email, trade licence, copyright, policy links | M | Shows 09606-990000, support@healthconnectbd.com, TRAD/DSCC/033977/2023 · Copyright CRA-30609; no drug licence number |

### 5.2 Catalogue (CAT)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-010 | 12 category homes: Medicine, Healthcare, Beauty, Sexual wellness, Baby & mom care, Herbal, Home care, Supplement, Food & nutrition, Pet care, Veterinary, Homeopathy | M | Each slug renders category-home layout; **no sidebar and no filters** |
| FR-011 | Category-home sections in order from CMS: banners, shelves, brands, tiles, chips, grid, about, FAQ | M | Section type drives component; order editable |
| FR-012 | Product card: image, name, pack, price, MRP strike, discount %, add button, Rx badge | M | Discount shown only if MRP > price; Rx badge dark red |
| FR-013 | Medicine detail: pack size selector (unit / strip / box) with per-unit price | M | Switching pack updates price, per-unit price and cart qty unit |
| FR-014 | Generic page lists all brands of the generic, sorted by price | S | Link from medicine detail works both ways |
| FR-015 | Brand and manufacturer pages list products | S | Paginated grid, sort by price/name |
| FR-016 | Out-of-stock product shows "Notify me" instead of Add | M | Creates `StockNotification`; user notified on restock once |
| FR-017 | Reviews and ratings by verified buyers only | M | Write review only if user has a delivered order with that product; optional photos |
| FR-018 | Wishlist add/remove from card and detail | S | Heart toggles; requires login (prompt if guest) |
| FR-019 | Alternatives / same-generic suggestions on medicine detail | S | Shows up to 6 products with same generic + strength |

### 5.3 Search (SRCH)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-020 | Typeahead search over product name, generic, brand | M | Suggestions within 300 ms after 2 chars; keyboard navigable |
| FR-021 | Results page with tabs Store / Lab / Doctor | M | Store live in Phase 1; tab kept in URL `tab=` |
| FR-022 | Empty and misspelling states | S | "No results" with suggestions and Rx upload CTA |

### 5.4 Cart (CART)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-030 | Header cart opens drawer (desktop right rail, phone full sheet); `/cart` page also exists | M | Drawer opens on add; closes with Esc and backdrop |
| FR-031 | Separate Store and Lab carts as tabs | M | One active cart per account per type; Lab tab Phase 2 |
| FR-032 | Quantity stepper by selected pack (unit/strip/box) | M | Qty counts shown in red #E3262B; limits enforced from inventory and max-per-order |
| FR-033 | Guest cart merges into account cart on login | M | No line lost; same variant quantities summed up to max |
| FR-034 | Coupon apply/remove with validation messages | M | HCWEB10 gives 10% off, capped ৳200, first web order only |
| FR-035 | Order summary: subtotal, discount, coupon, delivery fee, total | M | Totals match server calculation to the paisa |
| FR-036 | Rx items flagged in cart with "Prescription needed at checkout" | M | Flag visible per line |

### 5.5 Checkout and payment (CHK)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-040 | Select or add delivery address | M | Address validated (area, phone format) |
| FR-041 | Select patient for the order (default: account holder) | M | Patient list from account; add new patient inline |
| FR-042 | Rx gating: if any Rx item, attach existing or upload new prescription | M | Checkout allowed; order status `awaiting_rx_verification` until pharmacist approves; packing blocked until then |
| FR-043 | Payment methods: Cash on delivery, cards, mobile wallets via gateway | M | Gateway redirect returns to `/payment/[orderId]` |
| FR-044 | Payment status page: success, failed (retry), pending | M | Retry reuses the same order; no duplicate order |
| FR-045 | Price snapshot at order time | M | OrderItem stores unit price, MRP, discount; later price changes do not alter orders |

### 5.6 Orders and tracking (ORD)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-050 | Order list with status, date, total; filter by status | M | Paginated, newest first |
| FR-051 | Order detail: items, patient, address, payment, Rx status, invoice | M | Invoice downloadable as PDF |
| FR-052 | Tracking timeline: placed, Rx verified, packed, shipped, out for delivery, delivered | M | Each step has timestamp; public link `/track/[id]` needs order id + phone |
| FR-053 | Cancel before packing; reorder | S | Cancel disabled after `packed`; reorder adds available items to cart |
| FR-054 | Refund status for cancelled/returned paid orders | S | Matches refund policy page |

### 5.7 Account and patients (ACC)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-060 | Phone + OTP signup/login; optional email | M | OTP 6 digits, 5 min expiry, rate-limited |
| FR-061 | Account ≠ Patient: one account manages many patients (self, family) | M | CRUD patients: name, relation, DOB, gender; at least one "self" patient |
| FR-062 | Address book with default address | M | One default per account |
| FR-063 | Notification centre (order, Rx, stock, offers) with read state | S | Unread count in header menu |
| FR-064 | Account side nav (sections) on account pages only | M | No sidebar on shop pages |

### 5.8 Prescriptions (RX)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-070 | Upload Rx (JPG/PNG/PDF, max 5 files, 10 MB each) for a selected patient | M | Belongs to patient, not only to account |
| FR-071 | Pharmacist verification status: pending, approved, rejected (reason) | M | User notified on change |
| FR-072 | "Order from prescription": pharmacy builds cart from uploaded Rx | S | Rx lines map to products; user confirms |
| FR-073 | Prescription library per patient, reusable for later orders | M | Valid-until date respected |

### 5.9 Content and offers (CMS)

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-080 | Offers page listing active coupons and deals | M | Expired coupons hidden |
| FR-081 | Blog list and article pages | S | Article has meta tags and structured data |
| FR-082 | Static pages (About, Help, Contact, Delivery, Policies, Privacy, Refund, Terms) | M | Content editable via CMS or markdown |

### 5.10 Lab tests (LAB) · Phase 2

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-100 | Lab test and package listing with filters (concern, sample type, price, home collection) | M | Filters allowed here only |
| FR-101 | Test detail shows all partner prices; partners sorted neutrally | M | Default sort by price then name; no "featured", "recommended" or pre-selected lab |
| FR-102 | Lab cart separate from Store cart | M | Mixed checkout not allowed in one order |
| FR-103 | Booking per patient(s): select patients, slot, home collection or visit | M | A booking line belongs to a patient; reports attached per patient |
| FR-104 | Report download in account | M | Available only to the account that owns the patient |

### 5.11 Doctors (DOC) · Phase 2

| ID | Requirement | P | Acceptance criteria |
|---|---|---|---|
| FR-110 | Doctor listing by specialty; neutral order (no paid placement) | M | Sort by availability, then name |
| FR-111 | Doctor profile with fee, qualifications, slots | M | Booked slot cannot be double-booked |
| FR-112 | Consultation booking (video/home call) for a patient | M | Payment before confirmation |
| FR-113 | Digital prescription (DoctorRx) saved to the patient; "order medicines" from it | M | Creates a verified Rx usable at checkout |

**Total: 57 functional requirements** (Phase 1: 48, Phase 2: 9).

## 6. Business rules

| ID | Rule |
|---|---|
| BR-01 | **Provider-neutral**: no lab, hospital or doctor is highlighted, featured, badged or pre-selected; partner lists use neutral sort (price, then name). |
| BR-02 | **English only** UI copy. |
| BR-03 | **Colour**: brand red #E3262B only for cart count, logo and quantity counts; primary green #2E7D55 for actions and accents. Rx badge dark red is the only warning exception. |
| BR-04 | **Account ≠ Patient**: an account manages many patients; prescriptions, lab bookings and consultations belong to a patient. |
| BR-05 | **Pack selling**: medicine sold by unit, strip or box; show per-unit price; cart quantities are in the chosen pack. |
| BR-06 | **Rx gating**: Rx medicines need a prescription; checkout is allowed, pharmacist verifies before packing; rejected Rx removes Rx lines or cancels with refund. |
| BR-07 | **Out of stock** shows "Notify me". |
| BR-08 | **Reviews** only from verified buyers (delivered order). |
| BR-09 | **Coupon HCWEB10**: 10% off, max ৳200, first web order per account. |
| BR-10 | **No sidebar/filters** on shop category pages; lab listing may have filters. |
| BR-11 | **Carts**: header cart + drawer/right rail; separate Store and Lab carts. |
| BR-12 | **Contacts**: hotline 09606-990000 (also 24/7 ambulance line); never show 999. Email support@healthconnectbd.com. |
| BR-13 | **Footer legal**: Trade licence TRAD/DSCC/033977/2023 · Copyright CRA-30609. No drug licence number shown. |
| BR-14 | **Placeholders**: product names and photos in boards come from a reference marketplace and must be replaced before launch (see developer-guide §6). |
| BR-15 | Currency BDT (৳), prices stored as integer paisa or decimal(12,2). |

## 7. Non-functional requirements

| Area | Requirement |
|---|---|
| Responsive | Breakpoints 360, 768, 1024, 1440 px; no horizontal scroll at 360; phone boards (`M*`) are the reference below 768 |
| Accessibility | WCAG 2.2 AA contrast; touch targets ≥ 44×44 px; visible focus; labelled form fields; drawer is a focus-trapped dialog; alt text on product images |
| Performance | LCP < 2.5 s, INP < 200 ms, CLS < 0.1 on mid-range Android 4G; images WebP/AVIF, lazy-loaded below fold; JS budget < 200 KB gz per route |
| SEO | SSR/SSG for home, category, product, generic, brand, blog; canonical URLs `/product/[id]/[slug]`; Product, Breadcrumb, FAQ, Article JSON-LD; sitemap.xml; Rx products indexable but no "buy without prescription" copy |
| Security & privacy | Prescriptions and reports in private storage, signed URLs (≤ 15 min); OTP rate-limit; PII encrypted at rest; role-based admin (pharmacist, ops) |
| Reliability | Idempotent order creation and payment webhooks; stock reserved at order placement |
| Localisation | English copy; BDT currency formatting; Asia/Dhaka timezone |

## 8. Analytics events

| Event | Trigger | Key properties |
|---|---|---|
| `view_item_list` | Category/shelf/search results shown | list_id, category_slug, items[] |
| `search` | Search submitted | query, tab, result_count |
| `view_item` | Product detail viewed | product_id, variant_id, rx_required, price |
| `select_pack` | Pack size changed | product_id, pack_type |
| `add_to_cart` / `remove_from_cart` | Cart change | cart_type, product_id, variant_id, qty, value |
| `view_cart` | Drawer or /cart opened | cart_type, value, item_count |
| `apply_coupon` | Coupon submitted | code, success, error_reason |
| `begin_checkout` | Checkout opened | value, has_rx_items |
| `upload_prescription` | Rx uploaded | source (checkout/page), file_count, patient_is_self |
| `add_payment_info` | Payment method chosen | method |
| `purchase` | Payment success / COD placed | order_id, value, coupon, method |
| `notify_me` | Stock alert created | product_id |
| `add_to_wishlist` | Heart tapped | product_id |
| `lab_add_to_cart`, `book_lab`, `book_consultation` | Phase 2 | test_id / doctor_id, partner_id, patient_count |

No personal data (names, phones, addresses) in analytics payloads.

## 9. Open questions

| # | Question | Owner |
|---|---|---|
| Q1 | Phase 1: hide Lab/Doctor tabs or show "Coming soon"? | Product |
| Q2 | Payment gateway choice and supported wallets | Tech lead |
| Q3 | Delivery fee rules and free-delivery threshold by area | Ops |
| Q4 | Max quantity per Rx medicine per order (regulatory) | Pharmacy lead |
| Q5 | Partial fulfilment when only some Rx lines are approved: split order or cancel lines? | Ops |
| Q6 | Prescription validity period default | Pharmacy lead |
| Q7 | Final catalogue and images to replace reference placeholders: source and timeline | Content |
| Q8 | Guest checkout allowed, or login required? | Product |
