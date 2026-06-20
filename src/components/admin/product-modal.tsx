import { useQuery } from '@tanstack/react-query'
import Modal from '../modal'
import { useModalStore } from '#/store/modal'
import { productDetailQuery } from '#/lib/product'

export default function ProductModal({ id, onClose }: { id: number, onClose: () => void }) {
  const { isOpen } = useModalStore((state) => state)

  const { data: product, isLoading } = useQuery(productDetailQuery(id))
  if (!product || isLoading) return null

  const inputCss =
    'py-1.5 px-2 rounded-md border border-gray-300 focus:ring-0 bg-transparent text-slate-800'
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
        <h2 className='text-xl font-semibold mb-2 text-center'>Edit Product</h2>
      <form className='flex flex-col gap-2'>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name">Name</label>
          <input name="name" className={inputCss} value={product.name} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="price">Price</label>
          <input name="price" className={inputCss} value={product.price} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="discountedPrice">Discounted Price</label>
          <input
            name="discountedPrice"
            className={inputCss}
            value={product.discountedPrice ?? ''}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="category">Category</label>
          <input
            name="category"
            className={inputCss}
            value={product.category ?? ''}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="description">Description</label>
          <textarea
            name="description"
            rows={2}
            className={inputCss}
            value={product.description ?? ""}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="imageUrl">Image</label>
          <input
            type="file"
            name="imageUrl"
            className={inputCss}
            placeholder="choose a file"
          />
        </div>
      </form>
    </Modal>
  )
}
