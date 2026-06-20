import ProductCard from "./product-card";
import type { Product } from "#/lib/public";

interface Props {
    products: Product[]
}

export default function ProductList({ products }: Props) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(product => (
                <ProductCard key={product.id} product={product} />
            ))}
        </div>
    )
}