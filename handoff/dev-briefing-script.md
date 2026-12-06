# Health Connect web: developer briefing script

Kar jonno: developer team ar tech lead. Ke bolbe: project lead (apni).
Somoy: mot 30–35 minute (25 min bola + 10 min proshno-uttor).
Ki ki lagbe: projector ba screen share, ei PC on rakhte hobe, ar shobai ekoi network-e thakbe.

Link gulo (meeting-er age browser tab-e khule rakhun):

| # | Ki | Link |
|---|---|---|
| A | Design board-er list | http://192.168.1.40:8080/index.html |
| B | Home page | http://192.168.1.40:8080/Main.dc.html |
| C | Category page | http://192.168.1.40:8080/Category.dc.html?c=medicine |
| D | Product page | http://192.168.1.40:8080/Product.dc.html |
| E | Mobile category | http://192.168.1.40:8080/MCategory.dc.html?c=beauty |
| F | PRD + ERD | http://192.168.1.40:8080/handoff/prd-erd.html |
| G | Developer guide | http://192.168.1.40:8080/handoff/developer-guide.html |
| H | Style guide (token, component) | http://192.168.1.40:8080/StyleGuide.dc.html |

> Note: `[SHOW X]` mane oi somoy screen-e link X dekhaben. `>` diye shuru hoya line gulo holo apni ja bolben.

---

## Part 1 — Project ki (3 min)

`[SHOW B]`

> Assalamu alaikum shobai. Aaj ami Health Connect web-er pura design ar build plan explain korbo. Shesh-e proshno-uttor thakbe.
>
> Health Connect holo Bangladesh-er ekta online pharmacy ar health marketplace. Tin ta service ache: **Store** (medicine ar health product), **Lab tests**, ar **Doctor**. Prothom phase-e amra shudhu **Store** banabo. Lab ar Doctor ashbe Phase 2-te.
>
> Design-ta ekta boro bazar-chena pharmacy site-er pattern follow kore, karon customer ei flow-te obbhosto. Kintu color, banner, brand amader nijer. Design-e jei product-er nam, dam ar chobi dekhben, segulo **placeholder**. Launch-er age amader database theke ashol data boshbe.

---

## Part 2 — Design files kivabe porben (4 min)

`[SHOW A]`

> Protita page ekta `.dc.html` file, amra eta-ke "board" boli. Mot 61 ta board ache. Nam `M` diye shuru hole seta mobile version, jemon `Category` holo desktop ar `MCategory` holo phone.
>
> Board gulo shudhu chobi na, browser-e kaj kore. Click korle cart-e jog hoy, drawer khule, tab bodlay. Tai behaviour bujhte board-ta browser-e chalaben, shudhu dekhe ber kora jabe na.
>
> Layout shob flex ar grid diye banano. Figma-te import korle auto-layout hishebe ashbe, tai Figma Dev Mode theke spacing ar size nite parben.

`[SHOW H]`

> Color, font, spacing ar button-er size shob ei StyleGuide-e token hishebe deya ache. Code-e kono color hardcode korben na, shob token theke nite hobe.

---

## Part 3 — Je niyom gulo bhanga jabe na (5 min)

> Egula client-er shiddhanto. Code review-te egula age check hobe.

