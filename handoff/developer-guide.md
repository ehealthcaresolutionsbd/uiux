# Health Connect web: developer guide

Version 0.9 (draft) · 5 December 2026 · prepared by Faria, Health Connect design studio

> **Status of this guide.** The design round is still running today. Everything below describes the boards as they exist now. Sections marked **Being finalised** (the 12 category homes and the lab category list) will be refreshed by the studio when the round closes. Where this guide and an older handoff file disagree, **this guide wins**. Older files: `components.md`, `tokens.css`, `tailwind.config.js`, `dev-states.html`, `arogga-requirements.md`, all in this `handoff/` folder.

Who this is for: developers on the client team who are new to this design project and new to Claude Code. Read sections 1 and 2 before writing any code. Section 4 is a step-by-step plan you can follow day by day.

---

## 0. Quick start (10 minutes)

1. Open the design boards. In the project folder, double-click `Open design preview.bat`, or run a static server in the folder (for example `npx serve .` or `python -m http.server 5500`) and open `http://localhost:5500/index.html`. Opening a `.dc.html` file straight from disk may not work, because some browsers block its scripts.
2. Each `X.dc.html` file is one **board**: a working, clickable design of one page. Names starting with `M` (for example `MCart.dc.html`) are the phone versions at 390 px. Desktop boards are responsive and are checked at 360, 390, 768, 1024, 1280, 1440 and 1920 px.
3. `StyleGuide.dc.html` is the source of truth for colours, type, spacing and components.
4. The boards are **specifications, not production code**. Rebuild them in the recommended stack (section 3). Copy markup structure, class intent, copy text and behaviour; do not ship the board runtime (`_runtime/`).

---

## 1. Boards, tokens and components

### 1.1 Board inventory by user flow

Desktop boards work from 360 to 1920 px. Phone boards (`M…`) show the 390 px app-style layout and are the reference for small screens where they exist.

| Flow | Desktop board | Phone board | What it shows |
|---|---|---|---|
| Design system | `StyleGuide` | – | Colours, type, buttons, inputs, badges, cards, header, footer, dialogs, toasts, states |
| Home ("All" tab) | `Main` | `MHome`, `MMenu` | E-commerce-first home: header with Store / Lab / Doctor tabs, category bar, banners, product shelves, lab and doctor teasers |
| Store home | `Store` | – | Store tab: category tiles, medicine browser with filters, shelves, brands |
| Category homes | `Category` (`?c=<slug>`, 12 departments) | `MCategory` | **Being finalised (Arif).** Banner, Shop by category tiles, shelves, Top brands, concern tiles, chips, product grid, About text, FAQ |
| Brand, generic, offers | `Brand`, `GenericDetail`, `Offers` | – | Brand page, generic (molecule) page with alternatives, offers list |
| Medicine detail | `Product` | `MProduct` | Gallery, buy box, **Select quantity** popup (strips), alternatives, overview, FAQ, shelves |
| Other product detail | `HealthProduct` | `MHealthProduct` | Non-medicine product: variants, stepper, description, shelves |
| Search | `Search` | – | Results with Store / Lab / Doctor tabs, sort, empty state |
| Wishlist | `Wishlist` | – | Saved products and doctors |
| Cart | `Cart` + cart drawer on every board | `MCart` | Store tab and Lab tab, one prescription upload, address row, summary |
| Checkout | `Checkout` | `MCheckout` | Separate Store order and Lab order, address, lab centre, patients, slot, payment (Online Payment / Cash On Delivery), one note |
| Payment result | `PaymentStatus` | `MPaymentStatus` | Success, pending, failed |
| Prescription upload | `Prescription` | `MPrescription` | Upload once, pharmacist review |
| Lab home | `LabTests` | `MLabTests` | Lab tab: health concerns, packages, popular tests, Book test popup |
| Lab category list | `LabCategory` | `MLabCategory` | **Being finalised (Mitu).** Concern tiles, filters (price, lab partners A–Z, organs, concern, checkups, lifestyle), sort, test grid |
| Lab test detail | `LabTestDetail` | `MLabTestDetail` | Test info, preparation, centre choice (user picks, none pre-selected), patients 1–5, add to cart |
| Doctors | `Services` | `MDoctors` | Doctor list with filters (Online / Chamber) |
| Doctor profile | `DoctorProfile` | `MDoctorProfile` | Profile, slots, booking with patient |
| Doctor prescription | `DoctorRx` | `MDoctorRx` | Prescription written by a doctor, "Order these medicines" |
| Home call | `HomeCall` | `MHomeCall` | Request a doctor or nurse at home |
| Sign in / sign up | `Login`, `Signup` | `MLogin`, `MSignup` | Phone + OTP, complete profile (account profile, not a patient) |
| Account | `Account` | `MAccount` | Account menu (cash, refer, orders, wishlist, prescriptions, lab reports, appointments, patients, addresses, reviews, profile) |
| Orders | `OrderDetail`, `Tracking` | `MOrders`, `MTracking` | Order list, detail, delivery and lab tracking |
| Notifications | `Notifications` | – | Order, lab, offer notifications |
| Content | `About`, `Blog`, `Article`, `Help`, `Contact`, `Delivery` | – | Information pages |
| Legal | `Policies`, `Privacy`, `Refund`, `Terms` | – | Policy pages (text must be reviewed by a lawyer, see section 6) |
| Error | `NotFound` | – | 404 page with search and links |

`index.html` lists every board. `canvas.json` stores where each board sits on the design canvas.

### 1.2 Design tokens

The current palette (Round 5, December 2026). `tokens.css` and `tailwind.config.js` in this folder still carry the older primary `#1E6B43`; **use the values below** and update those two files when you set up the project (milestone 1 in section 4).

