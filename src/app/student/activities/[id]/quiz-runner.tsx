'use client'

import { useState } from "react";
import { submitActivityResponse } from "@/lib/student-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

export default function QuizRunner({ activity }: { activity: any }) {
    // Activity.questions is JSON.
    const questions = activity.questions as any[];
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const router = useRouter();

    const handleAnswerChange = (qId: number, value: string) => {
        setAnswers(prev => ({
            ...prev,
            [qId]: value
        }));
    };

    async function handleSubmit() {
        if (Object.keys(answers).length < questions.length) {
            if (!confirm("You haven't answered all questions. Submit anyway?")) return;
        }

        setSubmitting(true);
        // Transform answers to needed format
        const responsePayload = questions.map(q => ({
            questionId: q.id,
            questionText: q.text,
            answer: answers[q.id] || ""
        }));

        const res = await submitActivityResponse(activity.id, responsePayload);

        if (res.success) {
            alert("Submitted successfully! AI is grading your work...");
            router.push("/student");
        } else {
            alert("Error: " + res.error);
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-8">
            {questions.map((q, idx) => (
                <div key={q.id} className="space-y-2">
                    <Label className="text-base font-semibold">
                        {idx + 1}. {q.text}
                    </Label>
                    <Textarea
                        placeholder="Type your answer here..."
                        value={answers[q.id] || ""}
                        onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                        rows={4}
                    />
                </div>
            ))}

            <Button onClick={handleSubmit} className="w-full" disabled={submitting}>
                {submitting ? "Submitting & Grading..." : "Submit Assignment"}
            </Button>
        </div>
    )
}
