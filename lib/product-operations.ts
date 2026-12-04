export type ProductInput = {
  brand: string;
  model: string;
  description: string;
  price: number;
};

export type ProductUpdateInput = ProductInput & { imageUrl?: string };

export type ProductRecord = ProductInput & {
  id: string;
  clerkUserId: string;
  created: string;
  imageUrl?: string;
};

type ProductCollection = {
  getFullList(options: { sort: string }): Promise<ProductRecord[]>;
  getOne(id: string): Promise<ProductRecord>;
  create(data: Record<string, unknown>): Promise<ProductRecord>;
  update(id: string, data: Record<string, unknown>): Promise<ProductRecord>;
  delete(id: string): Promise<boolean>;
};

export type ProductDatabase = {
  collection(name: string): ProductCollection;
};

export function listProducts(db: ProductDatabase) {
  return db.collection("Products").getFullList({ sort: "-created" });
}

export function findProduct(db: ProductDatabase, id: string) {
  return db.collection("Products").getOne(id);
}

export function createProductRecord(
  db: ProductDatabase,
  userId: string,
  data: ProductInput & { imageUrl?: string },
) {
  return db.collection("Products").create({
    ...data,
    imageUrl: data.imageUrl ?? "",
    clerkUserId: userId,
  });
}

export async function updateProductRecord(
  db: ProductDatabase,
  userId: string,
  id: string,
  data: ProductUpdateInput,
) {
  const collection = db.collection("Products");
  const product = await collection.getOne(id);
  if (product.clerkUserId && product.clerkUserId !== userId) {
    throw new Error("You are not allowed to edit this product.");
  }
  return collection.update(id, { ...data, clerkUserId: userId });
}

export async function deleteProductRecord(db: ProductDatabase, userId: string, id: string) {
  const collection = db.collection("Products");
  const product = await collection.getOne(id);
  if (product.clerkUserId && product.clerkUserId !== userId) {
    throw new Error("You are not allowed to delete this product.");
  }
  return collection.delete(id);
}