| Token | Value | Use |
|---|---|---|
| `primary` | `#2E7D55` | Main actions: Search, Checkout, Book, hero CTA, links, selected states (white text 5:1) |
| `primary-dark` | `#1F6B45` | Hover / pressed, text on tint, % OFF badge text |
| `tint` | `#EEF7F1` | Add button fill, selected cards, icon tiles |
| `tint-2` | `#F2F8F4` | Soft section bands |
| `ink` | `#14231B` | Headings, prices, body text on white |
| `body` | `#3F4D45` | Paragraphs, labels |
| `muted` | `#636F68` | Hints, MRP, meta (passes 4.5:1 on tints) |
| `line` | `#E6E8E2` | Card borders, dividers |
| `line-soft` | `#D6E2D8` | Borders on tint, disabled button fill |
| `page` | `#F7F7F4` | Page canvas |
| `surface` | `#FFFFFF` | Cards, header, inputs |
| `brand-red` | `#E3262B` | **Only** the cart, the logo and quantity counts (cart count, "**2** Strips", "**N** in cart") |
| `brand-green` | `#37B34A` | Logo only, never text |
| Status | sale `#FBEEEA`/`#A3341F`, warning `#FBF4E4`/`#7A5300`, info `#EEF2F7`/`#2E4A6B`, neutral `#F1F2EE`/`#4D5A52` | Badges, alerts, order and payment pills (always word + dot, never colour alone) |

Typography: Inter (fallback system-ui). H1 `clamp(30px, 4.2vw, 46px)` 700, H2 `clamp(22px, 2.4vw, 28px)` 700, H3 18 / 700, body 16 / 1.55, UI text 15, small 13, labels 12 / 700. **Nothing below 12 px.**

Spacing: 4, 8, 12, 16, 20, 24, 32, 48. Gutter `clamp(16px, 3vw, 24px)`. Container max 1280 px (wide shelves may use up to 1440 at 1920).

Radius: 6 badges, 12 buttons and inputs, 14 large buttons and alerts, 18 product cards, 20 dialogs and section cards, 24 hero bands, pill 999px.

Shadows: card `0 1px 2px rgba(20,35,27,.04)`, popover `0 12px 32px rgba(20,35,27,.08)`. Use a border **or** a shadow, not both.

Sizes: touch targets at least 44 × 44; buttons 44 / 50 / 54; inputs 50; phone header 60; bottom nav 76.

Focus: `:focus-visible` 2 px solid primary, offset 2. Text fields: primary border plus 3 px `#D6E2D8` ring. Never remove an outline without a replacement.

Breakpoints: 360 (min) · 768 (tablet: category bar scrolls, tables leave card mode) · 1024 (sidebars beside content) · 1280 (container, persistent cart rail) · 1440 · 1920.

Tailwind (paste into `tailwind.config.ts` → `theme.extend.colors`):

```ts
hc: {
  primary: '#2E7D55', primaryDark: '#1F6B45', tint: '#EEF7F1', tint2: '#F2F8F4',
  ink: '#14231B', body: '#3F4D45', muted: '#636F68',
  line: '#E6E8E2', lineSoft: '#D6E2D8', page: '#F7F7F4', surface: '#FFFFFF',
  brandRed: '#E3262B', brandGreen: '#37B34A',
  saleBg: '#FBEEEA', saleFg: '#A3341F', warnBg: '#FBF4E4', warnFg: '#7A5300',
  infoBg: '#EEF2F7', infoFg: '#2E4A6B', neutralBg: '#F1F2EE', neutralFg: '#4D5A52',
},
```

### 1.3 Component inventory with states

Full props and anatomy for most components are in `components.md` (same folder). This table is the checklist; build each one in isolation first (milestone 2).

| Component | Where | States to build |
|---|---|---|
| `Header` (desktop 3 rows, phone 4 rows) | Every page | Tab active (`aria-current`), search focused with dropdown, signed in / out, cart 0 / N, sticky ≥ 768 |
| `ServiceTabs` (All · Store · Lab · Doctor) | Header | Default, hover, active, focus |
| `CategoryBar` + `MegaMenu` | Header on All / Store pages | Closed, open on hover / focus / click, second-level fly-out, Esc closes, scrolls with arrow at tablet |
| `LocationPicker` ("Deliver to") | Header, checkout | Closed, open popover / phone sheet, searching, recent, coming soon district |
| `SearchBar` + suggestions | Header | Empty, focused (recent + trending), typing (live suggestions after 2 chars), no results |
| `BottomNav` (phone) | Every phone page | Active item, cart count |
| `ProductCard` | Shelves, grids | Default, hover, Rx badge, % OFF, out of stock (Notify me), **in cart (stepper with red count)** |
| `SelectQuantity` popup | Medicine Add | Open, option selected, confirm; phone = bottom sheet |
| `QuantityStepper` | Cards, cart | qty 1 (trash icon), qty > 1 (minus), max reached, loading |
| `AddedToCart` flyout / bar | After Add | Shown, auto-hide, "View cart" |
| `CartDrawer` / rail | Every page | Empty, Store tab, Lab tab, select all / some / none, Rx needs prescription, free-delivery bar, footer total; ≥ 1280 persistent rail, < 1280 sheet, phone full screen |
| `PrescriptionUpload` | Cart, checkout, Prescription page | None, uploading, uploaded (one file set for the order), rejected |
| `AddressRow` (app style) | Cart, checkout | No address ("Add address"), address set ("Deliver to Home · Banasree, Dhaka · Change") |
| `CentrePicker` (lab) | Lab detail, Book test popup, cart Lab tab, checkout | **Nothing selected (default)**, selected, unavailable at centre, many centres with search and sort |
| `PatientCount` (1–5) / `PatientSelector` | Lab detail, cart, checkout, doctor booking | 1 to 5, add patient, missing patient error |
| `SlotPicker` | Lab checkout, doctor booking | Date chips, time slots, unavailable slot |
| `PaymentMethod` | Checkout | Online Payment (default) / Cash On Delivery, COD unavailable message |
| `OrderNote` | Checkout | Empty, typing with counter, max length |
| `FilterBar` / `FilterSheet` / `FilterDropdown` | Category, lab category, doctors | Applied chips, clear all, result count live, sheet on phone |
| `Tabs`, `Accordion`, `Breadcrumb`, `Pagination` | Many | See `components.md` |
| `Dialog`, `BottomSheet`, `Toast` | Many | Open, focus trapped, Esc, success / error |
| `EmptyState`, `Skeleton`, `ErrorState` | Every data area | Empty, loading (after 300 ms), could not load + Try again |
| `StatusPill` (order, payment, lab) | Orders, tracking | All statuses (see `components.md` [29]–[30]) |
| `Footer` | Every page | Links, contact; **no drug licence shown** |

