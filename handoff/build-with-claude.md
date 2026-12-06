# Health Connect web: পুরো প্রজেক্ট Claude Code দিয়ে বানানোর গাইড

**কার জন্য:** Health Connect-এর ডেভেলপার টিম আর টেক লিড। কেউ আগে Claude Code ব্যবহার না করলেও এই গাইড দিয়ে শুরু করতে পারবেন।
**তারিখ:** ৫ ডিসেম্বর ২০২৬
**সাথের ডকুমেন্ট:**

| ফাইল | কী আছে |
|---|---|
| `developer-guide.md` | স্ট্যাক, ফোল্ডার স্ট্রাকচার, রাউট, ডাটা মডেল, API |
| `PRD.md` | কী বানাতে হবে (FR-xxx), বিজনেস রুল |
| `ERD.md` | ডাটাবেস |
| `data/*.json` | mock ডাটা |

> **নিয়ম:** ব্যাখ্যা বাংলায়, কিন্তু Claude-কে দেওয়া **সব prompt ইংরেজিতে**। কোড, কমেন্ট আর UI-এর লেখাও ইংরেজিতে হবে।

---

## ০. পুরো প্রক্রিয়া এক নজরে

```
সেটআপ (দিন ১)  →  CLAUDE.md  →  মাইলস্টোন অনুযায়ী বিল্ড (M1 … M8)
                                     │
             প্রতিটা মাইলস্টোনে:  Plan → রিভিউ → Build → Test → /code-review → PR → মানুষের রিভিউ → merge
```

Claude Code আপনার টার্মিনাল বা এডিটরে চলে। এটা প্রজেক্টের ফাইল পড়ে, কোড লেখে আর কমান্ড চালায়। ঝুঁকির কাজের আগে অনুমতি চায়। **কিন্তু merge করা প্রতিটা লাইনের দায়িত্ব ডেভেলপারের।**

---

## ১. সেটআপ (দিন ১, ~১ ঘণ্টা)

### ১.১ যা লাগবে
- Node.js 20 LTS বা নতুন ভার্সন, Git, VS Code (চাইলে)।
- Claude-এর অ্যাকাউন্ট। Pro, Max, Team প্ল্যান বা API key দিয়ে চলে। টিমে কাজ করলে **Team প্ল্যান** ভালো।
- ইনস্টল করার নিয়ম সময়ের সাথে বদলায়, তাই অফিসিয়াল নির্দেশনা দেখুন: https://docs.claude.com/en/docs/claude-code
  - npm দিয়ে ইনস্টল: `npm install -g @anthropic-ai/claude-code`
  - চেক করুন: `claude --version`
- VS Code-এ diff দেখার জন্য **Claude Code extension** ইনস্টল করুন।

### ১.২ প্রজেক্ট তৈরি
```bash
npx create-next-app@latest health-connect-web --typescript --tailwind --eslint --app --src-dir
cd health-connect-web
git init && git add -A && git commit -m "Initial Next.js app"
```

### ১.৩ ডিজাইন ফাইল কপি (শুধু পড়ার জন্য রেফারেন্স)
প্রজেক্টের ভেতরে `design/` ফোল্ডার বানান:

```
design/
  boards/     ← সব *.dc.html, _runtime/ ফোল্ডার, assets/ ফোল্ডার, index.html
  handoff/    ← developer-guide.md, PRD.md, ERD.md, এই ফাইল, components.md, tokens
  data/       ← handoff/data/*.json (১২টা ক্যাটাগরি + ল্যাব mock ডাটা)
```

