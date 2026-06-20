import { createServerFn } from '@tanstack/react-start'
import { queryOptions } from '@tanstack/react-query'
import { and, desc, eq, like, gte, lte } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '#/db'
import { order, orderItems, products, tableNumbers } from '#/db/schema'

export const searchOrderQuery = z.object({
  table: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
})

type searchOrderParams = z.infer<typeof searchOrderQuery>

export const getOrders = createServerFn({ method: 'GET' })
  .validator(searchOrderQuery)
  .handler(async ({ data }) => {
    const conditions = []
    if (data.table) {
      conditions.push(like(tableNumbers.number, `%${data.table}%`))
    }
    if (data.startDate) {
      conditions.push(gte(order.createdAt, new Date(data.startDate)))
    }
    if (data.endDate) {
      conditions.push(lte(order.createdAt, new Date(data.endDate)))
    }
    if (!data.startDate && !data.endDate) {
      const today = new Date().toLocaleDateString('en-CA', {
        timeZone: 'Asia/Jakarta',
      })
      const startDay = new Date(`${today}T00:00:00.000+07:00`)
      const endDay = new Date(`${today}T23:59:59.000+07:00`)

      conditions.push(
        gte(order.createdAt, startDay),
        lte(order.createdAt, endDay),
      )
    }

    const where = conditions.length ? and(...conditions) : undefined

    const result = await db
      .select({
        id: order.id,
        date: order.createdAt,
        status: order.status,
        total: order.total,
        tableNumber: tableNumbers.number,
      })
      .from(order)
      .leftJoin(tableNumbers, eq(order.tableId, tableNumbers.id))
      .where(where)
      .orderBy(desc(order.createdAt))
      .limit(50)

    return {
      orders: result,
    }
  })

export const getOrderQuery = (query: searchOrderParams) =>
  queryOptions({
    queryKey: ['orders', query],
    queryFn: () => getOrders({ data: query ?? {} }),
  })

export const changeOrderStatus = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      id: z.coerce.number().positive(),
      status: z.enum(['received', 'served', 'paid', 'canceled']),
    }),
  )
  .handler(async ({ data }) => {
    await db
      .update(order)
      .set({
        status: data.status,
      })
      .where(eq(order.id, data.id))
  })

export const getOrderDetails = createServerFn({ method: 'GET' })
  .validator(
    z.object({
      id: z.coerce.number().positive(),
    }),
  )
  .handler(async ({ data }) => {
    const result = await db
      .select({
        items: {
          id: products.id,
          name: products.name,
          price: orderItems.price,
          quantity: orderItems.quantity,
        },
        total: order.total,
        date: order.createdAt,
      })
      .from(order)
      .innerJoin(orderItems, eq(order.id, orderItems.orderId))
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(order.id, data.id))

    if (!result.length) {
      throw new Error('Order not found')
    }

    return {
      order: {
        total: result[0].total,
        date: result[0].date,
        items: result.map((row) => row.items),
      },
    }
  })

export const orderDetailsQuery = (id: number) =>
  queryOptions({
    queryKey: ['orders', 'detail', id],
    queryFn: () => getOrderDetails({ data: { id } }),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  })

export const getSales = createServerFn({ method: 'GET' })
  .validator(searchOrderQuery)
  .handler(async ({ data }) => {
    const conditions = [eq(order.status, 'paid')]

    if (data.startDate) {
      conditions.push(gte(order.createdAt, new Date(data.startDate)))
    }
    if (data.endDate) {
      conditions.push(lte(order.createdAt, new Date(data.endDate)))
    }
    if (!data.startDate && !data.endDate) {
      const today = new Date().toLocaleDateString('en-CA', {
        timeZone: 'Asia/Jakarta',
      })
      const startDay = new Date(`${today}T00:00:00.000+07:00`)
      const endDay = new Date(`${today}T23:59:59.000+07:00`)

      conditions.push(
        gte(order.createdAt, startDay),
        lte(order.createdAt, endDay),
      )
    }

    const where = and(...conditions)

    try {
      const result = await db
        .select({
          id: order.id,
          date: order.createdAt,
          total: order.total,
        })
        .from(order)
        .where(where)
        .orderBy(desc(order.createdAt))
        .limit(50)

      return {
        sales: result,
      }
    } catch (error) {
      console.error('Gagal memuat penjualan', error)
      return {
        message: 'Gagal memuat penjualan',
      }
    }
  })

  export const salesQueryOption = (query: searchOrderParams) => queryOptions({
    queryKey: ["sales", query],
    queryFn: () => getSales({data: query})
  })
