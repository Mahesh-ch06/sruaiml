import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, Mail, Phone, MapPin, Calendar, Edit, TrendingUp, Plus, Minus, Award, Users, Calendar as CalendarIcon, RefreshCw, GraduationCap, Star, Trophy, Target, BarChart3, Coins, Sparkles, Activity, Clock, Medal } from "lucide-react";
import { useUserProfileDB, useActivityPointsDB, useInitializeSampleData } from "@/hooks/useDatabaseHooks";
import { useAuth } from "@/hooks/useFirebaseAuth";
import { toast } from "sonner";

export const NewProfilePage = () => {
  const { currentUser: user } = useAuth();
  const userId = user?.email?.split('@')[0] || 'default-user-id';
  
  // MongoDB Integration Hooks
  const { profile, loading: profileLoading, error: profileError, refetch: refetchProfile } = useUserProfileDB(userId);
  const { activities, stats, loading: activitiesLoading, error: activitiesError, refetch: refetchActivities } = useActivityPointsDB(userId);
  const { initializeSampleData } = useInitializeSampleData();

  // Local loading state for initialization
  const [initLoading, setInitLoading] = useState(false);

  // Initialize sample data if profile doesn't exist
  const handleInitializeSampleData = async () => {
    try {
      setInitLoading(true);
      const success = await initializeSampleData(userId);
      if (success) {
        toast.success('Sample data initialized successfully!');
        refetchProfile();
        refetchActivities();
      }
    } catch (error) {
      toast.error('Failed to initialize sample data');
    } finally {
      setInitLoading(false);
    }
  };

  // Loading state
  if (profileLoading || activitiesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="flex items-center justify-center py-20">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 opacity-20 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  // Error state or no profile
  if (profileError || !profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                My Profile
              </h2>
              <p className="text-slate-600 mt-2">Your personal dashboard and activity center</p>
            </div>
            <Button 
              onClick={handleInitializeSampleData} 
              disabled={initLoading}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {initLoading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
              Initialize Sample Data
            </Button>
          </div>
          
          <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-xl">
            <CardContent className="pt-6">
              <div className="text-center py-16">
                <div className="relative inline-block">
                  <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
                    <User className="h-12 w-12 text-blue-600" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-white" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-3">Welcome to Your Profile</h3>
                <p className="text-slate-600 mb-6 max-w-md mx-auto">
                  {profileError || 'Your profile data is not available. Initialize sample data to get started with your personalized experience.'}
                </p>
                <Button 
                  onClick={handleInitializeSampleData} 
                  disabled={initLoading}
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {initLoading ? <RefreshCw className="h-5 w-5 mr-2 animate-spin" /> : <Plus className="h-5 w-5 mr-2" />}
                  Initialize Sample Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const totalPoints = profile.activityPoints || 0;
  const earnedPoints = stats?.earned?.totalPoints || 0;
  const spentPoints = stats?.spent?.totalPoints || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h2 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
              My Profile
            </h2>
            <p className="text-slate-600 text-lg">Your personal dashboard and activity center</p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Button 
              variant="outline" 
              onClick={() => { refetchProfile(); refetchActivities(); }}
              className="border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-300"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Data
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300">
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>

        {/* Professional Profile Hero Card */}
        <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-xl overflow-hidden">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20"></div>
            <CardContent className="relative p-8 text-white">
              <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
                <div className="relative">
                  <Avatar className="h-32 w-32 border-4 border-white/20 shadow-xl">
                    <AvatarImage src={profile.profilePictureUrl} />
                    <AvatarFallback className="text-3xl bg-gradient-to-br from-white/20 to-white/10 text-white border-0">
                      {profile.fullName?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full border-4 border-white flex items-center justify-center">
                    <Star className="h-5 w-5 text-white" />
                  </div>
                </div>
                
                <div className="flex-1 text-center lg:text-left">
                  <h3 className="text-3xl font-bold mb-2">{profile.fullName || 'Unknown User'}</h3>
                  <p className="text-white/90 text-lg mb-4">{profile.hallTicket || 'No Hall Ticket'}</p>
                  <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-6">
                    <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 transition-all duration-300">
                      <GraduationCap className="h-3 w-3 mr-1" />
                      {profile.department || 'Department'}
                    </Badge>
                    <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 transition-all duration-300">
                      <Calendar className="h-3 w-3 mr-1" />
                      Year {profile.year || 'N/A'}
                    </Badge>
                    <Badge className="bg-gradient-to-r from-yellow-400 to-orange-400 text-black border-0 hover:from-yellow-500 hover:to-orange-500 transition-all duration-300">
                      <Trophy className="h-3 w-3 mr-1" />
                      Rank #{profile.rank || 'N/A'}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                      <div className="flex items-center gap-3">
                        <Coins className="h-8 w-8 text-yellow-300" />
                        <div>
                          <p className="text-2xl font-bold">{totalPoints.toLocaleString()}</p>
                          <p className="text-white/80 text-sm">Activity Points</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                      <div className="flex items-center gap-3">
                        <Users className="h-8 w-8 text-blue-300" />
                        <div>
                          <p className="text-2xl font-bold">{profile.clubsJoined?.length || 0}</p>
                          <p className="text-white/80 text-sm">Clubs Joined</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                      <div className="flex items-center gap-3">
                        <CalendarIcon className="h-8 w-8 text-green-300" />
                        <div>
                          <p className="text-2xl font-bold">{profile.eventsAttended?.length || 0}</p>
                          <p className="text-white/80 text-sm">Events Attended</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </div>
        </Card>

        {/* Enhanced Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 h-14 bg-white/80 backdrop-blur-xl border-0 shadow-lg rounded-xl">
            <TabsTrigger 
              value="overview" 
              className="text-base font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white rounded-lg transition-all duration-300"
            >
              <User className="h-4 w-4 mr-2" />
              Profile Overview
            </TabsTrigger>
            <TabsTrigger 
              value="activity" 
              className="text-base font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white rounded-lg transition-all duration-300"
            >
              <Activity className="h-4 w-4 mr-2" />
              Activity Points
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Personal Information Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-xl">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3 text-xl text-slate-800">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                      <User className="h-5 w-5 text-white" />
                    </div>
                    Personal Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-center space-x-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                      <Mail className="h-5 w-5 text-blue-600 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-700">Email Address</p>
                        <p className="text-sm text-slate-600 truncate">{profile.email || 'Not provided'}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
                      <Phone className="h-5 w-5 text-green-600 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-700">Phone Number</p>
                        <p className="text-sm text-slate-600">{profile.phone || 'Not provided'}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
                      <Calendar className="h-5 w-5 text-purple-600 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-700">Academic Year</p>
                        <p className="text-sm text-slate-600">{profile.year || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-xl">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3 text-xl text-slate-800">
                    <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
                      <GraduationCap className="h-5 w-5 text-white" />
                    </div>
                    Academic Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-center space-x-4 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                      <Target className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-700">Department</p>
                        <p className="text-sm text-slate-600">{profile.department || 'Not provided'}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-100">
                      <BarChart3 className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-700">CGPA</p>
                        <p className="text-sm text-slate-600">{profile.cgpa ? `${profile.cgpa} / 10.0` : 'Not provided'}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
                      <Clock className="h-5 w-5 text-blue-600 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-700">Current Semester</p>
                        <p className="text-sm text-slate-600">{profile.semester || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Achievement Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">Total Points</p>
                      <p className="text-3xl font-bold">{totalPoints.toLocaleString()}</p>
                    </div>
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                      <Coins className="h-8 w-8 text-yellow-300" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    <span className="text-sm">Activity Score</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-emerald-100 text-sm font-medium">Clubs Joined</p>
                      <p className="text-3xl font-bold">{profile.clubsJoined?.length || 0}</p>
                    </div>
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                      <Users className="h-8 w-8 text-emerald-200" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <Star className="h-4 w-4 mr-1" />
                    <span className="text-sm">Community</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-xl bg-gradient-to-br from-orange-500 to-red-600 text-white overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm font-medium">Events Attended</p>
                      <p className="text-3xl font-bold">{profile.eventsAttended?.length || 0}</p>
                    </div>
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                      <CalendarIcon className="h-8 w-8 text-orange-200" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    <Activity className="h-4 w-4 mr-1" />
                    <span className="text-sm">Participation</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            {/* Enhanced Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <TrendingUp className="h-6 w-6" />
                    </div>
                    <Badge className="bg-white/20 text-white border-white/30">Total</Badge>
                  </div>
                  <p className="text-3xl font-bold mb-1">{totalPoints.toLocaleString()}</p>
                  <p className="text-blue-100 text-sm">Total Activity Points</p>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-xl bg-gradient-to-br from-green-600 to-emerald-700 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Plus className="h-6 w-6" />
                    </div>
                    <Badge className="bg-white/20 text-white border-white/30">Earned</Badge>
                  </div>
                  <p className="text-3xl font-bold mb-1 text-green-100">+{earnedPoints.toLocaleString()}</p>
                  <p className="text-green-100 text-sm">Points Earned</p>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-xl bg-gradient-to-br from-orange-600 to-red-700 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Award className="h-6 w-6" />
                    </div>
                    <Badge className="bg-white/20 text-white border-white/30">Rank</Badge>
                  </div>
                  <p className="text-3xl font-bold mb-1">#{profile.rank || 'N/A'}</p>
                  <p className="text-orange-100 text-sm">Current Ranking</p>
                </CardContent>
              </Card>
            </div>

            {/* Activity History */}
            <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-xl">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl text-slate-800">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                    <CalendarIcon className="h-5 w-5 text-white" />
                  </div>
                  Activity Points History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activitiesError ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <RefreshCw className="h-8 w-8 text-red-600" />
                    </div>
                    <p className="text-slate-600 mb-4">Error loading activities: {activitiesError}</p>
                    <Button 
                      onClick={() => refetchActivities()} 
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Retry Loading
                    </Button>
                  </div>
                ) : activities.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CalendarIcon className="h-10 w-10 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2 text-slate-800">No Activity History</h3>
                    <p className="text-slate-600">Your activity points history will appear here as you participate in events and activities.</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-4">
                      {activities.map((activity: any) => (
                        <div
                          key={activity._id}
                          className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl border border-slate-200 hover:shadow-lg transition-all duration-300"
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`p-3 rounded-xl shadow-lg ${
                              activity.type === 'earned' 
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                                : 'bg-gradient-to-r from-red-500 to-pink-500'
                            }`}>
                              {activity.type === 'earned' ? (
                                <Plus className="h-5 w-5 text-white" />
                              ) : (
                                <Minus className="h-5 w-5 text-white" />
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800">{activity.activity}</p>
                              <div className="flex items-center space-x-3 text-sm text-slate-600 mt-1">
                                <span className="flex items-center">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {new Date(activity.createdAt).toLocaleDateString()}
                                </span>
                                <Badge variant="outline" className="text-xs bg-white">
                                  {activity.category}
                                </Badge>
                              </div>
                              {activity.description && (
                                <p className="text-sm text-slate-500 mt-1">{activity.description}</p>
                              )}
                            </div>
                          </div>
                          <div className={`text-xl font-bold ${
                            activity.type === 'earned' 
                              ? 'text-green-600' 
                              : 'text-red-600'
                          }`}>
                            {activity.type === 'earned' ? '+' : '-'}{activity.points}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};