import { useQuery } from "@tanstack/react-query";
import Modal from "../modal";
import { useModalStore } from "#/store/modal";
import { orderDetailsQuery } from "#/lib/order";

export default function OrderModal({id}: {id:number}) {
    const { isOpen, onClose } = useModalStore((state) => state)
    const { data, isLoading} = useQuery(orderDetailsQuery(id))
    if (!data || isLoading) return null

    const order = data.order
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <h2 className="text-xl">{order.date?.toLocaleDateString('id-ID', {
                minute: '2-digit',
                hour: '2-digit',
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            })}</h2>
            <div className="flex flex-col gap-1.5">
                <ul>
                    {order.items.map((item) => (
                        <li key={item.id} className="flex justify-between">
                            <span>{item.name}</span>
                            <span className="font-semibold">Rp {item.price}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <h2 className="text-xl font-bold">Total: Rp. {order.total}</h2>
        </Modal>
    )
}