import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { 
  User, Mail, Phone, MapPin, Calendar, Edit, TrendingUp, 
  Plus, Minus, Award, Users, Calendar as CalendarIcon, 
  RefreshCw, Clock, Gift, ShoppingBag, CheckCircle, 
  Star, Zap, Trophy, Target, BookOpen, Gamepad2,
  Timer, Lock, Sparkles, Shield
} from "lucide-react";
import { useEnhancedUserProfile } from "@/hooks/useEnhancedUserProfile";
import { useAuth } from "@/hooks/useFirebaseAuth";
import { EditProfileDialog } from "./EditProfileDialog";
import { formatDistanceToNow } from "date-fns";

// Helper function to format department names
const formatDepartmentName = (department: string) => {
  const departmentMap: { [key: string]: string } = {
    'computer-science': 'Computer Science',
    'information-technology': 'Information Technology',
    'electronics': 'Electronics & Communication',
    'mechanical': 'Mechanical Engineering',
    'civil': 'Civil Engineering',
    'electrical': 'Electrical Engineering',
    'chemical': 'Chemical Engineering',
    'other': 'Other'
  };
  
  return departmentMap[department] || department;
};

export const NewProfilePage = () => {
  const { currentUser: user } = useAuth();
  const { profile, loading, activityHistory, addActivityPoints, getDailyClaimStatus, updateProfile, refreshProfile } = useEnhancedUserProfile();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [claimingStates, setClaimingStates] = useState<{[key: string]: boolean}>({});
  
  const dailyClaimStatus = getDailyClaimStatus();

  const handleQuickPointsEarn = async (points: number, reason: string, claimType: 'checkIn' | 'profileView' | 'activity' | 'event') => {
    try {      
      // Prevent multiple clicks by checking if already processing this claim type
      if (claimingStates[claimType]) {
        return;
      }

      // Check if user is logged in and profile exists
      if (!user || !profile) {
        toast.error('Please refresh the page and try again');
        return;
      }

      // Check if already claimed (canClaimDaily returns false when already claimed)
      if (!dailyClaimStatus[claimType]) {
        toast.info('You have already claimed this reward today! Come back tomorrow 🌅');
        return;
      }

      // Set claiming state to prevent multiple submissions
      setClaimingStates(prev => ({ ...prev, [claimType]: true }));

      toast.loading('Claiming reward...', { id: 'claim-loading' });
      
      const success = await addActivityPoints(points, reason, 'earned', claimType);

      toast.dismiss('claim-loading');
      
      if (success) {
        toast.success(`🎉 Successfully earned ${points} points for ${reason}!`);
      } else {
        toast.error('Failed to earn points. Please try refreshing the page.');
      }
    } catch (error) {
      toast.dismiss('claim-loading');
      toast.error('An error occurred. Please refresh the page and try again.');
    } finally {
      // Reset claiming state after request completes (success or failure)
      setClaimingStates(prev => ({ ...prev, [claimType]: false }));
    }
  };

  const handleOneTimeReward = async (points: number, reason: string) => {
    try {
      // Prevent multiple clicks by checking if already processing this reward
      if (claimingStates[reason]) {
        return;
      }

      // Check if user is logged in and profile exists
      if (!user || !profile) {
        toast.error('Please refresh the page and try again');
        return;
      }

      // Check if already claimed by looking at activity history
      if (activityHistory.some(activity => activity.reason === reason)) {
        toast.info('You have already claimed this one-time reward! 🏆');
        return;
      }

      // Set claiming state to prevent multiple submissions
      setClaimingStates(prev => ({ ...prev, [reason]: true }));

      toast.loading('Claiming reward...', { id: 'claim-loading' });

      const success = await addActivityPoints(points, reason, 'bonus');

      toast.dismiss('claim-loading');
      
      if (success) {
        toast.success(`🎉 Successfully earned ${points} points for ${reason}!`);
      } else {
        toast.error('Failed to earn points. Please try refreshing the page.');
      }
    } catch (error) {
      toast.dismiss('claim-loading');
      toast.error('An error occurred. Please refresh the page and try again.');
    } finally {
      // Reset claiming state after request completes (success or failure)
      setClaimingStates(prev => ({ ...prev, [reason]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-red-500 mb-4">Please log in to view your profile</p>
        <Button onClick={() => window.location.href = '/login'}>
          Go to Login
        </Button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="p-6">
            <p className="text-center text-muted-foreground">No profile found. Please refresh the page.</p>
            <Button onClick={() => window.location.reload()} className="w-full mt-4">
              Refresh Page
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-500">Active</Badge>;
      case 'inactive':
        return <Badge variant="secondary">Inactive</Badge>;
      case 'banned':
        return <Badge variant="destructive">Banned</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'earned':
        return <Plus className="h-4 w-4 text-green-500" />;
      case 'bonus':
        return <Gift className="h-4 w-4 text-blue-500" />;
      case 'spent':
        return <ShoppingBag className="h-4 w-4 text-orange-500" />;
      case 'penalty':
        return <Minus className="h-4 w-4 text-red-500" />;
      default:
        return <Award className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card className="border-slate-200/90 bg-white shadow-xs rounded-2xl">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <Avatar className="h-20 w-20 border border-slate-200">
              <AvatarImage src={profile.profilePictureUrl} />
              <AvatarFallback className="text-xl font-bold bg-slate-950 text-white">
                {profile.fullName?.split(' ').map((n: string) => n[0]).join('') || 
                 profile.displayName?.split(' ').map((n: string) => n[0]).join('') || 'U'}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                <h3 className="text-2xl font-bold text-slate-950">
                  {profile.fullName || profile.displayName || 'Unknown User'}
                </h3>
                <div className="flex items-center justify-center md:justify-start gap-2">
                  {getStatusBadge(profile.status)}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditDialogOpen(true)}
                    className="h-8 border-slate-200 text-slate-700"
                  >
                    <Edit className="h-3.5 w-3.5 mr-1.5" />
                    Edit Profile
                  </Button>
                </div>
              </div>
              
              <div className="space-y-1 text-sm text-slate-600 mb-4">
                <p className="flex items-center justify-center md:justify-start gap-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  {profile.email}
                </p>
                {profile.hallTicket && (
                  <p className="flex items-center justify-center md:justify-start gap-2 font-mono text-xs">
                    <User className="h-4 w-4 text-slate-400" />
                    Hall Ticket: {profile.hallTicket}
                  </p>
                )}
                {profile.phone && (
                  <p className="flex items-center justify-center md:justify-start gap-2">
                    <Phone className="h-4 w-4 text-slate-400" />
                    {profile.phone}
                  </p>
                )}
                {profile.department && (
                  <p className="flex items-center justify-center md:justify-start gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {formatDepartmentName(profile.department)}{profile.academicYear ? ` • ${profile.academicYear}` : ''}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                <Badge variant="outline" className="flex items-center gap-1 border-slate-200 bg-slate-50 tabular-nums-kpi">
                  <Award className="h-3 w-3 text-blue-600" />
                  {profile.activityPoints.toLocaleString()} Points
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1 border-slate-200 bg-slate-50">
                  <Calendar className="h-3 w-3 text-slate-500" />
                  Joined {new Date(profile.createdAt).toLocaleDateString()}
                </Badge>
                <Badge variant="outline" className="capitalize border-slate-200 bg-slate-50">
                  {profile.role}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-slate-200/90 bg-white shadow-xs rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Points</CardTitle>
            <Award className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-950 tabular-nums-kpi">{profile.activityPoints.toLocaleString()}</div>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified activity points
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 bg-white shadow-xs rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">Activities</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-950 tabular-nums-kpi">{activityHistory.length}</div>
            <p className="text-xs text-slate-500 mt-0.5">
              Logged transactions
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 bg-white shadow-xs rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">Account Status</CardTitle>
            <Users className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-950 capitalize">{profile.status}</div>
            <p className="text-xs text-slate-500 mt-0.5">
              Membership standing
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Quick Rewards & Daily Actions
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Earn points with daily check-ins and special one-time achievements. Daily actions reset every day, while achievement rewards can only be claimed once per account.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                toast.loading('Refreshing data...', { id: 'refresh' });
                await refreshProfile();
                toast.dismiss('refresh');
                toast.success('Data refreshed! 🔄');
              }}
              className="flex items-center gap-2 shrink-0"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button 
              variant={dailyClaimStatus.checkIn ? "default" : "secondary"} 
              onClick={() => {
                if (!user || !profile) {
                  toast.error('Profile not loaded. Please refresh the page.');
                  return;
                }
                handleQuickPointsEarn(10, "Daily check-in", "checkIn");
              }}
              className="h-20 flex flex-col gap-2 relative"
              disabled={!dailyClaimStatus.checkIn || claimingStates.checkIn || !user || !profile}
            >
              {!dailyClaimStatus.checkIn && (
                <div className="absolute top-2 right-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
              )}
              {claimingStates.checkIn && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20 rounded">
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                </div>
              )}
              <CalendarIcon className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">Daily Check-in</div>
                <div className="text-xs text-muted-foreground">
                  {claimingStates.checkIn ? "Claiming..." : 
                   !user || !profile ? "Loading..." :
                   dailyClaimStatus.checkIn ? "+10 pts" : "Claimed ✓"}
                </div>
              </div>
            </Button>

            <Button 
              variant={activityHistory.some(activity => activity.reason === "Welcome bonus - One time reward") ? "secondary" : "default"} 
              onClick={() => {
                if (!user || !profile) {
                  toast.error('Profile not loaded. Please refresh the page.');
                  return;
                }
                handleOneTimeReward(50, "Welcome bonus - One time reward");
              }}
              className="h-20 flex flex-col gap-2 relative"
              disabled={activityHistory.some(activity => activity.reason === "Welcome bonus - One time reward") || !user || !profile}
            >
              {activityHistory.some(activity => activity.reason === "Welcome bonus - One time reward") && (
                <div className="absolute top-2 right-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
              )}
              <User className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">Welcome Bonus</div>
                <div className="text-xs text-muted-foreground">
                  {!activityHistory.some(activity => activity.reason === "Welcome bonus - One time reward") ? "+50 pts" : "Claimed ✓"}
                </div>
              </div>
            </Button>

            <Button 
              variant={activityHistory.some(activity => activity.reason === "LinkedIn connection bonus - One time reward") ? "secondary" : "default"} 
              onClick={() => {
                if (!user || !profile) {
                  toast.error('Profile not loaded. Please refresh the page.');
                  return;
                }
                if (!activityHistory.some(activity => activity.reason === "LinkedIn connection bonus - One time reward")) {
                  // Open LinkedIn profile in new tab
                  window.open("https://www.linkedin.com/in/mahesh-chitikeshi-b7a0982b9/", "_blank");
                  // Give points for connecting
                  handleOneTimeReward(25, "LinkedIn connection bonus - One time reward");
                }
              }}
              className="h-20 flex flex-col gap-2 relative"
              disabled={activityHistory.some(activity => activity.reason === "LinkedIn connection bonus - One time reward") || !user || !profile}
            >
              {activityHistory.some(activity => activity.reason === "LinkedIn connection bonus - One time reward") && (
                <div className="absolute top-2 right-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
              )}
              <Users className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">LinkedIn Connect</div>
                <div className="text-xs text-muted-foreground">
                  {!activityHistory.some(activity => activity.reason === "LinkedIn connection bonus - One time reward") ? "+25 pts" : "Claimed ✓"}
                </div>
              </div>
            </Button>

            <Button 
              variant={activityHistory.some(activity => activity.reason === "First Login Achievement - One time reward") ? "secondary" : "default"} 
              onClick={() => {
                if (!user || !profile) {
                  toast.error('Profile not loaded. Please refresh the page.');
                  return;
                }
                handleOneTimeReward(35, "First Login Achievement - One time reward");
              }}
              className="h-20 flex flex-col gap-2 relative"
              disabled={activityHistory.some(activity => activity.reason === "First Login Achievement - One time reward") || !user || !profile}
            >
              {activityHistory.some(activity => activity.reason === "First Login Achievement - One time reward") && (
                <div className="absolute top-2 right-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
              )}
              <Trophy className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">Achievement Unlock</div>
                <div className="text-xs text-muted-foreground">
                  {!activityHistory.some(activity => activity.reason === "First Login Achievement - One time reward") ? "+35 pts" : "Claimed ✓"}
                </div>
              </div>
            </Button>
          </div>
          
          {/* Status and Safety Information */}
          <div className="space-y-3 mt-4">
            <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                <Timer className="h-4 w-4" />
                <span className="font-medium">Daily Reset:</span>
                <span>Only "Daily Check-in" resets at midnight. Achievement rewards are one-time only!</span>
              </div>
            </div>
            
            <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-300">
                <Shield className="h-4 w-4" />
                <span className="font-medium">Anti-Exploit Protection:</span>
                <span>Claims are validated server-side to prevent abuse. If a button doesn't work, try refreshing! 🛡️</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Coming Soon Section */}
      <Card className="border-dashed border-2 border-purple-300 dark:border-purple-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
            <Sparkles className="h-5 w-5" />
            More Ways to Earn Points - Coming Soon!
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Exciting new features to earn activity points are in development
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-yellow-500 rounded-lg">
                  <Trophy className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-yellow-800 dark:text-yellow-200">Achievements</h4>
                  <p className="text-xs text-yellow-600 dark:text-yellow-400">Coming Soon</p>
                </div>
              </div>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                Unlock badges and earn bonus points for completing challenges
              </p>
            </div>

            <div className="p-4 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-500 rounded-lg">
                  <Target className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-green-800 dark:text-green-200">Daily Quests</h4>
                  <p className="text-xs text-green-600 dark:text-green-400">Coming Soon</p>
                </div>
              </div>
              <p className="text-sm text-green-700 dark:text-green-300">
                Complete daily missions for extra point rewards
              </p>
            </div>

            <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-500 rounded-lg">
                  <BookOpen className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-blue-800 dark:text-blue-200">Study Streaks</h4>
                  <p className="text-xs text-blue-600 dark:text-blue-400">Coming Soon</p>
                </div>
              </div>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Maintain study streaks for multiplier bonuses
              </p>
            </div>

            <div className="p-4 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border border-purple-200 dark:border-purple-800">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-purple-500 rounded-lg">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-purple-800 dark:text-purple-200">Referral Program</h4>
                  <p className="text-xs text-purple-600 dark:text-purple-400">Coming Soon</p>
                </div>
              </div>
              <p className="text-sm text-purple-700 dark:text-purple-300">
                Invite friends and earn points for successful referrals
              </p>
            </div>

            <div className="p-4 rounded-lg bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/20 dark:to-blue-950/20 border border-indigo-200 dark:border-indigo-800">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-500 rounded-lg">
                  <Gamepad2 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-indigo-800 dark:text-indigo-200">Mini Games</h4>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400">Coming Soon</p>
                </div>
              </div>
              <p className="text-sm text-indigo-700 dark:text-indigo-300">
                Play educational games to earn bonus points
              </p>
            </div>

            <div className="p-4 rounded-lg bg-gradient-to-br from-rose-50 to-red-50 dark:from-rose-950/20 dark:to-red-950/20 border border-rose-200 dark:border-rose-800">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-rose-500 rounded-lg">
                  <Star className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-rose-800 dark:text-rose-200">Special Events</h4>
                  <p className="text-xs text-rose-600 dark:text-rose-400">Coming Soon</p>
                </div>
              </div>
              <p className="text-sm text-rose-700 dark:text-rose-300">
                Participate in seasonal events for exclusive rewards
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-lg border border-purple-300 dark:border-purple-700">
            <div className="flex items-center gap-2 mb-2">
              <Lock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <h4 className="font-medium text-purple-800 dark:text-purple-200">Stay Tuned!</h4>
            </div>
            <p className="text-sm text-purple-700 dark:text-purple-300">
              We're working hard to bring you more exciting ways to earn activity points. 
              Keep checking back for updates and new features!
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Activity History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-80">
            {activityHistory.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Award className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                <p>No activity history yet.</p>
                <p className="text-sm">Start earning points by participating in activities!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activityHistory.slice(0, 10).map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {getActivityIcon(activity.type)}
                      <div>
                        <div className="font-medium">{activity.reason}</div>
                        <div className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                          {activity.createdBy && (
                            <span className="ml-2 text-blue-600">• by admin</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${
                        activity.type === 'spent' || activity.type === 'penalty' 
                          ? 'text-red-600' 
                          : 'text-green-600'
                      }`}>
                        {activity.type === 'spent' || activity.type === 'penalty' ? '-' : '+'}
                        {activity.points}
                      </div>
                      <div className="text-xs text-muted-foreground capitalize">
                        {activity.type}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Edit Profile Dialog */}
      <EditProfileDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        profile={profile}
        onSave={async (updates) => {
          await updateProfile(updates);
        }}
      />
    </div>
  );
};

// Default export for backward compatibility
export default NewProfilePage;
