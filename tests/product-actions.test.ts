/** @jest-environment node */

import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import {
  createProductRecord,
  deleteProductRecord,
  findProduct,
  listProducts,
  updateProductRecord,
} from "../lib/product-operations";
import type { ProductDatabase, ProductRecord } from "../lib/product-operations";

const productRecord = {
  id: "product123456789",
  brand: "Dell",
  model: "XPS 13",
  description: "13-inch laptop",
  price: 1499,
  clerkUserId: "user-1",
  created: "2026-12-04 10:00:00.000Z",
};

const collection = {
  getFullList: jest.fn<(options: { sort: string }) => Promise<ProductRecord[]>>(),
  getOne: jest.fn<(id: string) => Promise<ProductRecord>>(),
  create: jest.fn<(data: Record<string, unknown>) => Promise<ProductRecord>>(),
  update: jest.fn<(id: string, data: Record<string, unknown>) => Promise<ProductRecord>>(),
  delete: jest.fn<(id: string) => Promise<boolean>>(),
};

const db: ProductDatabase = {
  collection: jest.fn(() => collection),
};

beforeEach(() => {
  jest.clearAllMocks();
  collection.getFullList.mockResolvedValue([productRecord]);
  collection.getOne.mockResolvedValue(productRecord);
  collection.create.mockResolvedValue(productRecord);
  collection.update.mockResolvedValue(productRecord);
  collection.delete.mockResolvedValue(true);
});

describe("product database operations", () => {
  test("lists products newest first", async () => {
    await expect(listProducts(db)).resolves.toEqual([productRecord]);
    expect(collection.getFullList).toHaveBeenCalledWith({ sort: "-created" });
  });

  test("finds a product by ID", async () => {
    await expect(findProduct(db, productRecord.id)).resolves.toEqual(productRecord);
    expect(collection.getOne).toHaveBeenCalledWith(productRecord.id);
  });

  test("creates a product with its owner and default image URL", async () => {
    await createProductRecord(db, "user-2", {
      brand: "Lenovo",
      model: "ThinkPad X1 Carbon",
      description: "Lightweight business laptop",
      price: 1799.99,
    });

    expect(collection.create).toHaveBeenCalledWith({
      brand: "Lenovo",
      model: "ThinkPad X1 Carbon",
      description: "Lightweight business laptop",
      price: 1799.99,
      imageUrl: "",
      clerkUserId: "user-2",
    });
  });

  test("updates a product owned by the current user", async () => {
    await updateProductRecord(db, "user-1", productRecord.id, {
      brand: "Lenovo",
      model: "ThinkPad X1 Carbon",
      description: "Updated description",
      price: 1800,
    });

    expect(collection.getOne).toHaveBeenCalledWith(productRecord.id);
    expect(collection.update).toHaveBeenCalledWith(productRecord.id, {
      brand: "Lenovo",
      model: "ThinkPad X1 Carbon",
      description: "Updated description",
      price: 1800,
      clerkUserId: "user-1",
    });
  });

  test("lets the signed-in user claim and update an unowned starter product", async () => {
    collection.getOne.mockResolvedValue({ ...productRecord, clerkUserId: "" });

    await updateProductRecord(db, "user-1", productRecord.id, {
      brand: "Dell",
      model: "XPS 13",
      description: "Updated starter laptop",
      price: 1500,
    });

    expect(collection.update).toHaveBeenCalledWith(productRecord.id, {
      brand: "Dell",
      model: "XPS 13",
      description: "Updated starter laptop",
      price: 1500,
      clerkUserId: "user-1",
    });
  });

  test("saves a replacement product image URL when updating", async () => {
    await updateProductRecord(db, "user-1", productRecord.id, {
      brand: "Dell",
      model: "XPS 13",
      description: "13-inch laptop",
      price: 1499,
      imageUrl: "https://images.example.com/products/replacement.webp",
    });

    expect(collection.update).toHaveBeenCalledWith(productRecord.id, {
      brand: "Dell",
      model: "XPS 13",
      description: "13-inch laptop",
      price: 1499,
      imageUrl: "https://images.example.com/products/replacement.webp",
      clerkUserId: "user-1",
    });
  });

  test("prevents updating another user's product", async () => {
    collection.getOne.mockResolvedValue({ ...productRecord, clerkUserId: "other-user" });

    await expect(
      updateProductRecord(db, "user-1", productRecord.id, {
        brand: "Lenovo",
        model: "ThinkPad",
        description: "Updated",
        price: 1000,
      }),
    ).rejects.toThrow("not allowed to edit");
    expect(collection.update).not.toHaveBeenCalled();
  });

  test("deletes a product owned by the current user", async () => {
    await deleteProductRecord(db, "user-1", productRecord.id);

    expect(collection.getOne).toHaveBeenCalledWith(productRecord.id);
    expect(collection.delete).toHaveBeenCalledWith(productRecord.id);
  });

  test("prevents deleting another user's product", async () => {
    collection.getOne.mockResolvedValue({ ...productRecord, clerkUserId: "other-user" });

    await expect(deleteProductRecord(db, "user-1", productRecord.id)).rejects.toThrow(
      "not allowed to delete",
    );
    expect(collection.delete).not.toHaveBeenCalled();
  });

  test("allows deleting an unowned starter product", async () => {
    collection.getOne.mockResolvedValue({ ...productRecord, clerkUserId: "" });

    await expect(deleteProductRecord(db, "user-1", productRecord.id)).resolves.toBe(true);
    expect(collection.delete).toHaveBeenCalledWith(productRecord.id);
  });
});
