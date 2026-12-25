import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useFirebaseAuth";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Bell,
  Briefcase,
  Calendar,
  CheckCheck,
  Clock,
  Coins,
  ExternalLink,
  FileText,
  Gift,
  LogOut,
  MapPin,
  Menu,
  Minus,
  Package,
  Plus,
  Shield,
  ShoppingBag,
  Trophy,
  User,
  X,
  Zap,
} from "lucide-react";
import { SidebarNav } from "@/components/dashboard/SidebarNav";
import { NewProfilePage } from "@/components/profile/SimpleProfilePage";
import { EventsAndClubsPage } from "@/components/events/EventsAndClubsPage";
import { IdCardPage } from "@/components/id-card/IdCardPage";
import { useEnhancedUserProfile } from "@/hooks/useEnhancedUserProfile";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { LeaderboardPage } from "@/components/dashboard/LeaderboardPage";
import { NotificationBell } from "@/components/ui/notifications";
import { AIChatbot } from "@/components/ui/ai-chatbot";
import { FloatingAIChatbot } from "@/components/ui/floating-ai-chatbot";
import { ActivityPointsDisplay } from "@/components/dashboard/ActivityPointsDisplay";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { ProfileCompletionDialog } from "@/components/profile/ProfileCompletionDialog";
import { EventApiService } from "@/lib/api-service";
import { toast } from "sonner";
import { RewardsStore } from "@/components/store/RewardsStore";

interface DashboardEvent {
  _id: string;
  id?: string;
  title: string;
  description: string;
  date?: string;
  startDate?: string;
  time?: string;
  venue?: string;
  location?: string;
  category?: string;
  registrationLink?: string;
  maxParticipants?: number;
  currentParticipants?: number;
}

