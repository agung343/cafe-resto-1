import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { salesQueryOption, searchOrderQuery } from '#/lib/order'
import { useModalStore } from '#/store/modal'
import OrderModal from '#/components/admin/order-modal'

export const Route = createFileRoute('/_admin/sales')({
  validateSearch: searchOrderQuery,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    return queryClient.ensureQueryData(salesQueryOption(deps))
  },
  head: () => ({
    meta: [
      {
        title: 'Sales',
      },
    ],
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const { startDate, endDate } = useSearch({ from: '/_admin/sales' })
  const navigate = useNavigate({ from: '/sales' })

  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)
  const { isOpen, onOpen, onClose } = useModalStore((state) => state)
  const { data } = useSuspenseQuery(salesQueryOption({ startDate, endDate }))

  const sales = data.sales || []
  console.log("sales", sales)

  function setDateRange(startDate?: string, endDate?: string) {
    navigate({
      search: (prev) => ({ ...prev, startDate, endDate }),
    })
  }
  return (
    <main className="p-4 lg:p-6">
      <h2 className="text-xl lg:text-3xl font-bold">Sales</h2>
      <div className="flex items-center gap-2.5 my-3">
        <p>Cari Tanggal:</p>
        <input
          type="date"
          onChange={(e) => setDateRange(e.target.value, endDate)}
          className="py-1.5 px-2 rounded-md border border-gray-300"
        />
        <input
          type="date"
          onChange={(e) => setDateRange(startDate, e.target.value)}
          className="py-1.5 px-2 rounded-md border border-gray-300 "
        />
      </div>
      <div className="overflow-auto max-h-150 mt-4 lg:mt-6">
        {sales.length === 0 && (
          <h2 className="text-lg font-semibold text-red-500">
            Penjualan kosong untuk periode {startDate} - {endDate}
          </h2>
        )}
        {sales.length > 0 && (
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
                  Total
                </th>
                <th className="border p-2"></th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s, i) => (
                <tr key={s.id}>
                  <td className="border p-1.5 text-sm md:text-lg font-light text-center">
                    {i + 1}
                  </td>
                  <td className="border p-1.5 text-sm md:text-lg font-light text-center">
                    {s.date?.toLocaleDateString('id-ID', {
                      minute: '2-digit',
                      hour: '2-digit',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>

                  <td className="border p-1.5 text-sm text-right">{s.total}</td>
                  <td className="border p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrderId(s.id)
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
        )}
      </div>

      {isOpen && selectedOrderId && <OrderModal id={selectedOrderId} />}
    </main>
  )
}
