import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import UploadResourceForm from "./upload-resource-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CreateResourcePage() {
    const session = await auth();
    if (!session) return <div>Access Denied</div>;

    const classes = await prisma.class.findMany({
        where: { teacherId: session.user.id }
    });

    return (
        <div className="max-w-xl mx-auto mt-10">
            <Card>
                <CardHeader>
                    <CardTitle>Upload Learning Resource</CardTitle>
                </CardHeader>
                <CardContent>
                    <UploadResourceForm classes={classes} />
                </CardContent>
            </Card>
        </div>
    )
}