Icons: Lucide (`lucide-react`), stroke 2. Images: see section 6, every product image is a placeholder.

---

## 2. Behaviour rules from the client (must not be changed)

These come straight from the client and the boss. Code review must reject any change that breaks one of them.

1. **Store and Lab are separate orders.** One cart, two tabs (Store, Lab). Checkout creates up to two orders: a `StoreOrder` (delivery) and a `LabOrder` (sample collection). They have separate numbers, statuses, payments and tracking. Never mix medicine lines and lab tests in one order.
2. **Add opens Select quantity.** On medicine cards and the medicine detail page, "Add" opens a **Select quantity** popup (bottom sheet on phones) with options built from the pack: "10 Tablets (1 Strip)", "20 Tablets (2 Strips)" … up to 10 strips (or up to 5 pots / boxes). After choosing, the card shows a stepper with the count in red ("**2** Strips"). Non-medicine products add 1 directly and show "**N** in cart".
3. **One prescription upload per order.** If any Store line is Rx, the cart and checkout show **one** upload area for the whole Store order (one or more files, one prescription record). Never ask per product.
4. **Payment: only Online Payment and Cash On Delivery.** No other methods on the checkout (no separate bKash / Nagad / card buttons; the online gateway handles those inside its own page). Online Payment is pre-selected.
5. **One note per order.** A single optional "Note for us" text field per order (max 300 characters). No per-item notes.
6. **App-style address row.** The address is one row: pin icon, "Deliver to" label, "Home · House 12, Road 3, Banasree, Dhaka", and a "Change" link that opens the address sheet. No long address forms on the cart. The lab tab uses the same row labelled "Sample collection from".
7. **One lab centre per Lab order, chosen by the user.** The user picks one diagnostic centre for the whole Lab order. **Nothing is pre-selected**, no centre is highlighted, and the list is sorted neutrally (alphabetical, or by price / distance when the user chooses that sort). Never show any provider first by default or with special styling. If a test is not available at the chosen centre, say so in words and let the user change centre or remove the test.
8. **Patients 1–5.** Each lab test line has a patient count from 1 to 5 ("1 Patient ▾"). Price = test price × patients. Patient names are chosen at checkout (or in the doctor booking). Sign-up never creates a patient.
9. **Cart drawer on every page.** The header cart opens the cart drawer on every page (desktop and phone). At ≥ 1280 px adding a product opens a persistent right rail (420 px) and the page content moves left; below 1280 a small "Added · View cart" bar appears and the drawer opens as a sheet; on phones it is full screen. The `/cart` page shows the same content for direct links.

House rules (apply everywhere):

- English only. Never show the reference site's name or logo. Banners and brand panels are our own HTML / CSS.
- Provider-neutral: never highlight Farazy or any other partner; partners are listed A–Z.
- No drug licence number shown on the site. No "999" anywhere (the emergency line is the 24/7 ambulance 09606-990000; never use 999 as a price or threshold).
- Red `#E3262B` only for the cart, the logo and quantity counts.
- Accessibility: 44 px targets, visible focus rings, WCAG AA contrast, real text (no text inside images).
- Responsive: no horizontal scroll at 360, 390, 768, 1024, 1280, 1440, 1920.

---

## 3. Recommended stack and architecture

### 3.1 Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript (strict)** | Server rendering for SEO on category and product pages, file-based routes that match the boards |
| Styling | **Tailwind CSS** with the `hc` tokens above | Tokens in one place; class names close to the board CSS |
| UI primitives | Radix UI (Dialog, Popover, Tabs, Accordion, Checkbox, RadioGroup) | Accessible focus trapping and keyboard support for free |
| Icons | `lucide-react` | Same icons as the boards |
| Server data | TanStack Query (client) + Next.js server components (fetch) | Caching, retries, loading / error states |
| Cart state | Zustand store persisted to `localStorage`, synced to `/api/cart` when signed in | Drawer works on every page |
| Forms | React Hook Form + Zod | One schema shared by client and API |
| Testing | Vitest + Testing Library (unit), Playwright (end-to-end, viewports 360–1920), axe-core (accessibility) | Matches the QA checklist |
| Lint | ESLint (next/core-web-vitals), Prettier, `tsc --noEmit` | Run in CI |

### 3.2 Folder structure

```text
health-connect-web/
  CLAUDE.md                     # rules for Claude Code (section 4.2)
  design/                       # copy of the boards (read-only reference)
    boards/*.dc.html
    handoff/*.md
    data/*.json                 # reference JSON (placeholders) used as mock API responses
  src/
    app/
      (shop)/page.tsx           # Home (All)
      (shop)/store/page.tsx
      (shop)/category/[slug]/page.tsx
      (shop)/product/[id]/[slug]/page.tsx
      (shop)/generic/[slug]/page.tsx
      (shop)/brand/[slug]/page.tsx
      (shop)/offers/page.tsx
      (shop)/search/page.tsx
      (lab)/lab-test/page.tsx
      (lab)/lab-test/category/[slug]/page.tsx
      (lab)/lab-test/[id]/[slug]/page.tsx
      (doctor)/doctors/page.tsx
      (doctor)/doctors/[id]/page.tsx
      (doctor)/home-call/page.tsx
      cart/page.tsx
      checkout/page.tsx
      payment/[orderId]/page.tsx
      upload-prescription/page.tsx
      login/page.tsx
      account/[[...section]]/page.tsx
      orders/[id]/page.tsx
      track/[id]/page.tsx
      notifications/page.tsx
      (content)/[page]/page.tsx  # about, help, contact, delivery, privacy, refund, terms, policies
      blog/page.tsx, blog/[slug]/page.tsx
      not-found.tsx
      layout.tsx                # Header, CartDrawer, Footer, BottomNav
    components/
      layout/   Header, ServiceTabs, CategoryBar, MegaMenu, LocationPicker, SearchBar, BottomNav, Footer
      shop/     ProductCard, SelectQuantity, QuantityStepper, Shelf, BrandPanel, CategoryTile, FilterBar
      cart/     CartDrawer, StoreTab, LabTab, AddressRow, PrescriptionUpload, CartFooter
      lab/      LabTestCard, CentrePicker, PatientCount, SlotPicker
      checkout/ PaymentMethod, OrderNote, OrderSummary
      ui/       Button, Input, Dialog, Sheet, Toast, Tabs, Accordion, EmptyState, Skeleton, StatusPill
    lib/
      api/      typed client per resource (products.ts, lab.ts, cart.ts, orders.ts …)
      models/   TypeScript types + Zod schemas (section 3.4)
      cart/     store.ts (Zustand), pricing.ts (pure functions, unit tested)
      format.ts # Tk / ৳ formatting, dates
    styles/globals.css           # tokens as CSS variables
  tests/
    e2e/*.spec.ts               # Playwright, one file per flow
    a11y/*.spec.ts
```

