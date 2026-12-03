
import { createClient } from "@/utils/supabase/server";

export default async function SettingsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const email = user?.email || "Guest mode (not signed in)";
    const name = user?.user_metadata?.full_name || (user?.email ? user.email.split("@")[0] : "Guest");
    const initial = name.charAt(0).toUpperCase();

    return (
        <div className="p-6 md:p-10 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-8 text-white">Settings</h1>

            <div className="space-y-6">
                {/* Profile Section */}
                <div className="p-6 rounded-2xl border border-white/10 bg-[#17171b]/80">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-full bg-[#b9abff] text-[#09090b] flex items-center justify-center text-xl font-bold">
                            {initial}
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">User Profile</h3>
                            <p className="text-sm text-white/55">Manage your account details and learning preferences.</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="grid gap-2">
                            <label className="text-sm font-medium text-white/70">Display Name</label>
                            <input type="text" disabled value={name} className="w-full bg-[#050507] border border-white/10 rounded-xl px-4 py-2.5 text-white/60 cursor-not-allowed" />
                        </div>
                        <div className="grid gap-2">
                            <label className="text-sm font-medium text-white/70">Email Address</label>
                            <input type="email" disabled value={email} className="w-full bg-[#050507] border border-white/10 rounded-xl px-4 py-2.5 text-white/60 cursor-not-allowed" />
                        </div>
                    </div>
                </div>

                {/* Preferences Section */}
                <div className="p-6 rounded-2xl border border-white/10 bg-[#17171b]/80">
                    <h3 className="text-lg font-semibold text-white mb-4">Learning Preferences</h3>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-[#050507] rounded-xl border border-white/10">
                            <div>
                                <p className="font-medium text-white text-sm">Default Difficulty Level</p>
                                <p className="text-xs text-white/50 mt-1">Select Beginner, Intermediate, or Advanced directly on the dashboard.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
