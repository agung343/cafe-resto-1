import type { Product } from "#/lib/public";
import { useOrderStore } from "#/store/order";

interface Props {
    id: string
    product: Omit<Product, "description">
}

export default function OrderCard({id, product}: Props) {
    const addItem = useOrderStore(state => state.addItem)

    return (
        <article id={id} className="flex flex-col items-center p-4 shadow-2xl rounded-md gap-2.5">
            <h2 className="text-lg font-semibold">{product.name}</h2>
            <div className="flex flex-col items-center gap-1">
                {product.discountedPrice ? (
                    <>
                        <span className="line-through text-gray-500">{product.price}</span>
                        <span className="font-semibold text-red-500">{product.discountedPrice}</span>
                    </>
                ) : (
                    <span className="font-semibold">Rp {product.price}</span>
                )}
            </div>
            <img src={product.imageUrl} alt={product.name} className="w-16 h-16 object-cover mt-4 rounded-md" />
            <div className="flex justify-center">
                <button type="button" onClick={() => addItem({
                    productId: product.id,
                    price: product.discountedPrice ? product.discountedPrice : product.price,
                    name: product.name
                })} className="bg-green-500 text-white py-1.5 px-2 rounded-md">
                    Tambah
                </button>
            </div>
        </article>
    )
}