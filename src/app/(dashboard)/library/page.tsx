import { BookOpen } from "lucide-react";

export default function LibraryPage() {
    return (
        <div className="p-6 md:p-10 pb-24 h-full flex flex-col">
            <h1 className="text-3xl font-bold mb-8">My Library</h1>

            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-white/5 bg-white/5 rounded-3xl border-dashed">
                <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center mb-6 text-gray-400">
                    <BookOpen className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-semibold mb-2">Your library is empty</h2>
                <p className="text-gray-400 max-w-md mb-8">
                    You haven&apos;t generated any lessons yet. Go back to the dashboard to discover new topics and start learning.
                </p>
                <button className="bg-white text-black px-6 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-colors">
                    Explore Topics
                </button>
            </div>
        </div>
    );
}
