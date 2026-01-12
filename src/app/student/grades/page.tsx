import { getStudentGrades } from "@/lib/grade-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function GradesPage() {
    const grades = await getStudentGrades();

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold tracking-tight">My Grades</h1>

            {grades.length === 0 ? (
                <p className="text-gray-500">No submissions found.</p>
            ) : (
                <div className="space-y-4">
                    {grades.map((sub) => {
                        const report = sub.GradeReport[0]; // Assuming 1-1 for now
                        return (
                            <Card key={sub.id}>
                                <CardHeader className="pb-2">
                                    <div className="flex justify-between">
                                        <CardTitle className="text-xl">{sub.activity.title}</CardTitle>
                                        <Badge variant={sub.status === 'GRADED' ? 'default' : 'secondary'}>
                                            {sub.status}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-gray-500">Activity Type: {sub.activity.type}</p>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            {report ? (
                                                <div className="flex gap-4 items-center">
                                                    <span className="text-2xl font-bold text-green-600">
                                                        {report.score}/10
                                                    </span>
                                                    <span className="text-sm text-gray-500 line-clamp-1">
                                                        {report.feedback.substring(0, 50)}...
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-yellow-600 font-medium">
                                                    Grading in progress...
                                                </span>
                                            )}
                                        </div>
                                        <Button asChild variant="outline">
                                            <Link href={`/student/grades/${sub.id}`}>View Details</Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
