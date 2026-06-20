import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { getCurrentUser } from '#/lib/auth'

export const Route = createFileRoute('/_auth')({
  beforeLoad: async ({location}) => {
    const user = await getCurrentUser()
    if (user) {
      throw redirect({ to: "/cashier", search: { redirect: location.href}})
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  return <div>
    <Outlet />
  </div>
}
