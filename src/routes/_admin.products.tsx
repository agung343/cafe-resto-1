import { useState } from 'react'
import { createFileRoute, useSearch, useNavigate } from '@tanstack/react-router'
import {
  useMutation,
  useSuspenseQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  adminProductQuery,
  changeProductAvailable,
  searchProductQuery,
} from '#/lib/product'
import { useModalStore } from '#/store/modal'
import ProductModal from '#/components/admin/product-modal'
import AddProduct from '#/components/admin/add-product'
import { useDebounceCallback } from '#/hooks/useDebounce'

export const Route = createFileRoute('/_admin/products')({
  validateSearch: searchProductQuery,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    return queryClient.ensureQueryData(adminProductQuery(deps))
  },
  head: () => ({
    meta: [
      {
        title: 'Products',
      },
    ]
  }),
  component: ProductsPage,
})

function ProductsPage() {
  const { name } = useSearch({ from: '/_admin/products' })
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null,
  )
  const [modalType, setModalType] = useState<'add' | 'view' | 'edit' | null>(null)
  const queryClient = useQueryClient()
  const navigate = useNavigate({ from: '/products' })

  const { data } = useSuspenseQuery(adminProductQuery({ name }))
  const { isOpen, onOpen, onClose } = useModalStore((state) => state)

  const debounceSearch = useDebounceCallback((value: string) => {
    navigate({
      search: (prev) => ({ ...prev, name: value }),
    })
  }, 500)

  const products = data.products || []

  function handleClose() {
    setSelectedProductId(null)
    setModalType(null)
    onClose()
  }

  const { mutate } = useMutation({
    mutationFn: changeProductAvailable,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })

  return (
    <main className="p-4 lg:p-6">
      <h2 className="text-xl font-bold">Products</h2>
      <div className="flex items-center justify-between gap-2.5 my-3">
        <div className="flex items-center gap-2.5">
          <p className="">Cari Produk: </p>
          <input
            onChange={(e) => debounceSearch(e.target.value)}
            type="text"
            name="search"
            className="bg-transparent py-1.5 px-2 rounded-md border border-gray-300 focus:ring-0"
          />
        </div>
        <div>
          <button
            onClick={() => {
              setModalType('add')
              onOpen()
            }}
            className="bg-blue-600 text-white py-1.5 px-2 rounded-md"
          >
            Add Product
          </button>
        </div>
      </div>
      <div className="overflow-auto max-h-150 mt-4 lg:mt-6">
        <table className="border border-collapse min-w-full border-blue-200">
          <thead>
            <tr>
              <th className="border p-2 font-semibold text-center w-64">
                Name
              </th>
              <th className="border p-2 font-semibold text-center w-36">
                Category
              </th>
              <th className="border p-2 font-semibold text-center w-36">
                Price
              </th>
              <th className="border p-2 font-semibold text-center w-36">
                Discount Price
              </th>
              <th className="border p-2 font-semibold text-center">
                Available
              </th>
              <th className="border p-2"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td className="border p-1.5 text-sm">{product.name}</td>
                <td className="border p-1.5 text-sm">{product.category}</td>
                <td className="border p-1.5 text-sm text-right">
                  {product.price}
                </td>
                <td className="border p-1.5 text-sm text-right">
                  {product.discountedPrice}
                </td>
                <td className="border p-1.5 text-sm">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        mutate({
                          data: {
                            id: product.id,
                            isAvailable: 1,
                          },
                        })
                      }}
                      className={`py-1 px-2.5 rounded-md ${product.isAvailable === 1 ? 'bg-green-500 text-white' : 'bg-green-300 text-slate-300'} font-medium`}
                    >
                      Ada
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        mutate({
                          data: {
                            id: product.id,
                            isAvailable: 0,
                          },
                        })
                      }}
                      className={`py-1 px-2.5 rounded-md ${product.isAvailable === 0 ? 'bg-red-500 text-white' : 'bg-red-300 text-slate-300'} font-medium`}
                    >
                      Tidak Ada
                    </button>
                  </div>
                </td>
                <td className="border p-1.5 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductId(product.id)
                      setModalType('view')
                      onOpen()
                    }}
                    className="bg-transparent font-medium hover:underline active:underline"
                  >
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isOpen && modalType === 'view' && selectedProductId && <ProductModal id={selectedProductId} onClose={handleClose} />}
      {isOpen && modalType === 'add' && <AddProduct />}
    </main>
  )
}
