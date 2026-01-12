import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { PrismaClient } from "@prisma/client"
import Credentials from "next-auth/providers/credentials"
import { authConfig } from "./auth.config"
import { z } from "zod"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

export const { auth, signIn, signOut, handlers } = NextAuth({
    ...authConfig,
    adapter: PrismaAdapter(prisma),
    session: { strategy: "jwt" },
    providers: [
        Credentials({
            async authorize(credentials) {
                const parsedCredentials = z
                    .object({
                        username: z.string(),
                        password: z.string().min(6),
                        role: z.enum(['ADMIN', 'TEACHER', 'STUDENT'])
                    })
                    .safeParse(credentials)

                if (parsedCredentials.success) {
                    const { username, password, role } = parsedCredentials.data
                    const user = await prisma.user.findUnique({ where: { username } })
                    if (!user) return null

                    // Verify password
                    const passwordsMatch = await bcrypt.compare(password, user.passwordHash)
                    if (!passwordsMatch) return null

                    // Verify role
                    if (user.role !== role) {
                        console.log(`Role mismatch: expected ${user.role}, got ${role}`)
                        return null
                    }

                    return user
                }
                console.log("Invalid credentials")
                return null
            },
        }),
    ],
})
