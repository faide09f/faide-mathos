import { Link, useLocation } from "react-router-dom";
import {
  Sigma, LayoutDashboard, BookOpen, Trophy,
  Users, ClipboardList, GraduationCap, Crown, BarChart2, FileText, ListChecks
} from "lucide-react";
import ProfileBar from "@/components/profile/ProfileBar";

export default function AppSidebar({ profile, onClose }) {
  const location = useLocation();
  const isTeacher = profile?.role === "teacher";

  const studentLinks = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/topics", icon: BookOpen, label: "Topics" },
    { to: "/progress", icon: Trophy, label: "My Progress" },
    { to: "/leaderboard", icon: Crown, label: "Leaderboard" },
    { to: "/my-assignments", icon: ClipboardList, label: "My Assignments" }, // fixed label
  ];

  const teacherLinks = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/topics", icon: BookOpen, label: "Topics" },
    { to: "/my-classes", icon: Users, label: "My Classes" },
    { to: "/question-bank", icon: ListChecks, label: "Question Bank" },
    { to: "/lessons", icon: FileText, label: "My Lessons" },
    { to: "/statistics", icon: BarChart2, label: "Statistics" },
    { to: "/leaderboard", icon: Crown, label: "Leaderboard" },
  ];

  const links = isTeacher ? teacherLinks : studentLinks;

  return (
    <div className="flex flex-col h-full bg-card border-r w-64 p-4">
      {/* Logo */}
      <div className="flex items-center gap-2 px-2 mb-8">
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
          <Sigma className="w-5 h-5 text-primary-foreground" />
        </div>
        <span className="text-xl font-extrabold">Mathos</span>
      </div>

      {/* Role badge */}
      <div className="px-3 mb-6">
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
          isTeacher ? "bg-purple-50 text-purple-600" : "bg-blue-50 text-blue-600"
        }`}>
          {isTeacher ? <Users className="w-3 h-3" /> : <GraduationCap className="w-3 h-3" />}
          {isTeacher ? "Teacher" : "Student"}
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1">
        {links.map((link) => {
          const active = location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              onClick={onClose}                    // closes mobile sidebar
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <link.icon className="w-4 h-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Profile bar */}
      <ProfileBar profile={profile} />
    </div>
  );
}
