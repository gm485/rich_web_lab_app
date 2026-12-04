"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { type FormEvent, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function ProductEditForm({
  id,
  brand,
  model,
  description,
  price,
  imageUrl,
  editProductAction,
  returnTo,
}: {
  id: string;
  brand: string;
  model: string;
  description: string;
  price: number;
  imageUrl?: string;
  editProductAction: (formData: FormData) => Promise<void>;
  returnTo: string;
}) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "image/jpeg": [],
      "image/png": [],
      "image/webp": [],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    onDrop: ([file]) => setSelectedImage(file ?? null),
  });

  useEffect(() => {
    if (!selectedImage) {
      // Clear derived preview state when the selected file is removed.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImage);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedImage]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    try {
      const formData = new FormData(event.currentTarget);
      if (selectedImage) formData.set("image", selectedImage);
      await editProductAction(formData);
      toast.success("Product updated");
      router.push(returnTo);
    } catch {
      toast.error("Could not update product");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <input type="hidden" name="id" value={id} />
      <FieldGroup className="mx-auto w-full max-w-md gap-6">
        <Field>
          <FieldLabel htmlFor="product-brand">Brand</FieldLabel>
          <Input id="product-brand" name="brand" defaultValue={brand} required />
        </Field>
        <Field>
          <FieldLabel htmlFor="product-model">Model</FieldLabel>
          <Input id="product-model" name="model" defaultValue={model} required />
        </Field>
        <Field>
          <FieldLabel htmlFor="product-description">Description</FieldLabel>
          <Input
            id="product-description"
            name="description"
            defaultValue={description}
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="product-price">Price</FieldLabel>
          <Input
            id="product-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            defaultValue={price}
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="product-image">Product image</FieldLabel>
          <div
            {...getRootProps({
              className: `cursor-pointer rounded-lg border border-dashed p-5 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                isDragActive ? "border-primary bg-accent" : "border-input hover:border-primary/60"
              }`,
            })}
          >
            <input {...getInputProps({ id: "product-image" })} />
            <p className="text-sm">
              {isDragActive
                ? "Drop the replacement image here…"
                : "Choose or drop a JPEG, PNG, or WebP image to replace the current one"}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">Maximum file size: 10 MB. Leave empty to keep the current image.</p>
          {selectedImage && <p className="text-sm">Selected: {selectedImage.name}</p>}
          {previewUrl ? (
            <Image
              src={previewUrl}
              alt="Preview of the replacement product image"
              width={640}
              height={420}
              unoptimized
              className="mt-3 h-48 w-full rounded-md border object-contain"
            />
          ) : imageUrl ? (
            <Image
              src={imageUrl}
              alt={`${brand} ${model} laptop`}
              width={640}
              height={420}
              className="mt-3 h-48 w-full rounded-md border object-contain"
            />
          ) : (
            <p className="text-sm text-muted-foreground">No image currently uploaded.</p>
          )}
        </Field>
      </FieldGroup>
      <Field orientation="horizontal" className="mx-auto mb-6 mt-6 w-full max-w-md justify-center">
        <Button type="submit" size="lg" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save changes"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={isSaving}
          onClick={() => router.push(returnTo)}
        >
          Cancel
        </Button>
      </Field>
    </form>
  );
}
