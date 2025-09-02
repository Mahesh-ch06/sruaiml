import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, Mail, Phone, MapPin, Calendar, Edit, TrendingUp, Plus, Minus, Award, Users, Calendar as CalendarIcon, RefreshCw } from "lucide-react";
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
      <div className="space-y-6">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  // Error state or no profile
  if (profileError || !profile) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold">My Profile</h2>
          <Button onClick={handleInitializeSampleData} disabled={initLoading}>
            {initLoading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
            Initialize Sample Data
          </Button>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-10">
              <User className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No Profile Found</h3>
              <p className="text-muted-foreground mb-4">
                {profileError || 'Your profile data is not available. Initialize sample data to get started.'}
              </p>
              <Button onClick={handleInitializeSampleData} disabled={initLoading}>
                {initLoading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                Initialize Sample Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalPoints = profile.activityPoints || 0;
  const earnedPoints = stats?.earned?.totalPoints || 0;
  const spentPoints = stats?.spent?.totalPoints || 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-0">
        <h2 className="text-2xl sm:text-3xl font-bold">My Profile</h2>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2">
          <Button 
            variant="outline" 
            onClick={() => { refetchProfile(); refetchActivities(); }}
            className="h-9 text-sm px-3"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button className="h-9 text-sm px-3">
            <Edit className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-2 h-10">
          <TabsTrigger value="overview" className="text-sm">Profile Overview</TabsTrigger>
          <TabsTrigger value="activity" className="text-sm">Activity Points</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="lg:col-span-1">
              <CardContent className="pt-4 sm:pt-6">
                <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
                  <Avatar className="h-20 w-20 sm:h-24 sm:w-24">
                    <AvatarImage src={profile.profilePictureUrl} />
                    <AvatarFallback className="text-base sm:text-lg bg-primary text-primary-foreground">
                      {profile.fullName?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold">{profile.fullName || 'Unknown User'}</h3>
                    <p className="text-sm text-muted-foreground">{profile.hallTicket || 'No Hall Ticket'}</p>
                    <Badge variant="secondary" className="mt-2 text-xs">{profile.department || 'No Department'}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-lg sm:text-xl">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="flex items-center space-x-3">
                    <User className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">Full Name</p>
                      <p className="text-sm text-muted-foreground truncate">{profile.fullName || 'Not provided'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">Email</p>
                      <p className="text-sm text-muted-foreground truncate">{profile.email || 'Not provided'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <p className="text-sm text-muted-foreground">{profile.phone || 'Not provided'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Year</p>
                      <p className="text-sm text-muted-foreground">{profile.year || 'Not provided'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Academic Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-medium">Department</p>
                  <p className="text-sm text-muted-foreground">{profile.department || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">CGPA</p>
                  <p className="text-sm text-muted-foreground">{profile.cgpa ? `${profile.cgpa} / 10.0` : 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Semester</p>
                  <p className="text-sm text-muted-foreground">{profile.semester || 'Not provided'}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Activity Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-medium">Activity Points</p>
                  <p className="text-sm text-muted-foreground">{totalPoints.toLocaleString()} points</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Clubs Joined</p>
                  <p className="text-sm text-muted-foreground">{profile.clubsJoined?.length || 0} clubs</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Events Attended</p>
                  <p className="text-sm text-muted-foreground">{profile.eventsAttended?.length || 0} events</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{totalPoints.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Points</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                    <Plus className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">+{earnedPoints.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Points Earned</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                    <Award className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">#{profile.rank || 'N/A'}</p>
                    <p className="text-sm text-muted-foreground">Rank</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CalendarIcon className="h-5 w-5" />
                <span>Activity Points History</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activitiesError ? (
                <div className="text-center py-6">
                  <p className="text-muted-foreground">Error loading activities: {activitiesError}</p>
                  <Button onClick={() => refetchActivities()} className="mt-2">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Retry
                  </Button>
                </div>
              ) : activities.length === 0 ? (
                <div className="text-center py-10">
                  <CalendarIcon className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">No Activity History</h3>
                  <p className="text-muted-foreground">Your activity points history will appear here.</p>
                </div>
              ) : (
                <ScrollArea className="h-[400px] pr-4">
                  <div className="space-y-4">
                    {activities.map((activity: any) => (
                      <div
                        key={activity._id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`p-2 rounded-lg ${
                            activity.type === 'earned' 
                              ? 'bg-green-100 dark:bg-green-900/20' 
                              : 'bg-red-100 dark:bg-red-900/20'
                          }`}>
                            {activity.type === 'earned' ? (
                              <Plus className="h-4 w-4 text-green-600 dark:text-green-400" />
                            ) : (
                              <Minus className="h-4 w-4 text-red-600 dark:text-red-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{activity.activity}</p>
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                              <span>{new Date(activity.createdAt).toLocaleDateString()}</span>
                              <span>•</span>
                              <Badge variant="outline" className="text-xs">
                                {activity.category}
                              </Badge>
                            </div>
                            {activity.description && (
                              <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                            )}
                          </div>
                        </div>
                        <div className={`text-lg font-semibold ${
                          activity.type === 'earned' 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-red-600 dark:text-red-400'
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
  );
};