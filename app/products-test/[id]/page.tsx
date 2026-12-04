import { deleteProduct, getProduct } from "@/lib/actions";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import ProductDeleteForm from "../components/ProductDeleteForm";
import ProductsBackLink from "../components/ProductsBackLink";
import { formatEuroPrice } from "@/lib/formatters";

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  return (
    <section className="productDetailPage" aria-label="Product details">
      <ProductsBackLink href="/products-test">
        <ArrowLeft aria-hidden="true" />
        Back to products
      </ProductsBackLink>
      <article className="productDetailCard">
        <div className="productDetailCardTopbar">
          <p className="eyebrow">PRODUCT DETAILS</p>
          <Link
            className={`${buttonVariants({ variant: "default", size: "lg" })} productEditTopButton`}
            href={`/products-test/${product.id}/edit`}
          >
            <Pencil aria-hidden="true" />
            Edit product
          </Link>
        </div>
        {product.imageUrl ? (
          <div className="productDetailImageFrame">
            <Image
              src={product.imageUrl}
              alt={`${product.brand} ${product.model} laptop`}
              fill
              sizes="(max-width: 760px) 100vw, 700px"
              className="productDetailImage"
            />
          </div>
        ) : (
          <div className="productDetailImagePlaceholder" aria-label="No product image available">
            No product image available
          </div>
        )}
        <h1>{product.brand} {product.model}</h1>
        <p className="productDetailDescription">{product.description}</p>
        <dl className="productDetailFacts">
          <div>
            <dt>Price</dt>
            <dd>{formatEuroPrice(product.price)}</dd>
          </div>
          <div>
            <dt>Added</dt>
            <dd>
              <time dateTime={product.created}>
                {new Date(product.created).toLocaleDateString()}
              </time>
            </dd>
          </div>
        </dl>
        <div className="productDetailActions" role="group" aria-label="Product actions">
          <ProductDeleteForm
            id={product.id}
            name={`${product.brand} ${product.model}`}
            deleteProductAction={deleteProduct}
            redirectAfterDelete="/products-test"
            prominent
          />
        </div>
      </article>
    </section>
  );
}
