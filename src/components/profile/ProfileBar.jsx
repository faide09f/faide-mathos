import { supabase } from "@/supabaseClient"; // 1. Updated Import
import { Star, Zap, LogOut } from "lucide-react";

export default function ProfileBar({ profile }) {
  const displayName = profile?.full_name || profile?.user_email?.split("@")[0] || "Student";
  const initials = displayName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  const handleLogout = async () => {
    // Clear local storage first
    localStorage.removeItem("mathos_profile");
    localStorage.removeItem("mathos_onboarded");

    // 2. Supabase Auth Sign Out
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Error logging out:", error.message);
    }

    // Auth state listener will re-render app; fallback redirect to existing public route.
    window.location.href = "/";
  };

  return (
    <div className="mx-2 mb-3 p-3 rounded-2xl border bg-secondary/50">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-blue-700 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{displayName}</p>
          <p className="text-xs text-muted-foreground truncate capitalize">
            {profile?.role || "student"} · {profile?.math_level || "beginner"}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/50">
        <div className="flex items-center gap-1 text-xs font-medium text-amber-600">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          {profile?.total_stars || 0} stars
        </div>
        <div className="flex items-center gap-1 text-xs font-medium text-primary">
          <Zap className="w-3.5 h-3.5" />
          {profile?.mastery_points || 0} pts
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Log out
        </button>
      </div>
    </div>
  );
}