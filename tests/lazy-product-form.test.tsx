/** @jest-environment jsdom */

import { fireEvent, render, screen } from "@testing-library/react";
import { expect, jest, test } from "@jest/globals";
import ProductsPageShell from "../app/products-test/ProductsPageShell";

jest.mock("../app/products-test/components/ProductsForm", () => ({
  __esModule: true,
  default: function MockProductsForm() {
    return <form aria-label="Add laptop form"><label>Brand</label></form>;
  },
}));

test("loads the add-product form only when the user opens it", async () => {
  render(
    <ProductsPageShell createProductAction={jest.fn(async () => undefined)}>
      <p>Product list</p>
    </ProductsPageShell>,
  );

  expect(screen.getByText("Product list")).not.toBeNull();
  expect(screen.queryByRole("form", { name: "Add laptop form" })).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Add product" }));

  expect(await screen.findByRole("form", { name: "Add laptop form" })).not.toBeNull();
  expect(screen.getByText("Brand")).not.toBeNull();
  expect(screen.queryByText("Product list")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "View products" }));

  expect(screen.queryByRole("form", { name: "Add laptop form" })).toBeNull();
  expect(screen.getByText("Product list")).not.toBeNull();
});
