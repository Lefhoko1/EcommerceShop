# Ember & Oak: E-commerce Shop

A storefront for handcrafted goods. It is built with **React 19 + TypeScript + Vite** and follows a strict **MVVM (Model–View–ViewModel)** architecture.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (Models + ViewModels)
npm run typecheck  # strict TypeScript
npm run build      # typecheck + production build to dist/
```

## Features

- Home page with hero, categories, favourites, new arrivals and a promo band
- Catalog with debounced search, category chips, a price filter, an in-stock toggle and sorting. Filters can be shared via the URL (`/shop?category=leather&sort=newest`, `/shop?q=mug`).
- Product page with stock-aware quantity selection, add-to-bag feedback and related products
- Bag with quantity controls, a free-shipping progress bar and a totals summary
- Checkout with field-level validation, accessible error messages and focus moved to the first invalid field
- Order confirmation, persisted in `localStorage`
- Loading skeletons, empty states, error states with retry, and a 404 page
- Responsive layout (desktop, tablet, phone) and accessibility basics: skip link, labelled controls, `aria-live` regions and visible focus rings

## Architecture (MVVM)

```
src/
├── models/                 MODEL: domain + business rules (no React)
│   ├── Product.ts          types, stock/sale rules, pure query/filter/sort
│   ├── Cart.ts             totals, shipping, tax, quantity limits
│   ├── Order.ts            order types, checkout validation rules
│   ├── repositories/       data access behind interfaces (Product, Order)
│   ├── services/           CartService (observable store), OrderService
│   └── storage/            KeyValueStorage abstraction (localStorage / memory)
├── viewmodels/             VIEWMODEL: presentation state + commands (no React)
│   ├── core/ViewModel.ts   observable base class (state, subscribe, activate)
│   └── *ViewModel.ts       one per screen / widget
├── views/                  VIEW: React components; bind to VMs only
│   ├── hooks/useViewModel  the single React ↔ ViewModel binding
│   ├── converters.ts       display formatting (money, dates)
│   ├── components/         presentational building blocks
│   └── pages/              screens; each owns exactly one ViewModel
├── di/                     composition root + services context
└── data/catalog.ts         seed data for the in-memory repository
```

### Rules the codebase follows

1. **Models** know nothing about the UI. Business rules (pricing, validation, stock) live here as pure functions or services behind interfaces.
2. **ViewModels** are plain TypeScript classes. They never import React, the DOM or the router.
   - They expose immutable `state`, computed getters (such as `canAddToCart` or `stockLabel`) and commands (such as `addToCart()` or `setSort()`).
   - Constructors have no side effects. Loading and subscriptions start in `onActivate()` and are cleaned up on deactivate.
   - Stale async responses are discarded using request ids.
3. **Views** render `vm.state`, read computed properties and call commands. They hold no business logic.
   - View-only concerns stay in the View: navigation, focus management and document title.
   - Example: `CheckoutViewModel` sets `placedOrderId`, and the View reacts by navigating.
4. **Dependency injection.** Concrete classes are wired only in [src/di/container.ts](src/di/container.ts). To connect a real backend, implement `ProductRepository` and `OrderRepository` over HTTP and swap them in there. No ViewModel or View changes are needed.

Because ViewModels are framework-free, they are unit-tested directly in Node (see [tests/](tests/)).

## Colour palette (monochromatic harmony)

The five palette colours are used as backgrounds and defined as design tokens in [src/styles/theme.css](src/styles/theme.css):

| Token | Hex | Used for |
|---|---|---|
| Espresso | `#612A00` | Header, footer, hero, confirmation banner |
| Cinnamon | `#94511E` | Primary buttons, promo band, announcement bar |
| Caramel | `#C78350` | Value-props band, accents |
| Apricot | `#FAC196` | Category section, filters, summaries, notices |
| Cream | `#FFE2CC` | Page background |

Text colours on each background meet WCAG AA contrast.

> Demo store: no payment is processed; orders are stored in the browser only.