1. **Header lock kora.** Approved header-er 3 ta row: logo, location, search, Upload prescription, Account, Orders, Inbox ar outline cart (red count shoho). Tarpor All / Store / Lab tests / Doctor tab. Tarpor 12 ta department. Design bodlano jabe na. Tablet ar phone-e shudhu responsive bhabe chhoto hobe.
2. **Cart-er behaviour.** Header-er cart ar right side-er drawer ba rail jemon ache temon thakbe. Store ar Lab-er cart alada tab-e.
3. **Red color.** `#E3262B` shudhu cart count, logo ar quantity count-e. Discount badge sobuj. Ekmatro exception holo Rx badge, jeta dark red warning.
4. **Primary color.** Sobuj `#2E7D55`.
5. **Kono lab ba hospital highlight kora jabe na.** Kono lab ba hospital "featured" ba pre-selected hobe na. List-e A–Z ba user je sort bechhe ney, shei order-e dekhabe.
6. **Shop category page-e sidebar ba filter thakbe na.** Category-home layout hobe: banner, shelf, brand, tile, all products. Shudhu lab listing-e filter thakte pare.
7. **UI shudhu English-e.**
8. **Account ar Patient alada jinish.** Ekta account onek patient (family member) manage korte pare. Prescription ar lab booking patient-er sathe judbe, account-er sathe na.
9. **Rx medicine.** Cart-e add kora ar checkout kora jabe, kintu pharmacist prescription verify na kora porjonto pack hobe na.
10. **Contact.** Hotline 09606-990000. Kothao "999" dekhano jabe na. Footer-e trade licence TRAD/DSCC/033977/2023 ar copyright CRA-30609 thakbe. Drug licence number dekhano hobe na.

---

## Part 4 — Live demo (6 min)

`[SHOW C]`

> Eta Medicine category. Upore banner slider, tarpor "Shop by category" tile, tarpor product shelf. Kono kono shelf-er pechone halka rong-er band ache. Tarpor Top brands, General conditions tile, tarpor "All products" ar "Load more", shob sheshe About ar FAQ. Mot 12 ta department, URL hobe `?c=beauty`, `?c=pet-care` evabe.

*(Demo: ekta tile-e click korun. Page-ta "All products"-e scroll kore jabe. Tarpor ekta product-er "Add"-e click korun. "Select quantity" khulbe. Ekta quantity bechhe nin. Button-e quantity dekhabe, ar header-er cart count bere jabe.)*

> Medicine strip ba box hishebe bikri hoy, jemon "20 Tablets (2 Strips)". Onno product piece hishebe bikri hoy.

`[SHOW D]`

> Product page. Ekhane Rx notice, generic, manufacturer, pack size chip-e per-unit dam, reviews ar rating, "Similar products" ar "Frequently bought together" ache.

*(Demo: "Preview stock state" switch-e "Out of stock" chapun. Add to cart-er jaygay "Notify me" button ashbe.)*

`[SHOW E]`

> Phone-e uporer tab-e Store, Lab ar Doctor. Tar niche department-er chip, ar screen-er niche bottom nav.

---

## Part 5 — PRD ar ERD (4 min)

`[SHOW F]`

> PRD-te 57 ta functional requirement ache. Protita-r ID ache, jemon FR-001, ar protita-r sathe acceptance criteria. Pull request-e kon FR kora hoyeche seta lekhben. Business rule gulo BR-01 theke BR-15 porjonto, uporer niyom gulo-i.
>
> ERD-te 42 ta entity. Core holo Account, Patient, Address, Product, Variant ba PackSize, Cart, Order, OrderItem, Prescription, Review, Coupon. Ekta important rule: OrderItem-e kenar shomoyer dam snapshot kore rakhte hobe, jate pore product-er dam bodlaleo purono order-er dam na bodlay. Lab ar Doctor-er table gulo-o ERD-te ache, jate Phase 2-te schema bhangte na hoy.

---

## Part 6 — Kivabe build korben (5 min)

`[SHOW G]`

> Stack: **Next.js (App Router) + TypeScript (strict), Tailwind** (amader token diye), Radix UI, lucide-react icon, TanStack Query, Zustand (cart), React Hook Form + Zod. Testing-er jonno Vitest, Playwright (360 theke 1920 width) ar axe (accessibility).
>
> Developer guide-er section 4-e protita milestone-er jonno ready prompt deya ache. Claude Code use korle shudhu oi prompt paste korben. Claude age plan dekhabe, apnara review korben, tarpor build hobe.

