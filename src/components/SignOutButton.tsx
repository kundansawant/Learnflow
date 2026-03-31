"use client";

import { LogOut } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export function SignOutButton() {
    const router = useRouter();
    const supabase = createClient();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push("/login");
        router.refresh();
    };

    return (
        <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2 w-full text-left rounded-lg text-gray-400 hover:text-white hover:bg-zinc-900 transition-colors"
        >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Log out</span>
        </button>
    );
}
