import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useFirebaseAuth";
import { useNavigate } from "react-router-dom";
import { 
  User, ShoppingBag, Calendar, CreditCard, FileText, Store, MessageSquare, Users,
  TrendingUp, BookOpen, Target, Newspaper, MessageCircle, Bot, Briefcase, Shield,
  Settings, LogOut, Bell, Clock, Zap, Menu, X, Package, Trophy, UserCog, IdCard, RotateCcw, Award,
  Presentation, Lightbulb, Code, Camera, Gamepad2, PartyPopper, ExternalLink, MapPin, Coins, Plus, Minus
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
import { Toaster, toast } from "sonner";
import { FloatingParticles } from "@/components/design/EnhancedVisualDesign";
import { RewardsStore } from "@/components/store/RewardsStore";

const Dashboard = () => {
  const [activeSection, setActiveSection] = useState("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isEventRegistrationOpen, setIsEventRegistrationOpen] = useState(false);
  const [availableEvents, setAvailableEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loadingUpcomingEvents, setLoadingUpcomingEvents] = useState(false);
  const { profile, loading, activityHistory, completeProfile, addActivityPoints, ProfileService } = useEnhancedUserProfile();
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const { currentUserRank, currentUserData } = useLeaderboard();

  // Show profile completion dialog only for Google users with incomplete profiles on first login
  const showProfileCompletion = profile && 
    !profile.isProfileComplete && 
    profile.isFirstTimeLogin &&
    currentUser?.providerData?.some(provider => provider.providerId === 'google.com');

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
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleProfileClick = () => {
    setActiveSection("profile");
  };

  const fetchUpcomingEvents = async () => {
    try {
      setLoadingUpcomingEvents(true);
      setLoadingEvents(true);
      
      // Single API call to get events for both purposes
      const events = await EventApiService.getUpcomingEvents(10);
      
      // Set upcoming events (first 3 for dashboard)
      setUpcomingEvents(events.slice(0, 3));
      
      // Set available events (all events for other sections)
      setAvailableEvents(events);
    } catch (error) {
      // Silently handle error and set empty arrays
      setUpcomingEvents([]);
      setAvailableEvents([]);
    } finally {
      setLoadingUpcomingEvents(false);
      setLoadingEvents(false);
    }
  };

  // Remove the duplicate function
  const fetchAvailableEvents = fetchUpcomingEvents;

  const handleEventRegistrationClick = () => {
    setIsEventRegistrationOpen(true);
    fetchAvailableEvents();
  };

  const handleRegisterForEvent = (event: any) => {
    if (event.registrationLink) {
      window.open(event.registrationLink, '_blank');
      toast.success(`Opening registration for ${event.title}`);
    } else {
      toast.info('Registration link not available for this event');
    }
  };

  // Fetch upcoming events when component mounts
  useEffect(() => {
    fetchUpcomingEvents();
  }, []);

  // Test function to add sample activity points (for demonstration)
  const addSampleActivityPoints = async () => {
    if (!profile?.uid) return;
    
    const sampleActivities = [
      { points: 50, reason: 'Event Registration Reward', type: 'earned' as const },
      { points: 25, reason: 'Daily Check-in Bonus', type: 'earned' as const },
      { points: 100, reason: 'Profile Completion', type: 'bonus' as const },
      { points: 75, reason: 'Quiz Participation', type: 'earned' as const },
      { points: 30, reason: 'Workshop Attendance', type: 'bonus' as const }
    ];
    
    for (const activity of sampleActivities.slice(0, 1)) { // Add only one at a time
      try {
        await addActivityPoints(activity.points, activity.reason, activity.type);
        toast.success(`Added ${activity.points} coins for ${activity.reason}`);
        break; // Only add one activity per click
      } catch (error) {
        console.error('Error adding sample activity:', error);
      }
    }
  };

  const dashboardSections = [
    { id: "overview", label: "Dashboard", icon: TrendingUp },
    { id: "profile", label: "Profile", icon: User },
    { id: "points", label: "Activity Points", icon: Award },
    { id: "events", label: "Events & Clubs", icon: Calendar },
    { id: "leaderboard", label: "Leaderboard", icon: Trophy },
    { id: "id-card", label: "ID Card", icon: IdCard },
    ...(profile?.role === 'admin' ? [{ id: "admin", label: "Admin Panel", icon: Shield }] : [])
  ];

  const advancedFeatures = [
    { id: "progress", label: "Academic Progress", icon: TrendingUp },
    { id: "notes", label: "Notes & Planner", icon: BookOpen },
    { id: "gamification", label: "Achievements", icon: Target },
    { id: "news", label: "Campus News", icon: Newspaper },
    { id: "connect", label: "Peer Connect", icon: MessageCircle },
    { id: "ai", label: "AI Assistant", icon: Bot },
    { id: "career", label: "Career Hub", icon: Briefcase },
    { id: "vault", label: "Document Vault", icon: Shield },
  ];

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-950 dark:to-blue-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const handleSectionSelect = (section: string) => {
    if (section === "club-admin") {
      navigate("/club-admin-login");
      return;
    }
    
    // Trigger refresh for events when coming from admin or when explicitly requested
    if (section === "events" && (activeSection === "admin" || section === "events")) {
      setRefreshKey(prev => prev + 1);
    }
    
    setActiveSection(section);
    setIsSidebarOpen(false);
  };
  
  const handleMobileSignOut = () => {
    handleSignOut();
    setIsSidebarOpen(false);
  }

  const handleLeaderboardClick = () => {
    setActiveSection("leaderboard");
    setIsSidebarOpen(false);
  };

  // Get current date and format it as "Month DD, YYYY"
  const todayStr = format(new Date(), "MMMM d, yyyy");

  return (
    <div className="min-h-screen bg-background">
      {/* Floating Particles Background */}
      <FloatingParticles />
      
      <div className="border-b border-border bg-card/95 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center justify-between px-3 sm:px-6 py-2 sm:py-3">
          <div className="flex items-center space-x-2 sm:space-x-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="lg:hidden h-8 w-8 sm:h-10 sm:w-10" 
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
              <span className="sr-only">Open Menu</span>
            </Button>
            <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              SRU × AIML CLUB
            </h1>
            <Badge variant="outline" className="hidden sm:inline-flex text-primary border-primary/30 text-xs">
              Student Portal
            </Badge>
          </div>
          
          <div className="flex items-center space-x-1 sm:space-x-4">
            <NotificationBell onNotificationUpdate={() => {}} />
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 sm:h-10 sm:w-10 rounded-full p-0">
                  <Avatar className="h-8 w-8 sm:h-10 sm:w-10">
                    <AvatarImage src={profile?.profilePictureUrl || undefined} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs sm:text-sm">
                      {profile?.fullName?.split(' ').map(n => n[0]).join('') || currentUser.email?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm">
                        {profile?.fullName || currentUser.email?.split('@')[0]}
                      </p>
                      {profile?.role === 'admin' && (
                        <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 text-xs">
                          <Shield className="h-3 w-3 mr-1" />
                          Admin
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {profile?.hallTicket || 'CS21B0001'}
                    </p>
                    <div className="text-xs text-muted-foreground mt-1">
                      Session: Active
                    </div>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleProfileClick}>
                  <User className="mr-2 h-4 w-4" />
                  <span>My Profile</span>
                </DropdownMenuItem>
                {profile?.role === 'admin' && (
                  <DropdownMenuItem onClick={() => setActiveSection("admin")}>
                    <Shield className="mr-2 h-4 w-4" />
                    <span>Admin Panel</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <div className="hidden sm:block text-right">
              <div className="flex items-center gap-2 justify-end">
                <div>
                  <p className="text-sm font-medium truncate max-w-32 lg:max-w-none">
                    {profile?.fullName || currentUser.email?.split('@')[0]}
                  </p>
                  <p className="text-xs text-muted-foreground">{profile?.hallTicket || 'CS21B0001'}</p>
                </div>
                {profile?.role === 'admin' && (
                  <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 text-xs">
                    <Shield className="h-3 w-3 mr-1" />
                    Admin
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {isSidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
        )}
        
        <aside className={`fixed top-0 left-0 z-50 w-80 sm:w-72 h-screen bg-card/98 backdrop-blur-xl border-r border-border transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between p-4 border-b border-border lg:hidden flex-shrink-0">
            <h2 className="text-lg font-semibold">Menu</h2>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
              <span className="sr-only">Close Menu</span>
            </Button>
          </div>
          
          <div className="h-full lg:h-screen flex flex-col overflow-hidden">
            <div className="flex-1 p-4 lg:p-6 lg:pt-6 pt-0 overflow-y-auto">
              <SidebarNav
                activeSection={activeSection}
                setActiveSection={handleSectionSelect}
                handleSignOut={handleMobileSignOut}
                profile={profile}
              />
            </div>
          </div>
        </aside>

        {/* Main Content - Enhanced Mobile Optimization */}
        <main className="flex-1 p-2 sm:p-3 md:p-6 lg:p-8 min-h-screen overflow-x-hidden overflow-y-auto">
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
          {activeSection === "store" && <RewardsStore />}
          {activeSection === "id-card" && <IdCardPage />}
          {activeSection === "admin" && profile?.role === 'admin' && (
            <AdminDashboard 
              ProfileService={ProfileService}
              onEventCreated={() => {
                setRefreshKey(prev => prev + 1);
                fetchUpcomingEvents(); // Refresh upcoming events in dashboard
              }}
            />
          )}
          {activeSection === "ai" && <AIChatbot />}
          
          {activeSection === "orders" && (
            <div className="space-y-4 sm:space-y-6 lg:space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold">My Orders</h2>
                  <p className="text-muted-foreground text-sm sm:text-base">Track and manage your orders</p>
                </div>
                <Button className="bg-primary hover:bg-primary/90 text-sm sm:text-base">
                  <Package className="h-4 w-4 mr-2" />
                  New Order
                </Button>
              </div>

              <div className="text-center py-12 sm:py-20">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Package className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold mb-2">No Orders Yet</h3>
                <p className="text-muted-foreground mb-6 text-sm sm:text-base px-4">
                  You haven't placed any orders yet. Start by exploring our services and campus store.
                </p>
                <Button className="bg-primary hover:bg-primary/90">
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Browse Services
                </Button>
              </div>
            </div>
          )}

          {activeSection === "leaderboard" && <LeaderboardPage />}
          
          {activeSection === "overview" && (
            <div className="space-y-4 sm:space-y-6 lg:space-y-8 animate-fade-in">
              {/* Admin Access Banner */}
              {profile?.role === 'admin' && (
                <div className="bg-gradient-to-r from-red-600 to-pink-600 rounded-xl sm:rounded-2xl p-4 sm:p-6 text-white shadow-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        <Shield className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold">Admin Access Granted</h3>
                        <p className="text-white/80 text-sm">You have administrative privileges</p>
                      </div>
                    </div>
                    <Button 
                      onClick={() => setActiveSection("admin")}
                      className="bg-white/20 hover:bg-white/30 text-white border-0"
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Open Admin Panel
                    </Button>
                  </div>
                </div>
              )}

              <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 text-white">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                  <div>
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2">
                      👋 Welcome back, {profile?.fullName?.split(' ')[0] || 'Student'}!
                    </h2>
                    <p className="text-white/80 text-sm sm:text-base lg:text-lg">Ready to make your campus life easier?</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-white/80 text-sm">Today's Date</p>
                    <p className="text-lg sm:text-xl font-semibold">{todayStr}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                <Card className="shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-3 sm:p-4 lg:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 lg:space-x-4">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-blue-500/20 flex items-center justify-center mx-auto sm:mx-0">
                        <Briefcase className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-blue-500" />
                      </div>
                      <div className="text-center sm:text-left">
                        <p className="text-lg sm:text-xl lg:text-2xl font-bold">0</p>
                        <p className="text-xs sm:text-sm text-muted-foreground">Total Projects</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-3 sm:p-4 lg:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 lg:space-x-4">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-purple-500/20 flex items-center justify-center mx-auto sm:mx-0">
                        <Calendar className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-purple-500" />
                      </div>
                      <div className="text-center sm:text-left">
                        <p className="text-lg sm:text-xl lg:text-2xl font-bold">0</p>
                        <p className="text-xs sm:text-sm text-muted-foreground">Events Today</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card 
                  className="shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer hover:bg-primary/5"
                  onClick={handleLeaderboardClick}
                >
                  <CardContent className="p-3 sm:p-4 lg:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 lg:space-x-4">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-yellow-500/20 flex items-center justify-center mx-auto sm:mx-0">
                        <Trophy className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-yellow-500" />
                      </div>
                      <div className="text-center sm:text-left">
                        <p className="text-lg sm:text-xl lg:text-2xl font-bold">#{currentUserRank || '...'}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground">Leaderboard</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-3 sm:p-4 lg:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 lg:space-x-4">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-emerald-500/20 flex items-center justify-center mx-auto sm:mx-0">
                        <Target className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-emerald-500" />
                      </div>
                      <div className="text-center sm:text-left">
                        <p className="text-lg sm:text-xl lg:text-2xl font-bold">{profile?.activityPoints?.toLocaleString() || 0}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground">Activity Points</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:gap-8">
                <Card className="shadow-lg">
                  <CardHeader className="pb-3 sm:pb-4">
                    <CardTitle className="flex items-center text-base sm:text-lg">
                      <Coins className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-yellow-500" />
                      Coins History
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 sm:space-y-4">
                    {activityHistory && activityHistory.length > 0 ? (
                      activityHistory.slice(0, 3).map((activity, index) => {
                        const isPositive = activity.type === 'earned' || activity.type === 'bonus';
                        const iconColor = isPositive ? 'text-green-500' : 'text-red-500';
                        const bgColor = isPositive ? 'bg-green-500/20' : 'bg-red-500/20';
                        const textColor = isPositive ? 'text-green-500' : 'text-red-500';
                        const sign = isPositive ? '+' : '-';
                        
                        return (
                          <div key={activity.id || index} className="flex items-center space-x-3 p-2 sm:p-3 rounded-lg sm:rounded-xl bg-card border">
                            <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full ${bgColor} flex items-center justify-center flex-shrink-0`}>
                              {isPositive ? (
                                <Plus className={`h-3 w-3 sm:h-4 sm:w-4 ${iconColor}`} />
                              ) : (
                                <Minus className={`h-3 w-3 sm:h-4 sm:w-4 ${iconColor}`} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs sm:text-sm font-medium truncate">{activity.reason}</p>
                              <p className="text-xs text-muted-foreground">
                                {sign}{activity.points} coins • {activity.createdAt ? new Date(activity.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                }) : 'Date N/A'}
                              </p>
                            </div>
                            <div className={`${textColor} font-semibold text-sm`}>
                              {sign}{activity.points}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-6">
                        <Coins className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">No coin transactions yet</p>
                        <p className="text-xs text-muted-foreground">Start participating to earn coins!</p>
                      </div>
                    )}
                    
                    {activityHistory && activityHistory.length > 3 && (
                      <div className="pt-2 border-t">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full"
                          onClick={() => setActiveSection("points")}
                        >
                          View All Activity
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                <Card className="lg:col-span-2 shadow-lg">
                  <CardHeader className="pb-3 sm:pb-4">
                    <CardTitle className="flex items-center text-base sm:text-lg">
                      <Calendar className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-primary" />
                      Upcoming Events
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {loadingUpcomingEvents ? (
                      <div className="text-center py-8">
                        <Clock className="h-8 w-8 animate-spin mx-auto mb-2" />
                        <p className="text-muted-foreground">Loading events...</p>
                      </div>
                    ) : upcomingEvents.length > 0 ? (
                      <div className="space-y-3 sm:space-y-4">
                        {upcomingEvents.map((event: any, index: number) => (
                          <div key={event._id || index} className="flex items-center justify-between p-3 sm:p-4 rounded-lg sm:rounded-xl border border-border">
                            <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0">
                              <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-xl sm:rounded-2xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                                <Calendar className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 text-blue-500" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className="font-semibold text-sm sm:text-base truncate">{event.title}</h4>
                                <p className="text-xs sm:text-sm text-muted-foreground truncate">{event.description}</p>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0 ml-2">
                              <p className="text-xs sm:text-sm font-medium">
                                {event.date ? new Date(event.date).toLocaleDateString() : 'Date TBA'}
                              </p>
                              <p className="text-xs text-muted-foreground">{event.time || 'Time TBA'}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        <h3 className="text-lg font-semibold mb-2">No events available right now</h3>
                        <p className="text-muted-foreground mb-4">Check back later for upcoming events and activities</p>
                        {profile?.role === 'admin' && (
                          <Button
                            variant="outline"
                            onClick={() => setActiveSection("admin")}
                            className="flex items-center gap-2"
                          >
                            <Plus className="h-4 w-4" />
                            Create Event
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="shadow-lg">
                  <CardHeader className="pb-3 sm:pb-4">
                    <CardTitle className="flex items-center text-base sm:text-lg">
                      <Bell className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-orange-500" />
                      Notifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-blue-500/10 border border-blue-500/20">
                        <p className="text-xs sm:text-sm font-medium text-blue-500">New AI project approved</p>
                        <p className="text-xs text-muted-foreground mt-1">Your ML research proposal accepted</p>
                      </div>
                      
                      <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-purple-500/10 border border-purple-500/20">
                        <p className="text-xs sm:text-sm font-medium text-purple-500">Workshop reminder</p>
                        <p className="text-xs text-muted-foreground mt-1">Deep Learning session tomorrow</p>
                      </div>
                      
                      <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-green-500/10 border border-green-500/20">
                        <p className="text-xs sm:text-sm font-medium text-green-500">New club invitation</p>
                        <p className="text-xs text-muted-foreground mt-1">Join our AI research team!</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeSection !== "overview" && activeSection !== "profile" && activeSection !== "orders" && activeSection !== "leaderboard" && activeSection !== "events" && activeSection !== "id-card" && activeSection !== "store" && (
            <div className="text-center py-12 sm:py-20 animate-fade-in">
              <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 sm:mb-6 rounded-xl sm:rounded-2xl bg-primary/20 flex items-center justify-center">
                {(() => {
                  const section = [...dashboardSections, ...advancedFeatures].find(s => s.id === activeSection);
                  const Icon = section?.icon || FileText;
                  return <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />;
                })()}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold mb-2">
                {[...dashboardSections, ...advancedFeatures].find(s => s.id === activeSection)?.label}
              </h3>
              <p className="text-muted-foreground mb-4 sm:mb-6 text-sm sm:text-base px-4">
                This section is coming soon! We're working hard to bring you amazing features.
              </p>
              <Button onClick={() => setActiveSection("overview")} className="text-sm sm:text-base">
                Back to Dashboard
              </Button>
            </div>
          )}
         </main>
       </div>
       
       {/* Profile Completion Dialog */}
       {showProfileCompletion && (
         <ProfileCompletionDialog
           isOpen={showProfileCompletion}
           onComplete={handleCompleteProfile}
           userEmail={currentUser?.email || ''}
           displayName={currentUser?.displayName || ''}
         />
       )}

       {/* Event Registration Dialog */}
       <Dialog open={isEventRegistrationOpen} onOpenChange={setIsEventRegistrationOpen}>
         <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2">
               <Calendar className="h-5 w-5" />
               Register for Events
             </DialogTitle>
             <DialogDescription>
               Browse and register for upcoming events and activities
             </DialogDescription>
           </DialogHeader>
           
           <div className="space-y-4">
             {loadingEvents ? (
               <div className="flex items-center justify-center py-8">
                 <div className="text-center">
                   <Clock className="h-8 w-8 animate-spin mx-auto mb-2" />
                   <p className="text-muted-foreground">Loading events...</p>
                 </div>
               </div>
             ) : availableEvents.length > 0 ? (
               <div className="grid gap-4">
                 {availableEvents.map((event: any, index: number) => (
                   <Card key={event._id || index} className="hover:shadow-md transition-shadow">
                     <CardContent className="p-4">
                       <div className="flex justify-between items-start gap-4">
                         <div className="flex-1">
                           <h4 className="font-semibold text-lg mb-2">{event.title}</h4>
                           <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{event.description}</p>
                           
                           <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                             <div className="flex items-center gap-1">
                               <Calendar className="h-4 w-4" />
                               {event.date ? new Date(event.date).toLocaleDateString() : 'Date TBA'}
                             </div>
                             <div className="flex items-center gap-1">
                               <Clock className="h-4 w-4" />
                               {event.time || 'Time TBA'}
                             </div>
                             <div className="flex items-center gap-1">
                               <MapPin className="h-4 w-4" />
                               {event.location || 'Location TBA'}
                             </div>
                           </div>
                           
                           <div className="flex items-center gap-2">
                             <Badge variant="secondary" className="capitalize">
                               {event.category || 'academic'}
                             </Badge>
                             {event.maxParticipants && (
                               <Badge variant="outline">
                                 {event.currentParticipants || 0}/{event.maxParticipants} spots
                               </Badge>
                             )}
                           </div>
                         </div>
                         
                         <div className="flex flex-col gap-2">
                           <Button
                             onClick={() => handleRegisterForEvent(event)}
                             disabled={!event.registrationLink}
                             className="flex items-center gap-2"
                           >
                             <ExternalLink className="h-4 w-4" />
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
                             View Details
                           </Button>
                         </div>
                       </div>
                     </CardContent>
                   </Card>
                 ))}
               </div>
             ) : (
               <div className="text-center py-8">
                 <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                 <h3 className="text-lg font-semibold mb-2">No upcoming events</h3>
                 <p className="text-muted-foreground mb-4">Check back later for new events and activities</p>
                 <Button
                   variant="outline"
                   onClick={() => {
                     setActiveSection("events");
                     setIsEventRegistrationOpen(false);
                   }}
                 >
                   Visit Events Page
                 </Button>
               </div>
             )}
             
             <div className="flex justify-between items-center pt-4 border-t">
               <Button
                 variant="outline"
                 onClick={() => {
                   setActiveSection("events");
                   setIsEventRegistrationOpen(false);
                 }}
               >
                 View All Events
               </Button>
               <Button
                 variant="outline"
                 onClick={() => setIsEventRegistrationOpen(false)}
               >
                 Close
               </Button>
             </div>
           </div>
         </DialogContent>
       </Dialog>
       
       <FloatingAIChatbot />
       <Toaster richColors position="top-right" />
    </div>
  );
};

export default Dashboard;
