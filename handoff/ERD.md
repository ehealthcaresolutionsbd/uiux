# Health Connect web: Entity Relationship Design (ERD)

Version 1.0 · Companion to [PRD.md](PRD.md) and [developer-guide.md](developer-guide.md) (§3.4 TypeScript models, §3.5 API). Target: PostgreSQL. All ids `uuid` unless noted; all tables have `created_at`, `updated_at timestamptz`. Money is `numeric(12,2)` BDT.

## 1. Diagram

```mermaid
erDiagram
  ACCOUNT ||--o{ PATIENT : manages
  ACCOUNT ||--o{ ADDRESS : has
  ACCOUNT ||--o{ CART : owns
  ACCOUNT ||--o{ ORDER : places
  ACCOUNT ||--o{ WISHLIST : saves
  ACCOUNT ||--o{ STOCK_NOTIFICATION : requests
  ACCOUNT ||--o{ NOTIFICATION : receives
  ACCOUNT ||--o{ REVIEW : writes
  PATIENT ||--o{ PRESCRIPTION : owns
  CATEGORY ||--o{ CATEGORY : parent_of
  CATEGORY ||--o{ PRODUCT : contains
  CATEGORY ||--o{ CATEGORY_HOME_SECTION : lays_out
  BRAND ||--o{ PRODUCT : brands
  MANUFACTURER ||--o{ BRAND : owns
  MANUFACTURER ||--o{ PRODUCT : makes
  GENERIC ||--o{ PRODUCT : active_ingredient
  PRODUCT ||--o{ PRODUCT_VARIANT : sold_as
  PRODUCT ||--o{ PRODUCT_IMAGE : shows
  PRODUCT ||--o{ REVIEW : rated_by
  PRODUCT_VARIANT ||--|| INVENTORY : stocked
  PRODUCT_VARIANT ||--o{ CART_ITEM : in
  PRODUCT_VARIANT ||--o{ ORDER_ITEM : ordered
  PRODUCT ||--o{ WISHLIST : listed
  PRODUCT ||--o{ STOCK_NOTIFICATION : watched
  CART ||--o{ CART_ITEM : contains
  CART }o--o| COUPON : applies
  ORDER ||--o{ ORDER_ITEM : contains
  ORDER ||--o{ PAYMENT : paid_by
  ORDER ||--o{ SHIPMENT : shipped_as
  SHIPMENT ||--o{ TRACKING_EVENT : logs
  ORDER }o--|| ADDRESS : ships_to
  ORDER }o--|| PATIENT : for
  ORDER }o--o| COUPON : uses
  ORDER ||--o{ ORDER_PRESCRIPTION : requires
  PRESCRIPTION ||--o{ ORDER_PRESCRIPTION : attached
  PRESCRIPTION ||--o{ PRESCRIPTION_ITEM : lists
  PRESCRIPTION_ITEM }o--o| PRODUCT : maps_to
  REVIEW ||--o{ REVIEW_IMAGE : has
  ORDER_ITEM ||--o| REVIEW : verifies
  BANNER }o--o| CATEGORY : placed_on
  LAB_PARTNER ||--o{ LAB_TEST_OFFER : prices
  LAB_TEST ||--o{ LAB_TEST_OFFER : offered_as
  LAB_PACKAGE ||--o{ LAB_PACKAGE_TEST : includes
  LAB_TEST ||--o{ LAB_PACKAGE_TEST : part_of
  ACCOUNT ||--o{ LAB_BOOKING : books
  LAB_BOOKING ||--o{ LAB_BOOKING_PATIENT : covers
  PATIENT ||--o{ LAB_BOOKING_PATIENT : tested
  LAB_TEST_OFFER ||--o{ LAB_BOOKING_PATIENT : booked
  SPECIALTY ||--o{ DOCTOR : groups
  DOCTOR ||--o{ SLOT : offers
  SLOT ||--o| CONSULTATION : booked_by
  PATIENT ||--o{ CONSULTATION : attends
  CONSULTATION ||--o| PRESCRIPTION : issues

  ACCOUNT {

    uuid id PK

    string phone UK

    string email

    string status

  }
  PATIENT {
    uuid id PK
    uuid account_id FK
    string full_name
    string relation
    date dob
    string gender
  }
  ADDRESS {
    uuid id PK
    uuid account_id FK
    string area
    string line1
    bool is_default
  }
  CATEGORY {
    uuid id PK
    uuid parent_id FK
    string slug UK
    string name
    int sort
  }
  PRODUCT {
    uuid id PK
    uuid category_id FK
    uuid brand_id FK
    uuid generic_id FK
    string name
    string slug
    bool rx_required
    string type
  }
  PRODUCT_VARIANT {
    uuid id PK
    uuid product_id FK
    string pack_type
    int units_per_pack
    decimal mrp
    decimal price
    string sku UK
  }
  INVENTORY {
    uuid variant_id PK
    int on_hand
    int reserved
    int max_per_order
  }
  CART {
    uuid id PK
    uuid account_id FK
    string cart_type
    uuid coupon_id FK
  }
  CART_ITEM {
    uuid id PK
    uuid cart_id FK
    uuid variant_id FK
    int qty
  }
  ORDER {
    uuid id PK
    string order_no UK
    uuid account_id FK
    uuid patient_id FK
    uuid address_id FK
    string status
    decimal total
  }
  ORDER_ITEM {
    uuid id PK
    uuid order_id FK
    uuid variant_id FK
    int qty
    decimal unit_price
    decimal mrp
    bool rx_required
  }
  PAYMENT {
    uuid id PK
    uuid order_id FK
    string method
    string status
    decimal amount
    string gateway_ref UK
  }
  SHIPMENT {
    uuid id PK
    uuid order_id FK
    string status
    string courier_ref
  }
  PRESCRIPTION {
    uuid id PK
    uuid patient_id FK
    string source
    string status
    date valid_until
  }
  ORDER_PRESCRIPTION {
    uuid order_id PK
    uuid prescription_id PK
  }
  COUPON {
    uuid id PK
    string code UK
    decimal percent
    decimal max_discount
    bool first_order_only
  }
  REVIEW {
    uuid id PK
    uuid product_id FK
    uuid account_id FK
    uuid order_item_id FK
    int rating
  }
  LAB_BOOKING {
    uuid id PK
    uuid account_id FK
    string collection_type
    timestamptz slot_at
    string status
  }
  LAB_BOOKING_PATIENT {
    uuid id PK
    uuid booking_id FK
    uuid patient_id FK
    uuid offer_id FK
    decimal price
  }
  CONSULTATION {
    uuid id PK
    uuid slot_id FK
    uuid patient_id FK
    string mode
    string status
    decimal fee
  }
```