### 3.3 Routes mapped to boards

| Route | Desktop board | Phone board |
|---|---|---|
| `/` | `Main` | `MHome` |
| `/store` | `Store` | `MHome` (Store tab) |
| `/category/[slug]` (12 slugs: medicine, healthcare, beauty, sexual-wellness, baby-mom-care, herbal, home-care, supplement, food, pet-care, veterinary, homeopathy) | `Category?c=<slug>` | `MCategory` |
| `/product/[id]/[slug]` (medicine) | `Product` | `MProduct` |
| `/product/[id]/[slug]` (other products) | `HealthProduct` | `MHealthProduct` |
| `/generic/[slug]` | `GenericDetail` | – |
| `/brand/[slug]` | `Brand` | – |
| `/offers` | `Offers` | – |
| `/search?q=&tab=store|lab|doctor` | `Search` | – |
| `/cart` (and drawer on every page) | `Cart` | `MCart` |
| `/checkout` | `Checkout` | `MCheckout` |
| `/payment/[orderId]` | `PaymentStatus` | `MPaymentStatus` |
| `/upload-prescription` | `Prescription` | `MPrescription` |
| `/lab-test` | `LabTests` | `MLabTests` |
| `/lab-test/category/[slug]` | `LabCategory` | `MLabCategory` |
| `/lab-test/[id]/[slug]` | `LabTestDetail` | `MLabTestDetail` |
| `/doctors` | `Services` | `MDoctors` |
| `/doctors/[id]` | `DoctorProfile` | `MDoctorProfile` |
| `/account/prescriptions/[id]` | `DoctorRx` | `MDoctorRx` |
| `/home-call` | `HomeCall` | `MHomeCall` |
| `/login`, `/signup` | `Login`, `Signup` | `MLogin`, `MSignup` |
| `/account/[section]` | `Account` | `MAccount`, `MMenu` |
| `/account/orders`, `/orders/[id]` | `Account`, `OrderDetail` | `MOrders` |
| `/track/[id]` | `Tracking` | `MTracking` |
| `/notifications` | `Notifications` | – |
| `/wishlist` | `Wishlist` | – |
| `/about`, `/help`, `/contact`, `/delivery`, `/policies`, `/privacy`, `/refund`, `/terms` | same names | – |
| `/blog`, `/blog/[slug]` | `Blog`, `Article` | – |
| any unknown path | `NotFound` | – |

### 3.4 Data models

Derived from the reference data files the studio prepared (`hcgen/arogga/*.json`: `medicine`, `healthcare`, `beauty`, `sexual-wellness`, `baby-mom-care`, `herbal`, `home-care`, `supplement`, `food`, `pet-care`, `veterinary`, `homeopathy`, `lab-health-concern`) and from the multi-provider model in `components.md`. Copies of these JSON files can be used as **mock API responses** during development. All prices are in BDT (Tk).

```ts
// ---------- Catalogue ----------
export interface Product {
  id: string;
  name: string;               // "Sergel 20"
  strength?: string;          // "20mg"
  pack?: string;              // "Strip", "100ml bot"
  price: number;              // selling price
  mrp: number;                // strike-through price
  disc: number;               // % off = round((1 - price / mrp) * 100)
  img: string;                // PLACEHOLDER in the design data, see section 6
  images?: string[];
  brand: string;
  rx: boolean;                // prescription needed
  rating?: number;
  reviews?: number;
  kind: 'medicine' | 'product';
  packInfo?: { unitsPerPack: number; unitName: 'Tablet' | 'Capsule' | 'ml' | 'Piece'; packName: 'Strip' | 'Pot' | 'Box' | 'Bottle'; maxPacks: number }; // drives Select quantity
  inStock: boolean;
}

export interface CategoryPage {
  key: string;                // 'medicine', 'beauty', …
  title: string;
  banner: { headline: string; sub: string; tone: 'green' | 'blue' | 'pink' | 'amber' | string };
  catTiles?: { name: string; img: string; href?: string }[];
  sections: CategorySection[];
}

export type CategorySection =
  | { type: 'shelf'; title: string; sub?: string; tint: boolean; products: Product[] }
  | { type: 'brands'; title: string; brands: { name: string; tagline?: string; imgs: string[] }[] }
  | { type: 'tiles'; title: string; tiles: { name: string; sub?: string; img: string }[] }
  | { type: 'chips'; title: string; items: string[] }
  | { type: 'grid'; title: string; products: Product[] }      // paged, "View more"
  | { type: 'text'; title: string; paragraphs: string[] }
  | { type: 'faq'; items: { q: string; a: string }[] };

// ---------- Lab ----------
export interface LabTest {
  id: string;
  name: string;               // "Complete Blood Count (CBC)"
  kind: 'test' | 'package';
  includes: number;           // "Includes N tests"
  price: number; mrp: number; disc: number;   // "from" price across centres
  reportHours: number;
  booked?: number;
  sample: 'blood' | 'urine' | 'stool' | 'swab' | 'imaging' | 'other';
  labs: number;               // how many centres offer it
  img: string;
  fasting?: { required: boolean; hours?: number };
}

export interface LabCategoryPage {
  key: string; title: string;
  concerns: { name: string; img: string }[];
  filters: { title: string; kind: 'radio' | 'checkbox'; options: { label: string; count?: number }[] }[];
  sort: string[];             // Popularity, Price low→high, …, Name (A to Z)
  tests: LabTest[];
}

export interface Centre {      // one diagnostic centre branch
  id: string; providerName: string; branchName: string;
  district: string; area: string; address: string;
  homeCollection: boolean; homeCollectionFee: number;
  active: boolean;
}                              // no "featured", "default" or "partner" flag: all render the same

export interface CentrePrice { testId: string; centreId: string; available: boolean; price?: number; mrp?: number; reportHours?: number }

// ---------- Cart ----------
export interface StoreLine { id: string; productId: string; qtyPacks: number; unitPrice: number; rx: boolean; selected: boolean }
export interface LabLine   { id: string; testId: string; patients: 1 | 2 | 3 | 4 | 5; price: number; available: boolean }

export interface Cart {
  store: { lines: StoreLine[]; prescriptionId?: string; addressId?: string };
  lab:   { lines: LabLine[]; centreId?: string /* chosen by user, undefined by default */; collection: 'home' | 'centre'; addressId?: string };
}

// ---------- Orders (always separate) ----------
export type PaymentMethod = 'online' | 'cod';

export interface StoreOrder {
  id: string; type: 'store';
  lines: StoreLine[]; prescriptionId?: string;     // one prescription for the order
  addressId: string; note?: string;                 // one note, max 300
  payment: { method: PaymentMethod; status: 'pending' | 'paid' | 'failed' | 'refunded' | 'cod' };
  status: 'pending' | 'confirmed' | 'packed' | 'out_for_delivery' | 'delivered' | 'cancelled';
  totals: { subtotal: number; discount: number; delivery: number; payable: number };
}

export interface LabOrder {
  id: string; type: 'lab';
  centreId: string;                                  // exactly one centre
  lines: (LabLine & { patientIds: string[] })[];     // patientIds.length === patients
  collection: 'home' | 'centre'; addressId?: string; slot: { date: string; from: string; to: string };
  note?: string;
  payment: { method: PaymentMethod; status: 'pending' | 'paid' | 'failed' | 'refunded' | 'cod' };
  status: 'booked' | 'sample_collected' | 'processing' | 'report_ready' | 'cancelled';
  totals: { subtotal: number; discount: number; collectionFee: number; payable: number };
}
```

