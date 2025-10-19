import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { 
  Target, Calendar, CheckCircle, Clock, Star,
  Trophy, Gift, Zap, Flame, Award, RefreshCw,
  TrendingUp, Users, BookOpen, Heart, Shield,
  Sparkles, Timer, Crown, Gem
} from "lucide-react";

interface Quest {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'special';
  category: 'activity' | 'social' | 'learning' | 'engagement';
  difficulty: 'easy' | 'medium' | 'hard' | 'epic';
  points: number;
  experience: number;
  requirement: number;
  currentProgress: number;
  completed: boolean;
  timeLimit: string;
  icon: React.ComponentType<any>;
  emoji: string;
  bonusMultiplier?: number;
}

interface QuestSystemProps {
  userPoints: number;
  activityHistory: any[];
  onQuestComplete: (quest: Quest) => void;
  onClaimReward: (points: number, reason: string) => Promise<boolean>;
}

export const DailyQuestsSystem: React.FC<QuestSystemProps> = ({
  userPoints,
  activityHistory,
  onQuestComplete,
  onClaimReward
}) => {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<string>('');

  useEffect(() => {
    generateDailyQuests();
    setLastRefresh(new Date().toLocaleTimeString());
  }, []);

  useEffect(() => {
    updateQuestProgress();
  }, [activityHistory, userPoints]);

  const generateDailyQuests = () => {
    const today = new Date();
    const questTemplates = [
      // Daily Quests
      {
        id: 'daily_checkin',
        title: 'Morning Routine',
        description: 'Complete your daily check-in',
        type: 'daily' as const,
        category: 'activity' as const,
        difficulty: 'easy' as const,
        points: 15,
        experience: 10,
        requirement: 1,
        timeLimit: '24 hours',
        icon: Calendar,
        emoji: '🌅'
      },
      {
        id: 'social_connect',
        title: 'Social Butterfly',
        description: 'Connect with community members',
        type: 'daily' as const,
        category: 'social' as const,
        difficulty: 'medium' as const,
        points: 25,
        experience: 20,
        requirement: 1,
        timeLimit: '24 hours',
        icon: Users,
        emoji: '🤝'
      },
      {
        id: 'learning_activity',
        title: 'Knowledge Hunter',
        description: 'Participate in a learning activity',
        type: 'daily' as const,
        category: 'learning' as const,
        difficulty: 'medium' as const,
        points: 30,
        experience: 25,
        requirement: 1,
        timeLimit: '24 hours',
        icon: BookOpen,
        emoji: '📚'
      },
      {
        id: 'engagement_boost',
        title: 'Platform Explorer',
        description: 'Explore different sections of the platform',
        type: 'daily' as const,
        category: 'engagement' as const,
        difficulty: 'easy' as const,
        points: 20,
        experience: 15,
        requirement: 3,
        timeLimit: '24 hours',
        icon: Target,
        emoji: '🎯'
      },

      // Weekly Quests
      {
        id: 'weekly_warrior',
        title: 'Weekly Warrior',
        description: 'Complete 5 daily check-ins this week',
        type: 'weekly' as const,
        category: 'activity' as const,
        difficulty: 'hard' as const,
        points: 100,
        experience: 75,
        requirement: 5,
        timeLimit: '7 days',
        icon: Shield,
        emoji: '🛡️',
        bonusMultiplier: 1.5
      },
      {
        id: 'point_collector',
        title: 'Point Collector',
        description: 'Earn 200 points this week',
        type: 'weekly' as const,
        category: 'activity' as const,
        difficulty: 'hard' as const,
        points: 150,
        experience: 100,
        requirement: 200,
        timeLimit: '7 days',
        icon: Trophy,
        emoji: '🏆',
        bonusMultiplier: 2
      },

      // Special Quests
      {
        id: 'streak_master',
        title: 'Streak Master',
        description: 'Maintain a 3-day streak',
        type: 'special' as const,
        category: 'engagement' as const,
        difficulty: 'epic' as const,
        points: 200,
        experience: 150,
        requirement: 3,
        timeLimit: 'Ongoing',
        icon: Flame,
        emoji: '🔥',
        bonusMultiplier: 3
      },
      {
        id: 'community_champion',
        title: 'Community Champion',
        description: 'Help newcomers and be active in community',
        type: 'special' as const,
        category: 'social' as const,
        difficulty: 'epic' as const,
        points: 300,
        experience: 200,
        requirement: 1,
        timeLimit: 'Ongoing',
        icon: Crown,
        emoji: '👑',
        bonusMultiplier: 5
      }
    ];

    // Generate today's quests (mix of daily, weekly, and special)
    const dailyQuests = questTemplates.filter(q => q.type === 'daily').slice(0, 4);
    const weeklyQuests = questTemplates.filter(q => q.type === 'weekly').slice(0, 2);
    const specialQuests = questTemplates.filter(q => q.type === 'special').slice(0, 2);

    const allQuests = [...dailyQuests, ...weeklyQuests, ...specialQuests].map(quest => ({
      ...quest,
      currentProgress: 0,
      completed: false
    }));

    setQuests(allQuests);
  };

  const updateQuestProgress = () => {
    setQuests(prevQuests => 
      prevQuests.map(quest => {
        let progress = 0;

        switch (quest.id) {
          case 'daily_checkin':
            progress = activityHistory.some(a => 
              a.reason?.includes('Daily check-in') && 
              isToday(new Date(a.createdAt))
            ) ? 1 : 0;
            break;
          
          case 'social_connect':
            progress = activityHistory.some(a => 
              a.reason?.includes('LinkedIn') && 
              isToday(new Date(a.createdAt))
            ) ? 1 : 0;
            break;
          
          case 'learning_activity':
            progress = activityHistory.filter(a => 
              (a.reason?.includes('Achievement') || a.reason?.includes('bonus')) &&
              isToday(new Date(a.createdAt))
            ).length;
            break;
          
          case 'engagement_boost':
            progress = Math.min(3, Math.floor(userPoints / 50)); // Estimate based on activity
            break;
          
          case 'weekly_warrior':
            progress = activityHistory.filter(a => 
              a.reason?.includes('Daily check-in') && 
              isThisWeek(new Date(a.createdAt))
            ).length;
            break;
          
          case 'point_collector':
            progress = Math.min(userPoints, 200); // Points earned this week (simplified)
            break;
          
          case 'streak_master':
            progress = Math.min(3, Math.floor(userPoints / 100)); // Estimate streak
            break;
          
          case 'community_champion':
            progress = activityHistory.length > 10 ? 1 : 0; // Active user indicator
            break;
          
          default:
            progress = quest.currentProgress;
        }

        const completed = progress >= quest.requirement && !quest.completed;
        
        if (completed && !quest.completed) {
          // Quest just completed!
          setTimeout(() => {
            onQuestComplete(quest);
            toast.success(
              <div className="flex items-center gap-3">
                <div className="text-2xl">{quest.emoji}</div>
                <div>
                  <div className="font-bold">Quest Completed!</div>
                  <div className="text-sm">{quest.title}</div>
                </div>
              </div>,
              { duration: 5000 }
            );
          }, 100);
        }

        return {
          ...quest,
          currentProgress: progress,
          completed: completed || quest.completed
        };
      })
    );
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isThisWeek = (date: Date) => {
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    return date >= weekStart;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'from-green-400 to-green-600';
      case 'medium': return 'from-yellow-400 to-yellow-600';
      case 'hard': return 'from-orange-400 to-orange-600';
      case 'epic': return 'from-purple-400 to-purple-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'daily': return 'bg-blue-500';
      case 'weekly': return 'bg-purple-500';
      case 'special': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const claimQuestReward = async (quest: Quest) => {
    if (!quest.completed) return;

    setLoading(true);
    try {
      const totalPoints = quest.bonusMultiplier 
        ? Math.floor(quest.points * quest.bonusMultiplier)
        : quest.points;
      
      const success = await onClaimReward(
        totalPoints, 
        `Quest completed: ${quest.title}`
      );

      if (success) {
        setQuests(prev => prev.map(q => 
          q.id === quest.id ? { ...q, completed: false, currentProgress: 0 } : q
        ));
        
        toast.success(
          <div className="flex items-center gap-3">
            <Trophy className="h-6 w-6 text-yellow-500" />
            <div>
              <div className="font-bold">Reward Claimed!</div>
              <div className="text-sm">+{totalPoints} points earned</div>
            </div>
          </div>
        );
      }
    } catch (error) {
      toast.error('Failed to claim reward. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const refreshQuests = () => {
    generateDailyQuests();
    setLastRefresh(new Date().toLocaleTimeString());
    toast.info('Quests refreshed! New challenges await! 🎯');
  };

  const completedQuests = quests.filter(q => q.completed).length;
  const totalExperience = quests.filter(q => q.completed).reduce((sum, q) => sum + q.experience, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Target className="h-8 w-8 text-blue-500" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Daily Quests
          </h1>
          <Sparkles className="h-8 w-8 text-purple-500" />
        </div>
        
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Complete quests to earn bonus points and experience. New challenges refresh daily!
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 text-center bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20">
          <div className="text-2xl font-bold text-blue-600">{completedQuests}/{quests.length}</div>
          <div className="text-sm text-blue-600/80">Completed Today</div>
        </Card>
        <Card className="p-4 text-center bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20">
          <div className="text-2xl font-bold text-green-600">{totalExperience}</div>
          <div className="text-sm text-green-600/80">Experience Earned</div>
        </Card>
        <Card className="p-4 text-center bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20">
          <div className="text-2xl font-bold text-purple-600">
            {quests.filter(q => q.completed).reduce((sum, q) => sum + q.points, 0)}
          </div>
          <div className="text-sm text-purple-600/80">Quest Points</div>
        </Card>
        <Card className="p-4 text-center bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950/20 dark:to-yellow-900/20">
          <div className="text-2xl font-bold text-yellow-600">
            {Math.round((completedQuests / quests.length) * 100) || 0}%
          </div>
          <div className="text-sm text-yellow-600/80">Completion Rate</div>
        </Card>
      </div>

      {/* Refresh Button */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Last updated: {lastRefresh}
        </div>
        <Button
          variant="outline"
          onClick={refreshQuests}
          className="flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Quests
        </Button>
      </div>

      {/* Quest Categories */}
      <div className="space-y-6">
        {/* Daily Quests */}
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-blue-500" />
            Daily Quests
            <Badge className="bg-blue-500">24h Reset</Badge>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quests.filter(q => q.type === 'daily').map((quest) => (
              <QuestCard 
                key={quest.id} 
                quest={quest} 
                onClaim={() => claimQuestReward(quest)}
                loading={loading}
              />
            ))}
          </div>
        </div>

        {/* Weekly Quests */}
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Trophy className="h-5 w-5 text-purple-500" />
            Weekly Challenges
            <Badge className="bg-purple-500">7 Days</Badge>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quests.filter(q => q.type === 'weekly').map((quest) => (
              <QuestCard 
                key={quest.id} 
                quest={quest} 
                onClaim={() => claimQuestReward(quest)}
                loading={loading}
              />
            ))}
          </div>
        </div>

        {/* Special Quests */}
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Crown className="h-5 w-5 text-yellow-500" />
            Special Quests
            <Badge className="bg-yellow-500">Epic Rewards</Badge>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quests.filter(q => q.type === 'special').map((quest) => (
              <QuestCard 
                key={quest.id} 
                quest={quest} 
                onClaim={() => claimQuestReward(quest)}
                loading={loading}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface QuestCardProps {
  quest: Quest;
  onClaim: () => void;
  loading: boolean;
}

const QuestCard: React.FC<QuestCardProps> = ({ quest, onClaim, loading }) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'from-green-400 to-green-600';
      case 'medium': return 'from-yellow-400 to-yellow-600';
      case 'hard': return 'from-orange-400 to-orange-600';
      case 'epic': return 'from-purple-400 to-purple-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'daily': return 'bg-blue-500';
      case 'weekly': return 'bg-purple-500';
      case 'special': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const progressPercentage = (quest.currentProgress / quest.requirement) * 100;
  const isCompleted = quest.completed;

  return (
    <Card className={`relative overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-lg ${
      isCompleted ? 'border-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20' : ''
    }`}>
      {isCompleted && (
        <div className="absolute top-2 right-2">
          <CheckCircle className="h-6 w-6 text-green-500" />
        </div>
      )}

      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className={`p-3 rounded-full bg-gradient-to-r ${getDifficultyColor(quest.difficulty)} text-white`}>
            <quest.icon className="h-6 w-6" />
          </div>
          <div className="text-3xl">{quest.emoji}</div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{quest.title}</CardTitle>
            <Badge className={`${getTypeColor(quest.type)} text-white`}>
              {quest.type}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{quest.description}</p>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span>{quest.currentProgress}/{quest.requirement}</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>

        {/* Rewards and Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-yellow-500" />
            <span>
              {quest.bonusMultiplier 
                ? `${Math.floor(quest.points * quest.bonusMultiplier)} pts` 
                : `${quest.points} pts`}
            </span>
            {quest.bonusMultiplier && (
              <Badge variant="outline" className="text-xs text-yellow-600">
                {quest.bonusMultiplier}x
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-blue-500" />
            <span>{quest.experience} XP</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Timer className="h-4 w-4" />
            {quest.timeLimit}
          </div>
          <Badge variant="outline" className="text-xs">
            {quest.difficulty}
          </Badge>
        </div>

        {isCompleted && (
          <Button 
            onClick={onClaim} 
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
          >
            {loading ? 'Claiming...' : 'Claim Reward'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};