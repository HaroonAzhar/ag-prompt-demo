import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import CreateActivityForm from "./create-activity-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CreateActivityPage() {
    const session = await auth();
    if (!session) return <div>Access Denied</div>;

    const classes = await prisma.class.findMany({
        where: { teacherId: session.user.id }
    });

    return (
        <div className="max-w-2xl mx-auto mt-10">
            <Card>
                <CardHeader>
                    <CardTitle>Create Activity (Quiz/Assignment)</CardTitle>
                </CardHeader>
                <CardContent>
                    <CreateActivityForm classes={classes} />
                </CardContent>
            </Card>
        </div>
    )
}
