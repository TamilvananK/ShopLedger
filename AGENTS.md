# ShopLedger

## Stack

- Node.js with CommonJS, Express (`^4.17.1`), and `body-parser` (`^1.19.0`).
- `server.js` serves plain HTML, CSS, and JavaScript from `public/`, mounts the API routers, and handles printable invoices.
- `config.js` holds the port, shop settings, GST slabs, and coupon rules. The app persists its data in `data/db.json`.

## Module map

- `routes/customers.js` — Lists Khata customers and recent settlements, and records repayments.
- `routes/orders.js` — Lists, looks up, places, and cancels orders.
- `routes/products.js` — Lists and filters the catalog and lists active coupons.
- `routes/reports.js` — Serves dashboard and GST reconciliation reports, pricing previews, and data export.
- `lib/coupons.js` — Normalizes and validates coupon codes and calculates discounts.
- `lib/dates.js` — Formats order dates, normalizes filter inputs, and derives fiscal years.
- `lib/inventory.js` — Calculates sellable stock and handles stock checks, deductions, release logic, and summaries.
- `lib/invoice.js` — Recomputes invoice figures from stored order items and renders printable HTML.
- `lib/ledger.js` — Looks up Khata accounts and handles charges, reversals, settlements, and balances.
- `lib/orders.js` — Creates, looks up, filters, sorts, and cancels order records.
- `lib/pricing.js` — Calculates checkout subtotals, apportions discounts, and computes GST and totals.
- `lib/reports.js` — Summarizes the dashboard and compares stored checkout figures with recomputed invoice figures.
- `lib/store.js` — Reads and rewrites the JSON data file and maintains audit entries.
- `lib/tax.js` — Resolves item GST rates and splits GST into CGST and SGST.

## Commands

- Start the app with `npm start` after dependencies are installed. This runs `node server.js` on port `3000` unless `PORT` is set.
- Run tests with `node --test`. `npm test` is a placeholder that exits with an error.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests must use in-memory data and must never read or write `data/db.json`.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice total and GST breakdown do not match what the customer was billed.
Allowed implementation files: `lib/invoice.js`, and `lib/tax.js` only if truly needed.
