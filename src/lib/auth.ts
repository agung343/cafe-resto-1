import { createServerFn } from "@tanstack/react-start";
import { redirect, isRedirect } from "@tanstack/react-router";
import { z } from "zod"
import { eq } from "drizzle-orm";
import { verifyPassword } from "./crypto";
import { db } from "#/db";
import { users } from "#/db/schema";
import { useAppSession } from "./session";

export const loginFn = createServerFn({method: 'POST'})
  .validator(z.object({
    username: z.string(),
    password: z.string()
  }))
  .handler(async ({data}) => {
    try {
        const existed = await db.query.users.findFirst({
            where: eq(users.username, data.username) 
        })
        const isValid = existed ? verifyPassword(data.password, existed.password) : false
        if (!existed || !isValid) {
            throw new Error("username atau password salah")
        }

        const session = await useAppSession()
        await session.update({
            userId: existed.id,
            username: existed.username,
            role: existed.role
        })
        throw redirect({to: "/cashier"})
    } catch (error) {
        if (isRedirect(error)) throw error
        console.error("Gagal memuat data", error)
        return {
            error: error instanceof Error ? error.message : "Terjadi kesalahan"
        }
    }
  })

export const logoutFn = createServerFn({method: 'POST'}).handler(async () => {
    const session = await useAppSession()
    session.clear()
    return {
        success: true
    }
})

export const getCurrentUser = createServerFn({method: 'GET'}).handler(
    async () => {
        const session = await useAppSession()
        const userId = session.data.userId

        if (!userId) return null

        const user = await db.query.users.findFirst({
            where: eq(users.id, userId)
        })
        if (!user) return null

        return {
            id: user.id,
            username: user.username,
            role: user.role
        }
    }
)


