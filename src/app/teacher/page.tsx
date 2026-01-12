import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function TeacherDashboard() {
    const session = await auth();

    if (!session) return <div>Not authenticated</div>

    const classes = await prisma.class.findMany({
        where: { teacherId: session.user.id }
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Teacher Dashboard</h1>
                <div className="flex gap-2">
                    <Button asChild>
                        <Link href="/teacher/resources/create">Upload Resource</Link>
                    </Button>
                    <Button asChild variant="outline">
                        <Link href="/teacher/activities/create">Create Activity</Link>
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {classes.map(c => (
                    <Card key={c.id}>
                        <CardHeader>
                            <CardTitle>{c.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-gray-500">Students: TBD</p>
                            <Button variant="link" className="px-0">View Class</Button>
                        </CardContent>
                    </Card>
                ))}
                {classes.length === 0 && (
                    <p>No classes assigned yet. Ask admin to create one.</p>
                )}
            </div>
        </div>
    )
}