`Account`, `Patient`, `AccountProfile`, `District`: use the definitions in `components.md` sections [44] and "Data model". Ignore its old "default branch" wording: per rule 7 nothing is pre-selected.

### 3.5 API contracts

REST over JSON, base `/api/v1`. Every list is paged: `?page=1&pageSize=24` → `{ items: T[], page, pageSize, total }`. Errors: `{ error: { code: string, message: string, field?: string } }` with HTTP 400 / 401 / 404 / 409 / 422 / 500.

| Method | Path | Request | Response |
|---|---|---|---|
| GET | `/categories` | – | `{ key, title, children[] }[]` (mega menu, 12 departments) |
| GET | `/categories/:key/page` | – | `CategoryPage` |
| GET | `/products` | `?category&brand&q&rx&minDiscount&price=100-500&sort=popularity|price_asc|price_desc|discount&page` | paged `Product` |
| GET | `/products/:id` | – | `Product` + `alternatives[]`, `overview`, `faq[]`, `similar[]` |
| GET | `/search/suggest` | `?q` (≥ 2 chars) | `{ products[], tests[], doctors[] }` (max 5 each) |
| GET | `/search` | `?q&tab=store|lab|doctor&page` | paged results per tab with counts |
| GET | `/lab/categories/:key` | `?price&centre&organ[]&concern[]&sort&page` | `LabCategoryPage` (tests paged) |
| GET | `/lab/tests/:id` | – | `LabTest` + preparation + `CentrePrice[]` |
| GET | `/lab/centres` | `?district&testIds=a,b&sort=name|price|distance` | `Centre[]` with price for the given tests, **sorted by name by default** |
| GET | `/locations` | `?withCounts=1` | `District[]` (64) |
| GET / PUT | `/cart` | `Cart` | `Cart` + computed totals, re-validated availability |
| POST | `/prescriptions` | multipart files (jpg, png, pdf; ≤ 10 MB each, ≤ 5 files) | `{ id, status: 'pending_review' }` |
| GET / POST / PATCH | `/addresses` | `{ label, district, area, line, phone }` | `Address` |
| POST | `/checkout` | `{ store?: { addressId, prescriptionId?, note?, payment }, lab?: { centreId, collection, addressId?, slot, patients: { lineId, patientIds[] }[], note?, payment } }` | `{ storeOrder?: StoreOrder, labOrder?: LabOrder, paymentUrl?: string }` |
| GET | `/lab/slots` | `?centreId&date` | `{ from, to, available }[]` |
| POST | `/payments/:orderId/callback` | gateway payload (server to server) | `204` |
| GET | `/orders` | `?type=store|lab|doctor&status&page` | paged orders |
| GET | `/orders/:id` | – | `StoreOrder | LabOrder` + timeline |
| POST | `/auth/otp` | `{ phone }` | `{ resendInSeconds }` |
| POST | `/auth/verify` | `{ phone, code }` | `{ token, account, isNew }` |
| GET / POST / PATCH | `/patients` | `Patient` fields | `Patient` |
| GET | `/doctors`, `/doctors/:id`, `/doctors/:id/slots` | filters: specialty, mode, district, day | doctor list, profile, slots |

Server-side checks that must exist: `POST /checkout` rejects a Lab order without `centreId`, with patients outside 1–5, or with a test unavailable at the centre (`422`); rejects payment methods other than `online` / `cod`; rejects an Rx Store order without `prescriptionId` (`422`, unless the business decides pharmacist call-back is allowed).

---

## 4. Building it step by step with Claude Code

Claude Code is an AI coding assistant that runs in your terminal or editor. It reads your project, edits files and runs commands, and asks permission before risky actions. You stay responsible for every line that is merged.

### 4.1 Install

