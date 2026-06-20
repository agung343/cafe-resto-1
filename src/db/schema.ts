import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core'
import { relations, sql } from 'drizzle-orm'

export const users = sqliteTable('users', {
  id: integer('id', {mode: 'number'}).primaryKey({autoIncrement: true}),
  name: text('name').notNull(),
  username: text('username').notNull().unique(),
  password: text('password').notNull(),
  role: text('role', {enum: ['admin', 'staff']}).notNull().default('staff'),
  createdAt: integer('created_at', {mode: 'timestamp'}).default(sql`(unixepoch())`),
  updatedAt: integer('updated_at', {mode: 'timestamp'}).default(sql`(unixepoch())`),
})

export const products = sqliteTable('products', {
  id: integer('id', {mode: 'number'}).primaryKey({autoIncrement: true}),
  name: text('name').notNull(),
  description: text('description'),
  price: integer('price', {mode: 'number'}).notNull(),
  discountedPrice: integer('discounted_price', {mode: 'number'}),
  imageUrl: text('image_url'),
  isAvailable: integer('is_available', {mode: 'number'}).notNull().default(1),
  categoryId: integer('category_id', {mode: 'number'}).references(() => categories.id),
  createdAt: text('created_at').notNull().default(sql`(unixepoch())`),
})

export const categories = sqliteTable('categories', {
  id: integer('id', {mode: 'number'}).primaryKey({autoIncrement: true}),
  name: text('name').notNull(),
})

export const tableNumbers = sqliteTable('table_numbers', {
  id: integer('id', {mode: 'number'}).primaryKey({autoIncrement: true}),
  number: text('number').notNull().unique()
})

export const order = sqliteTable('orders', {
  id: integer('id', {mode: 'number'}).primaryKey({autoIncrement: true}),
  total: integer('total', {mode: 'number'}).notNull(),
  tableId: integer('table_id', {mode: 'number'}).notNull().references(() => tableNumbers.id, {onDelete: 'restrict'}),
  status: text('status', {enum: ['received', 'served', 'paid', 'canceled']}).notNull().default('received'),
  createdAt: integer('created_at', {mode: 'timestamp'}).default(sql`(unixepoch())`),
})

export const orderItems = sqliteTable('orders_items', {
  id: integer('id', {mode: 'number'}).primaryKey({autoIncrement: true}),
  productId: integer('product_id').notNull().references(() => products.id, {onDelete: 'restrict'}),
  orderId: integer('order_id').notNull().references(() => order.id, {onDelete: 'restrict'}),
  quantity: integer('quantity', {mode: 'number'}).notNull(),
  price: integer('price', {mode: 'number'}).notNull(),
  createdAt: integer('created_at', {mode: 'timestamp'}).default(sql`(unixepoch())`),
})

export const productRelations = relations(products, ({many, one}) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id]
  }),
  orderItems: many(orderItems)
}))

export const categoryRelations = relations(categories, ({many}) => ({
  products: many(products)
}))

export const tableNumberRelations = relations(tableNumbers, ({many}) => ({
  orders: many(order)
}))

export const orderRelations = relations(order, ({many, one}) => ({
  table: one(tableNumbers, {
    fields: [order.tableId],
    references: [tableNumbers.id]
  }),
  items: many(orderItems)
}))

export const orderItemsRelations = relations(orderItems, ({one}) => ({
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id]
  }),
  order: one(order, {
    fields: [orderItems.orderId],
    references: [order.id]
  })
}))