import { createServerFn } from '@tanstack/react-start'
import { queryOptions } from '@tanstack/react-query'
import { eq, like, and } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '#/db'
import { categories, products } from '#/db/schema'
import { uploadImage } from './image'

export const searchProductQuery = z.object({
  name: z.string().optional(),
})

type searchProductParams = z.infer<typeof searchProductQuery>

export const getProducts = createServerFn({ method: 'GET' })
  .validator(searchProductQuery)
  .handler(async ({ data }) => {
    const conditions = []
    if (data.name) {
      conditions.push(like(products.name, `%${data.name}%`))
    }

    const where = conditions.length ? and(...conditions) : undefined

    const result = await db
      .select({
        id: products.id,
        name: products.name,
        price: products.price,
        discountedPrice: products.discountedPrice,
        isAvailable: products.isAvailable,
        categoryName: categories.name,
      })
      .from(products)
      .leftJoin(categories, eq(categories.id, products.categoryId))
      .where(where)

    const mappedData = result.map((r) => ({
      id: r.id,
      name: r.name,
      price: r.price,
      discountedPrice: r.discountedPrice,
      isAvailable: r.isAvailable,
      category: r.categoryName,
    }))
    return {
      products: mappedData,
    }
  })

export const adminProductQuery = (query: searchProductParams) =>
  queryOptions({
    queryKey: ['products', 'admin', query],
    queryFn: () => getProducts({ data: query ?? {} }),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10
  })

export const changeProductAvailable = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      id: z.coerce.number().positive(),
      isAvailable: z.coerce.number().min(0).max(1),
    }),
  )
  .handler(async ({ data }) => {
    try {
      await db
        .update(products)
        .set({ isAvailable: data.isAvailable })
        .where(eq(products.id, data.id))
      return { success: true }
    } catch (error) {
      console.error('Gagal mengubah produk', error)
      throw new Error('Something went wrong')
    }
  })

export const getProductDetail = createServerFn({ method: 'GET' })
  .validator(
    z.object({
      id: z.coerce.number().positive(),
    }),
  )
  .handler(async ({ data }) => {
    try {
      const result = await db
        .select({
          name: products.name,
          price: products.price,
          discountedPrice: products.discountedPrice,
          imageUrl: products.imageUrl,
          description: products.description,
          category: categories.name,
        })
        .from(products)
        .leftJoin(categories, eq(categories.id, products.categoryId))
        .where(eq(products.id, data.id))

      const product = result[0]
      if (!product) {
        throw new Error('Produk tidak ditemukan')
      }

      return product
    } catch (error) {
      console.error('Gagal mengambil detail produk', error)
      throw error
    }
  })

export const productDetailQuery = (id: number) =>
  queryOptions({
    queryKey: ['products', 'detail', id],
    queryFn: () => getProductDetail({ data: { id } }),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  })

const AddProductPayload = z.object({
  name: z.string().min(1),
  price: z.coerce.number().min(1),
  discountedPrice: z.coerce.number().min(1),
  imageUrl: z.instanceof(File),
  description: z.string().optional(),
  category: z.coerce.number().min(1),
})

export const addProduct = createServerFn({ method: 'POST' })
  .validator((data: unknown) => {
    if (!(data instanceof FormData)) {
      throw new Error('Expected FormData')
    }
    return data
  })
  .handler(async ({ data }) => {
    try {
      // Extract properties safely from FormData
      const name = data.get('name') as string
      const price = Number(data.get('price'))
      const discountedPrice = Number(data.get('discountedPrice'))
      const categoryId = Number(data.get('category'))
      const description = (data.get('description') as string) || undefined
      const imageFile = data.get('imageUrl') as File

      if (!name || !imageFile) {
        throw new Error('Name and Image are required')
      }

      return await db.transaction(async (tx) => {
        const existed = await tx.query.products.findFirst({
          where: eq(products.name, name),
        })
        if (existed) {
          throw new Error('Produk sudah ada')
        }

        await tx.insert(products).values({
          name,
          price,
          discountedPrice,
          description,
          categoryId,
          imageUrl: imageFile.name, // Save string name to DB
        })

        // Pass the actual File instance to S3 uploader
        await uploadImage(imageFile)

        return { success: true }
      })
    } catch (error) {
      console.error('Gagal membuat menu baru', error)
      if (error instanceof Error && error.message === 'Produk sudah ada') {
        throw error
      }
      throw new Error(error instanceof Error ? error.message : 'Something went wrong')
    }
  })

export const getCategories = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const result = await db.query.categories.findMany()
    return {
      categories: result,
    }
  } catch (error) {
    console.error('Gagal mengambil kategori', error)
    throw new Error('Something went wrong')
  }
})
