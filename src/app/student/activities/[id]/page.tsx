import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import QuizRunner from "./quiz-runner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ActivityPage({ params }: { params: { id: string } }) {
    const session = await auth();
    if (!session || session.user.role !== 'STUDENT') return <div>Unuthorized</div>;

    const activity = await prisma.activity.findUnique({
        where: { id: params.id },
        include: { class: true }
    });

    if (!activity) return <div>Activity not found</div>;

    return (
        <div className="max-w-3xl mx-auto mt-10">
            <Card>
                <CardHeader>
                    <CardTitle>{activity.title}</CardTitle>
                    <p className="text-sm text-gray-500">{activity.class.name} • {activity.type}</p>
                </CardHeader>
                <CardContent>
                    <QuizRunner activity={activity} />
                </CardContent>
            </Card>
        </div>
    )
}
