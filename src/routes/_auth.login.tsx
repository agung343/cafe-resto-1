import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { loginFn } from '#/lib/auth'
import type React from 'react'

export const Route = createFileRoute('/_auth/login')({
  component: RouteComponent,
})

function RouteComponent() {
  const router = useRouter()

  const { mutate, isPending } = useMutation({
    mutationFn: loginFn,
    onSuccess: (res) => {
      if (res && 'error' in res) {
        alert(res.error)
        return;
      }
      router.invalidate()
    },
    onError: (data) => {
      if (data.message) {
        alert(data.message || 'Terjadi kesalahan')
      }
    }
  })

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault()

    const formData = new FormData(e.target as HTMLFormElement)
    mutate({
      data: {
        username: formData.get("username") as string,
        password: formData.get("password") as string
      }
    })
  }

  return <main className='min-w-lg min-h-screen flex flex-col items-center justify-center'>
    <form className='space-y-4' onSubmit={handleSubmit}>
      <h2 className='text-2xl font-bold'>Cafe-Resto Admin</h2>
      <div className='flex flex-col gap-1.5'>
        <label htmlFor='username'>Username</label>
        <input type='text' name='username' className='py-2 px-4 rounded-md focus:ring-0 border border-gray-300' />
      </div>
      <div className='flex flex-col gap-1.5'>
        <label htmlFor="password">Password</label>
        <input type="password" name="password" className='py-2 px-4 rounded-md focus:ring-0 border border-gray-300' />
      </div>
      <div className="flex justify-center">
        <button className='bg-green-200 py-2 px-4 rounded-md font-semibold border-2 border-green-500 disabled:bg-gray-300' disabled={isPending}>
          {isPending ? "Memproses..." : "Masuk"}
        </button>
      </div>
    </form>
  </main>
}
