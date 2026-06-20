import { useMutation } from '@tanstack/react-query'
import Modal from './modal'
import { useOrderStore } from '#/store/order'
import { useModalStore } from '#/store/modal'
import { X } from 'lucide-react'
import { postOrder } from '#/lib/public'

export default function OrderModal() {
  const { items, addItem, reduceItem, removeItem, clearOrder } = useOrderStore(
    (state) => state,
  )
  const { isOpen, onClose } = useModalStore((state) => state)

  const {mutate, isPending} = useMutation({
    mutationFn: postOrder,
    onSuccess: (data) => {
      alert(data.message)

      if (typeof clearOrder === 'function') clearOrder()
      onClose()
    },
    onError: (err) => {
      console.error(err)
      alert(err.message)
    }
  })

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();

    if (items.length === 0) {
      alert("Silahkan isi pesanan terlebih dahulu")
      return;
    }

    const formData = new FormData(e.target as HTMLFormElement);
    const tableNumber = formData.get("tableNumber") as string;
    if (!tableNumber || tableNumber.trim().length === 0) {
      alert("Silahkan isi nomor meja");
      return;
    }

    const formattedItems = items.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      price: item.price
    }))

    mutate({ data: {
      tableNumber,
      items: formattedItems 
    } })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Order Summary</h1>
        <ul className="space-y-2">
          {items.length > 0 ? (
            items.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between"
              >
                <span className="w-30 text-sm md:text-base">{item.name}</span>
                <div className="flex items-center gap-1">
                  <button
                    className="p-2 rounded-full border text-sm md:text-base"
                    onClick={() => reduceItem(item.productId)}
                  >
                    -
                  </button>
                  <span className="text-sm md:text-base">{item.quantity}</span>
                  <button
                    className="p-2 rounded-full border text-sm md:text-base"
                    onClick={() => addItem(item)}
                  >
                    +
                  </button>
                  <button
                    className="p-2 text-red-500"
                    onClick={() => removeItem(item.productId)}
                  >
                    <X size={16} />
                  </button>
                </div>
                <span className="text-sm md:text-base font-medium">
                  Rp. {item.price * item.quantity}
                </span>
              </li>
            ))
          ) : (
            <p>Tidak ada pesanan</p>
          )}
        </ul>
        <div className="flex justify-between mt-2">
          <span className="text-sm md:text-base font-bold">Total:</span>
          <span className="text-sm md:text-base font-bold">
            Rp {useOrderStore((state) => state.totalAmount())}
          </span>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="flex items-center p-4 gap-4">
          <label htmlFor="tableNumber" className="text-sm md:text-base">
            Nomor Meja
          </label>
          <input
            type="text"
            id="tableNumber"
            name="tableNumber"
            className="border border-gray-300 rounded-md py-1.5 px-2 w-2/5 focus:ring-0 text-sm md:text-base"
          />
        </div>
        <div className="flex justify-center">
          <button className="bg-sky-500 py-1.5 px-2 rounded-md text-slate-200 font-medium active:text-white disabled:bg-gray-500" disabled={isPending}>
            {isPending ? "Memproses..." : "Buat Pesanan"}
          </button>
        </div>
      </form>
    </Modal>
  )
}
