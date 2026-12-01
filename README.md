# EcommerceShop: Lumen & Clay

The Lumen & Clay studio homeware shop, built with **Next.js 16** (App Router, Cache Components), **React 19**, **Tailwind CSS 4** and **TypeScript**. The code follows the **MVVM** pattern.

The app lives in [`shoppingapp/`](shoppingapp/).

```bash
cd shoppingapp
npm install
npm run dev        # http://localhost:3000
npm test           # Model + ViewModel unit tests (Vitest)
npm run typecheck
npm run lint
npm run build
```

## Pages

| Route | What it is |
| --- | --- |
| `/` | Landing page: hero, collections, live favourites with *Add to bag*, craft story, service promises, newsletter sign-up |
| `/shop` | The collection: lacquer hero, category chips, search, quick add, product detail sheet |
| `/cart` | Bag with quantity steppers, stock limits and a free-shipping hint |
| `/checkout` | Delivery details with validation; confirmation with a reference and *Copy order details* |
| `/orders` | The customer's order history, with fulfilment status |
| `/admin` | Studio admin: add, edit and delete products; move orders through new → packed → shipped; edit shop settings |

## Architecture (MVVM)

```
shoppingapp/
├── app/                    Next.js routes only: thin pages that render a screen
│   ├── (marketing)/        "/" landing page
│   └── (shop)/             shop pages sharing the header/footer layout
├── models/                 MODEL: types, pure business rules, data access (no React)
│   ├── product.ts, cart.ts, order.ts, money.ts, settings.ts
│   ├── data/               DocumentStore interface + localStorage implementation
│   ├── repositories/       Catalog, Settings, Order, Newsletter
│   └── services/           CartService (observable bag), OrderService, Session
├── viewmodels/             VIEWMODEL: plain TypeScript classes, state + commands
│   └── core/               ViewModel base, ShopViewModel (catalogue/settings/bag)
├── views/                  VIEW: React client components bound to ViewModels
│   ├── hooks/useViewModel  the one React ↔ ViewModel binding
│   ├── components/         ProductArt, ProductSheet, ShopChrome, Stepper
│   └── screens/            one screen per route
├── di/                     composition root + services provider
├── data/seed.json          starter products and shop settings
└── tests/                  Vitest: models + viewmodels
```

- **Models** hold every business rule: money in integer cents, stock limits, shipping, validation, order references.
- **ViewModels** never import React or Next.js, so they are tested directly in Node.
  - Constructors don't read storage, so the server render and the first client render match (no hydration errors).
  - Loading starts in `activate()`, which fits Next's Cache Components behaviour of hiding routes rather than unmounting them.
- **Views** only render ViewModel state and call its commands.

## Data and payments

Data is stored in the browser's `localStorage` (the same approach as the original standalone shop). It is per browser and not shared between visitors. To go live:

1. Implement `DocumentStore` (`models/data/DocumentStore.ts`) against a real backend, and swap it in [`di/container.ts`](shoppingapp/di/container.ts).
2. Replace `LOCAL_OWNER_SESSION` with real authentication. Locally, every visitor is treated as the shop owner, so Studio admin is visible.
3. **No card is charged.** Orders are recorded and the studio confirms payment separately. For card payments, add a server-side endpoint that creates a Stripe Checkout Session, with prices looked up on the server.

## Palette

| Name | Hex | Used for |
| --- | --- | --- |
| Primary teal | `#006B68` | buttons, links, accents |
| Deep teal | `#004B49` | hero and dark surfaces |
| Teal ink | `#00312F` | announcement bar, deepest lacquer stop |
| Accent teal | `#20B2AA` | primary calls to action, badges |
| Soft teal | `#82CBB2` | tints, footer headings |
| Warm brown | `#795548` | earth accents, low-stock badge |
| Muted brown | `#A1887F` | decorative strokes |
| Charcoal | `#37474F` | footer |
| Cool light grey | `#ECEFF1` | section bands |
| Off white | `#F7F8F6` | page ground |

The colours are Tailwind theme tokens in [`app/globals.css`](shoppingapp/app/globals.css) (`bg-teal-deep`, `text-teal`, …). Type: Cormorant Garamond and Inter in the shop; Franklin Gothic with an Arial fallback on the landing page.