Phase 2 entities (Lab*, Doctor, Specialty, Slot, Consultation) are modelled now so Phase 1 needs no breaking migration later. `LAB_TEST_OFFER` is the partner-price join between `LAB_PARTNER` and `LAB_TEST`/`LAB_PACKAGE`.

## 2. Entity tables

Abbreviations: PK primary key, FK foreign key, UK unique, IX index, NN not null.

### 2.1 Identity

**Account** — the login (one per phone). Not a patient.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| phone | varchar(14) UK NN | E.164 `+8801…`; OTP login |
| email | varchar(255) | optional, UK when set |
| status | enum(active, blocked, deleted) | |
| first_web_order_at | timestamptz | null until first web order; drives HCWEB10 eligibility |
| location_area_id | varchar | last chosen delivery area (location-first) |

**Patient** — a person receiving care; many per account.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| account_id | uuid FK→Account NN | IX |
| full_name | varchar(120) NN | |
| relation | enum(self, spouse, child, parent, sibling, other) | exactly one `self` per account (partial UK) |
| dob | date | |
| gender | enum(male, female, other) | |
| deleted_at | timestamptz | soft delete; history kept |

**Address**

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| account_id | uuid FK NN | IX |
| label | varchar(30) | Home, Office |
| recipient_name, recipient_phone | varchar | |
| division, district, area | varchar NN | area drives delivery fee/ETA |
| line1 | text NN | |
| lat, lng | numeric(9,6) | optional |
| is_default | bool | partial UK (account_id) where is_default |

