import Link from "next/link";
import { BrainCircuit, BookOpen, Layers, Settings } from "lucide-react";
import { SignOutButton } from "@/components/SignOutButton";
import { createClient } from "@/utils/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    return (
        <div className="flex h-screen bg-[#050507] text-white selection:bg-[#b9abff]/30">
            {/* Sidebar */}
            <aside className="w-64 border-r border-white/10 bg-[#17171b]/70 backdrop-blur-xl flex flex-col hidden md:flex">
                <div className="p-6 flex items-center gap-3 border-b border-white/10">
                    <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center">
                        <BrainCircuit className="w-5 h-5 text-[#b9abff]" />
                    </div>
                    <span className="font-semibold tracking-tight text-lg">LearnFlow</span>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <SidebarLink href="/dashboard" icon={<Layers className="w-5 h-5" />} label="Discover" active />
                    <SidebarLink href="/library" icon={<BookOpen className="w-5 h-5" />} label="My Library" />
                    <SidebarLink href="/settings" icon={<Settings className="w-5 h-5" />} label="Settings" />
                </nav>

                {user && (
                    <div className="p-4 border-t border-white/10">
                        <div className="px-3 mb-4 flex flex-col">
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Signed in</span>
                            <span className="text-sm truncate text-gray-300">{user.email}</span>
                        </div>
                        <SignOutButton />
                    </div>
                )}
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden relative">
                {/* Top Navbar for Mobile */}
                <header className="md:hidden h-16 border-b border-white/10 flex items-center px-4 justify-between bg-[#17171b]/80 backdrop-blur-xl">
                    <Link href="/" className="flex items-center gap-2">
                        <BrainCircuit className="w-6 h-6 text-[#b9abff]" />
                        <span className="font-semibold">LearnFlow</span>
                    </Link>
                    <div className="flex items-center gap-4 text-xs font-medium text-white/70">
                        <Link href="/dashboard" className="hover:text-white">Discover</Link>
                        <Link href="/library" className="hover:text-white">Library</Link>
                        <Link href="/settings" className="hover:text-white">Settings</Link>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto w-full">
                    {children}
                </div>
            </main>
        </div>
    );
}

function SidebarLink({ href, icon, label, active = false }: { href: string, icon: React.ReactNode, label: string, active?: boolean }) {
    return (
        <Link
            href={href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium ${active ? 'bg-zinc-800 text-white' : 'text-gray-400 hover:text-white hover:bg-zinc-900'}`}
        >
            {icon}
            {label}
        </Link>
    );
}
