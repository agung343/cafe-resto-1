import { useSession } from "@tanstack/react-start/server"

type SessionData = {
    userId: number
    username: string
    role: "admin" | "staff"
}

export function useAppSession() {
    return useSession<SessionData>({
        name: 'cafe-resto-session',
        password: process.env.SESSION_SECRET!,
        cookie: {
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            httpOnly: true,
            maxAge: 60 * 60 * 8
        }
    })
}