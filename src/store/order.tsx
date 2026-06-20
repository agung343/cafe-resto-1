import { create } from "zustand";
import type { OrderItem } from "#/lib/public";

type OrderState = Omit<OrderItem, "notes">
type OrderStore = {
    items: OrderState[]
    addItem: (item: Omit<OrderItem,"quantity">) => void
    reduceItem: (productId: number) => void
    removeItem: (productId: number) => void
    clearOrder: () => void
    totalAmount: () => number
}

export const useOrderStore = create<OrderStore>((set, get) => ({
    items: [],
   addItem: (item) =>
    set((state) => {
      const existing = state.items.find(
        (i) => i.productId === item.productId
      )

      if (existing) {
        return {
          items: state.items.map((i) =>
            i.productId === item.productId
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        }
      }

      return {
        items: [...state.items, { ...item, quantity: 1 }],
      }
    }),
    reduceItem: (productId) =>
      set((state) => ({
        items: state.items.map((i) =>
          i.productId === productId
            ? { ...i, quantity: i.quantity - 1 }
            : i
        ).filter(i => i.quantity > 0),
      })),
    removeItem: (productId) =>
      set((state) => ({
        items: state.items.filter((i) => i.productId !== productId),
      })),
    clearOrder: () => set({ items: [] }),
    totalAmount: () => get().items.reduce((total, item) => total + item.price * item.quantity, 0),
}))