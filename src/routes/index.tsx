import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query';
import { productsQueryOptions } from '#/lib/public';
import { useOrderStore } from '#/store/order';
import { useModalStore } from '#/store/modal';
import ProductList from '#/components/product-list';
import OrderModal from '#/components/order-modal';
import BackToTop from '#/components/back-to-top';

export const Route = createFileRoute('/')({ 
  loader: async ({context : { queryClient}}) => {
    await queryClient.ensureQueryData(productsQueryOptions())
  },
  head: () => ({
    meta: [{
      title: "Cafe Resto"
    }]
  }), 
  component: Home 
})

function Home() {
  const { data } = useSuspenseQuery(productsQueryOptions())

  const { items } = useOrderStore(state => state)
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)

  const { isOpen, onOpen } = useModalStore(state => state)
  return (<>
    <header className='h-20 p-4 flex items-center justify-between bg-amber-600 sticky top-0 z-50'>
      <h1 className='text-2xl font-bold'>Cafe Resto</h1>
      <button type="button" onClick={onOpen} className='py-2 px-4 bg-transparent rounded-2xl border border-gray-300'>Lihat Pesanan: {totalItems}</button>
    </header>
    <div className="p-8 sticky top-16">
      <h2 className='text-lg font-semibold'>Kategori:</h2>
      <div className='grid grid-cols-3 md:grid-cols-4 gap-2.5 items-start mb-8'>
        {data?.map(c => (
          <button key={c.id}
            onClick={() => document.getElementById(`category-${c.id}`)?.scrollIntoView({behavior: 'smooth'})}
          className='py-1 px-2.5 bg-amber-600 rounded-full text-sm font-medium active:bg-amber-300 trasition-color'>
            {c.name}
          </button>
        ))}
      </div>
      {isOpen && <OrderModal />}
      {data?.map(c => (
        <section key={c.id} id={`category-${c.id}`}>
          <h3 className='text-lg font-semibold'>{c.name}</h3>
          <ProductList products={c.products.map(p => ({
            id: p.id,
            name: p.name,
            description: p.description ?? undefined,
            price: p.price,
            discountedPrice: p.discountedPrice ?? undefined,
            imageUrl: p.imageUrl ?? undefined
          }))} />
        </section>
      ))}
      <BackToTop />
    </div>
  </>)
}