### 2.2 Catalogue

**Category** (tree) — 12 top-level departments, children below.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| parent_id | uuid FK→Category | null = department |
| slug | varchar UK NN | `medicine`, `healthcare`, `beauty`, `sexual-wellness`, `baby-mom-care`, `herbal`, `home-care`, `supplement`, `food`, `pet-care`, `veterinary`, `homeopathy` |
| name | varchar NN | |
| icon_url | text | |
| sort | int | IX (parent_id, sort) |

**Brand** / **Manufacturer**

| Table | Columns |
|---|---|
| Brand | id PK, slug UK, name, logo_url, manufacturer_id FK→Manufacturer (nullable) |
| Manufacturer | id PK, slug UK, name, country |

**Generic** — active ingredient (medicine only).

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| slug | varchar UK | |
| name | varchar NN | e.g. "Esomeprazole" |
| indications, dosage, side_effects, precautions | text | GenericDetail page |

**Product**

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| type | enum(medicine, health_product) | picks Product vs HealthProduct board |
| name | varchar NN | placeholder names to be replaced before launch |
| slug | varchar NN | route `/product/[id]/[slug]` |
| category_id | uuid FK NN | IX |
| brand_id | uuid FK | IX |
| manufacturer_id | uuid FK | |
| generic_id | uuid FK | medicine only; IX (generic_id, strength) |
| strength | varchar | "20mg" |
| dosage_form | varchar | tablet, syrup… |
| rx_required | bool NN default false | gates checkout via Prescription |
| description | text | |
| rating_avg, rating_count | numeric(2,1), int | denormalised from Review |
| is_active | bool | |

Full-text IX on (name, generic name, brand name).

**ProductVariant** (pack size)

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| product_id | uuid FK NN | IX |
| pack_type | enum(unit, strip, box, bottle, pack) | |
| units_per_pack | int NN ≥ 1 | strip of 10 = 10 |
| mrp | numeric(12,2) NN | |
| price | numeric(12,2) NN | ≤ mrp; discount% derived |
| unit_price | numeric(12,2) | generated: price / units_per_pack |
| sku | varchar UK | |
| is_default | bool | one per product |

**ProductImage**: id PK, product_id FK IX, url, alt NN (accessibility), sort.

**Inventory** (1:1 variant)

| Column | Type | Notes |
|---|---|---|
| variant_id | uuid PK/FK | |
| on_hand | int NN ≥ 0 | |
| reserved | int NN ≥ 0 | held by placed, unpacked orders |
| max_per_order | int | regulatory cap |
| available | int | generated: on_hand − reserved; 0 ⇒ "Notify me" |

### 2.3 Cart and checkout

**Cart**

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| account_id | uuid FK | null for guest |
| guest_token | varchar | UK; merged on login |
| cart_type | enum(store, lab) NN | |
| coupon_id | uuid FK | |

Constraint: UK (account_id, cart_type) — **one cart per account per type**.

**CartItem**

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| cart_id | uuid FK NN | |
| variant_id | uuid FK | store carts |
| lab_offer_id | uuid FK | lab carts (Phase 2) |
| patient_ids | uuid[] | lab carts only |
| qty | int NN 1..max_per_order | in packs of the variant |

Check: exactly one of variant_id / lab_offer_id; UK (cart_id, variant_id).

