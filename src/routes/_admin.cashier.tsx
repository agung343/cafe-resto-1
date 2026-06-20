import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery, useMutation } from '@tanstack/react-query'
import { productsQueryOptions, postOrder } from '#/lib/public'
import { useOrderStore } from '#/store/order'
import OrderList from '#/components/admin/order-list'
import { X } from 'lucide-react'

export const Route = createFileRoute('/_admin/cashier')({
  loader: async ({ context: { queryClient } }) => {
    queryClient.ensureQueryData(productsQueryOptions())
  },
  head: () => ({
    meta: [
      {
        title: 'Cashier',
      },
    ],
  }),
  component: AdminOrder,
})

function AdminOrder() {
  const { items, removeItem, clearOrder } = useOrderStore((state) => state)

  const { data } = useSuspenseQuery(productsQueryOptions())

  const { mutate, isPending } = useMutation({
    mutationFn: postOrder,
    onSuccess: (data) => {
      alert(data.message)
      if (typeof clearOrder === 'function') clearOrder()
    },
    onError: (err) => {
      console.error(err)
      alert(err.message)
    },
  })

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()

    if (items.length === 0) {
      alert('Silahkan isi pesanan terlebih dahulu')
    }

    const formData = new FormData(e.target as HTMLFormElement)
    const tableNumber = formData.get('tableNumber') as string
    if (!tableNumber || tableNumber.trim().length === 0) {
      alert('Silahkan isi nomor meja')
      return
    }

    const formattedItems = items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      price: item.price,
    }))

    const formElement = e.currentTarget as HTMLFormElement

    mutate(
      {
        data: { tableNumber, items: formattedItems },
      },
      {
        onSuccess: () => {
          formElement.reset() 
        },
      },
    )
  }

  return (
    <main className="p-4 lg:p-6">
      <div className="grid grid-cols-[1fr_300px] md:grid-cols-[1fr_600px]">
        <div className="space-y-3 p-4 border-r border-gray-300">
          <h2 className="text-xl md:text-3xl font-semibold">MENU</h2>
          <div className="grid grid-cols-4 gap-2.5 items-start">
            {data?.map((c) => (
              <button
                key={c.id}
                onClick={() =>
                  document
                    .getElementById(`category-${c.id}`)
                    ?.scrollIntoView({ behavior: 'instant' })
                }
                className="py-1.5 px-2 rounded-xl bg-amber-500"
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="rounded-md p-4 border h-full border-gray-300 overflow-auto max-h-136 md:max-h-180">
            {data?.map((c) => (
              <OrderList
                key={c.id}
                id={`category-${c.id}`}
                products={c.products.map((p) => ({
                  id: p.id,
                  name: p.name,
                  price: p.price,
                  discountedPrice: p.discountedPrice ?? undefined,
                  imageUrl: p.imageUrl ?? undefined,
                }))}
              />
            ))}
          </div>
        </div>
        <div className="p-4 space-y-8">
          <div>
            <h2 className="text-xl md:text-3xl font-semibold">ITEMS</h2>
            <div>
              {items.length === 0 && (
                <p className="md:text-lg">Belum memilih item</p>
              )}
              <ul>
                {items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between"
                  >
                    {item.name} x {item.quantity}
                    <span onClick={() => removeItem(item.productId)}>
                      <X size={15} color="red" />
                    </span>
                  </li>
                ))}
              </ul>
              <p className="font-bold md:text-lg">
                TOTAL: Rp.{' '}
                {items.reduce(
                  (sum, item) => sum + item.price * item.quantity,
                  0,
                )}
              </p>
            </div>
            <div className="mt-12">
              <h2 className="text-xl font-semibold">Pembayaran</h2>
              <form className="space-y-3" onSubmit={handleSubmit}>
                <div className="flex flex-col gap-1">
                  <label htmlFor="tableNumber">Table Number</label>
                  <input
                    type="text"
                    name="tableNumber"
                    className="py-2 px-4 rounded-md focus:ring-0 border border-gray-300 w-32 md:w-64"
                  />
                </div>
                <div className="flex justify-center">
                  <button
                    disabled={isPending}
                    className="bg-green-500 py-1.5 px-2 rounded-md disabled:bg-gray-500"
                  >
                    {isPending ? 'Memproses...' : 'Buat Pesanan dan Bayar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
