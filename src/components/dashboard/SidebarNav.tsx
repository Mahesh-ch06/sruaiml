import React from "react";
import {
  Calendar,
  Coins,
  Gift,
  Home,
  IdCard,
  LogOut,
  Shield,
  Trophy,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  handleSignOut: () => void;
  profile?: {
    fullName?: string;
    hallTicket?: string;
    activityPoints?: number;
    rank?: number;
    isAdmin?: boolean;
    role?: string;
  };
}

export const SidebarNav = ({
  activeSection,
  setActiveSection,
  handleSignOut,
  profile,
}: SidebarNavProps) => {
  const firstName = profile?.fullName?.split(" ")[0] || "Student";
  const initials =
    profile?.fullName
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "ST";

  const menuItems = [
    { key: "overview", label: "Dashboard", icon: Home },
    { key: "profile", label: "My Profile", icon: User },
    {
      key: "points",
      label: "Activity Points",
      icon: Coins,
      badge: (profile?.activityPoints ?? 0).toLocaleString(),
    },
    { key: "events", label: "Events & Clubs", icon: Calendar },
    { key: "leaderboard", label: "Leaderboard", icon: Trophy },
    { key: "store", label: "Rewards Store", icon: Gift },
    { key: "id-card", label: "Student ID Card", icon: IdCard },
    ...(profile?.role === "admin"
      ? [{ key: "admin", label: "Admin Panel", icon: Shield, isAdmin: true }]
      : []),
  ];

  return (
    <div className="flex flex-col h-full justify-between gap-6">
      <div className="space-y-6">
        {/* Compact Member Summary */}
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3.5">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-10 w-10 border border-slate-200 shrink-0">
              <AvatarFallback className="bg-slate-950 text-white text-xs font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {profile?.fullName || firstName}
              </p>
              <p className="text-[11px] font-mono text-slate-500 truncate">
                {profile?.hallTicket || (profile?.role === "admin" ? "Club Admin" : "Member")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-white border border-slate-200/80 px-2.5 py-2">
              <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Points
              </span>
              <span className="block text-sm font-bold text-slate-950 tabular-nums-kpi whitespace-nowrap">
                {(profile?.activityPoints ?? 0).toLocaleString()}
              </span>
            </div>
            <div className="rounded-lg bg-white border border-slate-200/80 px-2.5 py-2">
              <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-500">
                Rank
              </span>
              <span className="block text-sm font-bold text-blue-600 tabular-nums-kpi whitespace-nowrap">
                {profile?.rank ? `#${profile.rank}` : "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="space-y-1">
          <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </p>
          <nav className="space-y-1" aria-label="Dashboard Navigation">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveSection(item.key)}
                  className={cn(
                    "w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left",
                    isActive
                      ? "bg-blue-50 text-blue-700 border border-blue-200/80"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 border border-transparent"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-blue-600" : "text-slate-400"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {"badge" in item && item.badge && (
                    <Badge
                      variant="secondary"
                      className={cn(
                        "text-[11px] font-mono tabular-nums-kpi shrink-0 px-1.5 py-0",
                        isActive
                          ? "bg-blue-100 text-blue-700 border-blue-200"
                          : "bg-slate-100 text-slate-600"
                      )}
                    >
                      {item.badge}
                    </Badge>
                  )}

                  {"isAdmin" in item && item.isAdmin && (
                    <Badge
                      variant="outline"
                      className="text-[10px] font-semibold shrink-0 px-1.5 py-0 border-red-200 bg-red-50 text-red-700"
                    >
                      Admin
                    </Badge>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Sign Out Footer */}
      <div className="pt-4 border-t border-slate-200/80">
        <Button
          variant="ghost"
          className="w-full justify-start text-slate-600 hover:text-red-600 hover:bg-red-50/80 h-10 px-3 font-medium"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4 mr-2.5" />
          Sign Out
        </Button>
      </div>
    </div>
  );
};

export default SidebarNav;