> ⚠️ **কপি করবেন না:**
> - `.playwright-mcp` ফোল্ডার। এতে ব্যক্তিগত ডাটাসহ স্ক্রিনশট আছে।
> - কোনো `.mp4` ভিডিও।
> - `agency/` ফোল্ডার। এটা ডিজাইন স্টুডিওর ভিজুয়ালাইজেশন, প্রোডাক্টের অংশ নয়।
>
> **mock ডাটা সম্পর্কে:** `data/*.json`-এর প্রোডাক্টের নাম, দাম আর `img` লিংক placeholder। লঞ্চের আগে আসল ক্যাটালগ দিয়ে বদলাতে হবে। ছবির লিংক বাইরের CDN-এ, তাই প্রোডাকশনে ব্যবহার করা যাবে না।

বোর্ড দেখতে চালান:

```bash
npx serve design/boards -l 5500
```

তারপর ব্রাউজারে খুলুন http://localhost:5500/index.html

### ১.৪ Claude চালু করা
```bash
claude          # প্রজেক্ট ফোল্ডারে চালাবেন, প্রথমবার লগইন চাইবে
/init           # একবার চালান, তারপর তৈরি হওয়া CLAUDE.md নিচের ফাইল দিয়ে বদলে দিন
```

---

## ২. CLAUDE.md — Claude-এর "নিয়মের বই"

Claude প্রতিটা সেশনের শুরুতে এই ফাইল পড়ে। তাই নিয়মগুলো এখানে লিখে রাখলে বারবার বলতে হয় না। নিচের লেখাটা প্রজেক্টের রুটে `CLAUDE.md` নামে রাখুন।

> এটা `developer-guide.md`-এর ৪.২ সেকশনের CLAUDE.md-এর **আপডেট করা ভার্সন**। ৫ ডিসেম্বরের ক্লায়েন্ট সিদ্ধান্তগুলো এতে যোগ করা আছে। দুটোয় অমিল থাকলে এটা মানবেন।

```markdown
# Health Connect web: rules for Claude

## Project
Online pharmacy + health marketplace for Bangladesh. Phase 1 = Store (medicine + health products,
cart, checkout, orders, account, prescriptions). Phase 2 = Lab tests, Doctors.
Stack: Next.js App Router, TypeScript strict, Tailwind (hc tokens), Radix UI, lucide-react,
TanStack Query, Zustand (cart), React Hook Form + Zod, Vitest, Playwright, axe-core.

## Sources of truth (read before building a page)
- Boards: design/boards/<Name>.dc.html (desktop) and M<Name>.dc.html (phone, 390 px).
  Boards are specs, not production code. Templates use {{bindings}}, <sc-if> = conditional,
  <sc-for> = list map; logic is in `class Component extends DCLogic { renderVals() }`.
- Requirements: design/handoff/PRD.md (FR-xxx, BR-xx). Data model: design/handoff/ERD.md.
- Stack, routes, API: design/handoff/developer-guide.md (wins over older handoff files).
- Mock data: design/data/*.json (placeholders; never hard-code them into components).

## Locked by the client (do not redesign)
1. Header, 3 desktop rows: logo · Deliver to · search + green Search button · Upload prescription ·
   Account · Orders · Inbox · outline cart icon with red count. Row 2: offers chip · All / Store /
   Lab tests / Doctor tabs · Health tips · Order by phone. Row 3: 12 departments, scrollable with arrows.
   On tablet/phone it may collapse, but cart, Account and the 4 service tabs always stay visible.
2. Cart: header cart opens a drawer (persistent right rail >= 1280 px), Store and Lab tabs.
3. Shop category pages have NO sidebar and NO filters (category-home layout: banner slider →
   Shop by category tiles → shelves → Top brands → tiles/chips → All products + Load more → About + FAQ).
   Filters are allowed only on the lab listing.
4. Clicking a product card opens that product's page (/product/[id]/[slug]); tiles and "See all"
   stay inside the category (never jump to Search).

## Behaviour rules
- Store and Lab are separate orders. Never mix lines.
- "Add" on medicine opens Select quantity (strips/boxes up to max); other products add 1.
- Account ≠ Patient. One account manages many patients; prescriptions and lab bookings belong to a patient.
  Sign-up creates an account only, never a patient.
- Rx medicine: can be added and checked out; one prescription upload per Store order;
  the order is not packed until a pharmacist approves the prescription.
- Out of stock → "Notify me" instead of Add to cart.
- Payment: only Online Payment and Cash On Delivery. One optional note per order (max 300 chars).
- OrderItem stores a price snapshot (name, pack, unit price, discount) at purchase time.
- Lab (Phase 2): one centre per lab order, chosen by the user; nothing pre-selected, A–Z default sort.

## House rules
- English only UI. Never show the reference marketplace's name or logo.
- Never highlight, feature or pre-select any lab/hospital partner.
- Colours only from hc tokens. Primary green #2E7D55. Red #E3262B ONLY for cart count, logo and
  quantity counts. Discount badges are green. Exception: the Rx badge uses the dark-red warning token.
- Never write "999" anywhere. Hotline / 24/7 ambulance: 09606-990000. Support: support@healthconnectbd.com.
- Footer: "Trade licence TRAD/DSCC/033977/2023 · Copyright CRA-30609". No drug licence number.
- 44 px touch targets, visible :focus-visible, WCAG AA contrast, alt text, real text (no text in images).
- No horizontal scroll at 360, 390, 768, 1024, 1280, 1440, 1920.

## Code style
- Server components by default; "use client" only for interactive parts.
- Types + Zod schemas in src/lib/models; pricing in src/lib/cart/pricing.ts (pure, unit-tested).
- Every data view has loading, empty and error states.
- Never commit .env*, keys or real customer data.

## How to work
- Before editing, name the board(s) and FR ids you are following.
- Plan first. Wait for approval if the change touches more than 5 files.
- After changes run: npm run lint && npx tsc --noEmit && npm test && npx playwright test
  and paste the real result. Never claim "done" if a check fails.
```