1. Install Node.js 20 LTS or newer and Git.
2. Install Claude Code: `npm install -g @anthropic-ai/claude-code` (or follow the current instructions at docs.claude.com/claude-code). Check with `claude --version`.
3. Optional: install the Claude Code extension for VS Code or a JetBrains IDE to see diffs in the editor.
4. Create the project: `npx create-next-app@latest health-connect-web --typescript --tailwind --eslint --app --src-dir`, then `cd health-connect-web`, `git init`.
5. Copy the boards and the `handoff/` folder into `design/` (read-only reference).
6. Start Claude in the project folder: `claude`. Sign in when asked. Type `/init` once; then replace the generated `CLAUDE.md` with the one below.

### 4.2 Ready-to-paste CLAUDE.md

```markdown
# Health Connect web: rules for Claude

## Project
Next.js App Router + TypeScript (strict) + Tailwind. Online pharmacy, lab tests and doctors for Bangladesh.
Design reference: design/boards/*.dc.html (one board per page; M*.dc.html = phone at 390 px).
Specs: design/handoff/developer-guide.md (wins over older files), components.md, tokens.

## Commands
- dev: npm run dev
- check before you say "done": npm run lint && npx tsc --noEmit && npm test && npx playwright test

## Non-negotiable behaviour rules
1. Store and Lab are separate orders (StoreOrder, LabOrder). Never mix lines.
2. "Add" on medicine opens Select quantity (strips/pots/boxes up to max). Others add 1.
3. One prescription upload per Store order, never per item.
4. Payment methods: only 'online' (Online Payment) and 'cod' (Cash On Delivery).
5. One optional note per order (max 300 chars).
6. Address is one app-style row: pin, "Deliver to", label + short address, "Change".
7. Lab: exactly one centre per Lab order, chosen by the user. Nothing pre-selected, no provider highlighted or listed first; default sort A-Z.
8. Patients per lab test: 1 to 5. Price = price x patients.
9. The cart drawer is available from the header on every page.

## House rules
- English only. Never mention or show the reference site's name or logo.
- Never highlight any partner (including Farazy). No drug licence on the site.
- Never write "999" anywhere (emergency = 24/7 ambulance 09606-990000).
- Colours only from the hc tokens in tailwind.config.ts. Red #E3262B only for cart, logo, quantity counts.
- 44 px touch targets, visible :focus-visible rings, WCAG AA contrast, real text.
- No horizontal scroll at 360, 390, 768, 1024, 1280, 1440, 1920.

## Code style
- Server components by default; "use client" only for interactive parts.
- Types and Zod schemas live in src/lib/models. Pricing logic is pure and unit-tested in src/lib/cart/pricing.ts.
- Use Radix primitives for dialogs, popovers, tabs; lucide-react icons.
- Every data view has loading, empty and error states.
- Small commits; never commit .env files or secrets.

## How to work
- Before editing, read the matching board in design/boards and say which board you are following.
- Make a short plan first; wait for approval on changes that touch more than 5 files.
- After changes, run the check command and report the result honestly.
```

### 4.3 How to feed a board to Claude

Boards are large HTML files. Give Claude the board **and** the part you want:

- Point to the file: "Read `design/boards/Cart.dc.html`. Focus on the template inside `<x-dc>` and the `Component` class at the end."
- Boards use `{{bindings}}`, `<sc-if>` (conditional) and `<sc-for>` (loop) inside `<x-dc>` templates, and a `class Component extends DCLogic` with `renderVals()` and `this.setState`. Tell Claude: "`sc-if` means conditional rendering, `sc-for` means map over a list, `renderVals()` holds the derived values; translate them to React state and props."
- Add a screenshot: run the board in the browser at 1440 and 390, take screenshots, and drag them into the Claude prompt (or give the path). Screenshots plus markup give the best results.
- Name the component and its states from section 1.3, and paste the matching section of `components.md`.
- Ask for the markup first, then behaviour, then responsive checks, in that order.

### 4.4 A prompt per milestone

Run one milestone per branch. Paste the prompt, review the plan Claude proposes, then let it build.

**M1. Foundation (day 1)**
> Read CLAUDE.md and design/handoff/developer-guide.md sections 1.2 and 3. Set up Tailwind with the hc tokens from section 1.2 (update tailwind.config.ts and src/styles/globals.css), Inter font, focus-visible rules, the folder structure from 3.2, and the TypeScript models and Zod schemas from 3.4 in src/lib/models. Add Vitest, Testing Library, Playwright with projects for 360, 390, 768, 1024, 1280, 1440 and 1920, and axe-core. Do not build pages yet. Plan first.

**M2. UI kit (days 2–3)**
> Using design/boards/StyleGuide.dc.html and design/handoff/components.md, build src/components/ui: Button (primary, secondary, soft, ghost; 44/50/54), Input, Select, Textarea, Checkbox, Radio, Badge, StatusPill, Dialog, BottomSheet, Toast, Tabs, Accordion, Breadcrumb, Pagination, EmptyState, Skeleton. Every state listed in the guide, keyboard support, focus rings. Add a /dev/kit page that shows every component and state, and a Playwright + axe test for it.

**M3. Layout shell and cart drawer (days 4–5)**
> Build Header (3 desktop rows, 4 phone rows), ServiceTabs, CategoryBar with MegaMenu, LocationPicker, SearchBar with suggestions, BottomNav, Footer, and CartDrawer in app/layout.tsx, following design/boards/Main.dc.html and MHome.dc.html. The cart drawer must open from the header on every page: persistent 420 px rail at >= 1280, sheet below, full screen on phones. Cart state is a Zustand store with Store and Lab tabs (types in src/lib/models). No horizontal scroll at any width.

**M4. Store: home, category, product (week 2)**
> Build /, /store, /category/[slug] and /product/[id]/[slug] from Main, Store, Category, Product and HealthProduct boards. Use the JSON files in design/data (CategoryPage, Product) as mock API responses behind src/lib/api. ProductCard: Add on medicine opens SelectQuantity (options from packInfo, up to maxPacks), then a stepper with the count in red; other products add 1. Shelves with arrow buttons, grids with View more. Unit-test the quantity label builder.

