import { deleteProduct, getProducts } from '@/lib/actions'
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import ProductDeleteForm from './components/ProductDeleteForm';
import { ProductsViewState } from './ProductsPageShell';
import { formatEuroPrice } from '@/lib/formatters';


export default async function ProductsTest() {
    const products = await getProducts();


    return (
        <ProductsViewState isEmpty={products.length === 0}>
        <section className="productsPage" aria-label="Product list">
            <ul className="productsList">
                {products.length === 0 ? (
                    <li className="productsListItem productsEmptyListItem">
                        <section className="productsEmptyState" aria-labelledby="products-empty-title">
                            <p className="eyebrow">EMPTY INVENTORY</p>
                            <h2 id="products-empty-title">No laptops in your catalogue yet</h2>
                            <p>Add your first laptop using its brand, model, price, and description.</p>
                            <p className="productsEmptyPriceTip">
                                <strong>Price tip:</strong> Enter the amount in euros, for example €799.00.
                            </p>
                            <p>Use the <strong>Add first product</strong> button above to get started.</p>
                        </section>
                    </li>
                ) : products.map(({ id, brand, model, description, price, imageUrl }) => (
                    <li className="productsListItem" key={id}>
                        <Card className="productCard">
                            <CardContent>
                                <Link className="productDetailsLink" href={`/products-test/${id}`}>
                                    {imageUrl ? (
                                        <div className="productCardImageFrame">
                                            <Image
                                                src={imageUrl}
                                                alt={`${brand} ${model} laptop`}
                                                fill
                                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 350px"
                                                className="productCardImage"
                                            />
                                        </div>
                                    ) : (
                                        <div className="productCardImagePlaceholder" aria-label="No product image available">
                                            No image
                                        </div>
                                    )}
                                    <div className="productDetails">
                                        <h2>{brand} {model}</h2>
                                        <p>{description}</p>
                                        <p className="productPrice">
                                            <span>Price</span>
                                            <strong>{formatEuroPrice(price)}</strong>
                                        </p>
                                        <span className="productOpenHint">View product details →</span>
                                    </div>
                                </Link>
                                <div className="productItemActions">
                                    <ProductDeleteForm
                                        id={id}
                                        name={`${brand} ${model}`}
                                        deleteProductAction={deleteProduct}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </li>
                ))}
            </ul>
        </section>
        </ProductsViewState>
    )
}