---

## ৩. প্রতিদিনের কাজের ধাপ (প্রতিটা ফিচারে এভাবে)

| ধাপ | কী করবেন | Claude-কে কী বলবেন (উদাহরণ) |
|---|---|---|
| ১. ব্রাঞ্চ | `git checkout -b feat/m4-category` | – |
| ২. Plan | আগে শুধু প্ল্যান চান | `Plan only, no edits. Build /category/[slug] from Category.dc.html and MCategory.dc.html (FR-0xx). List files you will create/change.` |
| ৩. রিভিউ | প্ল্যান পড়ুন। অপ্রয়োজনীয় ফাইল বা বানানো API ফিল্ড থাকলে বাতিল করুন | `Don't touch the header. Use the CategoryPage type from src/lib/models.` |
| ৪. Build | অনুমতি দিন। প্রতিটা diff দেখুন | `Go ahead.` |
| ৫. Test | Claude-কে দিয়ে টেস্ট চালান, নিজেও চালান | `Run the check command and paste the output.` |
| ৬. চোখে মেলান | ৩৯০ আর ১৪৪০ px-এ বোর্ড আর অ্যাপ পাশাপাশি খুলে দেখুন | স্ক্রিনশট টেনে Claude-এ দিয়ে বলুন: `Compare with the board screenshot; list differences.` |
| ৭. রিভিউ | `/code-review` চালান | `/code-review` তারপর `also check the rules in CLAUDE.md` |
| ৮. PR | FR ID, স্ক্রিনশট আর টেস্টের আউটপুট দিন | `Write a PR description: boards, FR ids, rules touched, test output.` |
| ৯. মানুষের রিভিউ | টিমের একজন রিভিউ করবে, তারপর merge | – |

