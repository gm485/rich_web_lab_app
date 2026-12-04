/** @jest-environment jsdom */

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeAll, expect, jest, test } from "@jest/globals";

jest.doMock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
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
jest.doMock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn() } }));
jest.doMock("react-dropzone", () => ({
  useDropzone: ({ onDrop }: { onDrop: (files: File[]) => void }) => ({
    getRootProps: (props: Record<string, unknown> = {}) => props,
    getInputProps: (props: Record<string, unknown> = {}) => ({
      ...props,
      type: "file",
      accept: "image/jpeg,image/png,image/webp",
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        onDrop(Array.from(event.currentTarget.files ?? []));
      },
    }),
    isDragActive: false,
  }),
}));

let ProductEditForm: typeof import("../app/products-test/components/ProductEditForm").default;

beforeAll(async () => {
  ProductEditForm = (await import("../app/products-test/components/ProductEditForm")).default;
  Object.defineProperty(URL, "createObjectURL", {
    configurable: true,
    value: jest.fn(() => "blob:replacement-preview"),
  });
  Object.defineProperty(URL, "revokeObjectURL", {
    configurable: true,
    value: jest.fn(),
  });
});

function renderEditForm(
  editProductAction = jest.fn<(formData: FormData) => Promise<void>>(async () => undefined),
) {
  render(
    <ProductEditForm
      id="product123456789"
      brand="Dell"
      model="XPS 13"
      description="A laptop"
      price={1499}
      imageUrl="https://images.example.com/products/original.webp"
      editProductAction={editProductAction}
      returnTo="/products-test/product123456789"
    />,
  );
  return editProductAction;
}

test("shows the current product image and submits a selected replacement", async () => {
  const editProductAction = renderEditForm();
  const replacement = new File(["image data"], "replacement.png", { type: "image/png" });
  const input = screen.getByLabelText("Product image") as HTMLInputElement;

  expect(screen.getByAltText("Dell XPS 13 laptop")).not.toBeNull();
  fireEvent.change(input, { target: { files: [replacement] } });

  expect(await screen.findByAltText("Preview of the replacement product image")).not.toBeNull();
  expect(screen.queryByAltText("Dell XPS 13 laptop")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(editProductAction).toHaveBeenCalled());
  const submittedFormData = jest.mocked(editProductAction).mock.calls[0][0];
  expect(submittedFormData.get("image")).toBe(replacement);
});

test("submits no image when the user keeps the current image", async () => {
  const editProductAction = renderEditForm();

  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(editProductAction).toHaveBeenCalled());
  const submittedFormData = jest.mocked(editProductAction).mock.calls[0][0];
  expect(submittedFormData.get("image")).toBeNull();
});
