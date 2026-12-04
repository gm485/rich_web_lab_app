import {authenticate} from './database'
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { notFound, redirect } from 'next/navigation';
import { ClientResponseError } from 'pocketbase';
import { randomUUID } from "node:crypto";
import { deleteBunnyFile, uploadBunnyFile } from "@/lib/bunny-storage";
import { productSchema } from "@/lib/validations/product";
import {
  createProductRecord,
  deleteProductRecord,
  findProduct,
  listProducts,
  updateProductRecord,
} from "@/lib/product-operations";

function getOwnedBunnyProductPath(imageUrl: string | undefined) {
  if (!imageUrl) return null;

  try {
    const image = new URL(imageUrl);
    const configuredHost = process.env.BUNNY_PULL_ZONE_HOST
      ?.replace(/^https?:\/\//, "")
      .split("/")[0]
      .split(":")[0];

    if (
      !configuredHost ||
      image.hostname !== configuredHost ||
      !image.pathname.startsWith("/products/")
    ) {
      return null;
    }

    return image.pathname;
  } catch {
    return null;
  }
}

export async function createPost(formData: FormData) {

  'use server'
  const session = await auth()

  const title = formData.get('title')
  const content = formData.get('content')

  // Mutate data
  // Revalidate cache
}


export async function deletePost(formData: FormData) {
  'use server'
  const db = await authenticate()

  const id = formData.get('id')

  // Verify the user owns this resource before deleting
  // Mutate data
  // Revalidate cache
}


export async function getProducts(){
  const {userId} = await auth();

  if (!userId) redirect('/sign-in');

  const db = await authenticate();

  return listProducts(db);
}

export async function getProduct(id: string) {
  const {userId} = await auth();

  if (!userId) redirect('/sign-in');

  const db = await authenticate();

  try {
    return await findProduct(db, id);
  } catch (error) {
    if (error instanceof ClientResponseError && error.status === 404) notFound();
    throw error;
  }
}

export async function refreshProducts() {
  "use server";

  const { userId } = await auth();
  if (!userId) throw new Error("You must be logged in to view products.");

  revalidatePath("/products-test");
}

export async function createProduct(formData: FormData) {
  'use server'

  const { userId } = await auth();
  if (!userId) throw new Error("You must be logged in to create a product");

  const submittedImage = formData.get("image");
  if (submittedImage !== null && !(submittedImage instanceof File)) {
    throw new Error("Invalid image upload");
  }

  const parsed = productSchema.safeParse({
    brand: formData.get("brand"),
    model: formData.get("model"),
    description: formData.get("description"),
    price: formData.get("price"),
    image: submittedImage,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid product details");
  }

  const { brand, model, description, price, image } = parsed.data;
  const extensionByType: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  let imagePath: string | null = null;

  try {
    let imageUrl = "";
    if (image) {
      imagePath = `/products/${userId}/${randomUUID()}.${extensionByType[image.type]}`;
      imageUrl = await uploadBunnyFile(image, imagePath);
    }

    const db = await authenticate();
    await createProductRecord(db, userId, {
      brand,
      model,
      description,
      price: Number(price),
      imageUrl,
    });
  } catch (error) {
    if (imagePath) {
      await deleteBunnyFile(imagePath).catch(() => undefined);
    }
    throw error;
  }

  revalidatePath("/products-test");
}

export async function deleteProduct(formData: FormData) {
  "use server";

  const { userId } = await auth();
  if (!userId) throw new Error("You must be logged in to delete a product.");

  const value = formData.get("id");
  const id = typeof value === "string" ? value.trim() : "";
  if (!id) throw new Error("Product ID is required.");

  const db = await authenticate();
  await deleteProductRecord(db, userId, id);
  revalidatePath("/products-test");
  revalidatePath(`/products-test/${id}`);
}

export async function editProduct(formData: FormData) {
  "use server"
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized, please log in");

  const idValue = formData.get("id");
  const id = typeof idValue === "string" ? idValue.trim() : "";
  const brand = String(formData.get("brand") ?? "").trim();
  const model = String(formData.get("model") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const submittedImage = formData.get("image");
  if (submittedImage !== null && !(submittedImage instanceof File)) {
    throw new Error("Invalid image upload");
  }

  if (!id) {
    throw new Error("Product ID is required");
  }

  const parsed = productSchema.safeParse({
    brand,
    model,
    description,
    price: String(formData.get("price") ?? "").trim(),
    image: submittedImage,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid product details");
  }

  const { price, image } = parsed.data;

  const db = await authenticate();
  const product = await db.collection("Products").getOne(id);
  if (product.clerkUserId && product.clerkUserId !== userId) {
    throw new Error("You are not allowed to edit this product.");
  }

  const extensionByType: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  let newImagePath: string | null = null;
  let newImageUrl: string | undefined;

  try {
    if (image) {
      newImagePath = `/products/${userId}/${randomUUID()}.${extensionByType[image.type]}`;
      newImageUrl = await uploadBunnyFile(image, newImagePath);
    }

    await updateProductRecord(db, userId, id, {
      brand,
      model,
      description,
      price: Number(price),
      ...(newImageUrl ? { imageUrl: newImageUrl } : {}),
    });
  } catch (error) {
    if (newImagePath) {
      await deleteBunnyFile(newImagePath).catch(() => undefined);
    }
    throw error;
  }

  if (newImagePath) {
    const oldImagePath = getOwnedBunnyProductPath(product.imageUrl);
    if (oldImagePath) await deleteBunnyFile(oldImagePath).catch(() => undefined);
  }

  revalidatePath("/products-test");
  revalidatePath(`/products-test/${id}`);
}
