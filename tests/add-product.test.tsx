/** @jest-environment jsdom */

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeAll, expect, jest, test } from "@jest/globals";
import {
  createProductRecord,
  listProducts,
  type ProductDatabase,
  type ProductRecord,
} from "../lib/product-operations";

jest.doMock("next/image", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  return {
    __esModule: true,
    default: (props: React.ComponentProps<"img"> & { unoptimized?: boolean }) => {
      const { unoptimized, ...imageProps } = props;
      void unoptimized;
      return React.createElement("img", imageProps);
    },
  };
});

jest.doMock("react-dropzone", () => ({
  useDropzone: () => ({
    getRootProps: (props: Record<string, unknown> = {}) => props,
    getInputProps: (props: Record<string, unknown> = {}) => ({
      ...props,
      type: "file",
      accept: "image/jpeg,image/png,image/webp",
    }),
    isDragActive: false,
  }),
}));

let ProductsForm: typeof import("../app/products-test/components/ProductsForm").default;

beforeAll(async () => {
  ProductsForm = (await import("../app/products-test/components/ProductsForm")).default;
});

function renderAddProductForm() {
  const createProductAction = jest.fn<(formData: FormData) => Promise<void>>(async () => undefined);
  render(<ProductsForm createProductAction={createProductAction} />);
  return createProductAction;
}

async function submitForm() {
  fireEvent.click(screen.getByRole("button", { name: "Create product" }));
}

test("renders the add-product form with all required fields", () => {
  renderAddProductForm();

  expect(screen.getByLabelText("Brand")).not.toBeNull();
  expect(screen.getByLabelText("Model")).not.toBeNull();
  expect(screen.getByLabelText("Description")).not.toBeNull();
  expect(screen.getByLabelText("Price")).not.toBeNull();
  expect(screen.getByLabelText("Product image")).not.toBeNull();
});

test("submits field values, including punctuation and non-ASCII text", async () => {
  const createProductAction = renderAddProductForm();

  fireEvent.change(screen.getByLabelText("Brand"), { target: { value: "Lenovo & Co." } });
  fireEvent.change(screen.getByLabelText("Model"), { target: { value: "ThinkPad X1 / Gen 3" } });
  fireEvent.change(screen.getByLabelText("Description"), {
    target: { value: "Édition spéciale <business> laptop with 16 GB RAM & 512 GB SSD." },
  });
  fireEvent.change(screen.getByLabelText("Price"), { target: { value: "1799.99" } });

  await submitForm();

  await waitFor(() => expect(createProductAction).toHaveBeenCalledTimes(1));
  const data = jest.mocked(createProductAction).mock.calls[0][0];
  expect(data.get("brand")).toBe("Lenovo & Co.");
  expect(data.get("model")).toBe("ThinkPad X1 / Gen 3");
  expect(data.get("description")).toBe("Édition spéciale <business> laptop with 16 GB RAM & 512 GB SSD.");
  expect(data.get("price")).toBe("1799.99");
});

test("accepts short text and a whole-number price", async () => {
  const createProductAction = renderAddProductForm();

  fireEvent.change(screen.getByLabelText("Brand"), { target: { value: "A" } });
  fireEvent.change(screen.getByLabelText("Model"), { target: { value: "5" } });
  fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Laptop" } });
  fireEvent.change(screen.getByLabelText("Price"), { target: { value: "1" } });

  await submitForm();

  await waitFor(() => expect(createProductAction).toHaveBeenCalledTimes(1));
  expect(jest.mocked(createProductAction).mock.calls[0][0].get("price")).toBe("1");
});

test("accepts numeric names and wildcard or punctuation characters in text fields", async () => {
  const createProductAction = renderAddProductForm();
  fireEvent.change(screen.getByLabelText("Brand"), { target: { value: "2026" } });
  fireEvent.change(screen.getByLabelText("Model"), { target: { value: "Model-*?[x]" } });
  fireEvent.change(screen.getByLabelText("Description"), {
    target: { value: "Symbols: * ? [ ] { } ! @ # $ % ^ & < >" },
  });
  fireEvent.change(screen.getByLabelText("Price"), { target: { value: "1200" } });

  await submitForm();

  await waitFor(() => expect(createProductAction).toHaveBeenCalledTimes(1));
  const data = jest.mocked(createProductAction).mock.calls[0][0];
  expect(data.get("brand")).toBe("2026");
  expect(data.get("model")).toBe("Model-*?[x]");
  expect(data.get("description")).toBe("Symbols: * ? [ ] { } ! @ # $ % ^ & < >");
});

test("rejects blank required fields", async () => {
  const createProductAction = renderAddProductForm();

  await submitForm();

  expect(await screen.findByText("Enter a brand")).not.toBeNull();
  expect(screen.getByText("Enter a model")).not.toBeNull();
  expect(screen.getByText("Enter a description")).not.toBeNull();
  expect(createProductAction).not.toHaveBeenCalled();
});

test.each(["abc", "-12", "0", "1e3", "12.345"]) (
  "rejects invalid price input %s",
  async (price) => {
    const createProductAction = renderAddProductForm();
    fireEvent.change(screen.getByLabelText("Brand"), { target: { value: "Dell" } });
    fireEvent.change(screen.getByLabelText("Model"), { target: { value: "XPS 13" } });
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Laptop" } });
    fireEvent.change(screen.getByLabelText("Price"), { target: { value: price } });

    await submitForm();

    expect(await screen.findByText(/valid price|greater than zero/i)).not.toBeNull();
    expect(createProductAction).not.toHaveBeenCalled();
  },
);

test("rejects descriptions longer than 100 characters", async () => {
  const createProductAction = renderAddProductForm();
  fireEvent.change(screen.getByLabelText("Brand"), { target: { value: "Acer" } });
  fireEvent.change(screen.getByLabelText("Model"), { target: { value: "Swift" } });
  fireEvent.change(screen.getByLabelText("Description"), {
    target: { value: "x".repeat(101) },
  });
  fireEvent.change(screen.getByLabelText("Price"), { target: { value: "100" } });

  await submitForm();

  expect(await screen.findByText("Description must be 100 characters or fewer")).not.toBeNull();
  expect(createProductAction).not.toHaveBeenCalled();
});

test("persists submitted product data and reads it back from the database test double", async () => {
  const rows: ProductRecord[] = [];
  let nextId = 0;
  const collection = {
    getFullList: async () => rows,
    getOne: async (id: string) => {
      const record = rows.find((row) => row.id === id);
      if (!record) throw new Error("Record not found");
      return record;
    },
    create: async (data: Record<string, unknown>) => {
      const record: ProductRecord = {
        id: `test-product-${++nextId}`,
        brand: String(data.brand),
        model: String(data.model),
        description: String(data.description),
        price: Number(data.price),
        clerkUserId: String(data.clerkUserId),
        imageUrl: String(data.imageUrl ?? ""),
        created: "2026-12-04 10:00:00.000Z",
      };
      rows.push(record);
      return record;
    },
    update: async () => rows[0],
    delete: async () => true,
  };
  const database: ProductDatabase = { collection: () => collection };

  await createProductRecord(database, "test-user", {
    brand: "Acer",
    model: "Swift Go 14",
    description: "Lightweight laptop",
    price: 999.5,
  });

  await expect(listProducts(database)).resolves.toEqual([
    expect.objectContaining({
      brand: "Acer",
      model: "Swift Go 14",
      description: "Lightweight laptop",
      price: 999.5,
      clerkUserId: "test-user",
    }),
  ]);
});
