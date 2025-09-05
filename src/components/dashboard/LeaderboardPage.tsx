import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Trophy, Medal, Award, Users, TrendingUp, Crown, 
  Search, Star, Flame
} from "lucide-react";
import { useLeaderboard } from "@/hooks/useLeaderboard";

export const LeaderboardPage = () => {
  const { leaderboardUsers, loading, error } = useLeaderboard();
  const [searchTerm, setSearchTerm] = useState("");
  
  // Helper functions - defined before use
  const getUserDisplayName = (user: any) => {
    return user.fullName || user.displayName || user.email.split('@')[0];
  };

  const getAvatarInitials = (user: any) => {
    if (user.fullName) {
      return user.fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase();
    }
    if (user.displayName) {
      return user.displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase();
    }
    return user.email[0].toUpperCase();
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />;
    if (rank === 3) return <Award className="h-5 w-5 text-amber-600" />;
    return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>;
  };
  
  // Filter and search logic - now that helper functions are defined
  const filteredUsers = leaderboardUsers?.filter(user => {
    const matchesSearch = searchTerm === "" || 
      getUserDisplayName(user).toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  }) || [];

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Crown className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500" />
            Leaderboard
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">Compete with fellow club members</p>
        </div>
        <div className="flex items-center justify-center py-8 sm:py-12">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Crown className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500" />
            Leaderboard
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">Compete with fellow club members</p>
        </div>
        <Card>
          <CardContent className="pt-8 pb-8 sm:pt-12 sm:pb-12">
            <div className="text-center">
              <p className="text-red-500 mb-2">Error loading leaderboard</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!leaderboardUsers || leaderboardUsers.length === 0) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Crown className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500" />
            Leaderboard
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">Compete with fellow club members</p>
        </div>
        <Card>
          <CardContent className="pt-8 pb-8 sm:pt-12 sm:pb-12">
            <div className="text-center">
              <Users className="h-8 w-8 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-base sm:text-lg font-medium mb-2">No users yet</h3>
              <p className="text-sm sm:text-base text-muted-foreground">Be the first to earn activity points!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const topThree = filteredUsers.slice(0, 3);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Crown className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500" />
            Leaderboard
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">Compete with fellow club members and earn your place!</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{filteredUsers.length}</p>
            <p className="text-xs text-muted-foreground">Students</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {filteredUsers.reduce((sum, user) => sum + user.activityPoints, 0).toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">Total Points</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          {searchTerm && (
            <p className="text-sm text-muted-foreground mt-2">
              Showing {filteredUsers.length} of {leaderboardUsers.length} students
            </p>
          )}
        </CardContent>
      </Card>

      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-4 sm:mb-6">
          {topThree.map((student) => (
            <Card 
              key={student.uid} 
              className={`${
                student.rank === 1 
                  ? 'border-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950/20 dark:to-yellow-900/20' 
                  : student.rank === 2 
                  ? 'border-gray-400 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950/20 dark:to-gray-900/20' 
                  : 'border-amber-600 bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950/20 dark:to-amber-900/20'
              } ${student.isCurrentUser ? 'ring-2 ring-primary' : ''}`}
            >
              <CardContent className="pt-4 sm:pt-6">
                <div className="text-center space-y-3 sm:space-y-4">
                  <div className="flex justify-center">
                    {getRankIcon(student.rank)}
                  </div>
                  <Avatar className="h-12 w-12 sm:h-16 sm:w-16 mx-auto">
                    <AvatarImage src="" />
                    <AvatarFallback className="text-base sm:text-lg bg-primary text-primary-foreground">
                      {getAvatarInitials(student)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-center">
                      {getUserDisplayName(student)}
                    </h3>
                    <div className="flex items-center justify-center gap-2 flex-wrap mt-1">
                      {student.isCurrentUser && (
                        <Badge variant="secondary">You</Badge>
                      )}
                      {student.department && (
                        <Badge variant="outline">
                          {student.department}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-primary">
                    {student.activityPoints.toLocaleString()}
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Activity Points</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Full Rankings */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />
            Full Rankings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 sm:space-y-4">
            {filteredUsers.map((student) => (
              <div
                key={student.uid}
                className={`flex items-center justify-between p-3 sm:p-4 rounded-lg border transition-colors ${
                  student.isCurrentUser 
                    ? 'bg-primary/10 border-primary shadow-sm' 
                    : 'bg-card hover:bg-muted/50'
                }`}
              >
                <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 flex-1">
                  <div className="flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0">
                    {getRankIcon(student.rank)}
                  </div>
                  <Avatar className="h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0">
                    <AvatarImage src="" />
                    <AvatarFallback className="text-xs sm:text-sm bg-primary text-primary-foreground">
                      {getAvatarInitials(student)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm sm:text-base truncate">
                        {getUserDisplayName(student)}
                      </span>
                      {student.isCurrentUser && (
                        <Badge variant="secondary" className="text-xs">You</Badge>
                      )}
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground truncate">
                      {student.department || 'No Department'} • {student.email}
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p className="font-bold text-base sm:text-lg">{student.activityPoints.toLocaleString()}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">points</p>
                </div>
              </div>
            ))}
          </div>
          
          {filteredUsers.length === 0 && (
            <div className="text-center py-8">
              <Search className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No students found matching your search.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};