interface DashboardNotification {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

const DEFAULT_NOTIFICATIONS: DashboardNotification[] = [
  {
    _id: "notif-1",
    title: "AI Workshop & Session Updates",
    message: "Check the Events & Clubs tab for upcoming workshops and registration links.",
    isRead: false,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "notif-2",
    title: "Daily Points & Rewards",
    message: "Claim daily activity check-ins in My Profile and redeem rewards in the Store.",
    isRead: false,
    createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
  },
  {
    _id: "notif-3",
    title: "Leaderboard Rankings Live",
    message: "Cohort standings update as activity points are verified by club admins.",
    isRead: true,
    createdAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
  },
];

const SECTION_TITLES: Record<string, string> = {
  overview: "Dashboard",
  profile: "My Profile",
  points: "Activity Points",
  events: "Events & Clubs",
  leaderboard: "Leaderboard",
  store: "Rewards Store",
  "id-card": "Student ID Card",
  admin: "Admin Panel",
  orders: "My Orders",
  ai: "AI Assistant",
};

const Dashboard = () => {
  const [activeSection, setActiveSection] = useState("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isEventRegistrationOpen, setIsEventRegistrationOpen] = useState(false);
  const [availableEvents, setAvailableEvents] = useState<DashboardEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [upcomingEvents, setUpcomingEvents] = useState<DashboardEvent[]>([]);
  const [loadingUpcomingEvents, setLoadingUpcomingEvents] = useState(false);
  const [notifications, setNotifications] = useState<DashboardNotification[]>(DEFAULT_NOTIFICATIONS);
  const { profile, activityHistory, completeProfile, addActivityPoints, ProfileService } = useEnhancedUserProfile();
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const { currentUserRank, loading: leaderboardLoading } = useLeaderboard();

  const displayRank = (() => {
    if (leaderboardLoading) return "...";
    if (currentUserRank !== null && currentUserRank !== undefined) return currentUserRank.toString();

    const userPoints = profile?.activityPoints || 0;
    if (userPoints === 0) return "--";
    if (userPoints >= 500) return "1-5";
    if (userPoints >= 300) return "6-15";
    if (userPoints >= 100) return "16-50";
    return "50+";
  })();

  const displayMessage = (() => {
    if (leaderboardLoading) return "Syncing cohort rank";
    if (currentUserRank && currentUserRank <= 3) return "Podium standing";
    if (currentUserRank && currentUserRank <= 10) return "Top 10 member";
    if (currentUserRank && currentUserRank > 10) return "Keep climbing";

    const userPoints = profile?.activityPoints || 0;
    if (userPoints === 0) return "Start earning points";
    return "Estimated standing";
  })();

  const showProfileCompletion =
    profile &&
    !profile.isProfileComplete &&
    profile.isFirstTimeLogin &&
    currentUser?.providerData?.some((provider) => provider.providerId === "google.com");

  const handleCompleteProfile = async (profileData: {
    fullName: string;
    hallTicket: string;
    phone?: string;
    department?: string;
    academicYear?: string;
  }) => {
    await completeProfile(profileData);
  };

  const handleSignOut = async () => {
    try {
      await logout();
      navigate("/");
    } catch {
      toast.error("Failed to sign out");
    }
  };

  const fetchUpcomingEvents = useCallback(async () => {
    try {
      setLoadingUpcomingEvents(true);
      setLoadingEvents(true);
      const events = await EventApiService.getUpcomingEvents(10);
      setUpcomingEvents(events.slice(0, 3));
      setAvailableEvents(events);
    } catch {
      setUpcomingEvents([]);
      setAvailableEvents([]);
    } finally {
      setLoadingUpcomingEvents(false);
      setLoadingEvents(false);
    }
  }, []);

  const syncNotifications = useCallback(() => {
    // Triggered by NotificationBell updates
  }, []);

  useEffect(() => {
    fetchUpcomingEvents();
  }, [fetchUpcomingEvents]);

  const handleRegisterForEvent = async (event: DashboardEvent) => {
    if (event.registrationLink) {
      window.open(event.registrationLink, "_blank");
      toast.success(`Opening registration for ${event.title}`);
      return;
    }
    try {
      const result = await EventApiService.registerForEvent(event._id, {
        type: "direct_registration",
        timestamp: new Date().toISOString(),
      });
      if (result.success) {
        toast.success(`Registered for ${event.title}!`);
        fetchUpcomingEvents();
      }
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Registration failed");
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-200 border-t-blue-600 mx-auto mb-3" />
          <p className="text-sm text-slate-600">Loading your portal...</p>
        </div>
      </div>
    );
  }

  const handleSectionSelect = (section: string) => {
    setActiveSection(section);
    setIsSidebarOpen(false);
    if (section === "events") {
      setRefreshKey((prev) => prev + 1);
    }
  };

  const todayEventsCount = upcomingEvents.filter(
    (e) => new Date(e.startDate || e.date).toDateString() === new Date().toDateString()
  ).length;

  const firstName = profile?.fullName?.split(" ")[0] || "Student";
  const initials =
    profile?.fullName
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ||
    currentUser.email?.charAt(0).toUpperCase() ||
    "ST";

  const sidebarProfile = profile
    ? {
        ...profile,
        rank: currentUserRank ?? undefined,
      }
    : undefined;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="h-16 border-b border-slate-200/90 bg-white/95 backdrop-blur-md sticky top-0 z-40 shrink-0">
        <div className="h-full flex items-center justify-between px-4 sm:px-6 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-9 w-9 text-slate-700"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open Menu</span>
            </Button>

            <button
              type="button"
              onClick={() => setActiveSection("overview")}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
              </div>
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-950 truncate">
                SRU × AIML Club
              </span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-slate-300">
              <span>/</span>
              <span className="text-sm font-medium text-slate-600">
                {SECTION_TITLES[activeSection] || "Portal"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <NotificationBell onNotificationUpdate={syncNotifications} />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-9 px-2 gap-2.5 rounded-lg hover:bg-slate-100">
                  <Avatar className="h-8 w-8 border border-slate-200">
                    <AvatarImage src={profile?.profilePictureUrl || undefined} />
                    <AvatarFallback className="bg-slate-950 text-white text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-semibold text-slate-900 leading-tight max-w-36 truncate">
                      {profile?.fullName || currentUser.email?.split("@")[0]}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 leading-tight">
                      {profile?.hallTicket || "Student"}
                    </p>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="px-2.5 py-2 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm text-slate-900 truncate">
                      {profile?.fullName || currentUser.email?.split("@")[0]}
                    </p>
                    {profile?.role === "admin" && (
                      <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700 text-[10px]">
                        Admin
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs font-mono text-slate-500">
                    {profile?.hallTicket || currentUser.email}
                  </p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setActiveSection("profile")}>
                  <User className="mr-2 h-4 w-4" />
                  My Profile
                </DropdownMenuItem>
                {profile?.role === "admin" && (
                  <DropdownMenuItem onClick={() => setActiveSection("admin")}>
                    <Shield className="mr-2 h-4 w-4" />
                    Admin Panel
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-red-600 focus:text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {profile?.role === "admin" && (
              <Badge
                variant="outline"
                className="hidden sm:inline-flex border-red-200 bg-red-50 text-red-700 text-xs font-semibold gap-1"
              >
                <Shield className="h-3 w-3" />
                Admin
              </Badge>
            )}
          </div>
        </div>
      </header>

      {/* Body Shell */}
      <div className="flex flex-1 min-h-0">
        {/* Mobile Backdrop */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-xs lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed top-0 left-0 z-50 w-72 bg-white border-r border-slate-200/90 transition-transform duration-200 ease-out h-screen lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:translate-x-0 shrink-0 ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200 lg:hidden">
            <span className="font-display font-bold text-slate-950">Menu</span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsSidebarOpen(false)}>
              <X className="h-5 w-5" />
              <span className="sr-only">Close Menu</span>
            </Button>
          </div>

          <div className="h-[calc(100%-4rem)] lg:h-full overflow-y-auto overflow-x-hidden p-4">
            <SidebarNav
              activeSection={activeSection}
              setActiveSection={handleSectionSelect}
              handleSignOut={() => {
                handleSignOut();
                setIsSidebarOpen(false);
              }}
              profile={sidebarProfile}
            />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            {activeSection === "profile" && <NewProfilePage />}
            {activeSection === "points" && (
              <ActivityPointsDisplay
                currentPoints={profile?.activityPoints || 0}
                activityHistory={activityHistory}
                onEarnPoints={addActivityPoints}
              />
            )}
            {activeSection === "events" && (
              <EventsAndClubsPage
                key={refreshKey}
                userRole={profile?.role}
                userEmail={profile?.email}
                onNavigateToAdmin={() => setActiveSection("admin")}
              />
            )}
            {activeSection === "leaderboard" && <LeaderboardPage />}
            {activeSection === "store" && (
              <RewardsStore onBackToDashboard={() => setActiveSection("overview")} />
            )}
            {activeSection === "id-card" && <IdCardPage />}
            {activeSection === "admin" && profile?.role === "admin" && (
              <AdminDashboard
                ProfileService={ProfileService}
                onEventCreated={() => {
                  setRefreshKey((prev) => prev + 1);
                  fetchUpcomingEvents();
                }}
              />
            )}
            {activeSection === "ai" && <AIChatbot />}

            {activeSection === "orders" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-950">My Orders</h2>
                    <p className="text-sm text-slate-600">Track reward orders in the Rewards Store</p>
                  </div>
                  <Button onClick={() => setActiveSection("store")} className="bg-blue-600 hover:bg-blue-700">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Open Rewards Store
                  </Button>
                </div>
              </div>
            )}

            {activeSection === "overview" && (
              <div className="space-y-6">
                {/* Admin Command Strip */}
                {profile?.role === "admin" && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0">
                        <Shield className="h-5 w-5 text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-white">Administrator Workspace</h3>
                        <p className="text-xs sm:text-sm text-slate-400">
                          Manage club members, reward fulfillment, announcements, and events.
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => setActiveSection("admin")}
                      className="bg-white text-slate-950 hover:bg-slate-100 font-semibold shrink-0"
                    >
                      <Shield className="h-4 w-4 mr-2 text-blue-600" />
                      Open Admin Panel
                    </Button>
                  </div>
                )}

                {/* Welcome Summary Header */}
                <Card className="border-slate-200/90 bg-white shadow-xs rounded-2xl">
                  <CardContent className="p-6 sm:p-7">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                          {format(new Date(), "EEEE, MMMM d, yyyy")}
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
                          Welcome back, {firstName}
                        </h1>
                        <p className="text-sm sm:text-base text-slate-600">
                          Track your activity points, register for upcoming workshops, and redeem club rewards.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2.5 shrink-0">
                        <Button
                          onClick={() => setActiveSection("events")}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <Calendar className="h-4 w-4 mr-2" />
                          Browse Events
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setActiveSection("store")}
                          className="border-slate-200 text-slate-700 hover:bg-slate-50"
                        >
                          <Gift className="h-4 w-4 mr-2 text-blue-600" />
                          Rewards Store
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* KPI Metrics Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <Card className="border-slate-200/90 bg-white shadow-xs rounded-xl">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Active Projects
                        </span>
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                          <Briefcase className="h-4 w-4 text-slate-600" />
                        </div>
                      </div>
                      <div className="text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums-kpi">
                        0
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Join a workshop track</p>
                    </CardContent>
                  </Card>

                  <Card
                    className="border-slate-200/90 bg-white shadow-xs rounded-xl cursor-pointer hover:border-blue-300 transition-colors"
                    onClick={() => setActiveSection("events")}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Events Today
                        </span>
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                          <Calendar className="h-4 w-4 text-blue-600" />
                        </div>
                      </div>
                      <div className="text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums-kpi">
                        {todayEventsCount}
                      </div>
                      <p className="text-xs text-blue-600 font-medium mt-1 flex items-center gap-1">
                        {upcomingEvents.length} upcoming total
                        <ArrowRight className="h-3 w-3" />
                      </p>
                    </CardContent>
                  </Card>

                  <Card
                    className="border-slate-200/90 bg-white shadow-xs rounded-xl cursor-pointer hover:border-blue-300 transition-colors"
                    onClick={() => setActiveSection("leaderboard")}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Cohort Rank
                        </span>
                        <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                          <Trophy className="h-4 w-4 text-amber-600" />
                        </div>
                      </div>
                      <div className="text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums-kpi">
                        #{displayRank}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{displayMessage}</p>
                    </CardContent>
                  </Card>

                  <Card
                    className="border-slate-200/90 bg-white shadow-xs rounded-xl cursor-pointer hover:border-blue-300 transition-colors"
                    onClick={() => setActiveSection("points")}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Activity Points
                        </span>
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                          <Zap className="h-4 w-4 text-emerald-600" />
                        </div>
                      </div>
                      <div className="text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums-kpi">
                        {(profile?.activityPoints || 0).toLocaleString()}
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2.5 overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(((profile?.activityPoints || 0) / 15000) * 100, 100)}%` }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Activity Ledger */}
                <Card className="border-slate-200/90 bg-white shadow-xs rounded-xl">
                  <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold text-slate-950 flex items-center gap-2">
                        <Coins className="h-4 w-4 text-blue-600" />
                        Recent Activity Points
                      </CardTitle>
                      <p className="text-xs text-slate-500 mt-0.5">Latest earnings and redemptions</p>
                    </div>
                    {activityHistory && activityHistory.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-blue-600 hover:text-blue-700"
                        onClick={() => setActiveSection("points")}
                      >
                        View all
                        <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="p-5">
                    {activityHistory && activityHistory.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {activityHistory.slice(0, 4).map((activity, index) => {
                          const isPositive = activity.type === "earned" || activity.type === "bonus";
                          return (
                            <div
                              key={activity.id || index}
                              className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                    isPositive ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                                  }`}
                                >
                                  {isPositive ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-slate-900 truncate">{activity.reason}</p>
                                  <p className="text-xs text-slate-500">
                                    {activity.createdAt
                                      ? new Date(activity.createdAt).toLocaleDateString("en-US", {
                                          month: "short",
                                          day: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })
                                      : "Recent"}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`text-sm font-bold tabular-nums-kpi shrink-0 ${
                                  isPositive ? "text-emerald-600" : "text-red-600"
                                }`}
                              >
                                {isPositive ? "+" : "-"}
                                {activity.points.toLocaleString()} pts
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Coins className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-sm font-medium text-slate-700">No point transactions yet</p>
                        <p className="text-xs text-slate-500 mt-1">
                          Claim your daily check-in bonus in My Profile to get started.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Upcoming Events + Live Notifications */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <Card className="lg:col-span-7 border-slate-200/90 bg-white shadow-xs rounded-xl">
                    <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="text-base font-bold text-slate-950 flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-blue-600" />
                          Upcoming Events
                        </CardTitle>
                        <p className="text-xs text-slate-500 mt-0.5">Workshops, sessions, and club meetups</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-blue-600 hover:text-blue-700"
                        onClick={() => setActiveSection("events")}
                      >
                        All events
                        <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </CardHeader>
                    <CardContent className="p-5">
                      {loadingUpcomingEvents ? (
                        <div className="text-center py-10">
                          <Clock className="h-6 w-6 animate-spin text-blue-600 mx-auto mb-2" />
                          <p className="text-sm text-slate-500">Loading events...</p>
                        </div>
                      ) : upcomingEvents.length > 0 ? (
                        <div className="space-y-3">
                          {upcomingEvents.map((event, index) => (
                            <div
                              key={event._id || index}
                              className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-colors flex items-center justify-between gap-4"
                            >
                              <div className="min-w-0 flex-1">
                                <h4 className="font-semibold text-slate-900 text-sm truncate">
                                  {event.title}
                                </h4>
                                <p className="text-xs text-slate-600 truncate mt-0.5">
                                  {event.description}
                                </p>
                                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3 w-3 text-blue-600" />
                                    {event.time || "TBA"}
                                  </span>
                                  {(event.location || event.venue) && (
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="h-3 w-3 text-slate-400" />
                                      {event.location || event.venue}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="text-center bg-white border border-slate-200 rounded-lg px-3 py-1.5 shrink-0">
                                <p className="text-xs font-bold text-slate-900">
                                  {event.date
                                    ? new Date(event.date).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                      })
                                    : "TBA"}
                                </p>
                                <p className="text-[10px] text-slate-500 uppercase">
                                  {event.date
                                    ? new Date(event.date).toLocaleDateString("en-US", { weekday: "short" })
                                    : "Date"}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-10">
                          <Calendar className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                          <p className="text-sm font-medium text-slate-700">No upcoming events scheduled</p>
                          {profile?.role === "admin" && (
                            <Button
                              size="sm"
                              className="mt-3 bg-blue-600 hover:bg-blue-700 text-white"
                              onClick={() => setActiveSection("admin")}
                            >
                              <Plus className="h-3.5 w-3.5 mr-1.5" />
                              Create Event
                            </Button>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Live Notifications Card */}
                  <Card className="lg:col-span-5 border-slate-200/90 bg-white shadow-xs rounded-xl flex flex-col">
                    <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="text-base font-bold text-slate-950 flex items-center gap-2">
                          <Bell className="h-4 w-4 text-blue-600" />
                          Notifications
                        </CardTitle>
                        <p className="text-xs text-slate-500 mt-0.5">Live club announcements</p>
                      </div>
                      {notifications.some((n) => !n.isRead) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-blue-600 hover:text-blue-700"
                          onClick={() => {
                            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                            toast.success("All notifications marked as read");
                          }}
                        >
                          <CheckCheck className="h-3.5 w-3.5 mr-1" />
                          Mark read
                        </Button>
                      )}
                    </CardHeader>
                    <CardContent className="p-5 flex-1">
                      {notifications.length > 0 ? (
                        <div className="space-y-3">
                          {notifications.map((item) => (
                            <div
                              key={item._id}
                              className={`p-3.5 rounded-xl border transition-colors ${
                                item.isRead
                                  ? "border-slate-200/80 bg-white"
                                  : "border-blue-200/90 bg-blue-50/40"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <h4 className="text-sm font-semibold text-slate-900 leading-snug">
                                  {item.title}
                                </h4>
                                {!item.isRead && (
                                  <span className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-slate-600 line-clamp-2">{item.message}</p>
                              <p className="text-[11px] text-slate-400 mt-1.5">
                                {new Date(item.createdAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-10">
                          <Bell className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                          <p className="text-sm font-medium text-slate-700">You&apos;re all caught up</p>
                          <p className="text-xs text-slate-500 mt-1">New club updates will appear here.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {![
              "overview",
              "profile",
              "points",
              "orders",
              "leaderboard",
              "events",
              "id-card",
              "store",
              "admin",
              "ai",
            ].includes(activeSection) && (
              <div className="text-center py-16">
                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-slate-100 flex items-center justify-center">
                  <FileText className="h-7 w-7 text-slate-500" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Section Unavailable</h3>
                <p className="text-sm text-slate-600 mb-5">Return to the main dashboard overview.</p>
                <Button onClick={() => setActiveSection("overview")}>Back to Dashboard</Button>
              </div>
            )}
          </div>
        </main>
      </div>

      {showProfileCompletion && (
        <ProfileCompletionDialog
          isOpen={showProfileCompletion}
          onComplete={handleCompleteProfile}
          userEmail={currentUser?.email || ""}
          displayName={currentUser?.displayName || ""}
        />
      )}

      {/* Event Registration Dialog */}
      <Dialog open={isEventRegistrationOpen} onOpenChange={setIsEventRegistrationOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Register for Events
            </DialogTitle>
            <DialogDescription>
              Browse and register for upcoming club events and workshops
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {loadingEvents ? (
              <div className="flex items-center justify-center py-8">
                <Clock className="h-6 w-6 animate-spin text-blue-600 mr-2" />
                <span className="text-sm text-slate-500">Loading events...</span>
              </div>
            ) : availableEvents.length > 0 ? (
              <div className="grid gap-3">
                {availableEvents.map((event, index) => (
                  <Card key={event._id || index} className="border-slate-200">
                    <CardContent className="p-4 flex justify-between items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-base text-slate-900 mb-1">{event.title}</h4>
                        <p className="text-slate-600 text-xs mb-2.5 line-clamp-2">{event.description}</p>
                        <div className="flex flex-wrap gap-3 text-xs text-slate-500 mb-2">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {event.date ? new Date(event.date).toLocaleDateString() : "TBA"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {event.time || "TBA"}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {event.location || event.venue || "Campus"}
                          </span>
                        </div>
                        <Badge variant="secondary" className="capitalize text-xs">
                          {event.category || "academic"}
                        </Badge>
                      </div>
                      <div className="flex flex-col gap-2 shrink-0">
                        <Button size="sm" onClick={() => handleRegisterForEvent(event)}>
                          <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                          Register
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setActiveSection("events");
                            setIsEventRegistrationOpen(false);
                          }}
                        >
                          Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-sm text-slate-500">No upcoming events found.</div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <FloatingAIChatbot />
    </div>
  );
};

export default Dashboard;
