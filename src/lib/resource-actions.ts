'use server'

import { Storage } from "@google-cloud/storage";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

// Initialize Storage
const storage = new Storage({
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
});
const bucketName = process.env.GCS_BUCKET_NAME || "";

export async function getSignedUploadUrl(fileName: string, contentType: string) {
    const session = await auth();
    if (!session || session.user.role !== 'TEACHER') {
        return { error: "Unauthorized" };
    }

    if (!bucketName) {
        return { error: "Server misconfigured: Missing GCS_BUCKET_NAME" };
    }

    const options = {
        version: 'v4' as const,
        action: 'write' as const,
        expires: Date.now() + 15 * 60 * 1000, // 15 minutes
        contentType: contentType,
    };

    try {
        const [url] = await storage
            .bucket(bucketName)
            .file(`uploads/${session.user.id}/${Date.now()}-${fileName}`)
            .getSignedUrl(options);

        // Return the URL and the final destination path for saving later
        const gcsPath = `uploads/${session.user.id}/${Date.now()}-${fileName}`;
        return { success: true, url, gcsPath };
    } catch (error) {
        console.error("GCS Error:", error);
        return { error: "Failed to generate upload URL" };
    }
}

export async function createResource(formData: FormData) {
    const session = await auth();
    if (!session || session.user.role !== 'TEACHER') {
        return { error: "Unauthorized" };
    }

    const title = formData.get("title") as string;
    const type = formData.get("type") as "VIDEO" | "PDF";
    const gcsPath = formData.get("gcsPath") as string;
    const classId = formData.get("classId") as string;

    if (!title || !type || !gcsPath || !classId) {
        return { error: "Missing fields" };
    }

    // 1. Save Resource to DB
    try {
        const resource = await prisma.resource.create({
            data: {
                title,
                type,
                gcsBucket: bucketName,
                gcsPath: gcsPath,
                classId: classId,
            },
        });

        // 2. Trigger AI Agent
        // We don't await to keep UI responsive, or we await if we want immediate feedback.
        // For now, let's NOT await so the user isn't stuck waiting for video analysis.
        analyzeResource(resource.id).catch(console.error);

        revalidatePath("/teacher");
        return { success: true, message: "Resource created. AI analysis running in background." };
    } catch (e) {
        console.error(e);
        return { error: "Database error" };
    }
}