**বোর্ড Claude-কে কীভাবে দেবেন:**
- ফাইলের পাথ দিন: `Read design/boards/Product.dc.html — focus on the <x-dc> template and the Component class.`
- বোর্ডটা ব্রাউজারে ৩৯০ আর ১৪৪০ px-এ খুলে স্ক্রিনশট নিন। স্ক্রিনশট Claude-এ টেনে দিন। **মার্কআপ আর স্ক্রিনশট একসাথে দিলে ফল সবচেয়ে ভালো হয়।**
- এই ক্রমে চান: আগে মার্কআপ, তারপর behaviour, শেষে responsive।

---

## ৪. মাইলস্টোন অনুযায়ী prompt (কপি করে পেস্ট করুন)

> প্রতিটা মাইলস্টোনের জন্য আলাদা ব্রাঞ্চ। শুরুর আগে commit করে নিন। বড় কাজের আগে `/clear` দিয়ে নতুন সেশন খুলুন, এতে Claude-এর context পরিষ্কার থাকে।

### M0 — ডাটাবেস আর API-এর ভিত্তি (ব্যাকএন্ড, সপ্তাহ ১)
```
Read CLAUDE.md, design/handoff/ERD.md and developer-guide.md section 3.4–3.5.
Plan only: propose the backend setup (Prisma + PostgreSQL unless we decide otherwise),
the Phase 1 schema from ERD.md (Account, Patient, Address, Category, Brand, Manufacturer, Generic,
Product, PackSize/Variant, ProductImage, Inventory, Cart, CartItem, Order, OrderItem with price snapshot,
Payment, Shipment, TrackingEvent, Prescription, Coupon, CouponRedemption, Review, Wishlist,
StockNotification, Notification, CategoryHomeSection/Banner). Include Phase 2 tables only as
commented TODO. List indexes and constraints (C1–C10 in ERD.md). No code yet.
```
প্ল্যান অনুমোদনের পর:
```
Implement the schema and the first migration. Add a seed script that loads design/data/*.json
into Category, Product and CategoryHomeSection (mark all seeded products as placeholder=true).
Write unit tests for the seed mapping.
```

### M1 — Foundation (ফ্রন্টএন্ড, দিন ১)
```
Read CLAUDE.md and developer-guide.md sections 1.2 and 3. Set up Tailwind with the hc tokens
(tailwind.config.ts + src/styles/globals.css), Inter font, focus-visible rules, the folder structure
from 3.2, and TypeScript models + Zod schemas from 3.4 in src/lib/models. Add Vitest, Testing Library,
Playwright projects for 360, 390, 768, 1024, 1280, 1440, 1920, and axe-core. No pages yet. Plan first.
```

### M2 — UI kit (দিন ২–৩)
```
Using design/boards/StyleGuide.dc.html and design/handoff/components.md, build src/components/ui:
Button (primary, secondary, soft, ghost; 44/50/54), Input, Select, Textarea, Checkbox, Radio, Badge
(discount = green, Rx = dark-red warning), StatusPill, Dialog, BottomSheet, Toast, Tabs, Accordion,
Breadcrumb, Pagination, EmptyState, Skeleton. Every state, keyboard support, focus rings.
Add /dev/kit showing every component and state, plus a Playwright + axe test.
```

### M3 — Header, শেল আর কার্ট ড্রয়ার (দিন ৪–৫) ⭐ সবচেয়ে জরুরি
```
Build the locked Header exactly as described in CLAUDE.md ("Locked by the client" #1), following
design/boards/Main.dc.html (desktop) and MHome.dc.html / MCategory.dc.html (phone).
Also: CategoryBar with the 12 departments + scroll arrows + MegaMenu, LocationPicker, SearchBar with
suggestions, BottomNav (phone), Footer (trade licence line, no drug licence), and CartDrawer in
app/layout.tsx: opens from the header cart on every page, persistent 420 px right rail at >= 1280,
sheet below, full screen on phones, Store and Lab tabs. Cart state = Zustand store persisted to
localStorage. Red only for the cart count. No horizontal scroll at any width. Plan first.
```

