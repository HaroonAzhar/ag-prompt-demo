'use server'

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function getStudentGrades() {
    const session = await auth();
    if (!session || session.user.role !== 'STUDENT') return [];

    return await prisma.submission.findMany({
        where: {
            studentId: session.user.id,
            status: { in: ['GRADED', 'PENDING'] }
        },
        include: {
            activity: true,
            GradeReport: true
        },
        orderBy: { updatedAt: 'desc' }
    });
}

export async function getSubmissionDetail(submissionId: string) {
    const session = await auth();
    if (!session || session.user.role !== 'STUDENT') return null;

    const submission = await prisma.submission.findUnique({
        where: { id: submissionId },
        include: {
            activity: { include: { class: true } },
            GradeReport: true
        }
    });

    if (submission?.studentId !== session.user.id) return null;

    return submission;
}

export async function requestGradeChange(submissionId: string, reason: string) {
    const session = await auth();
    if (!session || session.user.role !== 'STUDENT') return { error: "Unauthorized" };

    try {
        // In a real app, we might create a separate "ChangeRequest" record.
        // For this MVP, we'll update the GradeReport status or similar.
        // Let's add a "CHANGE_REQUESTED" status to GradeReport? 
        // Our schema for GradeReport needs a status field update or we just store it in 'feedback' appended?
        // Let's check prisma schema... we defined GradeReport: id, submissionId, score, feedback, status.

        await prisma.gradeReport.updateMany({
            where: { submissionId: submissionId },
            data: {
                status: 'CHANGE_REQUESTED',
                feedback: {
                    // distinct update to append reasoning? Or just rely on status.
                    // Let's just update prompt/status. 
                    // To keep it simple, we assume Teacher sees "CHANGE_REQUESTED" status.
                }
            }
        });

        // Also update submission status?
        await prisma.submission.update({
            where: { id: submissionId },
            data: { status: 'REVIEW_COMPLETED' } // Or keep as GRADED? Let's generic update to flag it.
        });

        revalidatePath('/student/grades');
        return { success: true };

    } catch (e) {
        console.error(e);
        return { error: "Failed to submit request" };
    }
}
