import { createServerFn } from '@tanstack/react-start'
import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { db } from '#/db'
import { products, order, orderItems, tableNumbers } from '#/db/schema'
import { getImageUrl } from './image'

export type Product = {
  id: number
  name: string
  description?: string
  price: number
  discountedPrice?: number
  imageUrl?: string
}

export type Products = {
  category: string
  products: Product[]
}

export type OrderItem = {
  productId: number
  name: string
  price: number
  quantity: number
  notes?: string
}

export type Order = {
  tableNumber: string
  items: OrderItem[]
}

export const getProducts = createServerFn({ method: 'GET' }).handler(
  async () => {
    try {
      const result = await db.query.categories.findMany({
        with: {
          products: {
            where: eq(products.isAvailable, 1),
          },
        },
      })

      const data = await Promise.all(
        result.map(async (r) => {
          // ← use {} not () here
          const resolvedProducts = await Promise.all(
            r.products.map(async (p) => {
              // ← use {} not () here
              const imageUrl = p.imageUrl ? await getImageUrl(p.imageUrl) : null
              return { ...p, imageUrl }
            }),
          )
          return {
            id: r.id,
            name: r.name,
            products: resolvedProducts,
          }
        }),
      )

      return data
    } catch (error) {
      console.error('Error fetching products:', error)
      return []
    }
  },
)

export const productsQueryOptions = () =>
  queryOptions({
    queryKey: ['products', 'client'],
    queryFn: () => getProducts(),
  })

const OrderPayload = z.object({
  tableNumber: z.string().min(1),
  items: z
    .array(
      z.object({
        productId: z.coerce.number().positive(),
        quantity: z.number().min(1),
        price: z.coerce.number().positive(),
      }),
    )
    .min(1),
})

export const postOrder = createServerFn({ method: 'POST' })
  .validator(OrderPayload)
  .handler(async ({ data }) => {
    try {
      const totalAmount = data.items.reduce((sum, item) => sum + item.price*item.quantity, 0)

      const existingTable = await db.query.tableNumbers.findFirst({
        where: eq(tableNumbers.number, data.tableNumber)
      })
      if (!existingTable) {
        return {
          error: "Meja tidak ditemukan"
        }
      }

      const result = await db.transaction(async (tx) => {
        const [newOrder] = await tx.insert(order).values({
          tableId: existingTable.id,
          total: totalAmount
        }).returning({id: order.id})
        if (!newOrder) {
          throw new Error("Failed to post order")
        }

        const insertItemsPayload = data.items.map(item => ({
          orderId: newOrder.id,
          productId: item.productId,
          price: item.price,
          quantity: item.quantity
        }))

        await tx.insert(orderItems).values(insertItemsPayload)

        return newOrder
      })

      return {
        orderId: result.id,
        message: "Pesanan diterima, mohon tunggu"
      }
    } catch (error) {
      console.error('Gagal membuat order', error)
      throw new Error("Gangguan sistem, silahkan coba lagi")      
    }
  })
