import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Award, TrendingUp, Gift, ShoppingBag, 
  Plus, Minus, Clock, Zap, Target
} from "lucide-react";
import { ActivityPoint } from "@/hooks/useEnhancedUserProfile";
import { formatDistanceToNow } from "date-fns";

interface ActivityPointsDisplayProps {
  currentPoints: number;
  activityHistory: ActivityPoint[];
  onEarnPoints?: (points: number, reason: string) => void;
}

export const ActivityPointsDisplay = ({ 
  currentPoints, 
  activityHistory,
  onEarnPoints 
}: ActivityPointsDisplayProps) => {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");

  // Calculate weekly progress (mock data for now)
  const weeklyGoal = 100;
  const weeklyProgress = Math.min((currentPoints % 100), weeklyGoal);

  // Filter activity history
  const filteredHistory = activityHistory.filter(activity => {
    if (selectedFilter === "all") return true;
    return activity.type === selectedFilter;
  });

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
        return <Zap className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'earned':
        return 'text-green-600';
      case 'bonus':
        return 'text-blue-600';
      case 'spent':
        return 'text-orange-600';
      case 'penalty':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'earned':
        return 'Earned';
      case 'bonus':
        return 'Bonus';
      case 'spent':
        return 'Spent';
      case 'penalty':
        return 'Penalty';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="space-y-6">
      {/* Points Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current Points */}
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Award className="h-5 w-5 text-blue-600" />
                Activity Points
              </span>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                Current
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900 mb-2">
              {currentPoints.toLocaleString()}
            </div>
            <p className="text-sm text-blue-700">
              Keep earning points by participating in campus activities!
            </p>
          </CardContent>
        </Card>

        {/* Weekly Progress */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-green-600" />
              Weekly Goal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{weeklyProgress}/{weeklyGoal} points</span>
              </div>
              <Progress value={(weeklyProgress / weeklyGoal) * 100} className="h-2" />
              <p className="text-xs text-gray-600">
                {weeklyGoal - weeklyProgress} points until weekly goal
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-gray-600" />
              Activity History
            </span>
            <div className="flex gap-2">
              {['all', 'earned', 'bonus', 'spent', 'penalty'].map((filter) => (
                <Button
                  key={filter}
                  variant={selectedFilter === filter ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter(filter)}
                  className="capitalize"
                >
                  {filter}
                </Button>
              ))}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-80">
            {filteredHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Award className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No activity history found.</p>
                <p className="text-sm">Start earning points by participating in activities!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredHistory.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      {getActivityIcon(activity.type)}
                      <div>
                        <div className="font-medium">{activity.reason}</div>
                        <div className="text-sm text-gray-500">
                          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                          {activity.createdBy && (
                            <span className="ml-2 text-blue-600">• by admin</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={`${getActivityColor(activity.type)} border-current`}
                      >
                        {getTypeLabel(activity.type)}
                      </Badge>
                      <div className={`font-bold ${getActivityColor(activity.type)}`}>
                        {activity.type === 'spent' || activity.type === 'penalty' ? '-' : '+'}
                        {activity.points}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};