**Coupon**

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| code | varchar UK NN | e.g. `HCWEB10` |
| kind | enum(percent, flat) | |
| value | numeric | 10 |
| max_discount | numeric(12,2) | 200 |
| min_subtotal | numeric(12,2) | |
| first_order_only | bool | true for HCWEB10 |
| channel | enum(web, app, all) | web |
| cart_type | enum(store, lab, all) | |
| starts_at, ends_at | timestamptz | |
| usage_limit_per_account | int | 1 |

**CouponRedemption**: id PK, coupon_id FK, account_id FK, order_id FK UK. IX (coupon_id, account_id).

### 2.4 Orders

**Order**

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| order_no | varchar UK | human readable `HC-2026-000123` |
| account_id | uuid FK NN | IX (account_id, created_at desc) |
| patient_id | uuid FK NN | who the medicine is for |
| address_id | uuid FK NN | plus `address_snapshot jsonb` |
| order_type | enum(store, lab) | |
| status | enum(placed, awaiting_rx_verification, rx_rejected, confirmed, packed, shipped, out_for_delivery, delivered, cancelled, returned) | IX |
| subtotal, discount, coupon_discount, delivery_fee, total | numeric(12,2) | snapshot |
| coupon_id | uuid FK | |
| has_rx_items | bool | |
| channel | enum(web, app) | |
| idempotency_key | varchar UK | prevents duplicate orders on retry |

Rule: status cannot move to `packed` while any linked prescription is not `approved` and `has_rx_items` is true.

**OrderItem** — price snapshot.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| order_id | uuid FK NN | IX |
| variant_id | uuid FK | |
| product_name, pack_label | varchar NN | snapshot |
| qty | int NN | |
| unit_price, mrp | numeric(12,2) NN | **snapshot at order time** |
| line_total | numeric(12,2) NN | |
| rx_required | bool NN | snapshot |
| rx_status | enum(n/a, pending, approved, rejected) | per-line pharmacist decision |

**OrderPrescription**: PK (order_id, prescription_id); links one or more Rx to an order.

**Payment**

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| order_id | uuid FK NN | IX; many attempts per order |
| method | enum(cod, card, mobile_wallet, net_banking) | |
| status | enum(initiated, pending, success, failed, refunded) | |
| amount | numeric(12,2) | |
| gateway, gateway_ref | varchar | UK (gateway, gateway_ref); webhooks idempotent |
| raw_response | jsonb | no card data stored |

**Shipment** / **TrackingEvent**

| Table | Columns |
|---|---|
| Shipment | id PK, order_id FK IX, courier, courier_ref, status, eta_at |
| TrackingEvent | id PK, shipment_id FK IX, status, note, occurred_at; IX (shipment_id, occurred_at) |

### 2.5 Prescriptions

**Prescription** — belongs to a patient.

| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| patient_id | uuid FK NN | IX; account derived via patient |
| uploaded_by_account_id | uuid FK NN | |
| source | enum(upload, doctor_consultation) | |
| consultation_id | uuid FK | Phase 2 |
| files | jsonb | private storage keys; JPG/PNG/PDF, ≤ 5 × 10 MB |
| status | enum(pending, approved, rejected) | IX |
| reviewed_by | uuid FK→StaffUser | pharmacist |
| reject_reason | text | |
| issued_on, valid_until | date | |

**PrescriptionItem**: id PK, prescription_id FK IX, product_id FK (nullable, mapped by pharmacist), generic_id FK, medicine_text, dosage, duration_days, qty.

### 2.6 Engagement and content

