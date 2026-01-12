import { getSubmissionDetail } from "@/lib/grade-actions";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import RequestChangeForm from "./request-change-form";

export default async function GradeDetailPage({ params }: { params: { submissionId: string } }) {
    const submission = await getSubmissionDetail(params.submissionId);

    if (!submission) return <div>Not found</div>;
    const report = submission.GradeReport[0];

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">{submission.activity.title}</h1>
                <Badge>{submission.status}</Badge>
            </div>

            {/* Grade Summary */}
            <Card>
                <CardHeader>
                    <CardTitle>Grade Report</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {!report ? (
                        <p>Grading is still in progress. Please check back later.</p>
                    ) : (
                        <>
                            <div className="flex items-center gap-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                <div className="text-4xl font-bold text-green-700 dark:text-green-400">
                                    {report.score} <span className="text-lg text-gray-500">/ 10</span>
                                </div>
                                <div className="border-l pl-4 border-gray-300">
                                    <h4 className="font-semibold text-green-800 dark:text-green-300">Feedback</h4>
                                    <p className="text-sm">{report.feedback}</p>
                                </div>
                            </div>

                            {/* Weak Topics or other details could go here if we parsed the JSON fully */}
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Student Answers Preview (Read Only) */}
            <Card>
                <CardHeader>
                    <CardTitle>Your Submission</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {(submission.answers as any[]).map((ans: any, idx: number) => (
                        <div key={idx} className="border-b pb-4 last:border-0">
                            <p className="font-semibold mb-1">Q: {ans.questionText}</p>
                            <p className="text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-3 rounded">
                                {ans.answer}
                            </p>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Request a Change */}
            {report && (
                <Card>
                    <CardHeader>
                        <CardTitle>Request Grade Change</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <RequestChangeForm submissionId={submission.id} currentStatus={report.status} />
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
