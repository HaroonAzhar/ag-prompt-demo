'use server'

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { gradeSubmission } from "@/lib/agents/knowledge-keeper";

export async function getStudentDashboardData() {
    const session = await auth();
    if (!session || session.user.role !== 'STUDENT') {
        return null;
    }

    // 1. Get Enrolled Classes (Mocking enrollment for now as we didn't build "Enroll" UI yet)
    // Actually, Admin assigns students to classes? No, Admin creates classes. 
    // We haven't built explicit "Enrollment" creation UI yet.
    // For the hackathon, let's assume ALL classes are visible or we need a way to join.
    // To make it usable, I'll fetch ALL classes for now, or we can quick-fix "Self Enroll".

    const classes = await prisma.class.findMany({
        include: {
            teacher: true,
            resources: true,
            activities: true,
        }
    });

    return { classes };
}

export async function submitActivityResponse(activityId: string, answers: any) {
    const session = await auth();
    if (!session || session.user.role !== 'STUDENT') {
        return { error: "Unauthorized" };
    }

    try {
        const submission = await prisma.submission.create({
            data: {
                studentId: session.user.id,
                activityId,
                answers, // JSON
                status: 'PENDING',
            }
        });

        // Trigger AI Agent Here
        gradeSubmission(submission.id).catch(console.error);

        return { success: true, submissionId: submission.id };
    } catch (e) {
        console.error(e);
        return { error: "Failed to submit" };
    }
}
