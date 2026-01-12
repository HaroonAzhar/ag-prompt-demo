import { getClasses, getTeachers } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import Link from "next/link";

export default async function AdminDashboard() {
    const classes = await getClasses();

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <div className="flex gap-2">
                    <Button asChild>
                        <Link href="/admin/classes/create">Create Class</Link>
                    </Button>
                    <Button asChild variant="outline">
                        <Link href="/admin/users/create">Create User</Link>
                    </Button>
                </div>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Class Name</TableHead>
                            <TableHead>Course Name</TableHead> {/* Requirement says Course Name, assuming same as Class Name for now or we add Course model later */}
                            <TableHead>Teacher</TableHead>
                            <TableHead>Students</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {classes.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center h-24">
                                    No classes found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            classes.map((cls) => (
                                <TableRow key={cls.id}>
                                    <TableCell className="font-medium">{cls.name}</TableCell>
                                    <TableCell>{cls.name}</TableCell>
                                    <TableCell>{cls.teacher.username}</TableCell>
                                    <TableCell>{cls._count.enrollments}</TableCell>
                                    <TableCell className="text-right">
                                        <Button size="sm" variant="ghost">Edit</Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
