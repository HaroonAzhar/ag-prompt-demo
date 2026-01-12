'use server'

import { prisma } from "@/lib/prisma" // We will create this singleton next
import { Role } from "@prisma/client"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"
import { z } from "zod"


const CreateUserSchema = z.object({
    username: z.string().min(3),
    password: z.string().min(6),
    role: z.nativeEnum(Role),
})

export async function createUser(prevState: any, formData: FormData) {
    const validatedFields = CreateUserSchema.safeParse(Object.fromEntries(formData.entries()))

    if (!validatedFields.success) {
        return { error: "Invalid input" }
    }

    const { username, password, role } = validatedFields.data
    const hashedPassword = await bcrypt.hash(password, 10)

    try {
        await prisma.user.create({
            data: {
                username,
                passwordHash: hashedPassword,
                role,
            },
        })
        revalidatePath('/admin') // Refresh admin dashboard if needed
        return { success: true, message: "User created successfully" }
    } catch (e) {
        return { error: "Failed to create user (Username might be taken)" }
    }
}

const CreateClassSchema = z.object({
    name: z.string().min(3),
    teacherId: z.string(),
})

export async function createClass(prevState: any, formData: FormData) {
    // Parsing logic needs to separate fields. 
    // For now simple implementation.
    const name = formData.get("name") as string
    const teacherId = formData.get("teacherId") as string

    if (!name || !teacherId) return { error: "Missing fields" }

    try {
        await prisma.class.create({
            data: {
                name,
                teacherId,
            },
        })
        revalidatePath('/admin')
        return { success: true, message: "Class created successfully" }
    } catch (e) {
        console.log(e)
        return { error: "Failed to create class" }
    }
}

export async function getClasses() {
    return await prisma.class.findMany({
        include: {
            teacher: true,
            _count: {
                select: { enrollments: true }
            }
        }
    })
}

export async function getTeachers() {
    return await prisma.user.findMany({
        where: { role: 'TEACHER' }
    })
}
