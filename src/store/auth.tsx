import { create } from "zustand";

type User = {
    id: number,
    username: string,
    role: 'admin' | 'staff'
} | null

type AuthState = {
    user: User,
    isLoading: boolean
    setUser: (user: User) => void
    seIsLoad: (loading: boolean) => void
    clearAuth: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isLoading: true,
    setUser: (user) => set({user, isLoading: false}),
    seIsLoad: (loading) => set({isLoading: loading}),
    clearAuth: () => set({user: null, isLoading:false})
}))