**M5. Lab (week 3)**
> Build /lab-test, /lab-test/category/[slug] and /lab-test/[id]/[slug] from LabTests, LabCategory and LabTestDetail (and M* boards). CentrePicker: nothing pre-selected, A–Z default sort, sort by price or distance on request, search when more than 4 centres, unavailable centres muted with the reason in words. Lab cart lines have a patient count 1–5. One centre per Lab order: choosing a centre applies to all lab lines and re-checks availability.

**M6. Cart and checkout (week 3–4)**
> Build /cart and /checkout from Cart, MCart, Checkout and MCheckout. Two separate orders (StoreOrder, LabOrder) from one checkout. One prescription upload for the Store order when any line is Rx. App-style address rows. Lab: centre, collection type, slot, patient names for each patient count. Payment: only Online Payment (default) and Cash On Delivery. One note per order. POST /api/v1/checkout as in section 3.5 with server-side validation, then /payment/[orderId]. Write Playwright tests for the whole flow at 390 and 1440.

**M7. Doctors, account, orders (week 4–5)**
> Build /doctors, /doctors/[id], /home-call, /login (phone OTP), /account/[section], /orders/[id], /track/[id] and /notifications from the matching boards. Sign-up creates an account profile only, never a patient. Order list has Store / Lab / Doctor tabs and status filters.

**M8. Content, SEO and hardening (week 5–6)**
> Build the content and legal pages, NotFound, metadata, sitemap, robots, Open Graph, JSON-LD (Product, BreadcrumbList, FAQPage). Run the QA checklist in developer-guide.md section 7 and fix every failure. Report what is left.

### 4.5 Reviewing Claude's work

- **Read the plan before the code.** Ask "Plan only, no edits" for anything larger than a component. Reject plans that touch unrelated files.
- **Read every diff.** In the terminal Claude shows each edit before applying it; in VS Code use the diff view. Do not accept edits you do not understand: ask "Explain this change".
- **Make it prove it.** Ask Claude to run the check command and paste the output. Run the app yourself at 390 and 1440 and compare with the board side by side.
- **Check the rules.** For any cart, lab or checkout change, walk through the 9 behaviour rules in section 2 by hand.
- **Watch for:** invented API fields, hard-coded prices or thresholds, colours outside the tokens, `outline: none`, missing loading / error states, a provider shown first, text below 12 px.
- **Undo safely.** Commit before each milestone prompt; if a result is wrong, `git restore .` or `git reset --hard HEAD` on your feature branch and re-prompt with what was wrong.

### 4.6 Subagents and /code-review

- **Subagents** let Claude hand a focused job to a separate helper with its own context. Useful jobs here: "explore the Cart board and list every state", "write Playwright tests for checkout", "audit all components for 44 px targets". Ask in plain words: "Use a subagent to …". You can also save reusable ones in `.claude/agents/` (for example a `board-reader` that only reads boards and returns a component and state list, or an `a11y-auditor`).
- **`/code-review`** reviews your current changes (or a pull request) for bugs. Run it before every pull request; fix real findings, and reply to the rest with a reason. Add "check the 9 behaviour rules in CLAUDE.md" to the request.
- **`/security-review`** before launch and after any auth, payment or upload change.
- Keep a human reviewer on every pull request. AI review is an extra pair of eyes, not the approval.

### 4.7 Git workflow

1. `main` is always deployable. Protect it: pull requests only, CI must pass (lint, type check, unit, Playwright, axe).
2. One branch per milestone or feature: `feat/m3-cart-drawer`, `fix/lab-centre-sort`.
3. Commit small and often with clear messages ("Add CentrePicker with neutral A–Z sort"). Ask Claude to commit only when you have reviewed the diff.
4. Open a pull request with: the board name, screenshots at 390 and 1440, the rules touched, test output.
5. Never commit `.env*`, API keys, gateway credentials or real customer data. Add them to `.gitignore` on day 1.
6. Tag releases (`v0.1-store`, `v0.2-lab`, …) and deploy a preview for each pull request (for example on Vercel) so the boss can review on a phone.

---

## 5. Figma import workflow and Dev Mode

The boards are built Figma-ready: flex / grid layout, real text, token colours, no text in images.

1. **Import a board.** Open the board in the browser at the target width (1440 desktop, 390 phone). Use an HTML-to-Figma importer (the Figma plugin "html.to.design" or the Figma MCP capture from Claude) and import one board per frame. Name frames after the board (`Cart / 1440`, `MCart / 390`).
2. **Clean up.** Turn imported flex containers into Auto layout if the importer did not; check text styles map to Inter sizes from section 1.2.
3. **Variables.** Create a Figma variable collection `hc` with the colour tokens (same names as Tailwind), number variables for spacing and radius, and text styles H1, H2, H3, Body, UI, Small, Label. Bind imported layers to them (select by colour → apply variable).
4. **Components.** Turn repeated parts into Figma components with variants that match section 1.3 states (for example `ProductCard` with `state=default | in-cart | out-of-stock`, `rx=true | false`).
5. **Dev Mode.** Developers open the Figma file in Dev Mode to inspect spacing, variables and assets. Mark frames **Ready for dev** only after the studio signs off. Link each Figma component to its React component with Code Connect so Dev Mode shows the real import and props.
6. **Single source of truth.** When a design changes, update Figma and the board, then note it in the changelog (`http://<preview-host>/agency/changes.html`). Code follows Figma / boards, never the other way round.
7. Product photos in imports are placeholders (section 6); do not publish the Figma file publicly with them.

---

## 6. Replace before launch

**Every item in this list must be done before the site goes live.**

Content and images

- [ ] **Every product photo, product name, price, MRP, discount, rating, review count and brand panel in the boards and in the JSON reference data is a placeholder.** The reference data was collected from a public site for layout only. Some image URLs point to another company's CDN: never hot-link them. Replace all of them with Health Connect's own catalogue data and own (or licensed) photography from the catalogue API.
- [ ] Lab test names, prices, report times, "booked" counts and the list of lab partners: replace with contracted partners and their real prices. Partners are listed A–Z with no highlight.
- [ ] Category tiles, concern tiles and brand panels: replace placeholder images with own artwork (same slots).
- [ ] Banner copy and offers: confirm every claim ("Save up to 10%", delivery times) with the business.
- [ ] Doctors, patients, reviews, names, phone numbers and IDs shown in the boards are samples. Never use any real person's data from the training video or anywhere else.
- [ ] Remove any remaining "Farazy" defaults found in older handoff files and boards (see remaining issues in the status page).

