import { useState } from 'react'
import { createFileRoute, useSearch, useNavigate } from '@tanstack/react-router'
import {
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { getOrderQuery, changeOrderStatus, searchOrderQuery } from '#/lib/order'
import { useModalStore } from '#/store/modal'
import OrderModal from '#/components/admin/order-modal'
import { useDebounceCallback } from '#/hooks/useDebounce'

export const Route = createFileRoute('/_admin/orders')({
  validateSearch: searchOrderQuery,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    return queryClient.ensureQueryData(getOrderQuery(deps))
  },
  head: () => ({
    meta: [{ title: 'Orders' }],
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const { table, startDate, endDate } = useSearch({ from: '/_admin/orders' })
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)
  const { isOpen, onOpen } = useModalStore((state) => state)
  const queryClient = useQueryClient()
  const navigate = useNavigate({ from: '/orders' })

  const { data } = useSuspenseQuery(
    getOrderQuery({ table, startDate, endDate }),
  )
  const orders = data.orders

  const debounceSearch = useDebounceCallback((value: string) => {
    navigate({
      search: (prev) => ({ ...prev, table: value }),
    })
  }, 500)

  function setDateRange(startDate?:string, endDate?: string) {
    navigate({
      search: (prev) => ({...prev, startDate, endDate})
    })
  }

  const { mutate } = useMutation({
    mutationFn: changeOrderStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })

  return (
    <main className="p-4 lg:p-6">
      <h2 className="text-xl lg:text-3xl font-bold">Orders</h2>
      <section className="mt-4 lg:mt-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5 my-3">
          <p className="">Cari Meja: </p>
          <input
            onChange={(e) => debounceSearch(e.target.value)}
            type="text"
            name="search"
            className="bg-transparent py-1.5 px-2 rounded-md border border-gray-300 focus:ring-0"
          />
        </div>
        <div className="flex items-center gap-2.5">
          <p>Cari Tanggal:</p>
          <input type='date' onChange={(e) => setDateRange(e.target.value, endDate)} name="startDate" className="bg-transparent py-1.5 px-2 rounded-md border border-gray-300 focus:ring-0" />
          <input type='date' onChange={(e) => setDateRange(startDate, e.target.value)} name="endDate" className="bg-transparent py-1.5 px-2 rounded-md border border-gray-300 focus:ring-0" />
        </div>
      </section>

      <div className="overflow-auto max-h-150 mt-4 lg:mt-6">
        <table className="border border-collapse w-[90%] mx-auto border-blue-200">
          <thead>
            <tr className="bg-green-200">
              <th className="border p-2 font-semibold lg:text-xl text-center w-12">
                No
              </th>
              <th className="border p-2 font-semibold lg:text-xl text-center w-36 md:w-60">
                Date
              </th>
              <th className="border p-2 font-semibold lg:text-xl text-center w-30">
                Table Number
              </th>
              <th className="border p-2 font-semibold lg:text-xl text-center">
                Status
              </th>
              <th className="border p-2 font-semibold lg:text-xl text-center w-30">
                Total
              </th>
              <th className="border p-2"></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o, i) => (
              <tr key={o.id}>
                <td className="border p-1.5 text-sm md:text-lg font-light text-center">
                  {i + 1}
                </td>
                <td className="border p-1.5 text-sm md:text-lg font-light text-center">
                  {o.date?.toLocaleDateString('id-ID', {
                    minute: '2-digit',
                    hour: '2-digit',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
                <td className="border p-1.5 text-sm md:text-lg font-light text-center">
                  {o.tableNumber}
                </td>
                <td className="border p-1.5 text-sm md:text-lg font-light w-64">
                  <div className="flex items-center justify-center gap-1.5 md:gap-3">
                    <button
                      className={`py-1 px-2 rounded-xl ${o.status === 'received' ? 'bg-blue-500 text-white' : 'bg-gray-300 text-slate-300'}`}
                    >
                      Received
                    </button>
                    <button
                      onClick={() => {
                        mutate({
                          data: {
                            id: o.id,
                            status: 'served',
                          },
                        })
                      }}
                      className={`py-1 px-2 rounded-xl ${o.status === 'served' ? 'bg-green-500 text-white' : 'bg-green-300 text-slate-500'}`}
                    >
                      Served
                    </button>
                    <button
                      onClick={() => {
                        mutate({
                          data: {
                            id: o.id,
                            status: 'paid',
                          },
                        })
                      }}
                      className={`py-1 px-2 rounded-xl ${o.status === 'paid' ? 'bg-yellow-500 text-white' : 'bg-yellow-300 text-slate-500'}`}
                    >
                      Paid
                    </button>
                    <button
                      onClick={() => {
                        mutate({
                          data: {
                            id: o.id,
                            status: 'canceled',
                          },
                        })
                      }}
                      className={`py-1 px-2 rounded-xl ${o.status === 'canceled' ? 'bg-red-500 text-white' : 'bg-red-300 text-slate-500'}`}
                    >
                      Canceled
                    </button>
                  </div>
                </td>
                <td className="border p-1.5 text-sm text-right">{o.total}</td>
                <td className="border p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOrderId(o.id)
                      onOpen()
                    }}
                    className="bg-transparent hover:underline active:underline"
                  >
                    View Items
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isOpen && selectedOrderId && <OrderModal id={selectedOrderId} />}
    </main>
  )
}
