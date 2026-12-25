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
  Presentation, Lightbulb, Code, Camera, Gamepad2, PartyPopper, ExternalLink, MapPin, Coins, Plus, Minus,
  ChevronUp, ChevronDown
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
  const { currentUserRank, currentUserData, loading: leaderboardLoading } = useLeaderboard();

  // Calculate a fallback rank based on activity points if leaderboard rank is not available
  const displayRank = (() => {
    if (leaderboardLoading) return '...';
    if (currentUserRank !== null && currentUserRank !== undefined) return currentUserRank.toString();
    
    // Fallback rank calculation based on activity points
    const userPoints = profile?.activityPoints || 0;
    if (userPoints === 0) return '--';
    if (userPoints >= 500) return '1-5';
    if (userPoints >= 300) return '6-15';
    if (userPoints >= 100) return '16-50';
    return '50+';
  })();

  const displayMessage = (() => {
    if (leaderboardLoading) return 'Loading rank...';
    if (currentUserRank && currentUserRank <= 10) return '🏆 Top 10!';
    if (currentUserRank && currentUserRank > 10) return 'Keep climbing!';
    
    const userPoints = profile?.activityPoints || 0;
    if (userPoints === 0) return 'Start earning points!';
    return 'Estimated range';
  })();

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
      // Handle error silently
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

  // Fetch upcoming events when component mounts and when events change locally
  useEffect(() => {
    fetchUpcomingEvents();
    const handleEventsUpdated = () => fetchUpcomingEvents();
    window.addEventListener('sruaiml:events-updated', handleEventsUpdated);
    return () => window.removeEventListener('sruaiml:events-updated', handleEventsUpdated);
  }, []);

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
      {/* Professional Floating Particles Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5"></div>
        <FloatingParticles />
      </div>
      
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
        
        <aside className={`fixed top-0 left-0 z-50 w-80 sm:w-72 bg-card/98 backdrop-blur-xl border-r border-border transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 h-screen overflow-hidden ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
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
          
          <div 
            id="mobile-sidebar-scroll" 
            className="flex-1 overflow-y-auto overscroll-contain relative" 
            style={{ height: 'calc(100vh - 72px)' }}
            onScroll={(e) => {
              const element = e.target as HTMLElement;
              const scrollProgress = (element.scrollTop / (element.scrollHeight - element.clientHeight)) * 100;
              const progressIndicator = document.getElementById('scroll-progress');
              if (progressIndicator) {
                progressIndicator.style.height = `${scrollProgress}%`;
              }
            }}
          >
            {/* Scroll Progress Indicator */}
            <div className="absolute top-0 right-0 w-1 h-full bg-gray-200/30 lg:hidden z-10">
              <div 
                id="scroll-progress"
                className="w-full bg-gradient-to-b from-blue-500 to-purple-600 transition-all duration-200 rounded-full"
                style={{ height: '0%' }}
              ></div>
            </div>
            
            <div className="p-4 lg:p-6 lg:pt-6 pt-0 pb-24">
              <SidebarNav
                activeSection={activeSection}
                setActiveSection={handleSectionSelect}
                handleSignOut={handleMobileSignOut}
                profile={profile}
              />
            </div>
            
            {/* Mobile Scroll Buttons - Only show when sidebar is open */}
            {isSidebarOpen && (
              <div className="fixed bottom-6 right-6 lg:hidden flex flex-col gap-3 z-60">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-14 w-14 rounded-full bg-white/95 backdrop-blur-md border-2 border-blue-200/60 shadow-xl hover:shadow-2xl hover:bg-blue-50 transition-all duration-300 hover:scale-110 active:scale-95"
                  onClick={() => {
                    const scrollElement = document.getElementById('mobile-sidebar-scroll');
                    if (scrollElement) {
                      scrollElement.scrollBy({ top: -300, behavior: 'smooth' });
                    }
                  }}
                >
                  <ChevronUp className="h-6 w-6 text-blue-600" />
                  <span className="sr-only">Scroll Up</span>
                </Button>
                
                <Button
                  variant="outline"
                  size="icon"
                  className="h-14 w-14 rounded-full bg-white/95 backdrop-blur-md border-2 border-blue-200/60 shadow-xl hover:shadow-2xl hover:bg-blue-50 transition-all duration-300 hover:scale-110 active:scale-95"
                  onClick={() => {
                    const scrollElement = document.getElementById('mobile-sidebar-scroll');
                    if (scrollElement) {
                      scrollElement.scrollBy({ top: 300, behavior: 'smooth' });
                    }
                  }}
                >
                  <ChevronDown className="h-6 w-6 text-blue-600" />
                  <span className="sr-only">Scroll Down</span>
                </Button>
                
                {/* Quick Jump to Bottom Button */}
                <div className="border-t border-blue-200/40 pt-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95"
                    onClick={() => {
                      const scrollElement = document.getElementById('mobile-sidebar-scroll');
                      if (scrollElement) {
                        scrollElement.scrollTo({ top: scrollElement.scrollHeight, behavior: 'smooth' });
                      }
                    }}
                  >
                    <LogOut className="h-5 w-5" />
                    <span className="sr-only">Jump to Sign Out</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Premium Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 lg:p-12 min-h-screen overflow-x-hidden overflow-y-auto relative">
          {/* Subtle Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-transparent to-white/30 pointer-events-none"></div>
          
          <div className="relative z-10">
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

          {activeSection === "overview" && (
            <div className="space-y-4 sm:space-y-6 lg:space-y-8 animate-fade-in">
              {/* Premium Admin Access Banner */}
              {profile?.role === 'admin' && (
                <div className="relative overflow-hidden bg-gradient-to-r from-red-600 via-pink-600 to-purple-700 rounded-3xl shadow-2xl border border-red-200/20">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent"></div>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/10 to-transparent rounded-bl-3xl"></div>
                  
                  <div className="relative p-6 lg:p-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-xl">
                            <Shield className="h-8 w-8 text-white" />
                          </div>
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                            <span className="text-xs font-bold text-red-600">!</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-xl lg:text-2xl font-bold text-white tracking-tight">
                            Administrator Access
                          </h3>
                          <p className="text-white/90 text-sm lg:text-base font-medium">
                            You have full administrative privileges and system control
                          </p>
                          <div className="flex items-center gap-3">
                            <div className="px-3 py-1 bg-white/20 rounded-full text-xs font-semibold text-white">
                              ADMIN PANEL
                            </div>
                            <div className="px-3 py-1 bg-white/20 rounded-full text-xs font-semibold text-white">
                              USER MANAGEMENT
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <Button 
                          onClick={() => setActiveSection("admin")}
                          className="bg-white/20 hover:bg-white/30 text-white border border-white/30 hover:border-white/50 backdrop-blur-sm font-semibold shadow-xl"
                        >
                          <Shield className="h-4 w-4 mr-2" />
                          Open Admin Panel
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Premium Professional Welcome Section */}
              <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 rounded-3xl shadow-2xl">
                {/* Animated Background Pattern */}
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10"></div>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:20px_20px]"></div>
                </div>
                
                <div className="relative p-8 lg:p-12">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
                    {/* Welcome Content */}
                    <div className="flex-1 space-y-4">
                      <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-3"></div>
                        <span className="text-sm font-medium text-white/90">Dashboard Active</span>
                      </div>
                      
                      <div className="space-y-2">
                        <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold text-white tracking-tight">
                          Welcome back,{' '}
                          <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                            {profile?.fullName?.split(' ')[0] || 'Student'}
                          </span>
                          <span className="inline-block ml-2 animate-bounce">👋</span>
                        </h1>
                        <p className="text-lg text-white/80 font-medium max-w-2xl">
                          Ready to explore your learning journey and track your progress
                        </p>
                      </div>
                      
                      {/* Quick Stats Bar */}
                      <div className="flex flex-wrap gap-6 pt-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                            <Trophy className="h-4 w-4 text-blue-400" />
                          </div>
                          <div>
                            <p className="text-sm text-white/60">Current Rank</p>
                            <p className="font-bold text-white">#{displayRank}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                            <Coins className="h-4 w-4 text-emerald-400" />
                          </div>
                          <div>
                            <p className="text-sm text-white/60">Total Points</p>
                            <p className="font-bold text-white">{profile?.activityPoints?.toLocaleString() || '0'}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Date & Time Card */}
                    <div className="lg:ml-8">
                      <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:bg-white/15 transition-all duration-300">
                        <div className="text-center space-y-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                            <Calendar className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <p className="text-xs text-white/60 uppercase tracking-wider font-semibold">Today</p>
                            <p className="text-xl font-bold text-white">{format(new Date(), "MMM d")}</p>
                            <p className="text-sm text-white/80">{format(new Date(), "EEEE")}</p>
                          </div>
                          <div className="pt-2 border-t border-white/20">
                            <p className="text-xs text-white/60">{format(new Date(), "HH:mm")}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Premium Executive Stats Dashboard */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                {/* Enhanced Projects Card */}
                <Card className="group relative overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-700 transform hover:-translate-y-3 hover:scale-105 border-0 bg-white/95 backdrop-blur-sm">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-blue-600/10 to-indigo-600/15 group-hover:from-blue-500/15 group-hover:to-indigo-600/25 transition-all duration-700"></div>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-500/10 to-transparent rounded-bl-3xl"></div>
                  <CardContent className="relative p-8">
                    <div className="flex flex-col items-center text-center space-y-5">
                      <div className="relative">
                        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                          <Briefcase className="h-8 w-8 text-white" />
                        </div>
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-white">0</span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-4xl font-black text-slate-900 tracking-tight">0</h3>
                        <h4 className="text-base font-bold text-blue-700 tracking-wide">ACTIVE PROJECTS</h4>
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-8 h-1 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"></div>
                        </div>
                        <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider">Ready to innovate</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Enhanced Events Card */}
                <Card
                  className="group relative overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-700 transform hover:-translate-y-3 hover:scale-105 border-0 bg-white/95 backdrop-blur-sm cursor-pointer"
                  onClick={() => setActiveSection("events")}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-purple-600/10 to-pink-600/15 group-hover:from-purple-500/15 group-hover:to-pink-600/25 transition-all duration-700"></div>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-500/10 to-transparent rounded-bl-3xl"></div>
                  <CardContent className="relative p-8">
                    <div className="flex flex-col items-center text-center space-y-5">
                      <div className="relative">
                        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                          <Calendar className="h-8 w-8 text-white" />
                        </div>
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center animate-pulse">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-4xl font-black text-slate-900 tracking-tight">
                          {upcomingEvents.filter((e: any) => new Date(e.startDate || e.date).toDateString() === new Date().toDateString()).length}
                        </h3>
                        <h4 className="text-base font-bold text-purple-700 tracking-wide">EVENTS TODAY</h4>
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-8 h-1 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full"></div>
                        </div>
                        <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider">Stay connected</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Enhanced Leaderboard Card */}
                <Card 
                  className="group relative overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-700 transform hover:-translate-y-3 hover:scale-105 border-0 bg-white/95 backdrop-blur-sm cursor-pointer"
                  onClick={() => setActiveSection("leaderboard")}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 via-orange-500/10 to-red-500/15 group-hover:from-yellow-500/15 group-hover:to-red-500/25 transition-all duration-700"></div>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-bl-3xl"></div>
                  <CardContent className="relative p-8">
                    <div className="flex flex-col items-center text-center space-y-5">
                      <div className="relative">
                        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                          <Trophy className="h-8 w-8 text-white" />
                        </div>
                        {currentUserRank && currentUserRank <= 10 && (
                          <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                            <span className="text-xs font-bold text-white">🏆</span>
                          </div>
                        )}
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-4xl font-black text-slate-900 tracking-tight">#{displayRank}</h3>
                        <h4 className="text-base font-bold text-yellow-700 tracking-wide">YOUR RANK</h4>
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-8 h-1 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full"></div>
                        </div>
                        <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider">{displayMessage}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Enhanced Activity Points Card */}
                <Card className="group relative overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-700 transform hover:-translate-y-3 hover:scale-105 border-0 bg-white/95 backdrop-blur-sm">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-teal-500/10 to-green-600/15 group-hover:from-emerald-500/15 group-hover:to-green-600/25 transition-all duration-700"></div>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-bl-3xl"></div>
                  <CardContent className="relative p-8">
                    <div className="flex flex-col items-center text-center space-y-5">
                      <div className="relative">
                        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                          <Zap className="h-8 w-8 text-white" />
                        </div>
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full flex items-center justify-center animate-pulse">
                          <Coins className="h-3 w-3 text-white" />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-4xl font-black text-slate-900 tracking-tight">{profile?.activityPoints?.toLocaleString() || '0'}</h3>
                        <h4 className="text-base font-bold text-emerald-700 tracking-wide">ACTIVITY POINTS</h4>
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-8 h-1 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"></div>
                        </div>
                        <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider">
                          {(profile?.activityPoints || 0) < 50 ? 'Building momentum' : 'Excellent progress'}
                        </p>
                        {/* Enhanced Progress Indicator */}
                        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mt-4">
                          <div 
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-1000 ease-out shadow-lg"
                            style={{ width: `${Math.min(((profile?.activityPoints || 0) / 200) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:gap-8">
                <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-yellow-50/30">
                  <CardHeader className="pb-4 border-b border-yellow-200/50">
                    <CardTitle className="flex items-center text-lg font-bold">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mr-3 shadow-lg">
                        <Coins className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <span className="text-slate-800">Activity Coins</span>
                        <p className="text-xs text-muted-foreground font-normal mt-1">Recent transactions & earnings</p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    {activityHistory && activityHistory.length > 0 ? (
                      <div className="space-y-4">
                        {activityHistory.slice(0, 3).map((activity, index) => {
                          const isPositive = activity.type === 'earned' || activity.type === 'bonus';
                          const iconColor = isPositive ? 'text-emerald-600' : 'text-red-500';
                          const bgColor = isPositive ? 'bg-gradient-to-br from-emerald-500/20 to-green-500/10' : 'bg-gradient-to-br from-red-500/20 to-pink-500/10';
                          const textColor = isPositive ? 'text-emerald-600' : 'text-red-500';
                          const borderColor = isPositive ? 'border-emerald-200' : 'border-red-200';
                          const sign = isPositive ? '+' : '-';
                          
                          return (
                            <div key={activity.id || index} className={`flex items-center space-x-4 p-4 rounded-2xl ${bgColor} border ${borderColor} hover:scale-[1.02] transition-all duration-200`}>
                              <div className={`w-12 h-12 rounded-2xl ${isPositive ? 'bg-emerald-500' : 'bg-red-500'} flex items-center justify-center shadow-lg`}>
                                {isPositive ? (
                                  <Plus className="h-5 w-5 text-white" />
                                ) : (
                                  <Minus className="h-5 w-5 text-white" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-slate-800 truncate">{activity.reason}</p>
                                <p className="text-xs text-slate-600 mt-1">
                                  {activity.createdAt ? new Date(activity.createdAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  }) : 'Recent transaction'}
                                </p>
                              </div>
                              <div className={`${textColor} font-bold text-lg flex items-center gap-1`}>
                                {sign}{activity.points}
                                <Coins className="h-4 w-4" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center">
                          <Coins className="h-10 w-10 text-yellow-600" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-2">No transactions yet</h3>
                        <p className="text-sm text-slate-600 mb-4">Start participating in activities to earn coins!</p>
                        <div className="inline-flex items-center px-4 py-2 rounded-xl bg-yellow-100 text-yellow-700 text-sm font-medium">
                          <Zap className="h-4 w-4 mr-2" />
                          Get active and earn rewards
                        </div>
                      </div>
                    )}
                    
                    {activityHistory && activityHistory.length > 3 && (
                      <div className="pt-6 border-t border-yellow-200/50 mt-6">
                        <Button
                          variant="outline"
                          className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 hover:from-yellow-600 hover:to-orange-600 font-semibold"
                          onClick={() => setActiveSection("points")}
                        >
                          <Trophy className="h-4 w-4 mr-2" />
                          View All Transactions
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                <Card className="lg:col-span-2 shadow-xl hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-blue-50/30">
                  <CardHeader className="pb-4 border-b border-blue-200/50">
                    <CardTitle className="flex items-center text-lg font-bold">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mr-3 shadow-lg">
                        <Calendar className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <span className="text-slate-800">Upcoming Events</span>
                        <p className="text-xs text-muted-foreground font-normal mt-1">Don't miss out on exciting activities</p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    {loadingUpcomingEvents ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-3xl bg-blue-500/20 flex items-center justify-center">
                          <Clock className="h-8 w-8 animate-spin text-blue-600" />
                        </div>
                        <p className="text-slate-600 font-medium">Loading exciting events...</p>
                      </div>
                    ) : upcomingEvents.length > 0 ? (
                      <div className="space-y-4">
                        {upcomingEvents.map((event: any, index: number) => (
                          <div key={event._id || index} className="group p-4 rounded-2xl bg-gradient-to-br from-blue-500/5 to-purple-500/5 border border-blue-200/50 hover:border-blue-300 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4 flex-1 min-w-0">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-all duration-300">
                                  <Calendar className="h-6 w-6 text-white" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-bold text-slate-800 text-base truncate">{event.title}</h4>
                                  <p className="text-sm text-slate-600 truncate mt-1">{event.description}</p>
                                  <div className="flex items-center gap-4 mt-2">
                                    <div className="flex items-center gap-1 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-lg">
                                      <Clock className="h-3 w-3" />
                                      {event.time || 'Time TBA'}
                                    </div>
                                    {event.location && (
                                      <div className="flex items-center gap-1 text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded-lg">
                                        <MapPin className="h-3 w-3" />
                                        {event.location}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0 ml-4">
                                <div className="bg-white rounded-xl p-3 shadow-lg border border-blue-200/50">
                                  <p className="text-sm font-bold text-slate-800">
                                    {event.date ? new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'TBA'}
                                  </p>
                                  <p className="text-xs text-blue-600 font-medium">
                                    {event.date ? new Date(event.date).toLocaleDateString('en-US', { weekday: 'short' }) : 'Date TBA'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                          <Calendar className="h-10 w-10 text-blue-600" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-2">No events scheduled</h3>
                        <p className="text-sm text-slate-600 mb-6">Check back later for exciting upcoming events and activities</p>
                        {profile?.role === 'admin' && (
                          <Button
                            variant="outline"
                            onClick={() => setActiveSection("admin")}
                            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 hover:from-blue-600 hover:to-purple-700 font-semibold"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Create New Event
                          </Button>
                        )}
                        <div className="mt-4 inline-flex items-center px-4 py-2 rounded-xl bg-blue-100 text-blue-700 text-sm font-medium">
                          <Bell className="h-4 w-4 mr-2" />
                          Stay tuned for announcements
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="shadow-xl hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-orange-50/30">
                  <CardHeader className="pb-4 border-b border-orange-200/50">
                    <CardTitle className="flex items-center text-lg font-bold">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center mr-3 shadow-lg">
                        <Bell className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <span className="text-slate-800">Notifications</span>
                        <p className="text-xs text-muted-foreground font-normal mt-1">Stay updated with latest news</p>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="group p-4 rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-200/50 hover:border-blue-300 hover:shadow-lg transition-all duration-300">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg flex-shrink-0">
                            <Lightbulb className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-sm font-bold text-blue-700 mb-1">New AI Project Approved! 🎉</h4>
                            <p className="text-xs text-slate-600">Your machine learning research proposal has been accepted for the upcoming semester</p>
                            <div className="flex items-center gap-2 mt-2">
                              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                              <span className="text-xs text-blue-600 font-medium">Just now</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="group p-4 rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-200/50 hover:border-purple-300 hover:shadow-lg transition-all duration-300">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg flex-shrink-0">
                            <Code className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-sm font-bold text-purple-700 mb-1">Workshop Reminder 📚</h4>
                            <p className="text-xs text-slate-600">Deep Learning fundamentals session starts tomorrow at 2 PM in Lab 301</p>
                            <div className="flex items-center gap-2 mt-2">
                              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                              <span className="text-xs text-purple-600 font-medium">2 hours ago</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="group p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-200/50 hover:border-emerald-300 hover:shadow-lg transition-all duration-300">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg flex-shrink-0">
                            <Users className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-sm font-bold text-emerald-700 mb-1">Club Invitation 🚀</h4>
                            <p className="text-xs text-slate-600">You're invited to join our AI Research Team. Exciting projects await!</p>
                            <div className="flex items-center gap-2 mt-2">
                              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                              <span className="text-xs text-emerald-600 font-medium">1 day ago</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="pt-6 border-t border-orange-200/50 mt-6">
                      <Button
                        variant="outline"
                        className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 hover:from-orange-600 hover:to-red-600 font-semibold"
                        onClick={() => {/* Add navigation to notifications page */}}
                      >
                        <Bell className="h-4 w-4 mr-2" />
                        View All Notifications
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {!["overview", "profile", "points", "orders", "leaderboard", "events", "id-card", "store", "admin", "ai"].includes(activeSection) && (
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
          </div>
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
