import type { Product } from "#/lib/public"
import { useOrderStore } from "#/store/order"

interface Props {
    product: Product
}

export default function ProductCard({ product }: Props)  {
    const addItem = useOrderStore((state) => state.addItem)
    return (
        <article className="flex flex-col items-center p-4 shadow-2xl rounded-md gap-4">
            <h1 className="text-2xl font-semibold">{product.name}</h1>
            <div className="flex flex-col items-center gap-1">
                {product.discountedPrice ? (
                    <>
                        <span className="text-lg line-through text-gray-500">${product.price}</span>
                        <span className="text-xl font-bold text-red-500">Rp {product.discountedPrice}</span>
                    </>
                ) : (
                    <span className="text-xl font-bold">Rp {product.price}</span>
                )}
            </div>
            <img src={product.imageUrl} alt={product.name} className="w-64 h-64 object-cover mt-4 rounded-md" />
            <p className="mt-2 text-gray-600">{product.description}</p>
            <div className="flex justify-center">
                <button type="button" onClick={() => addItem({
                    productId: product.id,
                    price: product.discountedPrice ? product.discountedPrice : product.price,
                    name: product.name,
                })} className="bg-green-500 text-slate-200 py-2 px-4 rounded-md hover:rounded-xl transition-all duration-300 hover:text-white">
                    Tambah
                </button>
            </div>
        </article>
    )
}