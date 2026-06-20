import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Modal from '../modal'
import { useModalStore } from '#/store/modal'
import { getCategories, addProduct } from '#/lib/product'

export default function AddProduct() {
  const { isOpen, onClose } = useModalStore((state) => state)
  
  const queryClient = useQueryClient()
  const { data } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories(),
  })
  const inputCss =
    'py-1.5 px-2 rounded-md border border-gray-300 focus:ring-0 bg-transparent text-slate-800'

  const { mutate, isPending } = useMutation({
    mutationFn: addProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
    onError: (data) => {
      if (data.message) {
        alert(data.message)
      }
    }
  })

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    mutate({
      data: formData
    }, {
      onSuccess: () => {
        onClose()
      }
    })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h2 className="text-xl font-semibold mb-2 text-center">Edit Product</h2>
      <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name">Name</label>
          <input name="name" className={inputCss} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="price">Price</label>
          <input name="price" className={inputCss} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="discountedPrice">Discounted Price</label>
          <input name="discountedPrice" className={inputCss} />
        </div>
        <div className="flex flex-col gap-1.5">
            <label htmlFor="category">Category</label>
            <select name="category" className={inputCss}>
                {data?.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
            </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="description">Description</label>
          <textarea name="description" rows={2} className={inputCss} />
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
        <div className="flex items-center justify-center gap-2.5 md:gap-4">
          <button
            type="submit"
            className="bg-green-500 text-white py-1.5 px-2 rounded-md disabled:bg-gray-400"
            disabled={isPending}
          >
            {isPending ? "Memproses..." : "Simpan"}
          </button>
          <button
            type="button"
            className="bg-gray-400 text-white py-1.5 px-2 rounded-md"
            onClick={onClose}
          >
            Kembali
          </button>
        </div>
      </form>
    </Modal>
  )
}