Legal

- [ ] Terms, Privacy, Refund, Delivery and Policies text reviewed by a Bangladeshi lawyer (Digital Commerce Operation Guidelines, Drugs and Cosmetics Act 2023, data protection).
- [ ] Trade licence and copyright line in the footer confirmed. **No drug licence shown** (client decision).
- [ ] Prescription handling: pharmacist review process, record keeping and consent text approved.
- [ ] Cookie / tracking consent text.

Payments

- [ ] Online Payment gateway contract (for example SSLCOMMERZ, bKash PGW, Nagad, or another approved aggregator) with sandbox and live keys stored only in server environment variables.
- [ ] Server-to-server payment callback verified (signature / validation API), idempotent, with amount check.
- [ ] Cash On Delivery rules (areas, maximum amount) set in admin.
- [ ] Refund flow and refund status shown in Orders.

Messaging and auth

- [ ] SMS OTP provider (an approved local SMS gateway) with sender ID, rate limiting (for example 3 sends per 10 minutes per phone and per IP), code expiry (5 minutes) and lockout.
- [ ] Order, lab booking and report-ready SMS templates.
- [ ] Transactional email (support@healthconnectbd.com) with SPF, DKIM, DMARC.

Analytics and monitoring

- [ ] Analytics (GA4 or similar) with e-commerce events: view_item, add_to_cart, begin_checkout, purchase (Store and Lab separately). Only after consent.
- [ ] Error monitoring (for example Sentry) and uptime checks.
- [ ] Meta / Google ads pixels only if the business approves, behind consent.

SEO

- [ ] Unique `<title>` and meta description per page; canonical URLs; `sitemap.xml`, `robots.txt`.
- [ ] JSON-LD: Organization, Product (with real price and availability), BreadcrumbList, FAQPage.
- [ ] Open Graph images (own artwork).
- [ ] Category About text and FAQ reviewed for accuracy (they are drafts).
- [ ] 301 redirects from any old site URLs.

Settings that must come from admin, never hard-coded

- [ ] Free-delivery threshold, delivery fee, home collection fee, COD limits, max packs per medicine, max patients per test (5).

---

## 7. QA checklist and definition of done

### 7.1 QA checklist (per page)

Visual and responsive

- [ ] Matches the board at 1440 and 390 (side-by-side screenshots in the pull request).
- [ ] No horizontal scroll at 360, 390, 768, 1024, 1280, 1440, 1920 (Playwright: `document.documentElement.scrollWidth <= innerWidth`).
- [ ] Only token colours; red only on cart, logo, quantity counts.
- [ ] No text below 12 px; no text inside images.

Accessibility

- [ ] axe-core: zero serious or critical issues.
- [ ] Everything works with the keyboard only (Tab, Shift+Tab, Enter, Space, Esc, arrows in menus and radio groups); focus ring always visible; focus returns to the trigger when a dialog closes.
- [ ] Touch targets at least 44 × 44 on phones.
- [ ] Contrast AA (4.5:1 text, 3:1 large text and controls).
- [ ] Images have meaningful `alt`; icons are `aria-hidden`; live counts use `aria-live`.

Behaviour (section 2)

- [ ] Medicine Add opens Select quantity; count shows in red; header cart count updates.
- [ ] Cart drawer opens from the header on this page.
- [ ] Store and Lab create separate orders with separate numbers.
- [ ] One prescription upload for an Rx Store order; checkout blocked without it (or the agreed alternative).
- [ ] Only Online Payment and Cash On Delivery.
- [ ] One note per order, 300 characters max.
- [ ] Address shown as one row with Change.
- [ ] Lab: no centre pre-selected; A–Z order; one centre for the whole order; unavailable tests explained.
- [ ] Patients 1–5 per test, price multiplied.

Content and rules

- [ ] English only; no reference-site name or logo; no "Farazy" highlight; no "999"; no drug licence.
- [ ] Loading, empty and error states present for every data area.

Performance and SEO

- [ ] Lighthouse (mobile): Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.
- [ ] LCP < 2.5 s on 4G, CLS < 0.1; images via `next/image` with sizes.
- [ ] Title, description, canonical and JSON-LD present.

### 7.2 Definition of done (per feature / pull request)

A feature is done when **all** of these are true:

1. It matches the board(s) at 390 and 1440 and works at all seven widths.
2. All states from section 1.3 for its components exist (including loading, empty, error).
3. The behaviour rules it touches (section 2) pass, with a Playwright test for each.
4. `npm run lint`, `tsc --noEmit`, unit tests, Playwright and axe pass in CI.
5. `/code-review` was run and its real findings fixed; a human reviewer approved.
6. No placeholders from section 6 are introduced into production config or data.
7. Screenshots and the board name are in the pull request description; the changelog is updated if the design changed.

---

## Appendix: open items in the design (as of 5 December 2026)

From Jamil's audit (`arogga-requirements.md`, 84 requirements). The design round in progress today addresses the most visible ones; this list will be refreshed at the end of the round.

- **R034 / R083 (blocker):** remove any pre-selected or first-listed centre in the Book test popup, cart, phone cart and lab test detail. Build rule 7 regardless of what an older board shows.
- **R044:** lab sub-navigation on phones (being fixed).
- **R003 / R004 / R005:** full 12-department category bar and mega menus (being finalised).
- **R012–R015:** 12 category homes (being finalised by Arif).
- **R006 / lab category list:** being finalised by Mitu.
- **R057:** product ratings and reviews section (not yet designed).
- **R060–R063:** cart drawer on every page with Store / Lab tabs, select all, sticky footer (in progress).
- **R069:** order list with Store / Lab / Doctor tabs and type / status filters.
- **R084:** one consistent header on every board.
- Older handoff files (`components.md` [27] DiagnosticCenterPicker, [38], [39], Round 5 cart rail notes) still describe a Farazy default centre and a sample free-delivery value of 999. **Both are superseded by this guide.**