### M4 — স্টোর: হোম, ১২টা ক্যাটাগরি, প্রোডাক্ট (সপ্তাহ ২)
```
Build /, /store, /category/[slug] (12 slugs) and /product/[id]/[slug] from Main, Store, Category,
MCategory, Product, MProduct, HealthProduct and MHealthProduct boards.
- Category page = category-home layout, NO sidebar/filters. Sections come from CategoryPage data
  (design/data/category-<slug>.json behind src/lib/api), rendered in the given order: banner slider,
  Shop by category tiles, shelves (tinted where tint=true), Top brands panels, tiles/chips,
  All products grid (12 + Load more), About + FAQ. Tiles and "See all" stay on the page.
- ProductCard (one component everywhere): image, % off (green), Rx badge, 24h delivery, name, pack,
  rating, MRP + price, Add. Medicine Add opens SelectQuantity ("20 Tablets (2 Strips)"); then the
  button shows the quantity and the header count updates. Card click → /product/[id]/[slug].
- Product page: Rx notice, generic + manufacturer (medicine) or brand (others), pack-size chips with
  per-unit price, ratings & reviews (distribution bars, filters, sort, verified buyer, Write a review
  dialog), out-of-stock → Notify me + same-generic alternatives, Similar products,
  Frequently bought together.
Unit-test the quantity label builder and pricing. Plan first.
```

### M6 — কার্ট আর চেকআউট (সপ্তাহ ৩–৪)
```
Build /cart and /checkout from Cart, MCart, Checkout, MCheckout. Keep the cart behaviour from M3.
Store order: app-style address row, one prescription upload if any line is Rx, coupon (HCWEB10:
10% off up to ৳200, first web order), one note, payment Online (default) or COD.
POST /api/v1/checkout with server-side validation (developer-guide 3.5), create OrderItem price
snapshots, then /payment/[orderId]. Playwright tests for the full flow at 390 and 1440. Plan first.
```

### M7 — অ্যাকাউন্ট, রোগী, অর্ডার (সপ্তাহ ৪–৫)
```
Build /login (phone OTP), /account/[section] (profile, patients, addresses, prescriptions, wishlist),
/account/orders with Store / Lab / Doctor tabs and status filters, /orders/[id], /track/[id],
/notifications. Sign-up creates an Account only; patients are added separately. Plan first.
```

### M8 — কনটেন্ট, SEO আর শেষ ঘষামাজা (সপ্তাহ ৫–৬)
```
Build content and legal pages, NotFound, metadata, sitemap, robots, Open Graph, JSON-LD (Product,
BreadcrumbList, FAQPage). Run the QA checklist in developer-guide.md section 7 and fix every failure.
Report honestly what is left.
```

### ফেজ ২ — ল্যাব (M5) আর ডাক্তার
ফেজ ১ লাইভ হওয়ার পর `developer-guide.md` ৪.৪-এর M5 prompt আর M7-এর ডাক্তার অংশ ব্যবহার করবেন। প্রতিবার prompt-এ যোগ করবেন:

`No partner is pre-selected or highlighted; default sort A–Z.`

> ⚠️ ল্যাবের বোর্ডে এখনো একটা জানা সমস্যা আছে: একটা ল্যাব default হিসেবে দেখানো। **বোর্ড নয়, নিয়ম মানবেন।**

---

## ৫. Claude-এর যে ফিচারগুলো কাজে লাগবে

