import { Link, useRouter } from "@tanstack/react-router"
import { useMutation } from "@tanstack/react-query"
import { logoutFn } from "#/lib/auth"

export default function Header() {
    const router = useRouter()
    
    const { mutate: handleLogout, isPending } = useMutation({
        mutationFn: logoutFn,
        onSuccess: async (data) => {
            if (data.success) {
                await router.invalidate()
                router.navigate({to: "/login"})
            }
        },
        onError: (err: any) => {
            console.error("Gagal keluar", err)
            alert("Gagal keluar, silahkan coba lagi")
        }
    })

    return (
        <header className="h-16 p-4 flex items-center justify-between border-b border-b-gray-300 text-lg bg-slate-100">
            <nav className="flex items-center gap-4">
                <Link href="/cashier" from="/" to="/cashier">Cashier</Link>
                <Link href="/products" from="/" to="/products">Products</Link>
                <Link href="/orders" from="/" to="/orders">Orders</Link>
                <Link href="/sales" from="/" to="/sales">Sales</Link>
            </nav>
            <div>
                <button onClick={() => handleLogout(undefined)} disabled={isPending} className="text-base font-medium text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-md border border-transparent hover:border-red-200 disabled:opacity-50 transition-all cursor-pointer">
                    Keluar
                </button>
            </div>
        </header>
    )
}