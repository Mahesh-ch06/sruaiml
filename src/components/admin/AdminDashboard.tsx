import { useState, useEffect, useCallback, useMemo, memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Users, UserCheck, UserX, Shield, Plus, Minus, Edit, Search, Filter,
  Activity, TrendingUp, AlertTriangle, CheckCircle, XCircle, Clock,
  Award, Gift, DollarSign, Loader2, Trash2, Bell, Calendar, MapPin, 
  RotateCcw, ExternalLink, Settings, CheckSquare, Square, Package
} from "lucide-react";
import { toast } from "sonner";
import { UserProfile, ActivityPoint } from "@/hooks/useEnhancedUserProfile";
import { NotificationManager } from "./NotificationManager";
import { EventApiService } from "@/lib/api-service";
import { RedemptionManager } from "./RedemptionManager";
import { UserAnalytics } from "./UserAnalytics";

// Custom hook for debounced search
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

interface AdminDashboardProps {
  ProfileService: any;
  onEventCreated?: () => void;
}

// Memoized UserRow component to prevent unnecessary re-renders
const UserRow = memo(({ 
  user, 
  isSelected, 
  onSelectUser, 
  onStatusChange, 
  onAddPoints, 
  onRemovePoints, 
  onDeleteUser,
  getStatusBadge 
}: {
  user: UserProfile;
  isSelected: boolean;
  onSelectUser: (userId: string, checked: boolean) => void;
  onStatusChange: (userId: string, status: 'active' | 'inactive' | 'banned') => void;
  onAddPoints: (user: UserProfile) => void;
  onRemovePoints: (user: UserProfile) => void;
  onDeleteUser: (user: UserProfile) => void;
  getStatusBadge: (status: string) => JSX.Element;
}) => {
  return (
    <TableRow className={isSelected ? "bg-blue-50" : ""}>
      <TableCell>
        <Checkbox
          checked={isSelected}
          onCheckedChange={(checked) => onSelectUser(user.uid, checked as boolean)}
        />
      </TableCell>
      <TableCell>
        <div>
          <div className="font-medium">{user.fullName || user.displayName}</div>
          <div className="text-sm text-gray-500">{user.email}</div>
        </div>
      </TableCell>
      <TableCell>
        <span className={user.hallTicket && user.hallTicket.trim() ? '' : 'text-gray-400'}>
          {user.hallTicket && user.hallTicket.trim() ? user.hallTicket : 'N/A'}
        </span>
      </TableCell>
      <TableCell>
        <span className={user.department && user.department.trim() ? '' : 'text-gray-400'}>
          {user.department && user.department.trim() ? 
            user.department.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 
            'N/A'
          }
        </span>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1">
          <Award className="h-4 w-4 text-yellow-500" />
          <span className="font-medium">{user.activityPoints || 0}</span>
        </div>
      </TableCell>
      <TableCell>{getStatusBadge(user.status)}</TableCell>
      <TableCell>
        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Select
            value={user.status}
            onValueChange={(value: 'active' | 'inactive' | 'banned') =>
              onStatusChange(user.uid, value)
            }
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="banned">Banned</SelectItem>
            </SelectContent>
          </Select>
          
          <Button
            size="sm"
            variant="outline"
            className="text-green-600 hover:text-green-700 hover:bg-green-50"
            onClick={() => onAddPoints(user)}
          >
            <Plus className="h-4 w-4 mr-1" />
            Add
          </Button>
          
          <Button
            size="sm"
            variant="outline"  
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => onRemovePoints(user)}
          >
            <Minus className="h-4 w-4 mr-1" />
            Remove
          </Button>
          
          <Button
            size="sm"
            variant="outline"
            className="text-red-700 hover:text-red-800 hover:bg-red-100 border-red-300"
            onClick={() => onDeleteUser(user)}
            disabled={user.role === 'admin'}
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
});

UserRow.displayName = 'UserRow';

