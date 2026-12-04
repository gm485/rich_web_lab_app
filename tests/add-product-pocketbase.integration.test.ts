/** @jest-environment node */

import { randomUUID } from "node:crypto";
import { expect, test } from "@jest/globals";
import { createProductRecord, type ProductDatabase, type ProductRecord } from "../lib/product-operations";

const baseUrl = process.env.POCKETBASE_URL;
const email = process.env.POCKETBASE_SUPERUSER_EMAIL;
const password = process.env.POCKETBASE_SUPERUSER_PASSWORD;
const integrationTest = baseUrl && email && password ? test : test.skip;

integrationTest("creates a product in PocketBase and reads the saved record back", async () => {
  const authResponse = await fetch(`${baseUrl}/api/collections/_superusers/auth-with-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identity: email, password }),
  });
  expect(authResponse.ok).toBe(true);
  const authPayload = (await authResponse.json()) as { token: string };
  const authorization = `Bearer ${authPayload.token}`;

  const collectionUrl = `${baseUrl}/api/collections/Products/records`;
  const request = async (url: string, init?: RequestInit) =>
    fetch(url, {
      ...init,
      headers: {
        Authorization: authorization,
        ...(init?.headers ?? {}),
      },
    });

  const collection = {
    getFullList: async () => {
      throw new Error("Not used in this integration test");
    },
    getOne: async (id: string) => {
      const response = await request(`${collectionUrl}/${id}`);
      if (!response.ok) throw new Error(`PocketBase record lookup failed (${response.status})`);
      return (await response.json()) as ProductRecord;
    },
    create: async (data: Record<string, unknown>) => {
      const response = await request(collectionUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`PocketBase record creation failed (${response.status})`);
      return (await response.json()) as ProductRecord;
    },
    update: async () => {
      throw new Error("Not used in this integration test");
    },
    delete: async (id: string) => {
      const response = await request(`${collectionUrl}/${id}`, { method: "DELETE" });
      return response.ok;
    },
  };
  const database: ProductDatabase = { collection: () => collection };
  const model = `Jest integration ${randomUUID()}`;
  let created: ProductRecord | undefined;

  try {
    created = await createProductRecord(database, "jest-integration-user", {
      brand: "Test",
      model,
      description: "Temporary record to verify PocketBase persistence.",
      price: 123.45,
    });

    const saved = await collection.getOne(created.id);
    expect(saved).toMatchObject({
      brand: "Test",
      model,
      description: "Temporary record to verify PocketBase persistence.",
      price: 123.45,
      clerkUserId: "jest-integration-user",
    });
  } finally {
    if (created) {
      const removed = await collection.delete(created.id);
      expect(removed).toBe(true);
    }
  }
});
