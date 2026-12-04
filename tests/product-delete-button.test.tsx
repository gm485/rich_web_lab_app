/** @jest-environment jsdom */

import { render, screen } from "@testing-library/react";
import { beforeAll, expect, jest, test } from "@jest/globals";

jest.doMock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.doMock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

let ProductDeleteForm: typeof import("../app/products-test/components/ProductDeleteForm").default;

beforeAll(async () => {
  ProductDeleteForm = (await import("../app/products-test/components/ProductDeleteForm")).default;
});

test("shows a visible Delete product label in prominent mode", () => {
  render(
    <ProductDeleteForm
      id="product123456789"
      name="Dell XPS 13"
      deleteProductAction={jest.fn(async () => undefined)}
      prominent
    />,
  );

  expect(screen.getByRole("button", { name: "Delete Dell XPS 13" }).textContent).toContain(
    "Delete product",
  );
});