| ফিচার | কখন | কীভাবে |
|---|---|---|
| **Plan mode** | বড় কাজের আগে | `Shift+Tab` চেপে plan mode চালু করুন, অথবা লিখুন `Plan only, no edits` |
| **/clear** | নতুন মাইলস্টোন বা ফিচার শুরুর সময় | পুরনো আলোচনা মুছে context পরিষ্কার করে |
| **/compact** | লম্বা সেশনে | আলোচনা সংক্ষেপ করে জায়গা খালি করে |
| **Subagent** | আলাদা ছোট কাজে | `Use a subagent to list every state in Cart.dc.html` / `…to write Playwright tests for checkout` / `…to audit 44 px targets` |
| **কাস্টম এজেন্ট** | একই কাজ বারবার হলে | `.claude/agents/board-reader.md` (শুধু বোর্ড পড়ে কম্পোনেন্ট আর স্টেট লিস্ট দেয়), `a11y-auditor.md` |
| **/code-review** | প্রতিটা PR-এর আগে | আসল বাগ ঠিক করুন, বাকিগুলোর কারণ লিখে উত্তর দিন |
| **/security-review** | auth, পেমেন্ট আর আপলোডের পর, আর লঞ্চের আগে | – |
| **Permissions** | প্রথম দিন | কোন কমান্ড প্রশ্ন ছাড়া চলবে (যেমন `npm test`) সেটা `/permissions` দিয়ে ঠিক করুন। `rm`, `git push` আর deploy সবসময় জিজ্ঞেস করে চলবে |

---

## ৬. Claude-এর কাজ কীভাবে যাচাই করবেন

**নিচের যেকোনো একটা দেখলেই সেই কাজ বাতিল করে আবার prompt দিন:**
- বানানো API ফিল্ড, বা hard-code করা দাম অথবা সীমা।
- টোকেনের বাইরের রং। ডিসকাউন্ট বা অন্য কোনো জায়গায় লাল রং।
- হেডারের ডিজাইনে পরিবর্তন। ক্যাটাগরি পেজে সাইডবার বা ফিল্টার।
- কোনো ল্যাব বা হাসপাতাল আগে থেকে সিলেক্ট করা, বা লিস্টে প্রথমে রাখা।
- `outline: none`, ১২ px-এর ছোট লেখা, ৪৪ px-এর ছোট বাটন।
- loading, empty বা error স্টেট না থাকা।
- "done" বলেছে, কিন্তু টেস্টের আউটপুট দেখায়নি।

**ভুল হলে:**
```bash
git restore .                # এখনো commit না করা পরিবর্তন বাতিল
git reset --hard HEAD        # শুধু নিজের feature ব্রাঞ্চে
```
তারপর নতুন prompt দিন। prompt-এ লিখুন **কী ভুল হয়েছিল আর কী চান**, যেমন:
`The discount badge must be green (token hc-primary-soft), not red. Fix only that.`

---

## ৭. টিমে কাজ ভাগ

| ভূমিকা | মাইলস্টোন | নোট |
|---|---|---|
| ফ্রন্টএন্ড ১ | M1 → M2 → M3 | শেল আর কার্ট সব পেজে লাগে, তাই সবার আগে |
| ফ্রন্টএন্ড ২ | M3 শেষ হলে M4, তারপর M6 | M3-এর আগে ProductCard বানাতে পারেন (M2-এর UI kit দিয়ে) |
| ব্যাকএন্ড | M0 → API (catalog, cart, checkout, prescription, orders, auth) | প্রথম ২ সপ্তাহ mock JSON দিয়ে ফ্রন্টএন্ডকে চালু রাখুন |
| QA | প্রতিটা PR | ৩৬০, ৭৬৮, ১০২৪ আর ১৪৪০ px; axe; CLAUDE.md-এর নিয়ম ধরে চেকলিস্ট |
| টেক লিড | সব PR-এর চূড়ান্ত রিভিউ | ERD আর স্কিমা অনুমোদন, `main` ব্রাঞ্চ প্রটেক্ট |

**Git-এর নিয়ম:**
- `main` সবসময় deploy করার মতো অবস্থায় থাকবে। শুধু PR দিয়ে merge হবে, আর CI পাস করতে হবে (lint, tsc, unit, Playwright, axe)।
- ব্রাঞ্চের নাম: `feat/m3-cart-drawer`, `fix/category-tile-link`।
- প্রতিটা PR-এ দিতে হবে:
  - বোর্ডের নাম, FR ID
  - ৩৯০ আর ১৪৪০ px-এর স্ক্রিনশট
  - টেস্টের আউটপুট
