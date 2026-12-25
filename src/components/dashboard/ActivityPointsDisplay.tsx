import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Award, Clock, Gift, Minus, Plus, ShoppingBag, Target, Zap } from "lucide-react";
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
}: ActivityPointsDisplayProps) => {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");

  const weeklyGoal = 100;
  const weeklyProgress = Math.min(currentPoints % 100, weeklyGoal);

  const filteredHistory = activityHistory.filter((activity) => {
    if (selectedFilter === "all") return true;
    return activity.type === selectedFilter;
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "earned":
        return <Plus className="h-4 w-4 text-emerald-600" />;
      case "bonus":
        return <Gift className="h-4 w-4 text-blue-600" />;
      case "spent":
        return <ShoppingBag className="h-4 w-4 text-amber-600" />;
      case "penalty":
        return <Minus className="h-4 w-4 text-red-600" />;
      default:
        return <Zap className="h-4 w-4 text-slate-500" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "earned":
        return "text-emerald-600";
      case "bonus":
        return "text-blue-600";
      case "spent":
        return "text-amber-600";
      case "penalty":
        return "text-red-600";
      default:
        return "text-slate-600";
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="border-slate-800 bg-slate-950 text-white rounded-2xl shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between text-base text-white">
              <span className="flex items-center gap-2">
                <Award className="h-5 w-5 text-blue-400" />
                Activity Points Balance
              </span>
              <Badge className="bg-blue-600/20 text-blue-300 border border-blue-500/30">
                Active
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums-kpi mb-1">
              {currentPoints.toLocaleString()}
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Earn points through workshops, hackathons, and daily check-ins.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 bg-white rounded-2xl shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base text-slate-950">
              <Target className="h-5 w-5 text-blue-600" />
              Weekly Milestone Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Current cycle</span>
              <span className="font-semibold text-slate-900 tabular-nums-kpi">
                {weeklyProgress} / {weeklyGoal} pts
              </span>
            </div>
            <Progress value={(weeklyProgress / weeklyGoal) * 100} className="h-2" />
            <p className="text-xs text-slate-500">
              {weeklyGoal - weeklyProgress} points remaining for your next milestone
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200/90 bg-white rounded-2xl shadow-xs">
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-950">
              <Clock className="h-4 w-4 text-blue-600" />
              Transaction Ledger
            </CardTitle>
            <div className="flex flex-wrap gap-1.5">
              {["all", "earned", "bonus", "spent", "penalty"].map((filter) => (
                <Button
                  key={filter}
                  variant={selectedFilter === filter ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter(filter)}
                  className="capitalize h-8 text-xs"
                >
                  {filter}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5">
          <ScrollArea className="h-80 pr-2">
            {filteredHistory.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <Award className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                <p className="text-sm font-medium text-slate-700">No activity history found</p>
                <p className="text-xs text-slate-500 mt-1">
                  Participate in workshops or daily actions to log activity.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredHistory.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0 gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">{activity.reason}</div>
                        <div className="text-xs text-slate-500">
                          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                          {activity.createdBy && (
                            <span className="ml-2 text-blue-600 font-medium">• Admin</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <Badge variant="outline" className="capitalize text-[11px] border-slate-200 text-slate-600">
                        {activity.type}
                      </Badge>
                      <span className={`font-bold text-sm tabular-nums-kpi ${getActivityColor(activity.type)}`}>
                        {activity.type === "spent" || activity.type === "penalty" ? "-" : "+"}
                        {activity.points.toLocaleString()}
                      </span>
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