| Entity | Columns | Constraints |
|---|---|---|
| Review | id PK, product_id FK, account_id FK, order_item_id FK NN, rating smallint 1..5, title, body, status(pending, published, hidden) | UK (account_id, product_id); order_item must belong to account and be `delivered` (verified buyer) |
| ReviewImage | id PK, review_id FK, url, sort | ≤ 5 per review |
| Wishlist | account_id FK, product_id FK, created_at | PK (account_id, product_id) |
| StockNotification | id PK, account_id FK, variant_id FK, status(waiting, sent, cancelled), notified_at | UK (account_id, variant_id) where waiting |
| Notification | id PK, account_id FK, type(order, rx, stock, offer, lab, consultation), title, body, link, read_at | IX (account_id, read_at) |
| Banner | id PK, placement(home, store, category, offers), category_id FK, image_url, alt, link, starts_at, ends_at, sort | no partner/provider banner may be pinned as featured |
| CategoryHomeSection | id PK, category_id FK, kind(banners, shelf, brands, tiles, chips, grid, about, faq), title, config jsonb, sort | IX (category_id, sort); mirrors the section order of the reference category-home JSON mocks (see developer-guide §3.4) |
| StaffUser | id PK, email UK, role(pharmacist, ops, content, admin) | back office only |

### 2.7 Phase 2: Lab

| Entity | Columns | Constraints / notes |
|---|---|---|
| LabPartner | id PK, name, slug UK, accreditation, home_collection bool, is_active | **no `featured` or `rank` column by design** (provider-neutral) |
| LabTest | id PK, slug UK, name, sample_type, fasting_required bool, preparation, turnaround_hours, concern_category_id FK→Category | |
| LabPackage | id PK, slug UK, name, description | |
| LabPackageTest | package_id FK, test_id FK | PK (package_id, test_id) |
| LabTestOffer | id PK, partner_id FK, test_id FK null, package_id FK null, mrp, price, is_active | exactly one of test_id/package_id; UK (partner_id, test_id, package_id); listing sort = price asc, partner name asc |
| LabBooking | id PK, account_id FK, order_id FK, address_id FK, collection_type(home, walk_in), slot_at, status(booked, sample_collected, processing, report_ready, cancelled) | |
| LabBookingPatient | id PK, booking_id FK, patient_id FK NN, offer_id FK, price snapshot, report_file, report_ready_at | each test line belongs to a patient |

### 2.8 Phase 2: Doctor

| Entity | Columns | Constraints / notes |
|---|---|---|
| Specialty | id PK, slug UK, name | |
| Doctor | id PK, full_name, specialty_id FK, qualifications, bmdc_reg_no UK, fee numeric, modes(video, home_call)[], is_active | no paid placement column |
| Slot | id PK, doctor_id FK, starts_at, ends_at, mode, status(open, held, booked) | UK (doctor_id, starts_at) |
| Consultation | id PK, slot_id FK UK, patient_id FK NN, account_id FK, mode, status(requested, confirmed, completed, cancelled), fee snapshot, payment_id FK | UK on slot_id prevents double booking |

## 3. Key constraints summary

| # | Constraint |
|---|---|
| C1 | One cart per account per type: UK Cart(account_id, cart_type). |
| C2 | OrderItem stores price, MRP, name, pack and rx flag as a snapshot; never joined back for display totals. |
| C3 | Rx gating: an order with `has_rx_items` must have ≥ 1 OrderPrescription before payment confirmation of non-COD, and cannot reach `packed` until all Rx lines are `approved`. |
| C4 | Prescriptions, lab booking lines and consultations reference `patient_id`; access checks go patient → account. |
| C5 | Exactly one `self` patient per account. |
| C6 | Review requires a delivered OrderItem of the same account and product (verified buyer). |
| C7 | Coupon HCWEB10: first_order_only + channel=web + percent 10 + max_discount 200; enforced server-side via CouponRedemption and Account.first_web_order_at. |
| C8 | Inventory.available = on_hand − reserved; reserve on order placed, release on cancel. |
| C9 | Provider neutrality is structural: LabPartner, Doctor and Banner carry no featured/rank fields for partners; listing sorts are deterministic. |
| C10 | Idempotency: Order.idempotency_key UK; Payment UK(gateway, gateway_ref). |

**Entity count: 42** (Phase 1: 31 incl. CouponRedemption, TrackingEvent, StaffUser; Phase 2: 11). The diagram shows key columns for core entities only; the tables above are authoritative.
