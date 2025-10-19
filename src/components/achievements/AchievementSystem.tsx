import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { 
  Trophy, Award, Star, Crown, Zap, Target, 
  Calendar, Users, BookOpen, Flame, Gift,
  CheckCircle, Lock, Sparkles, Medal,
  TrendingUp, Heart, Shield, Rocket,
  Diamond, Gem, Hexagon, Octagon
} from "lucide-react";

interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'beginner' | 'social' | 'learning' | 'elite' | 'special';
  type: 'streak' | 'milestone' | 'activity' | 'social' | 'special';
  icon: React.ComponentType<any>;
  badge: string;
  points: number;
  requirement: number;
  currentProgress: number;
  unlocked: boolean;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: string;
}

interface UserStreak {
  dailyCheckIn: number;
  weeklyActive: number;
  monthlyGoals: number;
  studySessions: number;
}

interface AchievementSystemProps {
  userPoints: number;
  activityHistory: any[];
  onAchievementUnlock: (achievement: Achievement) => void;
}

export const AchievementSystem: React.FC<AchievementSystemProps> = ({ 
  userPoints, 
  activityHistory, 
  onAchievementUnlock 
}) => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userStreaks, setUserStreaks] = useState<UserStreak>({
    dailyCheckIn: 5,
    weeklyActive: 3,
    monthlyGoals: 2,
    studySessions: 12
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    initializeAchievements();
    checkForNewAchievements();
  }, [userPoints, activityHistory]);

  const initializeAchievements = () => {
    const baseAchievements: Achievement[] = [
      // Beginner Achievements
      {
        id: 'first_steps',
        title: 'First Steps',
        description: 'Complete your profile and earn your first points',
        category: 'beginner',
        type: 'milestone',
        icon: Star,
        badge: '⭐',
        points: 10,
        requirement: 1,
        currentProgress: Math.min(userPoints, 1),
        unlocked: userPoints >= 1,
        tier: 'bronze',
        rarity: 'common'
      },
      {
        id: 'early_bird',
        title: 'Early Bird',
        description: 'Complete 3 daily check-ins',
        category: 'beginner',
        type: 'streak',
        icon: Calendar,
        badge: '🌅',
        points: 25,
        requirement: 3,
        currentProgress: Math.min(userStreaks.dailyCheckIn, 3),
        unlocked: userStreaks.dailyCheckIn >= 3,
        tier: 'bronze',
        rarity: 'common'
      },
      {
        id: 'point_collector',
        title: 'Point Collector',
        description: 'Earn your first 100 activity points',
        category: 'beginner',
        type: 'milestone',
        icon: Trophy,
        badge: '🏆',
        points: 50,
        requirement: 100,
        currentProgress: Math.min(userPoints, 100),
        unlocked: userPoints >= 100,
        tier: 'silver',
        rarity: 'common'
      },

      // Social Achievements
      {
        id: 'networker',
        title: 'Networker',
        description: 'Connect with us on LinkedIn',
        category: 'social',
        type: 'social',
        icon: Users,
        badge: '🤝',
        points: 25,
        requirement: 1,
        currentProgress: activityHistory.some(a => a.reason?.includes('LinkedIn')) ? 1 : 0,
        unlocked: activityHistory.some(a => a.reason?.includes('LinkedIn')),
        tier: 'bronze',
        rarity: 'common'
      },
      {
        id: 'community_member',
        title: 'Community Member',
        description: 'Be an active member for 30 days',
        category: 'social',
        type: 'milestone',
        icon: Heart,
        badge: '❤️',
        points: 100,
        requirement: 30,
        currentProgress: Math.min(Math.floor(userPoints / 10), 30), // Estimate based on activity
        unlocked: userPoints >= 300,
        tier: 'gold',
        rarity: 'rare'
      },

      // Learning Achievements
      {
        id: 'knowledge_seeker',
        title: 'Knowledge Seeker',
        description: 'Participate in 5 learning activities',
        category: 'learning',
        type: 'activity',
        icon: BookOpen,
        badge: '📚',
        points: 75,
        requirement: 5,
        currentProgress: Math.min(Math.floor(activityHistory.length / 3), 5),
        unlocked: activityHistory.length >= 15,
        tier: 'silver',
        rarity: 'common'
      },
      {
        id: 'study_streak',
        title: 'Study Streak Master',
        description: 'Maintain a 10-day study streak',
        category: 'learning',
        type: 'streak',
        icon: Flame,
        badge: '🔥',
        points: 150,
        requirement: 10,
        currentProgress: Math.min(userStreaks.studySessions, 10),
        unlocked: userStreaks.studySessions >= 10,
        tier: 'gold',
        rarity: 'rare'
      },

      // Elite Achievements
      {
        id: 'point_master',
        title: 'Point Master',
        description: 'Accumulate 1000 activity points',
        category: 'elite',
        type: 'milestone',
        icon: Crown,
        badge: '👑',
        points: 200,
        requirement: 1000,
        currentProgress: Math.min(userPoints, 1000),
        unlocked: userPoints >= 1000,
        tier: 'platinum',
        rarity: 'epic'
      },
      {
        id: 'dedication_diamond',
        title: 'Dedication Diamond',
        description: 'Complete 100 activities',
        category: 'elite',
        type: 'milestone',
        icon: Diamond,
        badge: '💎',
        points: 500,
        requirement: 100,
        currentProgress: Math.min(activityHistory.length, 100),
        unlocked: activityHistory.length >= 100,
        tier: 'diamond',
        rarity: 'legendary'
      },

      // Special Achievements
      {
        id: 'welcome_champion',
        title: 'Welcome Champion',
        description: 'Claim all welcome bonuses',
        category: 'special',
        type: 'special',
        icon: Gift,
        badge: '🎁',
        points: 100,
        requirement: 3,
        currentProgress: activityHistory.filter(a => a.reason?.includes('bonus')).length,
        unlocked: activityHistory.filter(a => a.reason?.includes('bonus')).length >= 3,
        tier: 'gold',
        rarity: 'rare'
      },
      {
        id: 'perfectionist',
        title: 'Perfectionist',
        description: 'Complete all available daily tasks in a week',
        category: 'special',
        type: 'special',
        icon: Target,
        badge: '🎯',
        points: 300,
        requirement: 7,
        currentProgress: Math.min(userStreaks.weeklyActive, 7),
        unlocked: userStreaks.weeklyActive >= 7,
        tier: 'platinum',
        rarity: 'epic'
      }
    ];

    setAchievements(baseAchievements);
  };

  const checkForNewAchievements = () => {
    achievements.forEach(achievement => {
      if (!achievement.unlocked && achievement.currentProgress >= achievement.requirement) {
        const updatedAchievement = { ...achievement, unlocked: true, unlockedAt: new Date().toISOString() };
        setAchievements(prev => prev.map(a => a.id === achievement.id ? updatedAchievement : a));
        onAchievementUnlock(updatedAchievement);
        
        // Show achievement unlock animation
        toast.success(
          <div className="flex items-center gap-3">
            <div className="text-2xl">{achievement.badge}</div>
            <div>
              <div className="font-bold">Achievement Unlocked!</div>
              <div className="text-sm">{achievement.title}</div>
            </div>
          </div>,
          { duration: 5000 }
        );
      }
    });
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'bronze': return 'from-amber-600 to-amber-800';
      case 'silver': return 'from-gray-400 to-gray-600';
      case 'gold': return 'from-yellow-400 to-yellow-600';
      case 'platinum': return 'from-blue-400 to-blue-600';
      case 'diamond': return 'from-purple-400 to-purple-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'border-gray-300';
      case 'rare': return 'border-blue-400';
      case 'epic': return 'border-purple-500';
      case 'legendary': return 'border-yellow-500';
      default: return 'border-gray-300';
    }
  };

  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory);

  const stats = {
    total: achievements.length,
    unlocked: achievements.filter(a => a.unlocked).length,
    totalPoints: achievements.filter(a => a.unlocked).reduce((sum, a) => sum + a.points, 0),
    rarest: achievements.filter(a => a.unlocked && a.rarity === 'legendary').length
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Trophy className="h-8 w-8 text-yellow-500" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
            Achievement Center
          </h1>
          <Trophy className="h-8 w-8 text-yellow-500" />
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20">
            <div className="text-2xl font-bold text-blue-600">{stats.unlocked}/{stats.total}</div>
            <div className="text-sm text-blue-600/80">Achievements</div>
          </Card>
          <Card className="p-4 text-center bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20">
            <div className="text-2xl font-bold text-green-600">{stats.totalPoints}</div>
            <div className="text-sm text-green-600/80">Bonus Points</div>
          </Card>
          <Card className="p-4 text-center bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20">
            <div className="text-2xl font-bold text-purple-600">{Math.round((stats.unlocked / stats.total) * 100)}%</div>
            <div className="text-sm text-purple-600/80">Completion</div>
          </Card>
          <Card className="p-4 text-center bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950/20 dark:to-yellow-900/20">
            <div className="text-2xl font-bold text-yellow-600">{stats.rarest}</div>
            <div className="text-sm text-yellow-600/80">Legendary</div>
          </Card>
        </div>
      </div>

      {/* Category Filter */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="beginner">Beginner</TabsTrigger>
          <TabsTrigger value="social">Social</TabsTrigger>
          <TabsTrigger value="learning">Learning</TabsTrigger>
          <TabsTrigger value="elite">Elite</TabsTrigger>
          <TabsTrigger value="special">Special</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAchievements.map((achievement) => (
              <Card 
                key={achievement.id} 
                className={`relative overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-xl ${
                  achievement.unlocked 
                    ? `${getRarityColor(achievement.rarity)} border-2 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800` 
                    : 'border-gray-200 bg-gray-50 dark:bg-gray-900/50'
                }`}
              >
                {achievement.unlocked && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle className="h-6 w-6 text-green-500" />
                  </div>
                )}

                {!achievement.unlocked && (
                  <div className="absolute top-2 right-2">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                )}

                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-full bg-gradient-to-r ${getTierColor(achievement.tier)} text-white`}>
                      <achievement.icon className="h-6 w-6" />
                    </div>
                    <div className="text-3xl">{achievement.badge}</div>
                  </div>
                  
                  <div className="space-y-2">
                    <CardTitle className={`text-lg ${achievement.unlocked ? 'text-foreground' : 'text-gray-500'}`}>
                      {achievement.title}
                    </CardTitle>
                    <p className={`text-sm ${achievement.unlocked ? 'text-muted-foreground' : 'text-gray-400'}`}>
                      {achievement.description}
                    </p>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className={achievement.unlocked ? 'text-foreground' : 'text-gray-500'}>
                        Progress
                      </span>
                      <span className={achievement.unlocked ? 'text-foreground' : 'text-gray-500'}>
                        {achievement.currentProgress}/{achievement.requirement}
                      </span>
                    </div>
                    <Progress 
                      value={(achievement.currentProgress / achievement.requirement) * 100} 
                      className="h-2"
                    />
                  </div>

                  {/* Badges and Info */}
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <Badge variant="outline" className={`text-xs ${getTierColor(achievement.tier)} text-white border-0`}>
                        {achievement.tier}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {achievement.rarity}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-yellow-600">
                      <Award className="h-4 w-4" />
                      {achievement.points}
                    </div>
                  </div>

                  {achievement.unlocked && achievement.unlockedAt && (
                    <div className="text-xs text-green-600 text-center p-2 bg-green-50 dark:bg-green-950/20 rounded">
                      Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Streak Information */}
      <Card className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 border-orange-200 dark:border-orange-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
            <Flame className="h-5 w-5" />
            Your Current Streaks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg border">
              <div className="text-2xl font-bold text-orange-600">{userStreaks.dailyCheckIn}</div>
              <div className="text-sm text-orange-600/80">Daily Check-ins</div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg border">
              <div className="text-2xl font-bold text-blue-600">{userStreaks.weeklyActive}</div>
              <div className="text-sm text-blue-600/80">Weekly Active</div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg border">
              <div className="text-2xl font-bold text-green-600">{userStreaks.monthlyGoals}</div>
              <div className="text-sm text-green-600/80">Monthly Goals</div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-900 rounded-lg border">
              <div className="text-2xl font-bold text-purple-600">{userStreaks.studySessions}</div>
              <div className="text-sm text-purple-600/80">Study Sessions</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};