import { SignIn } from "@clerk/nextjs";

export default function AuthPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4 dark:bg-gray-950">
            <SignIn />
        </div>
    );
}
