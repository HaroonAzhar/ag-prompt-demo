'use client'

import { useState } from "react";
import { requestGradeChange } from "@/lib/grade-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function RequestChangeForm({ submissionId, currentStatus }: { submissionId: string, currentStatus: string }) {
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    if (currentStatus === 'CHANGE_REQUESTED') {
        return <p className="text-yellow-600 font-medium">Change request submitted. Pending teacher review.</p>;
    }

    async function handleSubmit() {
        if (!reason) return;
        setSubmitting(true);
        const res = await requestGradeChange(submissionId, reason);
        if (res.success) {
            setMessage("Request sent successfully.");
            // Force refresh or just UI update
            window.location.reload();
        } else {
            setMessage("Failed to send request.");
        }
        setSubmitting(false);
    }

    return (
        <div className="space-y-4">
            <Textarea
                placeholder="Explain why you believe the grade should be changed..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
            />
            {message && <p className="text-sm font-bold">{message}</p>}
            <Button onClick={handleSubmit} disabled={submitting || !reason} variant="secondary">
                {submitting ? "Sending..." : "Submit Request"}
            </Button>
        </div>
    )
}