Milestone plan (PRD Phase 1):

| Milestone | Ki banabe | Somoy |
|---|---|---|
| M1 Foundation | Project setup, Tailwind token, folder structure, model + Zod schema, test setup | Day 1 |
| M2 UI kit | Button, Input, Dialog, Toast, Tabs… shob state-shoho, `/dev/kit` page | Day 2–3 |
| M3 Shell | Header (locked design), category bar, search, bottom nav, footer, **cart drawer** | Day 4–5 |
| M4 Store | Home, Store, Category (12 department), Product page | Week 2 |
| M6 Cart + Checkout | Cart, checkout, Rx upload, payment (Online / COD) | Week 3–4 |
| M7 Account + Orders | Login (phone OTP), account, patient, orders, tracking, notifications | Week 4–5 |
| M8 Content + SEO | Policy page, sitemap, JSON-LD, QA checklist pass | Week 5–6 |
| Phase 2 | M5 Lab, Doctor | Phase 1-er pore |

> Kaj vag kora:
> - **Frontend dev 1:** M1, M2, M3. Shell ar cart drawer protita page-e lagbe, tai eta age shesh korte hobe.
> - **Frontend dev 2:** M3 shesh holei M4 shuru korbe (category ar product).
> - **Backend dev:** ERD theke database migration, tarpor developer guide section 3.5-er API (catalog, cart, checkout, prescription). Prothom 2 week-e mock JSON diye frontend-ke unblock korbe.
> - **QA:** protita PR-e developer guide section 7-er checklist chalabe. Width 360, 768, 1024 ar 1440-e kothao horizontal scroll thakbe na, touch target minimum 44 px, contrast AA.

Workflow:

1. Protita milestone-er jonno alada git branch.
2. PR-e kon FR kora hoyeche, desktop ar mobile screenshot, ar test pass-er proof dite hobe.
3. Board-er sathe pixel milanor dorkar nai, kintu behaviour ar niyom 100% milte hobe.
4. Developer guide-er "Replace before launch" list theke placeholder product, chobi ar dam launch-er age replace korte hobe.

---

## Part 7 — Proshno-uttor (10 min)

Shombhabbo proshno ar uttor:

| Proshno | Uttor |
|---|---|
| Design-e product data kothay? | `design/data` JSON file gulo mock API hishebe use korun. Launch-er age ashol database. |
| Header ki amra improve korte pari? | Na, design lock kora. Shudhu responsive behaviour ar accessibility fix kora jabe. |
| Lab ar Doctor kokhon? | Phase 2-te. Schema ekhon theke ERD-te ache. |
| Figma file kokhon pabo? | Board approve hole pura project Figma-te convert kora hobe. Ekhon board-i source of truth. |
| Payment gateway kon ta? | PRD-er "Open questions"-e ache. Client-er sathe confirm kore janabo. |
| Admin panel? | Ei PRD-r scope-e nai. Pharmacist ar ops-er jonno shudhu API ache, admin UI pore alada PRD-te. |

> Shesh kotha: dorkari document tin ta. Developer guide, PRD + ERD, ar board gulo. Kono confusion hole age board browser-e chaliye dekhben, tarpor PRD-te FR ID khujben, tarpor amake jiggesh korben. Dhonnobad.

---

## Meeting-er por developer-der kaj (checklist)

- [ ] Developer guide section 0 (10 minute-er quick start) porben.
- [ ] Developer guide-er CLAUDE.md (section 4.2) copy kore repo-r root-e rakhben.
- [ ] Board gulo nijer machine-e copy korben (`design/boards`). `.playwright-mcp` folder ar video file copy korben na.
- [ ] PRD-er page inventory dekhe nijer milestone-er page gulo chinhito korben.
- [ ] Backend: ERD theke migration likhben, tarpor tech lead review korbe.
- [ ] Protita PR-e QA checklist (developer guide section 7) pass korte hobe.
