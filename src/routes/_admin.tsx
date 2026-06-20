import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import Header from '#/components/admin/header'
import { useAuthStore } from '#/store/auth'
import { useEffect } from 'react'
import { getCurrentUser } from '#/lib/auth'

export const Route = createFileRoute('/_admin')({
  beforeLoad: async ({ location }) => {
    const user = await getCurrentUser()
    if (!user) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
    return {user}
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { user } = Route.useRouteContext()
  const setUser = useAuthStore((state) => state.setUser)
  useEffect(() => {
    if (user) {
      setUser(user)
    }
  }, [user, setUser])
  
  return (
    <div>
      <Header />
      <Outlet />
    </div>
  )
}
