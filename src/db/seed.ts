import { config } from 'dotenv'
import { drizzle } from 'drizzle-orm/libsql'
import { createClient } from '@libsql/client'
import { products, categories, tableNumbers, users } from './schema'
import { hashPassword } from '#/lib/crypto'

config({ path: ['.env.production', '.env'] })

const URL = process.env.DATABASE_URL as string || "file:local.db"

const client = createClient({
  url: URL,
  authToken: process.env.TURSO_AUTH_TOKEN
})

const db = drizzle({ client })

async function main() {
  console.log('🌱 Seeding database...')

  await db.delete(users)
  await db.delete(products)
  await db.delete(categories)
  await db.delete(tableNumbers)

  await db.insert(users).values([
    {
      name: 'Admin',
      username: 'admin',
      password: hashPassword('admin123'),
      role: 'admin',
    },
    {
      name: 'Staff-1',
      username: 'staff-1',
      password: hashPassword('staff123'),
      role: 'staff',
    },
  ])

  const insertedCategory = await db
    .insert(categories)
    .values([
      { name: 'Burger' },
      { name: 'Rice Bowl' },
      { name: 'Noodles' },
      { name: 'Drink' },
    ])
    .returning()

  const categoryMap = Object.fromEntries(
    insertedCategory.map((c) => [c.name, c.id]),
  )

  await db.insert(products).values([
    {
      name: 'Classic Burger',
      description: 'Beef patty with fresh vegetables',
      price: 35000,
      imageUrl: `burger.png`,
      categoryId: categoryMap['Burger'],
    },
    {
      name: 'Cheese Burger',
      description: 'Beef burger with cheddar cheese',
      price: 40000,
      imageUrl: `burger.png`,
      categoryId: categoryMap['Burger'],
    },
    {
      name: 'Double Burger',
      description: 'Double beef patty',
      price: 52000,
      imageUrl: `burger.png`,
      categoryId: categoryMap['Burger'],
    },

    // RICE BOWL
    {
      name: 'Chicken Teriyaki Bowl',
      description: 'Grilled chicken teriyaki',
      price: 42000,
      imageUrl: `rice-bowl.png`,
      categoryId: categoryMap['Rice Bowl'],
    },
    {
      name: 'Beef Blackpepper Bowl',
      description: 'Beef with blackpepper sauce',
      price: 48000,
      imageUrl: `rice-bowl.png`,
      categoryId: categoryMap['Rice Bowl'],
    },
    {
      name: 'Salted Egg Chicken Bowl',
      description: 'Chicken with salted egg sauce',
      price: 45000,
      imageUrl: `rice-bowl.png`,
      categoryId: categoryMap['Rice Bowl'],
    },
    {
      name: 'Chicken Noodles',
      description: 'Homemade noodles',
      price: 32000,
      imageUrl: `noodles.png`,
      categoryId: categoryMap['Noodles'],
    },
    {
      name: 'Spicy Seafood Noodles',
      description: 'Seafood spicy noodles',
      price: 45000,
      imageUrl: `noodles.png`,
      categoryId: categoryMap['Noodles'],
    },
    {
      name: 'Beef Ramen',
      description: 'Japanese ramen with beef',
      price: 50000,
      imageUrl: `noodles.png`,
      categoryId: categoryMap['Noodles'],
    },
    {
      name: 'Lemon Tea',
      description: 'Fresh lemon tea',
      price: 18000,
      imageUrl: `drink.png`,
      categoryId: categoryMap['Drink'],
    },
    {
      name: 'Lychee Tea',
      description: 'Sweet lychee tea',
      price: 22000,
      imageUrl: `drink.png`,
      categoryId: categoryMap['Drink'],
    },
    {
      name: 'Peach Tea',
      description: 'Peach flavored tea',
      price: 22000,
      imageUrl: 'drink.png',
      categoryId: categoryMap['Drink'],
    },
  ])

  await db
    .insert(tableNumbers)
    .values([
      { number: '01' },
      { number: '02' },
      { number: '03' },
      { number: '04' },
      { number: '05' },
      { number: '06' },
      { number: '07' },
      { number: '08' },
      { number: '09' },
      { number: '10' },
    ])
  console.log('✅ Seed completed')
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