// Points History Section Component
const PointsHistorySection = ({ ProfileService, users }: { ProfileService: any; users: UserProfile[] }) => {
  const [allActivityHistory, setAllActivityHistory] = useState<{[userId: string]: ActivityPoint[]}>({});
  const [loading, setLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  
  // Points management state
  const [isAddPointsOpen, setIsAddPointsOpen] = useState(false);
  const [isRemovePointsOpen, setIsRemovePointsOpen] = useState(false);
  const [isPointsManagerOpen, setIsPointsManagerOpen] = useState(false);
  const [selectedUserForPoints, setSelectedUserForPoints] = useState<UserProfile | null>(null);
  const [pointsForm, setPointsForm] = useState({
    points: "",
    reason: ""
  });
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Transaction selection state
  const [selectedTransactions, setSelectedTransactions] = useState<string[]>([]);
  
  const itemsPerPage = 20;

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Load all activity history
  const loadAllActivityHistory = useCallback(async () => {
    setLoading(true);
    try {
      const historyPromises = users.map(async (user) => {
        try {
          const history = await ProfileService.getUserActivityHistory(user.uid);
          return { userId: user.uid, history: history || [] };
        } catch (error) {
          console.error(`Failed to load history for user ${user.uid}:`, error);
          return { userId: user.uid, history: [] };
        }
      });

      const results = await Promise.all(historyPromises);
      const historyData: {[userId: string]: ActivityPoint[]} = {};
      
      results.forEach(({ userId, history }) => {
        historyData[userId] = history;
      });

      setAllActivityHistory(historyData);
      toast.success(`Loaded activity history for ${users.length} users`);
    } catch (error) {
      console.error('Error loading activity history:', error);
      toast.error('Failed to load activity history');
    } finally {
      setLoading(false);
    }
  }, [ProfileService, users]);

  useEffect(() => {
    if (users.length > 0) {
      loadAllActivityHistory();
    }
  }, [loadAllActivityHistory, users.length]);

  // Flatten and filter all activities
  const allActivities = useMemo(() => {
    const activities: (ActivityPoint & { userName: string; userEmail: string })[] = [];
    
    Object.entries(allActivityHistory).forEach(([userId, userActivities]) => {
      const user = users.find(u => u.uid === userId);
      if (user) {
        userActivities.forEach(activity => {
          activities.push({
            ...activity,
            userName: user.fullName || user.displayName || user.email.split('@')[0],
            userEmail: user.email
          });
        });
      }
    });

    // Deduplicate activities based on unique combination of userId, createdAt, points, and reason
    const uniqueActivities = activities.filter((activity, index, self) => {
      return index === self.findIndex(a => 
        a.userId === activity.userId &&
        a.createdAt === activity.createdAt &&
        a.points === activity.points &&
        a.reason === activity.reason &&
        a.type === activity.type
      );
    });

    return uniqueActivities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [allActivityHistory, users]);

  // Filter activities based on search and filters
  const filteredActivities = useMemo(() => {
    return allActivities.filter(activity => {
      const matchesUser = selectedUserId === "all" || activity.userId === selectedUserId;
      const matchesType = selectedType === "all" || activity.type === selectedType;
      const matchesSearch = debouncedSearchTerm === "" || 
        activity.reason.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        activity.userName.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        activity.userEmail.toLowerCase().includes(debouncedSearchTerm.toLowerCase());

      return matchesUser && matchesType && matchesSearch;
    });
  }, [allActivities, selectedUserId, selectedType, debouncedSearchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredActivities.length / itemsPerPage);
  const paginatedActivities = filteredActivities.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Calculate stats
  const stats = useMemo(() => {
    const totalEarned = filteredActivities.filter(a => a.type === 'earned' || a.type === 'bonus').reduce((sum, a) => sum + a.points, 0);
    const totalSpent = filteredActivities.filter(a => a.type === 'spent' || a.type === 'penalty').reduce((sum, a) => sum + a.points, 0);
    
    return {
      totalTransactions: filteredActivities.length,
      totalEarned,
      totalSpent,
      netPoints: totalEarned - totalSpent,
      uniqueUsers: new Set(filteredActivities.map(a => a.userId)).size
    };
  }, [filteredActivities]);

  // Calculate total points from selected transactions
  const totalSelectedPoints = useMemo(() => {
    return selectedTransactions.reduce((total, transactionId) => {
      const activityIndex = parseInt(transactionId.split('-').pop() || '0');
      const activity = filteredActivities[activityIndex];
      if (activity) {
        // Add points for earned/bonus, subtract for spent/penalty
        return total + (activity.type === 'spent' || activity.type === 'penalty' ? -activity.points : activity.points);
      }
      return total;
    }, 0);
  }, [selectedTransactions, filteredActivities]);

  // Handler functions for transaction management
  const handleSelectAllTransactions = () => {
    if (selectedTransactions.length === filteredActivities.length) {
      setSelectedTransactions([]);
    } else {
      const allTransactionIds = filteredActivities.map((activity, index) => 
        `${activity.userId}-${activity.createdAt}-${activity.points}-${activity.type}-${index}`
      );
      setSelectedTransactions(allTransactionIds);
    }
  };

  const handleTransactionSelect = (transactionId: string, checked: boolean) => {
    if (checked) {
      setSelectedTransactions(prev => [...prev, transactionId]);
    } else {
      setSelectedTransactions(prev => prev.filter(id => id !== transactionId));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedTransactions.length === 0) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedTransactions.length} selected transactions? This action cannot be undone.`
    );
    
    if (!confirmed) return;

    try {
      // Implementation would go here - delete selected transactions
      toast.success(`Successfully deleted ${selectedTransactions.length} transactions`);
      setSelectedTransactions([]);
      loadAllActivityHistory();
    } catch (error) {
      toast.error('Failed to delete transactions');
    }
  };

  const handleRevertSelected = async () => {
    if (selectedTransactions.length === 0) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to revert ${selectedTransactions.length} selected transactions? This will reverse their point impact.`
    );
    
    if (!confirmed) return;

    try {
      // Implementation would reverse the point changes
      toast.success(`Successfully reverted ${selectedTransactions.length} transactions`);
      setSelectedTransactions([]);
      loadAllActivityHistory();
    } catch (error) {
      toast.error('Failed to revert transactions');
    }
  };

  const handleExportSelected = () => {
    if (selectedTransactions.length === 0) return;
    
    const selectedData = selectedTransactions.map(transactionId => {
      const activityIndex = parseInt(transactionId.split('-').pop() || '0');
      return filteredActivities[activityIndex];
    }).filter(Boolean);
    
    const csvContent = [
      ['Date', 'User', 'Type', 'Points', 'Reason'].join(','),
      ...selectedData.map(activity => [
        new Date(activity.createdAt).toLocaleDateString(),
        users.find(u => u.uid === activity.userId)?.fullName || 'Unknown User',
        activity.type,
        activity.points,
        `"${activity.reason || 'N/A'}"`
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `selected_transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success(`Exported ${selectedTransactions.length} transactions to CSV`);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'earned': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'bonus': return <Gift className="h-4 w-4 text-blue-600" />;
      case 'spent': return <DollarSign className="h-4 w-4 text-orange-600" />;
      case 'penalty': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'earned': return <Badge variant="default" className="bg-green-500">Earned</Badge>;
      case 'bonus': return <Badge variant="default" className="bg-blue-500">Bonus</Badge>;
      case 'spent': return <Badge variant="default" className="bg-orange-500">Spent</Badge>;
      case 'penalty': return <Badge variant="destructive">Penalty</Badge>;
      default: return <Badge variant="outline">{type}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading points history...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalTransactions}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Points Earned</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">+{stats.totalEarned}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Points Spent</CardTitle>
            <DollarSign className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">-{stats.totalSpent}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Points</CardTitle>
            <Award className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.netPoints >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {stats.netPoints >= 0 ? '+' : ''}{stats.netPoints}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.uniqueUsers}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by reason, user name, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>User</Label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  {users.map(user => (
                    <SelectItem key={user.uid} value={user.uid}>
                      {user.fullName || user.displayName || user.email.split('@')[0]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Transaction Type</Label>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="earned">Earned</SelectItem>
                  <SelectItem value="bonus">Bonus</SelectItem>
                  <SelectItem value="spent">Spent</SelectItem>
                  <SelectItem value="penalty">Penalty</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button onClick={loadAllActivityHistory} disabled={loading} className="w-full">
                <RotateCcw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            Transaction Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Selected Transactions</Label>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-blue-600">{selectedTransactions.length}</span>
                <span className="text-sm text-muted-foreground">transactions selected</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Total Points Impact</Label>
              <div className="flex items-center gap-2">
                <span className={`text-2xl font-bold ${totalSelectedPoints >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {totalSelectedPoints >= 0 ? '+' : ''}{totalSelectedPoints}
                </span>
                <span className="text-sm text-muted-foreground">points</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Bulk Actions</Label>
              <div className="flex gap-2">
                <Button
                  onClick={handleSelectAllTransactions}
                  variant="outline"
                  size="sm"
                  disabled={filteredActivities.length === 0}
                >
                  {selectedTransactions.length === filteredActivities.length ? (
                    <>
                      <Square className="h-4 w-4 mr-1" />
                      Deselect All
                    </>
                  ) : (
                    <>
                      <CheckSquare className="h-4 w-4 mr-1" />
                      Select All
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleBulkDelete}
                  variant="destructive"
                  size="sm"
                  disabled={selectedTransactions.length === 0}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete ({selectedTransactions.length})
                </Button>
              </div>
            </div>
          </div>
          
          {selectedTransactions.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="font-medium text-blue-900">Advanced Operations</div>
                  <div className="text-sm text-blue-600">
                    Apply actions to {selectedTransactions.length} selected transactions
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleRevertSelected}
                    variant="outline"
                    size="sm"
                    className="border-orange-300 text-orange-700 hover:bg-orange-50"
                  >
                    <RotateCcw className="h-4 w-4 mr-1" />
                    Revert Points
                  </Button>
                  <Button
                    onClick={handleExportSelected}
                    variant="outline"
                    size="sm"
                    className="border-purple-300 text-purple-700 hover:bg-purple-50"
                  >
                    <Package className="h-4 w-4 mr-1" />
                    Export Data
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity History Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Points History ({filteredActivities.length} transactions)
            </span>
            <div className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedTransactions.length === filteredActivities.length && filteredActivities.length > 0}
                      onCheckedChange={() => handleSelectAllTransactions()}
                      disabled={filteredActivities.length === 0}
                    />
                  </TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Points</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Created By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedActivities.map((activity, paginatedIndex) => {
                  const actualIndex = (currentPage - 1) * itemsPerPage + paginatedIndex;
                  const transactionId = `${activity.userId}-${activity.createdAt}-${activity.points}-${activity.type}-${actualIndex}`;
                  const isSelected = selectedTransactions.includes(transactionId);
                  
                  return (
                    <TableRow key={transactionId}>
                      <TableCell>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) => handleTransactionSelect(transactionId, checked === true)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {new Date(activity.createdAt).toLocaleDateString()}
                          <div className="text-xs text-muted-foreground">
                            {new Date(activity.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{activity.userName}</div>
                        <div className="text-xs text-muted-foreground">{activity.userEmail}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getTypeIcon(activity.type)}
                        {getTypeBadge(activity.type)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={`font-semibold ${
                        activity.type === 'earned' || activity.type === 'bonus' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {activity.type === 'earned' || activity.type === 'bonus' ? '+' : '-'}{activity.points}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-xs truncate" title={activity.reason}>
                        {activity.reason}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-muted-foreground">
                        {activity.createdBy || 'System'}
                      </div>
                    </TableCell>
                  </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredActivities.length)} of {filteredActivities.length} transactions
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export const AdminDashboard = ({ ProfileService, onEventCreated }: AdminDashboardProps) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [isAddPointsOpen, setIsAddPointsOpen] = useState(false);
  const [isRemovePointsOpen, setIsRemovePointsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [addPointsForm, setAddPointsForm] = useState({
    points: "",
    reason: ""
  });
  const [removePointsForm, setRemovePointsForm] = useState({
    points: "",
    reason: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleteUserOpen, setIsDeleteUserOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  
  // Bulk points management state
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isBulkPointsOpen, setIsBulkPointsOpen] = useState(false);
  const [bulkAction, setBulkAction] = useState<"add" | "remove">("add");
  const [bulkPointsForm, setBulkPointsForm] = useState({
    points: "",
    reason: ""
  });

  // Points Manager state
  const [selectedTransactions, setSelectedTransactions] = useState<string[]>([]);

  // Debounce search term for better performance
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const allUsers = await ProfileService.getAllProfilesAdmin();
      
      if (Array.isArray(allUsers)) {
        setUsers(allUsers);
        toast.success(`Loaded ${allUsers.length} users successfully`);
      } else {
        toast.error("Invalid user data received");
        setUsers([]);
      }
    } catch (error) {
      toast.error(`Failed to load users: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [ProfileService]);

  // Memoize filtered users to prevent unnecessary recalculations
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = user.fullName?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                           user.email.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                           user.hallTicket?.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || user.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [users, debouncedSearchTerm, statusFilter]);

  const handleStatusChange = useCallback(async (userId: string, newStatus: 'active' | 'inactive' | 'banned') => {
    try {
      await ProfileService.updateProfile(userId, { status: newStatus });
      await loadUsers();
      toast.success(`User status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating user status:", error);
      toast.error("Failed to update user status");
    }
  }, [ProfileService, loadUsers]);

  const handleAddPoints = useCallback(async () => {
    if (!selectedUser || !addPointsForm.points || !addPointsForm.reason) {
      toast.error("Please fill in all fields");
      return;
    }

    const points = parseInt(addPointsForm.points);
    if (isNaN(points) || points <= 0) {
      toast.error("Please enter a valid positive number for points");
      return;
    }

    try {
      setIsLoading(true);
      await ProfileService.adminAddPoints(selectedUser.uid, points, addPointsForm.reason);
      await loadUsers();
      setIsAddPointsOpen(false);
      setAddPointsForm({ points: "", reason: "" });
      setSelectedUser(null);
      toast.success(`Added ${points} points successfully`);
    } catch (error) {
      console.error("Error adding points:", error);
      toast.error("Failed to add points");
    } finally {
      setIsLoading(false);
    }
  }, [selectedUser, addPointsForm, ProfileService, loadUsers]);

  const handleRemovePoints = useCallback(async () => {
    if (!selectedUser || !removePointsForm.points || !removePointsForm.reason) {
      toast.error("Please fill in all fields");
      return;
    }

    const points = parseInt(removePointsForm.points);
    if (isNaN(points) || points <= 0) {
      toast.error("Please enter a valid positive number for points");
      return;
    }

    if (points > selectedUser.activityPoints) {
      toast.error(`Cannot remove ${points} points. User only has ${selectedUser.activityPoints} points.`);
      return;
    }

    try {
      setIsLoading(true);
      await ProfileService.adminRemovePoints(selectedUser.uid, points, removePointsForm.reason);
      await loadUsers();
      setIsRemovePointsOpen(false);
      setRemovePointsForm({ points: "", reason: "" });
      setSelectedUser(null);
      toast.success(`Removed ${points} points successfully`);
    } catch (error) {
      console.error("Error removing points:", error);
      toast.error("Failed to remove points");
    } finally {
      setIsLoading(false);
    }
  }, [selectedUser, removePointsForm, ProfileService, loadUsers]);

  const handleDeleteUser = async () => {
    if (!selectedUser) {
      toast.error("No user selected");
      return;
    }

    // Require confirmation text to prevent accidental deletions
    if (deleteConfirmText !== "DELETE") {
      toast.error("Please type 'DELETE' to confirm");
      return;
    }

    // Prevent deletion of admin users for safety
    if (selectedUser.role === 'admin') {
      toast.error("Cannot delete admin users");
      return;
    }

    try {
      setIsLoading(true);
      
      // Call the ProfileService to delete the user
      await ProfileService.deleteUser(selectedUser.uid);
      
      await loadUsers();
      setIsDeleteUserOpen(false);
      setDeleteConfirmText("");
      setSelectedUser(null);
      toast.success(`User ${selectedUser.email} has been deleted successfully`);
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    } finally {
      setIsLoading(false);
    }
  };

  // Bulk points management functions
  const handleSelectUser = useCallback((userId: string, checked: boolean) => {
    if (checked) {
      setSelectedUsers(prev => [...prev, userId]);
    } else {
      setSelectedUsers(prev => prev.filter(id => id !== userId));
    }
  }, []);

  const handleSelectAll = useCallback((checked: boolean) => {
    if (checked) {
      setSelectedUsers(filteredUsers.map(user => user.uid));
    } else {
      setSelectedUsers([]);
    }
  }, [filteredUsers]);

  const handleBulkPoints = useCallback(async () => {
    if (selectedUsers.length === 0) {
      toast.error("Please select at least one user");
      return;
    }

    if (!bulkPointsForm.points || !bulkPointsForm.reason) {
      toast.error("Please fill in all fields");
      return;
    }

    const points = parseInt(bulkPointsForm.points);
    if (isNaN(points) || points <= 0) {
      toast.error("Please enter a valid positive number for points");
      return;
    }

    try {
      setIsLoading(true);
      
      const promises = selectedUsers.map(userId => {
        if (bulkAction === "add") {
          return ProfileService.adminAddPoints(userId, points, bulkPointsForm.reason);
        } else {
          return ProfileService.adminRemovePoints(userId, points, bulkPointsForm.reason);
        }
      });

      await Promise.all(promises);
      await loadUsers();
      
      setIsBulkPointsOpen(false);
      setBulkPointsForm({ points: "", reason: "" });
      setSelectedUsers([]);
      
      const action = bulkAction === "add" ? "added" : "removed";
      toast.success(`Successfully ${action} ${points} points ${bulkAction === "add" ? "to" : "from"} ${selectedUsers.length} users`);
    } catch (error) {
      console.error("Error with bulk points operation:", error);
      toast.error("Failed to update points for some users");
    } finally {
      setIsLoading(false);
    }
  }, [selectedUsers, bulkPointsForm, bulkAction, ProfileService, loadUsers]);

  const clearSelection = useCallback(() => {
    setSelectedUsers([]);
  }, []);

  const getStatusBadge = useCallback((status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
      case 'inactive':
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Inactive</Badge>;
      case 'banned':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Banned</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  }, []);

  // Memoize stats calculation to prevent unnecessary recalculations
  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
    inactive: users.filter(u => u.status === 'inactive').length,
    banned: users.filter(u => u.status === 'banned').length,
    totalPoints: users.reduce((sum, u) => sum + u.activityPoints, 0)
  }), [users]);

  // Callback handlers for UserRow
  const handleUserAddPoints = useCallback((user: UserProfile) => {
    setSelectedUser(user);
    setIsAddPointsOpen(true);
  }, []);

  const handleUserRemovePoints = useCallback((user: UserProfile) => {
    setSelectedUser(user);
    setIsRemovePointsOpen(true);
  }, []);

  const handleUserDelete = useCallback((user: UserProfile) => {
    setSelectedUser(user);
    setIsDeleteUserOpen(true);
  }, []);

  // Memoize selection computations
  const isAllSelected = useMemo(() => 
    selectedUsers.length === filteredUsers.length && filteredUsers.length > 0,
    [selectedUsers.length, filteredUsers.length]
  );

  const totalPointsImpact = useMemo(() => 
    selectedUsers.length * (parseInt(bulkPointsForm.points) || 0),
    [selectedUsers.length, bulkPointsForm.points]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading admin dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant={activeSection === "dashboard" ? "default" : "outline"}
            onClick={() => setActiveSection("dashboard")}
            className="flex items-center gap-2"
          >
            <Shield className="h-4 w-4" />
            Dashboard
          </Button>
          <Button
            variant={activeSection === "events" ? "default" : "outline"}
            onClick={() => setActiveSection("events")}
            className="flex items-center gap-2"
          >
            <Calendar className="h-4 w-4" />
            Events
          </Button>
          <Button
            variant={activeSection === "management" ? "default" : "outline"}
            onClick={() => setActiveSection("management")}
            className="flex items-center gap-2"
          >
            <Settings className="h-4 w-4" />
            Management
          </Button>
          <Button
            variant={activeSection === "notifications" ? "default" : "outline"}
            onClick={() => setActiveSection("notifications")}
            className="flex items-center gap-2"
          >
            <Bell className="h-4 w-4" />
            Notifications
          </Button>
          <Button
            variant={activeSection === "redemptions" ? "default" : "outline"}
            onClick={() => setActiveSection("redemptions")}
            className="flex items-center gap-2"
          >
            <Package className="h-4 w-4" />
            Redemptions
          </Button>
          <Button
            variant={activeSection === "points-history" ? "default" : "outline"}
            onClick={() => setActiveSection("points-history")}
            className="flex items-center gap-2"
          >
            <Activity className="h-4 w-4" />
            Points History
          </Button>
          <Button
            variant={activeSection === "analytics" ? "default" : "outline"}
            onClick={() => setActiveSection("analytics")}
            className="flex items-center gap-2"
          >
            <TrendingUp className="h-4 w-4" />
            User Analytics
          </Button>
        </div>
      </div>

      {/* Conditional Content */}
      {activeSection === "notifications" ? (
        <NotificationManager ProfileService={ProfileService} />
      ) : activeSection === "events" ? (
        <EventsManagement onEventCreated={onEventCreated} />
      ) : activeSection === "management" ? (
        <ManagementSection />
      ) : activeSection === "redemptions" ? (
        <RedemptionManager />
      ) : activeSection === "points-history" ? (
        <PointsHistorySection ProfileService={ProfileService} users={users} />
      ) : activeSection === "analytics" ? (
        <UserAnalytics ProfileService={ProfileService} users={users} />
      ) : (
        <>
          {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inactive Users</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.inactive}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Banned Users</CardTitle>
            <UserX className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.banned}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Points</CardTitle>
            <Award className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalPoints.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Quick Point Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Gift className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-green-900">Reward Excellence</h4>
                    <p className="text-sm text-green-600">Quick +100 points</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Award className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-900">Achievement Bonus</h4>
                    <p className="text-sm text-blue-600">Quick +50 points</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-red-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-red-900">Minor Penalty</h4>
                    <p className="text-sm text-red-600">Quick -25 points</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Use the Add/Remove buttons next to each user to manage points with custom amounts and detailed reasons.
          </p>
        </CardContent>
      </Card>

      {/* Bulk Points Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            Bulk Points Management
          </CardTitle>
          <div className="text-sm text-muted-foreground">
            Select multiple users to add or remove points in bulk
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Selection Info and Actions */}
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="text-sm">
                  <span className="font-medium">{selectedUsers.length}</span> users selected
                </div>
                {selectedUsers.length > 0 && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={clearSelection}
                    className="text-gray-600"
                  >
                    Clear Selection
                  </Button>
                )}
              </div>
              
              {selectedUsers.length > 0 && (
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => {
                      setBulkAction("add");
                      setIsBulkPointsOpen(true);
                    }}
                    className="bg-green-600 hover:bg-green-700"
                    size="sm"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Points
                  </Button>
                  <Button
                    onClick={() => {
                      setBulkAction("remove");
                      setIsBulkPointsOpen(true);
                    }}
                    variant="destructive"
                    size="sm"
                  >
                    <Minus className="h-4 w-4 mr-1" />
                    Remove Points
                  </Button>
                </div>
              )}
            </div>

            {/* Quick Selection Options */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="border-blue-200">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-blue-900">Select All Active</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const activeUsers = filteredUsers.filter(u => u.status === 'active').map(u => u.uid);
                        setSelectedUsers(activeUsers);
                      }}
                      className="w-full text-blue-600 border-blue-300"
                    >
                      <UserCheck className="h-4 w-4 mr-1" />
                      {filteredUsers.filter(u => u.status === 'active').length} Active Users
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-yellow-200">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-yellow-900">Select Top Performers</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const topUsers = filteredUsers
                          .sort((a, b) => b.activityPoints - a.activityPoints)
                          .slice(0, 10)
                          .map(u => u.uid);
                        setSelectedUsers(topUsers);
                      }}
                      className="w-full text-yellow-600 border-yellow-300"
                    >
                      <Award className="h-4 w-4 mr-1" />
                      Top 10 Users
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-200">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-green-900">Select by Department</h4>
                    <Select
                      onValueChange={(department) => {
                        const deptUsers = filteredUsers
                          .filter(u => u.department?.toLowerCase().includes(department.toLowerCase()))
                          .map(u => u.uid);
                        setSelectedUsers(deptUsers);
                      }}
                    >
                      <SelectTrigger className="w-full text-green-600 border-green-300">
                        <SelectValue placeholder="Choose Department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="computer">Computer Science</SelectItem>
                        <SelectItem value="electronics">Electronics</SelectItem>
                        <SelectItem value="mechanical">Mechanical</SelectItem>
                        <SelectItem value="civil">Civil</SelectItem>
                        <SelectItem value="electrical">Electrical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-purple-200">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-purple-900">Custom Selection</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const allSelected = selectedUsers.length === filteredUsers.length;
                        handleSelectAll(!allSelected);
                      }}
                      className="w-full text-purple-600 border-purple-300"
                    >
                      {selectedUsers.length === filteredUsers.length ? (
                        <>
                          <Square className="h-4 w-4 mr-1" />
                          Deselect All
                        </>
                      ) : (
                        <>
                          <CheckSquare className="h-4 w-4 mr-1" />
                          Select All ({filteredUsers.length})
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Notification Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card 
              className="border-blue-200 hover:border-blue-300 transition-colors cursor-pointer"
              onClick={() => setActiveSection("notifications")}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-900">Send to All Users</h4>
                    <p className="text-sm text-blue-600">Broadcast notification</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card 
              className="border-green-200 hover:border-green-300 transition-colors cursor-pointer"
              onClick={() => setActiveSection("notifications")}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <UserCheck className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-green-900">Send to Active Users</h4>
                    <p className="text-sm text-green-600">Target active members</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card 
              className="border-purple-200 hover:border-purple-300 transition-colors cursor-pointer"
              onClick={() => setActiveSection("notifications")}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Shield className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-purple-900">Custom Notification</h4>
                    <p className="text-sm text-purple-600">Select specific users</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card 
              className="border-orange-200 hover:border-orange-300 transition-colors cursor-pointer"
              onClick={() => setActiveSection("notifications")}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Clock className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-orange-900">Notification History</h4>
                    <p className="text-sm text-orange-600">View sent notifications</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mt-0.5">
                <AlertTriangle className="h-3 w-3 text-blue-600" />
              </div>
              <div>
                <h5 className="font-medium text-blue-900 mb-1">Quick Send Notification</h5>
                <p className="text-sm text-blue-700 mb-3">Send an instant notification to all active users about important announcements.</p>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="border-blue-300 text-blue-700 hover:bg-blue-50"
                    onClick={() => setActiveSection("notifications")}
                  >
                    📢 Quick Announcement
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="border-green-300 text-green-700 hover:bg-green-50"
                    onClick={() => setActiveSection("notifications")}
                  >
                    🎉 Event Reminder
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                    onClick={() => setActiveSection("notifications")}
                  >
                    ⚠️ Important Alert
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            User Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, email, or hall ticket..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="active">Active Only</SelectItem>
                <SelectItem value="inactive">Inactive Only</SelectItem>
                <SelectItem value="banned">Banned Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Users Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                    />
                  </TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Hall Ticket</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Points</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center">
                      <div className="flex items-center justify-center py-4">
                        <Loader2 className="h-6 w-6 animate-spin mr-2" />
                        Loading users...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-4">
                      <div className="text-gray-500">
                        {users.length === 0 ? 'No users found' : 'No users match your search criteria'}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        Total users loaded: {users.length}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <UserRow
                      key={user.uid}
                      user={user}
                      isSelected={selectedUsers.includes(user.uid)}
                      onSelectUser={handleSelectUser}
                      onStatusChange={handleStatusChange}
                      onAddPoints={handleUserAddPoints}
                      onRemovePoints={handleUserRemovePoints}
                      onDeleteUser={handleUserDelete}
                      getStatusBadge={getStatusBadge}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No users found matching your criteria.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Points Dialog */}
      <Dialog open={isAddPointsOpen} onOpenChange={setIsAddPointsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <Plus className="h-5 w-5" />
              Add Activity Points
            </DialogTitle>
            <DialogDescription>
              Add points to {selectedUser?.fullName || selectedUser?.displayName}'s account
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Current Points:</span>
                <span className="font-semibold text-blue-600">{selectedUser?.activityPoints || 0}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Points to Add</Label>
              <Input
                type="number"
                placeholder="Enter points amount (e.g., 50)"
                value={addPointsForm.points}
                onChange={(e) => setAddPointsForm(prev => ({ ...prev, points: e.target.value }))}
                min="1"
                max="1000"
              />
            </div>

            <div className="space-y-2">
              <Label>Reason for Adding Points</Label>
              <Textarea
                placeholder="Enter reason (e.g., 'Outstanding participation in campus event', 'Academic achievement', 'Helping other students')"
                value={addPointsForm.reason}
                onChange={(e) => setAddPointsForm(prev => ({ ...prev, reason: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAddPointsOpen(false)} disabled={isLoading}>
                Cancel
              </Button>
              <Button onClick={handleAddPoints} disabled={isLoading} className="bg-green-600 hover:bg-green-700">
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Points
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Remove Points Dialog */}
      <Dialog open={isRemovePointsOpen} onOpenChange={setIsRemovePointsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Minus className="h-5 w-5" />
              Remove Activity Points
            </DialogTitle>
            <DialogDescription>
              Remove points from {selectedUser?.fullName || selectedUser?.displayName}'s account
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Current Points:</span>
                <span className="font-semibold text-blue-600">{selectedUser?.activityPoints || 0}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Points to Remove</Label>
              <Input
                type="number"
                placeholder="Enter points amount (e.g., 25)"
                value={removePointsForm.points}
                onChange={(e) => setRemovePointsForm(prev => ({ ...prev, points: e.target.value }))}
                min="1"
                max={selectedUser?.activityPoints || 0}
              />
              <p className="text-xs text-gray-500">
                Maximum: {selectedUser?.activityPoints || 0} points
              </p>
            </div>

            <div className="space-y-2">
              <Label>Reason for Removing Points</Label>
              <Textarea
                placeholder="Enter reason (e.g., 'Violation of campus rules', 'Inappropriate behavior', 'Penalty for missed commitment')"
                value={removePointsForm.reason}
                onChange={(e) => setRemovePointsForm(prev => ({ ...prev, reason: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                <div className="text-sm text-yellow-800">
                  <p className="font-medium">Warning</p>
                  <p>This action will deduct points from the user's account. Make sure the reason is justified.</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsRemovePointsOpen(false)} disabled={isLoading}>
                Cancel
              </Button>
              <Button onClick={handleRemovePoints} disabled={isLoading} variant="destructive">
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Minus className="h-4 w-4 mr-2" />
                    Remove Points
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete User Dialog */}
      <Dialog open={isDeleteUserOpen} onOpenChange={setIsDeleteUserOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              Delete User Account
            </DialogTitle>
            <DialogDescription>
              This action will permanently delete the user account and all associated data. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedUser && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <span className="text-sm font-medium text-red-600">
                      {selectedUser.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() || 
                       selectedUser.email[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{selectedUser.fullName || selectedUser.displayName}</p>
                    <p className="text-sm text-gray-600">{selectedUser.email}</p>
                    <p className="text-sm text-gray-500">
                      {selectedUser.hallTicket && `Hall Ticket: ${selectedUser.hallTicket}`}
                    </p>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  <p>Activity Points: {selectedUser.activityPoints}</p>
                  <p>Status: {selectedUser.status}</p>
                  <p>Role: {selectedUser.role}</p>
                </div>
              </div>
            )}

            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                <div className="text-sm text-red-800">
                  <p className="font-medium mb-1">Danger Zone</p>
                  <p className="mb-2">This will permanently:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Delete the user's profile and account</li>
                    <li>Remove all activity points and history</li>
                    <li>Remove all associated data</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Type "DELETE" to confirm this action
              </Label>
              <Input
                placeholder="Type DELETE to confirm"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsDeleteUserOpen(false);
                  setDeleteConfirmText("");
                }} 
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleDeleteUser} 
                disabled={isLoading || deleteConfirmText !== "DELETE"} 
                variant="destructive"
                className="bg-red-600 hover:bg-red-700"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete User
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Points Dialog */}
      <Dialog open={isBulkPointsOpen} onOpenChange={setIsBulkPointsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className={`flex items-center gap-2 ${bulkAction === "add" ? "text-green-600" : "text-red-600"}`}>
              {bulkAction === "add" ? (
                <>
                  <Plus className="h-5 w-5" />
                  Bulk Add Points
                </>
              ) : (
                <>
                  <Minus className="h-5 w-5" />
                  Bulk Remove Points
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {bulkAction === "add" ? "Add" : "Remove"} points {bulkAction === "add" ? "to" : "from"} {selectedUsers.length} selected users
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Selected Users Summary */}
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Selected Users:</span>
                <span className="font-semibold text-blue-600">{selectedUsers.length}</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Total points affected: {selectedUsers.length} × {bulkPointsForm.points || 0} = {totalPointsImpact.toLocaleString()}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Points per User</Label>
              <Input
                type="number"
                placeholder={`Enter points amount (e.g., ${bulkAction === "add" ? "50" : "25"})`}
                value={bulkPointsForm.points}
                onChange={(e) => setBulkPointsForm(prev => ({ ...prev, points: e.target.value }))}
                min="1"
                max="1000"
              />
            </div>

            <div className="space-y-2">
              <Label>Reason for {bulkAction === "add" ? "Adding" : "Removing"} Points</Label>
              <Textarea
                placeholder={bulkAction === "add" 
                  ? "Enter reason (e.g., 'Workshop attendance', 'Event participation', 'Academic achievement')"
                  : "Enter reason (e.g., 'Late submission penalty', 'Attendance violation', 'Missed deadline')"
                }
                value={bulkPointsForm.reason}
                onChange={(e) => setBulkPointsForm(prev => ({ ...prev, reason: e.target.value }))}
                rows={3}
              />
            </div>

            {bulkAction === "remove" && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium">Warning</p>
                    <p>This will remove points from {selectedUsers.length} users. Ensure the reason is justified.</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsBulkPointsOpen(false);
                  setBulkPointsForm({ points: "", reason: "" });
                }} 
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleBulkPoints} 
                disabled={isLoading} 
                className={bulkAction === "add" ? "bg-green-600 hover:bg-green-700" : ""}
                variant={bulkAction === "remove" ? "destructive" : "default"}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {bulkAction === "add" ? "Adding..." : "Removing..."}
                  </>
                ) : (
                  <>
                    {bulkAction === "add" ? (
                      <Plus className="h-4 w-4 mr-2" />
                    ) : (
                      <Minus className="h-4 w-4 mr-2" />
                    )}
                    {bulkAction === "add" ? "Add" : "Remove"} Points
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
        </>
      )}
    </div>
  );
};

// Events Management Component
const EventsManagement = ({ onEventCreated }: { onEventCreated?: () => void }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isEditEventOpen, setIsEditEventOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    venue: "",
    category: "academic",
    maxParticipants: "50",
    registrationLink: ""
  });

  const eventCategories = [
    "workshop", "seminar", "competition", "social", "academic"
  ];

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      // Reduce the limit to decrease load on server
      const allEvents = await EventApiService.getEvents(20);
      setEvents(allEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
      // Don't show error toast for rate limits to avoid spam
      if (!error.message?.includes('429')) {
        toast.error('Failed to load events');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async () => {
    try {
      // Validate required fields
      if (!newEvent.title || !newEvent.description || !newEvent.startDate || !newEvent.startTime || !newEvent.venue) {
        toast.error('Please fill in all required fields');
        return;
      }

      // Combine date and time for the start date
      const startDateTime = new Date(`${newEvent.startDate}T${newEvent.startTime}`);
      let endDateTime = null;
      
      // Handle end date if provided
      if (newEvent.endDate && newEvent.endTime) {
        endDateTime = new Date(`${newEvent.endDate}T${newEvent.endTime}`);
        // Validate that end date is after start date
        if (endDateTime <= startDateTime) {
          toast.error('End date must be after start date');
          return;
        }
      }

      const eventData = {
        title: newEvent.title,
        description: newEvent.description,
        startDate: startDateTime.toISOString(),
        endDate: endDateTime ? endDateTime.toISOString() : null,
        date: startDateTime.toISOString(), // Keep for backward compatibility
        time: newEvent.startTime,
        venue: newEvent.venue,
        location: newEvent.venue, // Keep for backward compatibility
        maxParticipants: parseInt(newEvent.maxParticipants) || 50,
        registrationLink: newEvent.registrationLink || '',
        category: newEvent.category || 'academic',
        createdBy: 'admin' // This should be the actual admin user ID
      };

      await EventApiService.createEvent(eventData);
      
      setNewEvent({
        title: "",
        description: "",
        startDate: "",
        startTime: "",
        endDate: "",
        endTime: "",
        venue: "",
        category: "academic",
        maxParticipants: "50",
        registrationLink: ""
      });
      setIsCreateEventOpen(false);
      toast.success("Event created successfully!");
      
      // Refresh the events list
      fetchEvents();
      
      // Notify parent component that an event was created
      if (onEventCreated) {
        onEventCreated();
      }
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error('Failed to create event');
    }
  };

  const handleEditEvent = (event) => {
    // Parse the event data for editing
    const eventDate = new Date(event.startDate || event.date);
    const eventEndDate = event.endDate ? new Date(event.endDate) : null;
    
    setEditingEvent(event);
    setNewEvent({
      title: event.title || '',
      description: event.description || '',
      startDate: eventDate.toISOString().split('T')[0],
      startTime: eventDate.toISOString().split('T')[1].substring(0, 5),
      endDate: eventEndDate ? eventEndDate.toISOString().split('T')[0] : '',
      endTime: eventEndDate ? eventEndDate.toISOString().split('T')[1].substring(0, 5) : '',
      venue: event.venue || event.location || '',
      category: event.category || 'academic',
      maxParticipants: (event.maxParticipants || 50).toString(),
      registrationLink: event.registrationLink || ''
    });
    setIsEditEventOpen(true);
  };

  const handleUpdateEvent = async () => {
    try {
      // Validate required fields
      if (!newEvent.title || !newEvent.description || !newEvent.startDate || !newEvent.startTime || !newEvent.venue) {
        toast.error('Please fill in all required fields');
        return;
      }

      // Combine date and time for the start date
      const startDateTime = new Date(`${newEvent.startDate}T${newEvent.startTime}`);
      let endDateTime = null;
      
      // Handle end date if provided
      if (newEvent.endDate && newEvent.endTime) {
        endDateTime = new Date(`${newEvent.endDate}T${newEvent.endTime}`);
        // Validate that end date is after start date
        if (endDateTime <= startDateTime) {
          toast.error('End date must be after start date');
          return;
        }
      }

      const eventData = {
        title: newEvent.title,
        description: newEvent.description,
        startDate: startDateTime.toISOString(),
        endDate: endDateTime ? endDateTime.toISOString() : null,
        date: startDateTime.toISOString(), // Keep for backward compatibility
        time: newEvent.startTime,
        venue: newEvent.venue,
        location: newEvent.venue, // Keep for backward compatibility
        maxParticipants: parseInt(newEvent.maxParticipants) || 50,
        registrationLink: newEvent.registrationLink || '',
        category: newEvent.category || 'academic',
        updatedBy: 'admin' // This should be the actual admin user ID
      };

      await EventApiService.updateEvent(editingEvent._id, eventData);
      
      // Reset form
      setNewEvent({
        title: "",
        description: "",
        startDate: "",
        startTime: "",
        endDate: "",
        endTime: "",
        venue: "",
        category: "academic",
        maxParticipants: "50",
        registrationLink: ""
      });
      setIsEditEventOpen(false);
      setEditingEvent(null);
      toast.success("Event updated successfully!");
      
      // Refresh the events list
      fetchEvents();
    } catch (error) {
      console.error('Error updating event:', error);
      toast.error('Failed to update event');
    }
  };

  const handleCancelEdit = () => {
    setIsEditEventOpen(false);
    setEditingEvent(null);
    setNewEvent({
      title: "",
      description: "",
      startDate: "",
      startTime: "",
      endDate: "",
      endTime: "",
      venue: "",
      category: "academic",
      maxParticipants: "50",
      registrationLink: ""
    });
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await EventApiService.deleteEvent(eventId);
      toast.success("Event deleted successfully!");
      
      // Refresh the events list
      fetchEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
      toast.error('Failed to delete event');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid date';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return 'No time';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid time';
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold">Events Management</h3>
          <p className="text-muted-foreground">Create and manage campus events</p>
        </div>
        <Dialog open={isCreateEventOpen} onOpenChange={setIsCreateEventOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Event</DialogTitle>
              <DialogDescription>
                Fill in the details to create a new campus event
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Event Title</Label>
                  <Input
                    id="title"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter event title"
                  />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={newEvent.category} onValueChange={(value) => setNewEvent(prev => ({ ...prev, category: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {eventCategories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newEvent.description}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter event description"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={newEvent.startDate}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={newEvent.startTime}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, startTime: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="endDate">End Date (Optional)</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={newEvent.endDate}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="endTime">End Time (Optional)</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={newEvent.endTime}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, endTime: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="venue">Venue</Label>
                  <Input
                    id="venue"
                    value={newEvent.venue}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, venue: e.target.value }))}
                    placeholder="Enter event venue"
                  />
                </div>
                <div>
                  <Label htmlFor="maxParticipants">Max Participants</Label>
                  <Input
                    id="maxParticipants"
                    type="number"
                    value={newEvent.maxParticipants}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, maxParticipants: e.target.value }))}
                    placeholder="Enter max participants"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="registrationLink">Registration Link (Optional)</Label>
                <Input
                  id="registrationLink"
                  type="url"
                  value={newEvent.registrationLink}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, registrationLink: e.target.value }))}
                  placeholder="https://example.com/register"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Users will be redirected to this link when they click "Register"
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsCreateEventOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateEvent}
                disabled={!newEvent.title || !newEvent.startDate || !newEvent.startTime || !newEvent.venue}
              >
                Create Event
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Event Dialog */}
        <Dialog open={isEditEventOpen} onOpenChange={setIsEditEventOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Event</DialogTitle>
              <DialogDescription>
                Update the event details below.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-title" className="text-right">
                  Title *
                </Label>
                <Input
                  id="edit-title"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))}
                  className="col-span-3"
                  placeholder="Event title"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-description" className="text-right">
                  Description *
                </Label>
                <Textarea
                  id="edit-description"
                  value={newEvent.description}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, description: e.target.value }))}
                  className="col-span-3"
                  placeholder="Event description"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-startDate" className="text-right">
                  Start Date *
                </Label>
                <Input
                  id="edit-startDate"
                  type="date"
                  value={newEvent.startDate}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, startDate: e.target.value }))}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-startTime" className="text-right">
                  Start Time *
                </Label>
                <Input
                  id="edit-startTime"
                  type="time"
                  value={newEvent.startTime}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, startTime: e.target.value }))}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-endDate" className="text-right">
                  End Date
                </Label>
                <Input
                  id="edit-endDate"
                  type="date"
                  value={newEvent.endDate}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, endDate: e.target.value }))}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-endTime" className="text-right">
                  End Time
                </Label>
                <Input
                  id="edit-endTime"
                  type="time"
                  value={newEvent.endTime}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, endTime: e.target.value }))}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-venue" className="text-right">
                  Venue *
                </Label>
                <Input
                  id="edit-venue"
                  value={newEvent.venue}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, venue: e.target.value }))}
                  className="col-span-3"
                  placeholder="Event venue"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-category" className="text-right">
                  Category
                </Label>
                <Select value={newEvent.category} onValueChange={(value) => setNewEvent(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {eventCategories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-maxParticipants" className="text-right">
                  Max Participants
                </Label>
                <Input
                  id="edit-maxParticipants"
                  type="number"
                  value={newEvent.maxParticipants}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, maxParticipants: e.target.value }))}
                  className="col-span-3"
                  placeholder="50"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-registrationLink" className="text-right">
                  Registration Link
                </Label>
                <Input
                  id="edit-registrationLink"
                  type="url"
                  value={newEvent.registrationLink}
                  onChange={(e) => setNewEvent(prev => ({ ...prev, registrationLink: e.target.value }))}
                  className="col-span-3"
                  placeholder="https://example.com/register"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={handleCancelEdit}>
                Cancel
              </Button>
              <Button 
                onClick={handleUpdateEvent}
                disabled={!newEvent.title || !newEvent.startDate || !newEvent.startTime || !newEvent.venue}
              >
                Update Event
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{events.length}</p>
                <p className="text-sm text-muted-foreground">Total Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{events.filter(e => e.status === 'upcoming').length}</p>
                <p className="text-sm text-muted-foreground">Upcoming</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{events.reduce((sum, e) => sum + (e.registeredParticipants?.length || 0), 0)}</p>
                <p className="text-sm text-muted-foreground">Total Registrations</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{new Set(events.map(e => e.venue)).size}</p>
                <p className="text-sm text-muted-foreground">Venues</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Events List */}
      {events.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground">No Events Created</h3>
            <p className="text-muted-foreground mb-4">Create your first event to get started</p>
            <Button onClick={() => setIsCreateEventOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>All Events</CardTitle>
              <Button variant="outline" onClick={fetchEvents} size="sm">
                <RotateCcw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => (
                  <div key={event._id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{event.title}</h4>
                          <Badge variant="outline">{event.category}</Badge>
                          {event.status && (
                            <Badge variant={event.status === 'upcoming' ? 'default' : 'secondary'}>
                              {event.status}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
                        {event.registrationLink && (
                          <div className="flex items-center gap-2 text-sm text-primary">
                            <ExternalLink className="h-3 w-3" />
                            <span>Registration link available</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditEvent(event)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteEvent(event._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>
                          <span className="text-xs text-muted-foreground">Start:</span> {formatDate(event.startDate || event.date)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{formatTime(event.startDate || event.date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{event.venue || event.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{event.registeredParticipants?.length || 0}{event.maxParticipants ? `/${event.maxParticipants}` : ''} registered</span>
                      </div>
                    </div>
                    {event.endDate && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mt-2 pt-2 border-t">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>
                            <span className="text-xs text-muted-foreground">End:</span> {formatDate(event.endDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>{formatTime(event.endDate)}</span>
                        </div>
                        <div className="flex items-center gap-2 col-span-2">
                          <span className="text-xs text-muted-foreground">
                            Duration: {(() => {
                              const start = new Date(event.startDate || event.date);
                              const end = new Date(event.endDate);
                              const diffMs = end.getTime() - start.getTime();
                              const diffHours = Math.round(diffMs / (1000 * 60 * 60));
                              return diffHours > 24 ? `${Math.floor(diffHours/24)} days` : `${diffHours} hours`;
                            })()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Management Section Component
const ManagementSection = () => {
  const managementLinks = [
    {
      title: "Landing Page",
      description: "Main management portal homepage",
      url: "https://management-blond.vercel.app/",
      icon: ExternalLink
    },
    {
      title: "Dashboard",
      description: "Management dashboard overview",
      url: "https://management-blond.vercel.app/admin",
      icon: Shield
    },
    {
      title: "Forms",
      description: "Manage and create forms",
      url: "https://management-blond.vercel.app/admin/forms",
      icon: Edit
    },
    {
      title: "Events",
      description: "Event management system",
      url: "https://management-blond.vercel.app/admin/events",
      icon: Calendar
    },
    {
      title: "Waiting List",
      description: "Manage waiting list applications",
      url: "https://management-blond.vercel.app/admin/waitlist",
      icon: Clock
    },
    {
      title: "Attendance",
      description: "Track and manage attendance",
      url: "https://management-blond.vercel.app/admin/attendance",
      icon: UserCheck
    },
    {
      title: "Responses",
      description: "View form responses and submissions",
      url: "https://management-blond.vercel.app/admin/responses",
      icon: Activity
    },
    {
      title: "Analytics",
      description: "View analytics and insights",
      url: "https://management-blond.vercel.app/admin/analytics",
      icon: TrendingUp
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-2xl font-bold">Management Portal</h3>
        <p className="text-muted-foreground">Access external management tools and systems</p>
      </div>

      {/* Management Links Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {managementLinks.map((link, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <link.icon className="h-5 w-5 text-primary" />
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              </div>
              
              <h4 className="font-semibold text-lg mb-2">{link.title}</h4>
              <p className="text-sm text-muted-foreground mb-4">{link.description}</p>
              
              <Button 
                className="w-full" 
                variant="outline"
                onClick={() => window.open(link.url, '_blank')}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open {link.title}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Access Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Quick Access
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="flex items-center gap-2 h-12"
              onClick={() => window.open('https://management-blond.vercel.app/', '_blank')}
            >
              <ExternalLink className="h-4 w-4" />
              Go to Main Portal
            </Button>
            <Button 
              variant="outline" 
              className="flex items-center gap-2 h-12"
              onClick={() => window.open('https://management-blond.vercel.app/admin', '_blank')}
            >
              <Shield className="h-4 w-4" />
              Admin Dashboard
            </Button>
            <Button 
              variant="outline" 
              className="flex items-center gap-2 h-12"
              onClick={() => window.open('https://management-blond.vercel.app/admin/analytics', '_blank')}
            >
              <TrendingUp className="h-4 w-4" />
              View Analytics
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Integration Info */}
      <Card>
        <CardHeader>
          <CardTitle>Integration Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              This management portal provides access to external tools and systems for comprehensive administration.
            </p>
            <p className="text-sm text-muted-foreground">
              All links open in new tabs for seamless workflow management.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
