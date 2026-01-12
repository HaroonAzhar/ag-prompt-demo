'use client'

import { useState } from "react";
import { getSignedUploadUrl, createResource } from "@/lib/resource-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";

export default function UploadResourceForm({ classes }: { classes: any[] }) {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState("");
    const router = useRouter();

    async function handleSubmit(formData: FormData) {
        if (!file) {
            setMessage("Please select a file");
            return;
        }

        setUploading(true);
        setMessage("Getting upload URL...");

        try {
            // 1. Get Signed URL
            const result = await getSignedUploadUrl(file.name, file.type);
            if (result.error || !result.url) {
                setMessage(result.error || "Failed to get upload URL");
                setUploading(false);
                return;
            }

            // 2. Upload to GCS directly
            setMessage("Uploading file to Cloud Storage...");
            const uploadRes = await fetch(result.url, {
                method: 'PUT',
                body: file,
                headers: {
                    'Content-Type': file.type,
                },
            });

            if (!uploadRes.ok) {
                setMessage("Upload failed");
                setUploading(false);
                return;
            }

            // 3. Create Resource Record in DB
            setMessage("Finalizing...");
            formData.append("gcsPath", result.gcsPath!); // Append the GCS path we got

            const dbResult = await createResource(formData);

            if (dbResult.error) {
                setMessage(dbResult.error);
            } else {
                setMessage("Success! Resource uploaded and AI agent triggered.");
                setTimeout(() => router.push("/teacher"), 2000);
            }

        } catch (e) {
            console.error(e);
            setMessage("An error occurred");
        } finally {
            setUploading(false);
        }
    }

    return (
        <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="title">Resource Title</Label>
                <Input id="title" name="title" required placeholder="e.g. Chapter 1 Lecture" />
            </div>

            <div className="space-y-2">
                <Label htmlFor="classId">Class</Label>
                <Select name="classId" required>
                    <SelectTrigger>
                        <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                        {classes.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <Label htmlFor="type">Resource Type</Label>
                <Select name="type" required>
                    <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="VIDEO">Video (MP4)</SelectItem>
                        <SelectItem value="PDF">Document (PDF)</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <Label htmlFor="file">File (Max 1GB)</Label>
                <Input
                    id="file"
                    type="file"
                    accept="video/mp4,application/pdf"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    required
                />
            </div>

            {message && <p className="text-sm font-medium text-blue-600">{message}</p>}

            <Button type="submit" className="w-full" disabled={uploading || !file}>
                {uploading ? "Processing..." : "Upload & Analyze"}
            </Button>
        </form>
    );
}
