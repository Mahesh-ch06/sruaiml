import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Award, Crown, Medal, Search, TrendingUp, Trophy, Users } from "lucide-react";
import { useLeaderboard } from "@/hooks/useLeaderboard";

interface LeaderboardEntry {
  uid: string;
  email: string;
  fullName?: string;
  displayName?: string;
  department?: string;
  activityPoints: number;
  rank: number;
  isCurrentUser?: boolean;
}

export const LeaderboardPage = () => {
  const { leaderboardUsers, loading, error } = useLeaderboard();
  const [searchTerm, setSearchTerm] = useState("");

  const getUserDisplayName = (user: LeaderboardEntry) =>
    user.fullName || user.displayName || user.email.split("@")[0];

  const getAvatarInitials = (user: LeaderboardEntry) => {
    const source = user.fullName || user.displayName || user.email;
    return source
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Trophy className="h-4 w-4 text-amber-500" />;
    if (rank === 2) return <Medal className="h-4 w-4 text-slate-400" />;
    if (rank === 3) return <Award className="h-4 w-4 text-amber-700" />;
    return <span className="text-xs font-mono font-semibold text-slate-500">#{rank}</span>;
  };

  const filteredUsers =
    (leaderboardUsers as LeaderboardEntry[] | undefined)?.filter((user) => {
      if (searchTerm === "") return true;
      return (
        getUserDisplayName(user).toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }) || [];

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-950">Leaderboard</h2>
          <p className="text-sm text-slate-500">Cohort rankings across club activities</p>
        </div>
        <div className="flex items-center justify-center py-14">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-200 border-t-blue-600" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-slate-200 bg-white">
        <CardContent className="py-12 text-center">
          <p className="text-red-600 font-medium mb-1">Unable to load leaderboard</p>
          <p className="text-xs text-slate-500">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!leaderboardUsers || leaderboardUsers.length === 0) {
    return (
      <Card className="border-slate-200 bg-white">
        <CardContent className="py-12 text-center">
          <Users className="h-10 w-10 mx-auto text-slate-300 mb-3" />
          <h3 className="text-base font-semibold text-slate-900">No members ranked yet</h3>
          <p className="text-sm text-slate-500 mt-1">Be the first to earn activity points.</p>
        </CardContent>
      </Card>
    );
  }

  const topThree = filteredUsers.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-950 flex items-center gap-2">
            <Crown className="h-6 w-6 text-blue-600" />
            Leaderboard
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Live member rankings based on verified club activity points
          </p>
        </div>

        <div className="flex items-center gap-6 bg-white border border-slate-200/90 rounded-xl px-4 py-2.5 shadow-xs">
          <div>
            <p className="text-lg font-bold text-slate-950 tabular-nums-kpi leading-none">
              {filteredUsers.length}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Members</p>
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div>
            <p className="text-lg font-bold text-blue-600 tabular-nums-kpi leading-none">
              {filteredUsers.reduce((sum, u) => sum + u.activityPoints, 0).toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">Total Points</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search members by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 h-10 bg-white border-slate-200/90 shadow-xs"
        />
      </div>

      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {topThree.map((student) => (
            <Card
              key={student.uid}
              className={`border bg-white shadow-xs rounded-xl ${
                student.rank === 1
                  ? "border-amber-300 ring-1 ring-amber-200/60"
                  : student.isCurrentUser
                  ? "border-blue-300 ring-1 ring-blue-200"
                  : "border-slate-200/90"
              }`}
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <Badge
                    variant="outline"
                    className={`font-mono text-xs ${
                      student.rank === 1
                        ? "border-amber-300 bg-amber-50 text-amber-800"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    Rank #{student.rank}
                  </Badge>
                  {getRankBadge(student.rank)}
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-11 w-11 border border-slate-200">
                    <AvatarFallback className="bg-slate-950 text-white text-xs font-bold">
                      {getAvatarInitials(student)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm text-slate-950 truncate">
                      {getUserDisplayName(student)}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      {student.isCurrentUser && (
                        <Badge className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] px-1.5 py-0 hover:bg-blue-50">
                          You
                        </Badge>
                      )}
                      {student.department && (
                        <span className="text-[11px] text-slate-500 capitalize truncate">
                          {student.department.replace(/-/g, " ")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                  <span className="text-xs text-slate-500">Activity Points</span>
                  <span className="text-xl font-bold text-slate-950 tabular-nums-kpi">
                    {student.activityPoints.toLocaleString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Full Rankings */}
      <Card className="border-slate-200/90 bg-white shadow-xs rounded-xl">
        <CardHeader className="pb-3 border-b border-slate-100">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-950">
            <TrendingUp className="h-4 w-4 text-blue-600" />
            Full Standings
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-5">
          {filteredUsers.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredUsers.map((student) => (
                <div
                  key={student.uid}
                  className={`flex items-center justify-between py-3 px-3 rounded-lg transition-colors gap-3 ${
                    student.isCurrentUser ? "bg-blue-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-7 flex items-center justify-center shrink-0">
                      {getRankBadge(student.rank)}
                    </div>
                    <Avatar className="h-9 w-9 border border-slate-200 shrink-0">
                      <AvatarFallback className="bg-slate-900 text-white text-xs font-semibold">
                        {getAvatarInitials(student)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-slate-900 truncate">
                          {getUserDisplayName(student)}
                        </span>
                        {student.isCurrentUser && (
                          <Badge className="bg-blue-100 text-blue-700 border-0 text-[10px] px-1.5 py-0">
                            You
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {student.department ? student.department.replace(/-/g, " ") : "Member"} •{" "}
                        {student.email}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-sm sm:text-base text-slate-950 tabular-nums-kpi">
                      {student.activityPoints.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-slate-500">pts</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-sm text-slate-500">
              No members matching &ldquo;{searchTerm}&rdquo;.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};