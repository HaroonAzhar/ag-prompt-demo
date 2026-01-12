'use client'

import { useFormState, useFormStatus } from "react-dom";
import { createClass } from "@/lib/admin-actions";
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

export default function CreateClassForm({ teachers }: { teachers: any[] }) {
    const [state, dispatch] = useFormState(createClass, undefined);

    return (
        <form action={dispatch} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="name">Class Name</Label>
                <Input id="name" name="name" required placeholder="e.g. Physics 101" />
            </div>
            <div className="space-y-2">
                <Label htmlFor="teacherId">Teacher</Label>
                <Select name="teacherId" required>
                    <SelectTrigger>
                        <SelectValue placeholder="Select teacher" />
                    </SelectTrigger>
                    <SelectContent>
                        {teachers.map((t) => (
                            <SelectItem key={t.id} value={t.id}>{t.username}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {state?.error && <p className="text-sm text-red-500">{state.error}</p>}
            {state?.success && <p className="text-sm text-green-500">{state.message}</p>}

            <SubmitButton />
        </form>
    );
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Creating..." : "Create Class"}
        </Button>
    );
}
