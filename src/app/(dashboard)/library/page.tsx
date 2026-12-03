import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function LibraryPage() {
    return (
        <div className="p-6 md:p-10 pb-24 h-full flex flex-col">
            <h1 className="text-3xl font-bold mb-8">My Library</h1>

            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-white/10 bg-[#17171b]/60 rounded-3xl border-dashed">
                <div className="w-16 h-16 bg-[#050507] border border-white/10 rounded-2xl flex items-center justify-center mb-6 text-[#b9abff]">
                    <BookOpen className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-semibold mb-2">Your library is empty</h2>
                <p className="text-white/55 max-w-md mb-8">
                    Generate a lesson on the dashboard to watch blueprint videos, read study guides, and take quizzes.
                </p>
                <Link
                    href="/dashboard"
                    className="bg-[#f4f4f5] text-[#09090b] px-6 py-3 rounded-xl font-medium hover:bg-[#36d67e] transition-colors"
                >
                    Explore Topics
                </Link>
            </div>
        </div>
    );
}
