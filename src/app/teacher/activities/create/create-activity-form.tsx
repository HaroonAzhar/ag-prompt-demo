'use client'

import { useState } from "react";
import { createActivity } from "@/lib/activity-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { QRCodeSVG } from "qrcode.react";

type Question = {
    id: number;
    text: string;
    type: "SHORT_ANSWER" | "MULTIPLE_CHOICE";
    options?: string[]; // For MC
}

export default function CreateActivityForm({ classes }: { classes: any[] }) {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [successId, setSuccessId] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [qText, setQText] = useState("");

    async function handleSubmit(formData: FormData) {
        if (questions.length === 0) {
            alert("Please add at least one question.");
            return;
        }
        setUploading(true);

        // Add questions to formData
        formData.append("questions", JSON.stringify(questions));

        const res = await createActivity(formData);
        if (res.success && res.activityId) {
            setSuccessId(res.activityId);
        } else {
            alert("Failed: " + res.error);
        }
        setUploading(false);
    }

    const addQuestion = () => {
        if (!qText) return;
        setQuestions([...questions, {
            id: Date.now(),
            text: qText,
            type: "SHORT_ANSWER" // Defaulting to text for simplicity in this MVP
        }]);
        setQText("");
    };

    const removeQuestion = (id: number) => {
        setQuestions(questions.filter(q => q.id !== id));
    };


    if (successId) {
        const activityUrl = `${window.location.origin}/student/activities/${successId}`;
        return (
            <div className="text-center space-y-6">
                <h3 className="text-xl font-bold text-green-600">Activity Created Successfully!</h3>
                <p>Share this QR Code or Link with your students.</p>

                <div className="flex justify-center p-4 bg-white rounded-lg border inline-block mx-auto">
                    <QRCodeSVG value={activityUrl} size={256} />
                </div>

                <div className="flex gap-2 justify-center">
                    <Input value={activityUrl} readOnly className="max-w-xs" />
                    <Button onClick={() => navigator.clipboard.writeText(activityUrl)}>Copy</Button>
                </div>

                <Button onClick={() => window.location.href = '/teacher'} variant="outline">
                    Back to Dashboard
                </Button>
            </div>
        )
    }

    return (
        <form action={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="title">Activity Title</Label>
                <Input id="title" name="title" required placeholder="e.g. Weekly Quiz 1" />
            </div>

            <div className="grid grid-cols-2 gap-4">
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
                    <Label htmlFor="type">Type</Label>
                    <Select name="type" required defaultValue="QUIZ">
                        <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="QUIZ">Quiz</SelectItem>
                            <SelectItem value="ASSIGNMENT">Assignment</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="border-t pt-4">
                <Label className="text-lg">Questions</Label>
                <div className="space-y-4 mt-2">
                    {questions.map((q, idx) => (
                        <div key={q.id} className="flex items-center gap-2 p-3 border rounded bg-gray-50 dark:bg-gray-900">
                            <span className="font-bold text-gray-500">Q{idx + 1}.</span>
                            <span className="flex-1">{q.text}</span>
                            <Button type="button" variant="destructive" size="sm" onClick={() => removeQuestion(q.id)}>X</Button>
                        </div>
                    ))}

                    <div className="flex gap-2 items-end">
                        <div className="flex-1 space-y-2">
                            <Label>New Question Text</Label>
                            <Textarea
                                value={qText}
                                onChange={e => setQText(e.target.value)}
                                placeholder="Enter question here..."
                            />
                        </div>
                        <Button type="button" onClick={addQuestion} disabled={!qText}>Add</Button>
                    </div>
                </div>
            </div>

            <Button type="submit" className="w-full" disabled={uploading}>
                {uploading ? "Creating..." : "Generate & Get QR Code"}
            </Button>
        </form>
    );
}
