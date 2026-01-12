import { getTeachers } from "@/lib/admin-actions";
import CreateClassForm from "./create-class-form"; // Client User
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CreateClassPage() {
    const teachers = await getTeachers();

    return (
        <div className="max-w-md mx-auto mt-10">
            <Card>
                <CardHeader>
                    <CardTitle>Create New Class</CardTitle>
                </CardHeader>
                <CardContent>
                    <CreateClassForm teachers={teachers} />
                </CardContent>
            </Card>
        </div>
    )
}
