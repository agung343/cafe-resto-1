import OrderCard from "./order-card";
import type { Product } from "#/lib/public";

interface Props {
    id: string
    products: Omit<Product, "description">[]
}

export default function OrderList({id, products}: Props) {
    return (
        <div className="grid grid-cols-3 gap-4">
            {products.map(p => (
                <OrderCard key={p.id} id={id} product={p} />
            ))}
        </div>
    )
}