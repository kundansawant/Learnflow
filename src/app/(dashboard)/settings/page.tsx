
import { createClient } from "@/utils/supabase/server";

export default async function SettingsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const email = user?.email || "";
    const name = user?.user_metadata?.full_name || email.split("@")[0] || "User";
    const initial = name.charAt(0).toUpperCase();

    return (
        <div className="p-6 md:p-10 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-8 text-white">Settings</h1>

            <div className="space-y-6">
                {/* Profile Section */}
                <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-xl font-bold">
                            {initial}
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">User Profile</h3>
                            <p className="text-sm text-gray-400">Manage your account details and learning preferences.</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="grid gap-2">
                            <label className="text-sm font-medium text-gray-300">Display Name</label>
                            <input type="text" disabled value={name} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-gray-500 cursor-not-allowed" />
                        </div>
                        <div className="grid gap-2">
                            <label className="text-sm font-medium text-gray-300">Email Address</label>
                            <input type="email" disabled value={email} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-gray-500 cursor-not-allowed" />
                        </div>
                    </div>
                </div>

                {/* Preferences Section */}
                <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
                    <h3 className="text-lg font-semibold text-white mb-4">Learning Preferences</h3>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                            <div>
                                <p className="font-medium text-white text-sm">Default Difficulty Level</p>
                                <p className="text-xs text-gray-400 mt-1">Set the baseline complexity for your generated lessons.</p>
                            </div>
                            <select disabled className="bg-zinc-800 border border-zinc-700 text-sm rounded-lg px-3 py-1.5 outline-none cursor-not-allowed text-gray-400">
                                <option>Intermediate</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
