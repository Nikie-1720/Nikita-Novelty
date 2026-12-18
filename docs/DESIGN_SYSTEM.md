# Design System Specification (Preparation)

**Aesthetic Reference:** Inspired by the luxury editorial retail structure of `https://www.swarovski.com/en-IN`, tailored for an Indian fine gifting, wardrobe organizer, and handcrafted ethnic pouch boutique.

## 1. Visual Identity & Core Principles

- **Editorial Clarity**: Generous white space, full-bleed campaign framing, sharp hierarchy, and distraction-free product cards so intricate embroidery, silk textures, and packaging craftsmanship remain the focal point.
- **No Template Clutter**: Avoid heavy gradients, neon accents, excessive drop shadows, or glassmorphism over product imagery.
- **Restraint in Motion**: Subtle `150ms–300ms` cubic-bezier transitions (`ease-out`) strictly honoring `prefers-reduced-motion: reduce`.

---

## 2. Color Tokens (Semantic CSS Variables)

| Token | Hex | Usage |
|---|---|---|
| `--bg-canvas` | `#FFFFFF` | Primary storefront background |
| `--bg-alabaster` | `#FAF9F6` | Alternating editorial bands, image frames |
| `--bg-silk` | `#F3F1EC` | Subtle surface cards, footer, announcement subtle contrast |
| `--bg-obsidian` | `#111111` | Announcement bar, primary CTAs, dark editorial banners |
| `--text-primary` | `#111111` | Headings, product titles, primary body |
| `--text-secondary` | `#525252` | Descriptions, metadata, breadcrumbs |
| `--text-muted` | `#737373` | Captions, SKU codes, MRP strikethrough |
| `--accent-champagne` | `#9E7F47` | Subtle luxury highlights, badges, active borders (WCAG checked on light/dark) |
| `--border-hairline` | `#E5E2DC` | Crisp 1px dividers, table borders, input outlines |
| `--status-success` | `#1E6B43` | In stock, order confirmed |
| `--status-warning` | `#9A6700` | Low stock warning |
| `--status-danger` | `#B42318` | Validation errors, out of stock, destructive actions |

---

## 3. Typography Scale

- **Display / Editorial Serif**: `Cormorant Garamond` (weights 400, 500, 600) — Hero headlines, category titles, brand story quotes.
- **UI & Body Sans**: `Plus Jakarta Sans` (weights 400, 500, 600, 700) — Navigation, product cards, specifications, cart, checkout, admin.
- **Tabular Numerals**: Applied (`font-variant-numeric: tabular-nums`) on all `₹` INR prices, discounts, quantities, and admin financial tables.

| Role | Desktop | Mobile | Weight | Tracking |
|---|---|---|---|---|
| Hero H1 | `3.5rem` (56px) | `2.25rem` (36px) | 500 | `-0.02em` |
| Section H2 | `2.25rem` (36px) | `1.625rem` (26px) | 500 | `-0.015em` |
| Product Title (PDP) | `2rem` (32px) | `1.5rem` (24px) | 500 | `-0.01em` |
| Card Title | `0.9375rem` (15px) | `0.875rem` (14px) | 500 | `0` |
| Body | `1rem` (16px) | `0.9375rem` (15px) | 400 | `0` |
| Overline / Micro-label | `0.75rem` (12px) | `0.75rem` (12px) | 600 | `+0.12em` (uppercase) |

---

## 4. Spacing, Radii & Grid

- **Container Max Width**: `1440px` (`px-4 sm:px-6 lg:px-12`).
- **Border Radius**: Minimalist luxury (`0px`–`2px` for cards/buttons/inputs on storefront; `6px` for admin UI controls).
- **Product Grid**: 2 columns on mobile (`gap-4`), 3 columns on tablet, 4 columns on desktop (`gap-6`), consistent `4:5` or `1:1` aspect-ratio product photography frames on `#FAF9F6` backgrounds.

---

## 5. Core Component Blueprint (To Be Built in Phase 2–3)

1. **Storefront Header**: Top announcement bar + 3-zone header (Brand Mark left, Category links center, Search / Account / Wishlist / Cart Drawer right) + mobile slide-over drawer.
2. **Product Card**: Aspect-`4/5` image frame with secondary hover image, wishlist icon button, category micro-label, title, INR price + MRP + % off badge, stock indicator.
3. **Buttons**: Primary Obsidian (`#111111` bg, `#FFFFFF` text), Secondary Outline (`1px solid #111111`), Ghost Link with animated underline, Disabled/Loading states with accessible `aria-busy`.
4. **WhatsApp Floating Action & PDP Enquiry**: Clean, non-intrusive pill/icon respecting mobile bottom-bar clearance (never overlapping checkout CTAs).
5. **Admin Shell**: Distinct utilitarian high-density workspace (collapsible sidebar, crisp data tables, status pills, audit-friendly forms) completely decoupled from storefront marketing styling.
