'use server'

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function createActivity(formData: FormData) {
    const session = await auth();
    if (!session || session.user.role !== 'TEACHER') {
        return { error: "Unauthorized" };
    }

    const title = formData.get("title") as string;
    const type = formData.get("type") as "QUIZ" | "ASSIGNMENT";
    const classId = formData.get("classId") as string;
    const questionsRaw = formData.get("questions") as string;

    if (!title || !type || !classId || !questionsRaw) {
        return { error: "Missing fields" };
    }

    try {
        const questions = JSON.parse(questionsRaw);

        const activity = await prisma.activity.create({
            data: {
                title,
                type,
                classId,
                questions: questions, // Stored as JSON
            }
        });

        revalidatePath("/teacher");
        return { success: true, activityId: activity.id };

    } catch (e) {
        console.error(e);
        return { error: "Failed to create activity" };
    }
}
