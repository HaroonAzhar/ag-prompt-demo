import { getStudentDashboardData } from "@/lib/student-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default async function StudentDashboard() {
    const data = await getStudentDashboardData();

    if (!data) return <div>Access Denied</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Student Dashboard</h1>

            <div className="grid gap-6 md:grid-cols-2">
                {data.classes.map((cls) => (
                    <Card key={cls.id} className="flex flex-col">
                        <CardHeader>
                            <div className="flex justify-between items-start">
                                <CardTitle>{cls.name}</CardTitle>
                                <Badge variant="outline">{cls.teacher.username}</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 space-y-4">
                            <div>
                                <h4 className="font-semibold mb-2">New Activities</h4>
                                {cls.activities.length === 0 ? (
                                    <p className="text-sm text-gray-500">No active quizzes.</p>
                                ) : (
                                    <ul className="space-y-2">
                                        {cls.activities.map(act => (
                                            <li key={act.id} className="flex justify-between items-center text-sm border p-2 rounded">
                                                <span>{act.title} ({act.type})</span>
                                                <Button size="sm" asChild>
                                                    <Link href={`/student/activities/${act.id}`}>Start</Link>
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            <div>
                                <h4 className="font-semibold mb-2">Resources</h4>
                                {cls.resources.length === 0 ? (
                                    <p className="text-sm text-gray-500">No resources uploaded.</p>
                                ) : (
                                    <ul className="space-y-1">
                                        {cls.resources.map(res => (
                                            <li key={res.id} className="text-sm text-blue-600 underline">
                                                <Link href="#">{res.title} ({res.type})</Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