- প্রতিটা PR-এর preview deploy করুন (যেমন Vercel), যাতে বস ফোনে দেখে নিতে পারেন।

---

## ৮. খরচ আর নিরাপত্তা

- **খরচ কমানোর উপায়:**
  - এক সেশনে এক কাজ করুন, কাজ শেষে `/clear`।
  - বিশাল বোর্ড পুরোটা না দিয়ে দরকারি অংশটুকু দেখান।
  - ছোট আর পরিষ্কার prompt দিন।
- **সিক্রেট:**
  - `.env`, পেমেন্ট গেটওয়ের key আর আসল কাস্টমারের ডাটা Claude-এর prompt-এ দেবেন না, কমিটও করবেন না।
  - প্রথম দিনেই এগুলো `.gitignore`-এ যোগ করুন।
- **ব্যক্তিগত ডাটা:** টেস্টে বানানো নাম আর ফোন নম্বর ব্যবহার করবেন। আসল মানুষের ডাটা নয়।
- **Claude ভুল করতে পারে।** প্রতিটা diff পড়ুন, টেস্ট চালান। প্রতিটা PR-এ একজন মানুষ রিভিউ করবে, AI রিভিউ শুধু বাড়তি সাহায্য।

---

## ৯. "Done" কখন বলবেন (Definition of Done)

- [ ] সংশ্লিষ্ট বোর্ডের সাথে behaviour ১০০% মিলেছে (পিক্সেল সামান্য এদিক-ওদিক চলবে)।
- [ ] PRD-এর FR-এর সব acceptance criteria পূরণ হয়েছে।
- [ ] CLAUDE.md-এর লক করা জিনিস আর নিয়ম ভাঙেনি।
- [ ] `npm run lint && npx tsc --noEmit && npm test && npx playwright test` সব পাস করেছে।
- [ ] ৩৬০ থেকে ১৯২০ px-এর কোথাও আড়াআড়ি স্ক্রল নেই। axe-এ কোনো গুরুতর সমস্যা নেই।
- [ ] loading, empty আর error স্টেট আছে।
- [ ] `/code-review` চালিয়ে আসল সমস্যাগুলো ঠিক করা হয়েছে।
- [ ] PR-এ স্ক্রিনশট, FR ID আর টেস্টের আউটপুট আছে। একজন মানুষ অনুমোদন দিয়েছে।

---

## ১০. সমস্যা হলে

| সমস্যা | সমাধান |
|---|---|
| Claude বোর্ড ঠিকমতো বুঝছে না | স্ক্রিনশট দিন। শুধু একটা অংশ (যেমন একটা `<section>`) দেখান। ধাপে ধাপে চান |
| একই ভুল বারবার করছে | ভুলটা CLAUDE.md-এ নিয়ম হিসেবে যোগ করুন, তারপর `/clear` দিয়ে নতুন সেশনে চেষ্টা করুন |
| অনেক ফাইল একসাথে বদলাচ্ছে | `Plan only` বলে প্ল্যান চান, কাজ ছোট ভাগে করান, ৫টার বেশি ফাইল হলে অনুমোদন নিয়ে এগোতে বলুন |
| টেস্ট ফেল করছে কিন্তু Claude বলছে "done" | `Paste the full test output. Fix failures before saying done.` |
| বোর্ড আর PRD-এ অমিল | **নিয়ম (CLAUDE.md / PRD) মানবেন।** অমিলটা টিম লিডকে জানাবেন |
| ডিজাইন নিয়ে প্রশ্ন | আগে বোর্ড ব্রাউজারে চালিয়ে দেখুন → তারপর PRD-তে FR খুঁজুন → তারপর প্রজেক্ট লিডকে জিজ্ঞেস করুন |
