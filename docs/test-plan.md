# Assignment 1 Test Plan

## Purpose

This plan describes how the LapTrack product management application is tested. It covers the home page, product operations, image editing, lazy loading, and the admin charts. Tests are stored in the project's `tests/` directory and run with Jest and React Testing Library.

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
| TP-01 | Home page | The home route responds successfully and includes home page content. | `tests/home.test.ts` | Implemented |
| TP-02 | Product page smoke test | Requests `/products-test` and checks the response contains product-related content. | `tests/products.test.ts` | Implemented; see note below |
| TP-03 | Search page | The search route responds successfully and contains search content. | `tests/example.test.ts` | Implemented |
| TP-04 | Add-product form | The form renders brand, model, description, price, and image fields. | `tests/add-product.test.tsx` | Implemented |
| TP-05 | Add-product submission | Valid values are submitted as `FormData`, including punctuation and non-ASCII text. | `tests/add-product.test.tsx` | Implemented |
| TP-06 | Add-product input validation | Blank required fields, malformed/negative/zero prices, and descriptions over 100 characters are rejected. Short, numeric, wildcard, and unusual text inputs are also checked. | `tests/add-product.test.tsx` | Implemented |
| TP-07 | Add-product persistence contract | A valid product can be read back after writing through an in-memory database test double. | `tests/add-product.test.tsx` | Implemented; PocketBase itself is not contacted |
| TP-08 | Add-product PocketBase integration | Authenticates with the configured PocketBase superuser, creates a uniquely named product, reads it back, and deletes the temporary record. | `tests/add-product-pocketbase.integration.test.ts` | Implemented; run with `npm run test:integration` |
| TP-09 | Product list operation | Products are returned in newest-first order. | `tests/product-actions.test.ts` | Implemented |
| TP-10 | Product details operation | A product can be retrieved by its ID. | `tests/product-actions.test.ts` | Implemented |
| TP-11 | Product creation service | Brand, model, description, price, owner, and default image URL are sent to the database service. | `tests/product-actions.test.ts` | Implemented |
| TP-12 | Product update | Product fields and replacement image URL are written, and an unowned starter product can be claimed by the signed-in user. | `tests/product-actions.test.ts` | Implemented |
| TP-13 | Product deletion | Owned and unowned starter products can be deleted; products owned by another user are protected. | `tests/product-actions.test.ts` | Implemented |
| TP-14 | Edit image form | The existing image appears, a selected image is previewed and submitted, and no replacement is submitted if the image is left unchanged. | `tests/product-edit-image.test.tsx` | Implemented |
| TP-15 | Delete control | The prominent delete control displays its visible label. | `tests/product-delete-button.test.tsx` | Implemented |
| TP-16 | Lazy loading | The add-product form is absent initially, appears after selecting Add product, and closes when returning to the list. | `tests/lazy-product-form.test.tsx` | Implemented |
| TP-17 | Admin chart data | Brand totals are aggregated, required brands with zero products remain visible, and the expected data reaches both chart components. | `tests/admin-charts.test.tsx` | Implemented |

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

The HTTP smoke tests use `http://localhost:3001`, so the app must be running. Other tests use mock data for PocketBase and the chart libraries and do not write to the live database.

## Latest test result

Latest run: **9 test suites passed, 32 tests passed; 1 PocketBase integration suite skipped** in the regular test command because it does not load `.env.local`. The integration command was also run successfully: **1 suite passed, 1 test passed** against the configured PocketBase database. Capture both terminal outputs for the final PDF.

## Coverage gaps to address

The current tests do not provide full coverage of every route or input case in the assignment brief. The add-product suite tests client-side form validation and has a PocketBase integration test for persisted data. Before final submission, consider adding tests for:

- Required-field, whitespace, long-string, special-character, and invalid-price validation on create and edit.
- Image upload rejection for unsupported file types and files larger than 10 MB.
- Signed-out access and the product detail not-found case.
- Redis cache miss, cache hit, and bypass behavior.
- The `/admin` authorization gate and its integration with PocketBase data.
- A product detail page request that verifies the actual product brand, model, image, price, and description.

The product page smoke test follows HTTP redirects by default. If a signed-out request is redirected to Clerk, its 200 response may be the sign-in page rather than the product list. An authenticated browser test is needed to verify the protected product page end to end.
