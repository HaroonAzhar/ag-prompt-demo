import { auth, signOut } from "@/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default async function StudentLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    return (
        <div className="flex h-screen flex-col">
            <header className="flex h-16 items-center justify-between border-b px-6 bg-white dark:bg-gray-950">
                <div className="flex items-center gap-6">
                    <Link href="/student" className="text-lg font-bold text-green-600 dark:text-green-400">Student Portal</Link>
                    <nav className="flex gap-4">
                        <Link href="/student" className="text-sm font-medium hover:text-green-600 transition-colors">Home</Link>
                        <Link href="/student/grades" className="text-sm font-medium hover:text-green-600 transition-colors">Grades</Link>
                    </nav>
                </div>
                <div className="flex items-center gap-4">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src="/avatars/03.png" alt="@student" />
                                    <AvatarFallback>ST</AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end" forceMount>
                            <DropdownMenuLabel className="font-normal">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium leading-none">{session?.user?.name || "Student"}</p>
                                    <p className="text-xs leading-none text-muted-foreground">
                                        {session?.user?.email}
                                    </p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>Edit Profile</DropdownMenuItem>
                            <DropdownMenuItem>
                                <form action={async () => {
                                    'use server';
                                    await signOut({ redirectTo: "/login" });
                                }}>
                                    <button className="w-full text-left">Sign out</button>
                                </form>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>
            <main className="flex-1 overflow-auto p-6 bg-gray-50 dark:bg-gray-900">
                {children}
            </main>
        </div>
    );
}
