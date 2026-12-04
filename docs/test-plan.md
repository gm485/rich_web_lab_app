# Assignment 1 Test Plan

## Purpose

This plan describes the automated tests for LapTrack. The suite covers page smoke tests, add-product input and persistence, product database operations, image editing, lazy loading, and admin chart data and rendering. Tests are stored in `tests/` and run with Jest and React Testing Library.

## Test environment

- Node.js and the project dependencies installed with `npm install`.
- PocketBase available at the `POCKETBASE_URL` configured in `.env.local`.
- Clerk and Redis environment settings configured for the running application where required.
- The Next.js development server running on port `3001` for the HTTP page smoke tests.
- Jest's Node environment for data operation tests and jsdom for component tests.

Keep `.env.local` private and out of GitHub. It contains credentials; `.env.example` documents the required variable names without secrets.

## Test cases

| ID | Area | What is checked | Test file | Status |
| --- | --- | --- | --- | --- |
| TP-01 | Home page smoke test | Requests `/` and checks for home page content. | `tests/home.test.ts` | Implemented; requires the app running on port 3001 |
| TP-02 | Products page smoke test | Requests `/products-test` and checks for product page content. | `tests/products.test.ts` | Implemented; requires the app running on port 3001; see redirect limitation below |
| TP-03 | Add-product form fields | Confirms brand, model, description, price, and image controls render. | `tests/add-product.test.tsx` | Implemented |
| TP-04 | Add-product submission | Fills the text and price fields and checks submitted `FormData`, including punctuation and non-ASCII characters. | `tests/add-product.test.tsx` | Implemented |
| TP-05 | Add-product varied inputs | Checks short strings, numeric text, wildcard/special characters, and invalid price strings (`abc`, negative, zero, exponent notation, and excess decimal places). | `tests/add-product.test.tsx` | Implemented |
| TP-06 | Add-product required and length validation | Confirms blank required fields and descriptions longer than 100 characters are rejected without submitting. | `tests/add-product.test.tsx` | Implemented |
| TP-07 | Add-product persistence service | Writes a valid product through an in-memory database test double and reads the saved record back. | `tests/add-product.test.tsx` | Implemented; does not contact PocketBase |
| TP-08 | Add-product PocketBase integration | Authenticates, creates a uniquely named product, reads it back, then deletes the temporary record. | `tests/add-product-pocketbase.integration.test.ts` | Implemented; run with `npm run test:integration` |
| TP-09 | Product list operation | Checks product listing requests newest-first ordering. | `tests/product-actions.test.ts` | Implemented |
| TP-10 | Product lookup operation | Checks a product can be retrieved by ID. | `tests/product-actions.test.ts` | Implemented |
| TP-11 | Product creation operation | Checks brand, model, description, price, owner ID, and default image URL are sent to PocketBase. | `tests/product-actions.test.ts` | Implemented with a database mock |
| TP-12 | Product update and ownership | Checks updates for owned products, claiming an unowned starter product, saving a replacement image URL, and blocking edits to another user's product. | `tests/product-actions.test.ts` | Implemented with a database mock |
| TP-13 | Product deletion and ownership | Checks deleting owned and unowned starter products and blocking deletion of another user's product. | `tests/product-actions.test.ts` | Implemented with a database mock |
| TP-14 | Edit-product image form | Checks the existing image is shown, a replacement can be previewed/submitted, and leaving the image unchanged submits no replacement. | `tests/product-edit-image.test.tsx` | Implemented |
| TP-15 | Delete control | Checks the prominent delete button has a visible “Delete product” label. | `tests/product-delete-button.test.tsx` | Implemented |
| TP-16 | Lazy-loaded add form | Checks the add form is initially absent, opens after choosing Add product, and closes when returning to the list. | `tests/lazy-product-form.test.tsx` | Implemented |
| TP-17 | Admin brand aggregation | Checks totals for the seeded 4 Dell, 4 Lenovo, and 2 Acer records and retains required brands with zero counts. | `tests/admin-charts.test.tsx` | Implemented |
| TP-18 | Admin chart rendering | Checks the Recharts bar chart and Chart.js line chart receive the expected labels and totals and expose accessible names. | `tests/admin-charts.test.tsx` | Implemented |

## Running the tests

Start the app in one terminal:

```bash
npm run dev
```

Run the full Jest suite in another terminal:

```bash
npm test -- --runInBand
```

Run the PocketBase persistence integration test with `.env.local` configured and PocketBase running:

```bash
npm run test:integration
```

The HTTP smoke tests use `http://localhost:3001`, so the app must be running. Unit tests use mock data for PocketBase and chart libraries. Only the separately run integration test writes to PocketBase; it deletes its temporary record after checking it.

## Latest test result

Latest run after removing the unrelated routes: **8 test suites passed, 31 tests passed; 1 PocketBase integration suite skipped** in the regular test command because it does not load `.env.local`. The integration command was also run successfully: **1 suite passed, 1 test passed** against the configured PocketBase database. Capture both terminal outputs for the final PDF.

## Coverage limits

The current tests do not cover every route or input case. They test add-form validation, but do not yet test:

- Whitespace-only field values and edit-form validation for unusual or invalid input.
- Image upload rejection for unsupported file types and files larger than 10 MB.
- Signed-out access and the product detail not-found case.
- Redis cache miss, cache hit, and bypass behavior.
- The `/admin` page's authorization gate and its live PocketBase data loading (the current tests cover chart aggregation/rendering only).
- A product detail page request that verifies the displayed brand, model, image, price, and description.

The product page smoke test follows HTTP redirects by default. If a signed-out request is redirected to Clerk, its 200 response may be the sign-in page rather than the product list. An authenticated browser test is needed to verify the protected product page end to end.
