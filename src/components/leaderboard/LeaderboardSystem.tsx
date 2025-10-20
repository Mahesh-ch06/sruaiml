import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { 
  Trophy, Crown, Medal, Star, TrendingUp, Users,
  Calendar, Filter, Award, Zap, Target, Flame,
  ChevronUp, ChevronDown, Minus, RefreshCw,
  BarChart3, PieChart, Activity, Gem, Shield,
  Sparkles, Timer, Rocket, Heart, Brain
} from "lucide-react";

interface LeaderboardUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  points: number;
  level: number;
  rank: number;
  previousRank?: number;
  weeklyPoints: number;
  monthlyPoints: number;
  achievements: number;
  streak: number;
  joinedDate: string;
  lastActive: string;
  specialty?: string;
  badges: string[];
  isCurrentUser?: boolean;
}

interface LeaderboardStats {
  totalUsers: number;
  averagePoints: number;
  topStreakUser: string;
  mostActiveUser: string;
  weeklyWinner: string;
  monthlyWinner: string;
}

interface LeaderboardProps {
  currentUser: {
    id: string;
    name: string;
    email: string;
    points: number;
    level: number;
  };
  users: any[];
}

export const LeaderboardSystem: React.FC<LeaderboardProps> = ({
  currentUser,
  users
}) => {
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);
  const [filteredData, setFilteredData] = useState<LeaderboardUser[]>([]);
  const [timeFilter, setTimeFilter] = useState<'all-time' | 'monthly' | 'weekly' | 'daily'>('all-time');
  const [categoryFilter, setCategoryFilter] = useState<'points' | 'achievements' | 'streak' | 'level'>('points');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [stats, setStats] = useState<LeaderboardStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  useEffect(() => {
    generateLeaderboardData();
    setLastUpdated(new Date().toLocaleTimeString());
  }, [users, currentUser]);

  useEffect(() => {
    filterAndSortData();
  }, [leaderboardData, timeFilter, categoryFilter, regionFilter]);

  const generateLeaderboardData = () => {
    // Generate comprehensive leaderboard data
    const leaderboardUsers: LeaderboardUser[] = [
      // Add current user
      {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        points: currentUser.points,
        level: currentUser.level,
        rank: 0, // Will be calculated
        weeklyPoints: Math.floor(currentUser.points * 0.3),
        monthlyPoints: Math.floor(currentUser.points * 0.7),
        achievements: Math.floor(currentUser.level * 2),
        streak: Math.floor(Math.random() * 15) + 1,
        joinedDate: '2024-01-15',
        lastActive: 'now',
        specialty: 'Machine Learning',
        badges: ['Early Adopter', 'Community Member'],
        isCurrentUser: true
      },

      // Generate sample users with realistic data
      ...Array.from({ length: 50 }, (_, i) => {
        const names = [
          'Alex Johnson', 'Sarah Chen', 'Michael Davis', 'Emma Wilson', 'James Rodriguez',
          'Priya Patel', 'David Kim', 'Lisa Thompson', 'Ryan Lee', 'Maya Singh',
          'Chris Anderson', 'Zoe Martinez', 'Adam Taylor', 'Sophia Brown', 'Nathan Clark',
          'Ava Garcia', 'Ethan Moore', 'Isabella White', 'Lucas Hall', 'Mia Lewis',
          'Oliver Young', 'Charlotte King', 'Liam Walker', 'Amelia Green', 'Mason Adams',
          'Harper Baker', 'Logan Miller', 'Evelyn Turner', 'Jackson Phillips', 'Abigail Evans'
        ];
        
        const specialties = [
          'Deep Learning', 'Computer Vision', 'NLP', 'Data Science', 'Robotics',
          'Machine Learning', 'AI Ethics', 'Neural Networks', 'Reinforcement Learning'
        ];

        const badges = [
          ['Top Performer', 'Mentor'], ['Rising Star', 'Helper'], ['Innovator', 'Collaborator'],
          ['Expert', 'Leader'], ['Pioneer', 'Scholar'], ['Champion', 'Guide']
        ];

        const basePoints = Math.floor(Math.random() * 2000) + 100;
        const level = Math.floor(basePoints / 100) + 1;
        
        return {
          id: `user_${i + 1}`,
          name: names[i % names.length],
          email: `user${i + 1}@example.com`,
          points: basePoints,
          level,
          rank: 0, // Will be calculated
          weeklyPoints: Math.floor(basePoints * (0.2 + Math.random() * 0.3)),
          monthlyPoints: Math.floor(basePoints * (0.6 + Math.random() * 0.3)),
          achievements: Math.floor(level * (1.5 + Math.random())),
          streak: Math.floor(Math.random() * 25) + 1,
          joinedDate: `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
          lastActive: getRandomLastActive(),
          specialty: specialties[Math.floor(Math.random() * specialties.length)],
          badges: badges[Math.floor(Math.random() * badges.length)]
        };
      })
    ];

    // Calculate ranks based on points
    const sortedUsers = leaderboardUsers.sort((a, b) => b.points - a.points);
    sortedUsers.forEach((user, index) => {
      user.rank = index + 1;
      user.previousRank = user.rank + Math.floor(Math.random() * 3) - 1; // Simulate rank changes
    });

    setLeaderboardData(sortedUsers);
    
    // Generate stats
    const totalUsers = sortedUsers.length;
    const averagePoints = Math.floor(sortedUsers.reduce((sum, user) => sum + user.points, 0) / totalUsers);
    const topStreakUser = sortedUsers.reduce((max, user) => user.streak > max.streak ? user : max);
    const topWeeklyUser = sortedUsers.reduce((max, user) => user.weeklyPoints > max.weeklyPoints ? user : max);
    const topMonthlyUser = sortedUsers.reduce((max, user) => user.monthlyPoints > max.monthlyPoints ? user : max);

    setStats({
      totalUsers,
      averagePoints,
      topStreakUser: topStreakUser.name,
      mostActiveUser: topStreakUser.name, // Simplified
      weeklyWinner: topWeeklyUser.name,
      monthlyWinner: topMonthlyUser.name
    });
  };

  const getRandomLastActive = () => {
    const options = ['now', '5 min ago', '1 hour ago', '3 hours ago', '1 day ago', '2 days ago', '1 week ago'];
    return options[Math.floor(Math.random() * options.length)];
  };

  const filterAndSortData = () => {
    const filtered = [...leaderboardData];

    // Sort by category
    filtered.sort((a, b) => {
      switch (categoryFilter) {
        case 'points':
          return timeFilter === 'weekly' ? b.weeklyPoints - a.weeklyPoints :
                 timeFilter === 'monthly' ? b.monthlyPoints - a.monthlyPoints :
                 b.points - a.points;
        case 'achievements':
          return b.achievements - a.achievements;
        case 'streak':
          return b.streak - a.streak;
        case 'level':
          return b.level - a.level;
        default:
          return b.points - a.points;
      }
    });

    // Recalculate ranks after sorting
    filtered.forEach((user, index) => {
      user.rank = index + 1;
    });

    setFilteredData(filtered);
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="h-6 w-6 text-yellow-500" />;
      case 2: return <Medal className="h-6 w-6 text-gray-400" />;
      case 3: return <Award className="h-6 w-6 text-amber-600" />;
      default: return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  const getRankChange = (user: LeaderboardUser) => {
    if (!user.previousRank) return <Minus className="h-4 w-4 text-gray-400" />;
    
    const change = user.previousRank - user.rank;
    if (change > 0) return <ChevronUp className="h-4 w-4 text-green-500" />;
    if (change < 0) return <ChevronDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-400" />;
  };

  const getCurrentUserRank = () => {
    const userInLeaderboard = filteredData.find(user => user.isCurrentUser);
    return userInLeaderboard?.rank || 0;
  };

  const refreshLeaderboard = () => {
    setLoading(true);
    setTimeout(() => {
      generateLeaderboardData();
      setLastUpdated(new Date().toLocaleTimeString());
      setLoading(false);
      toast.success('Leaderboard updated! 📊');
    }, 1000);
  };

  const getPointsForTimeFilter = (user: LeaderboardUser) => {
    switch (timeFilter) {
      case 'weekly': return user.weeklyPoints;
      case 'monthly': return user.monthlyPoints;
      default: return user.points;
    }
  };

  const getCategoryValue = (user: LeaderboardUser) => {
    switch (categoryFilter) {
      case 'achievements': return user.achievements;
      case 'streak': return user.streak;
      case 'level': return user.level;
      default: return getPointsForTimeFilter(user);
    }
  };

  const getCategoryLabel = () => {
    switch (categoryFilter) {
      case 'achievements': return 'Achievements';
      case 'streak': return 'Day Streak';
      case 'level': return 'Level';
      default: return 'Points';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Trophy className="h-8 w-8 text-yellow-500" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
            Leaderboard
          </h1>
          <BarChart3 className="h-8 w-8 text-blue-500" />
        </div>
        
        <p className="text-muted-foreground max-w-2xl mx-auto">
          See how you rank against other community members. Compete, climb, and celebrate achievements!
        </p>
      </div>

      {/* User's Current Position */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-100 dark:from-blue-950/20 dark:to-purple-900/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-4xl">{getRankIcon(getCurrentUserRank())}</div>
            <div>
              <div className="text-2xl font-bold">Your Rank: #{getCurrentUserRank()}</div>
              <div className="text-muted-foreground">
                {getCategoryValue(filteredData.find(u => u.isCurrentUser) || leaderboardData[0])} {getCategoryLabel().toLowerCase()}
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-lg font-medium">
              {stats && `${Math.floor(((stats.totalUsers - getCurrentUserRank()) / stats.totalUsers) * 100)}th percentile`}
            </div>
            <div className="text-sm text-muted-foreground">among all users</div>
          </div>
        </div>
      </Card>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950/20 dark:to-yellow-900/20">
            <Users className="h-6 w-6 mx-auto mb-2 text-yellow-600" />
            <div className="text-2xl font-bold text-yellow-600">{stats.totalUsers}</div>
            <div className="text-sm text-yellow-600/80">Total Competitors</div>
          </Card>
          
          <Card className="p-4 text-center bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20">
            <BarChart3 className="h-6 w-6 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold text-blue-600">{stats.averagePoints}</div>
            <div className="text-sm text-blue-600/80">Average Points</div>
          </Card>
          
          <Card className="p-4 text-center bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/20">
            <Flame className="h-6 w-6 mx-auto mb-2 text-orange-600" />
            <div className="text-lg font-bold text-orange-600">{stats.topStreakUser}</div>
            <div className="text-sm text-orange-600/80">Longest Streak</div>
          </Card>
          
          <Card className="p-4 text-center bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20">
            <Crown className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <div className="text-lg font-bold text-purple-600">{stats.weeklyWinner}</div>
            <div className="text-sm text-purple-600/80">Weekly Leader</div>
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-4">
          <Select value={timeFilter} onValueChange={(value: any) => setTimeFilter(value)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Time Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-time">All Time</SelectItem>
              <SelectItem value="monthly">This Month</SelectItem>
              <SelectItem value="weekly">This Week</SelectItem>
              <SelectItem value="daily">Today</SelectItem>
            </SelectContent>
          </Select>

          <Select value={categoryFilter} onValueChange={(value: any) => setCategoryFilter(value)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="points">Points</SelectItem>
              <SelectItem value="achievements">Achievements</SelectItem>
              <SelectItem value="streak">Streak</SelectItem>
              <SelectItem value="level">Level</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-sm text-muted-foreground">
            Updated: {lastUpdated}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refreshLeaderboard}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Leaderboard Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Rankings - {getCategoryLabel()}
            <Badge variant="outline">{timeFilter}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {filteredData.slice(0, 20).map((user, index) => (
              <div
                key={user.id}
                className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                  user.isCurrentUser 
                    ? 'bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-300' 
                    : 'hover:bg-muted/50'
                } ${index < 3 ? 'border-l-4 border-l-yellow-500' : ''}`}
              >
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className="flex items-center gap-2 min-w-[60px]">
                    {getRankIcon(user.rank)}
                    {getRankChange(user)}
                  </div>

                  {/* Avatar and Name */}
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-400 to-purple-500 text-white">
                        {user.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {user.name}
                          {user.isCurrentUser && <Badge variant="outline" className="ml-2">You</Badge>}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Level {user.level}</span>
                        <span>•</span>
                        <span>{user.specialty}</span>
                        <span>•</span>
                        <span>{user.lastActive}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  {/* Badges */}
                  <div className="hidden md:flex items-center gap-1">
                    {user.badges.slice(0, 2).map((badge, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {badge}
                      </Badge>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="text-right">
                    <div className="text-xl font-bold flex items-center gap-1">
                      {categoryFilter === 'achievements' && <Star className="h-4 w-4 text-yellow-500" />}
                      {categoryFilter === 'streak' && <Flame className="h-4 w-4 text-orange-500" />}
                      {categoryFilter === 'level' && <Shield className="h-4 w-4 text-blue-500" />}
                      {categoryFilter === 'points' && <Gem className="h-4 w-4 text-purple-500" />}
                      {getCategoryValue(user).toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {categoryFilter === 'points' ? 'points' : getCategoryLabel().toLowerCase()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Show More Button */}
          {filteredData.length > 20 && (
            <div className="text-center mt-6">
              <Button variant="outline">
                View All {filteredData.length} Users
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Competition Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="h-6 w-6 text-green-600" />
            <h3 className="text-lg font-bold text-green-800 dark:text-green-200">Weekly Challenge</h3>
          </div>
          <p className="text-green-700 dark:text-green-300 mb-4">
            Compete for the top weekly ranking! Top 3 users get bonus rewards.
          </p>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Ends in:</span>
              <span className="font-medium">3 days 14h</span>
            </div>
            <Progress value={65} className="h-2" />
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20">
          <div className="flex items-center gap-3 mb-4">
            <Rocket className="h-6 w-6 text-purple-600" />
            <h3 className="text-lg font-bold text-purple-800 dark:text-purple-200">Monthly Tournament</h3>
          </div>
          <p className="text-purple-700 dark:text-purple-300 mb-4">
            Monthly championship with exclusive prizes for top performers!
          </p>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Ends in:</span>
              <span className="font-medium">18 days 6h</span>
            </div>
            <Progress value={40} className="h-2" />
          </div>
        </Card>
      </div>
    </div>
  );
};