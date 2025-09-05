import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Package, Clock, CheckCircle, XCircle, Truck, Eye, 
  Search, Filter, Calendar, Award, Phone, MapPin, 
  User, Mail, Edit, RotateCcw, AlertTriangle, Plus
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useFirebaseAuth";

interface RedemptionRequest {
  _id?: string;
  id?: string;
  userId: string;
  userName: string;
  userEmail: string;
  rewardId: string;
  rewardName: string;
  pointsCost: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refund_requested' | 'refund_approved' | 'refund_rejected';
  deliveryAddress: string;
  phoneNumber: string;
  notes?: string;
  adminNotes?: string;
  refundReason?: string;
  refundRequestedAt?: string;
  refundProcessedAt?: string;
  refundProcessedBy?: string;
  processedBy?: string;
  processedDate?: string;
  trackingNumber?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const RedemptionManager = () => {
  const { currentUser } = useAuth();
  const [redemptions, setRedemptions] = useState<RedemptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRedemption, setSelectedRedemption] = useState<RedemptionRequest | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isUpdateStatusOpen, setIsUpdateStatusOpen] = useState(false);
  const [isSeedingData, setIsSeedingData] = useState(false);
  const [updateForm, setUpdateForm] = useState({
    status: "",
    adminNotes: "",
    trackingNumber: ""
  });

  useEffect(() => {
    loadRedemptions();
  }, []);

  const loadRedemptions = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'https://club-jdw0.onrender.com';
      const response = await fetch(`${apiUrl}/api/redemptions`);
      if (response.ok) {
        const data = await response.json();
        const redemptionsData = data.redemptions || [];
        setRedemptions(redemptionsData);
        if (redemptionsData.length > 0) {
          toast.success(`✅ Redemption requests loaded successfully (${redemptionsData.length} found)`);
        }
      } else {
        // Silently fail and show empty state
        setRedemptions([]);
      }
    } catch (error) {
      // Silently fail and show empty state
      setRedemptions([]);
    } finally {
      setLoading(false);
    }
  };

  // Add function to seed sample data
  const seedSampleData = async () => {
    if (!currentUser) {
      toast.error("Admin authentication required");
      return;
    }

    setIsSeedingData(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'https://club-jdw0.onrender.com';
      const response = await fetch(`${apiUrl}/api/admin/seed-redemptions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentUser.uid}`,
          'X-Admin-UID': currentUser.uid
        }
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(`✅ ${result.count || 2} sample redemptions created!`);
        await loadRedemptions(); // Refresh the list
      } else {
        toast.error("Failed to create sample data");
      }
    } catch (error) {
      toast.error("Error creating sample data");
    } finally {
      setIsSeedingData(false);
    }
  };

  // Helper function to safely format dates
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid date';
    return date.toLocaleDateString();
  };

  const filteredRedemptions = redemptions.filter(redemption => {
    const redemptionId = redemption._id || redemption.id || '';
    const matchesSearch = redemption.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         redemption.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         redemption.rewardName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         redemptionId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || redemption.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleViewDetails = (redemption: RedemptionRequest) => {
    setSelectedRedemption(redemption);
    setIsDetailsOpen(true);
  };

  const handleUpdateStatus = (redemption: RedemptionRequest) => {
    setSelectedRedemption(redemption);
    setUpdateForm({
      status: redemption.status,
      adminNotes: redemption.adminNotes || "",
      trackingNumber: redemption.trackingNumber || ""
    });
    setIsUpdateStatusOpen(true);
  };

  const handleStatusUpdate = async () => {
    if (!selectedRedemption) return;

    try {
      const updateData = {
        status: updateForm.status,
        adminNotes: updateForm.adminNotes,
        trackingNumber: updateForm.trackingNumber,
        processedBy: "Admin" // Replace with actual admin name
      };

      const redemptionId = selectedRedemption._id || selectedRedemption.id;
      if (!redemptionId) {
        throw new Error('Redemption ID not found');
      }

      const apiUrl = import.meta.env.VITE_API_URL || 'https://club-jdw0.onrender.com';
      const response = await fetch(`${apiUrl}/api/redemptions/${redemptionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error('Failed to update redemption status');
      }

      const updatedRedemption = await response.json();

      setRedemptions(prev => 
        prev.map(r => {
          const rId = r._id || r.id;
          const selectedId = selectedRedemption._id || selectedRedemption.id;
          return rId === selectedId ? updatedRedemption : r;
        })
      );

      setIsUpdateStatusOpen(false);
      setSelectedRedemption(null);
      toast.success("Redemption status updated successfully");
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleAdminRefund = async (redemption: RedemptionRequest, action: 'approve' | 'reject') => {
    // Check if Amazon gift card - no cancellation allowed
    if (redemption.rewardId === 'amazon-gift-001' || redemption.rewardName.toLowerCase().includes('amazon')) {
      toast.error("Amazon Gift Cards cannot be cancelled or refunded");
      return;
    }

    // Only process refund requests that are in refund_requested status
    if (redemption.status !== 'refund_requested') {
      toast.error("This redemption is not requesting a refund");
      return;
    }

    // Calculate refund amount with penalties based on original order status
    let refundAmount = redemption.pointsCost;
    let penaltyAmount = 0;
    let penaltyMessage = "";

    // Determine penalty based on when the refund was requested
    // You might want to store the original status when refund was requested
    // For now, let's assume reasonable penalties
    penaltyAmount = 300; // Default penalty for refund requests
    refundAmount = Math.max(0, redemption.pointsCost - penaltyAmount);
    penaltyMessage = `Refund processing fee: -${penaltyAmount} points. `;

    const actionText = action === 'approve' ? 'APPROVE' : 'REJECT';
    const confirmMessage = action === 'approve' 
      ? `${actionText} refund for ${redemption.rewardName}?\n\n` +
        `Student reason: ${redemption.refundReason || 'No reason provided'}\n\n` +
        `Original cost: ${redemption.pointsCost} points\n` +
        `${penaltyMessage}` +
        `Refund amount: ${refundAmount} points\n\n` +
        `This will cancel the order and return points to ${redemption.userName}.`
      : `${actionText} refund request for ${redemption.rewardName}?\n\n` +
        `Student reason: ${redemption.refundReason || 'No reason provided'}\n\n` +
        `This will deny the refund and restore the original order status.`;

    const confirmRefund = window.confirm(confirmMessage);
    if (!confirmRefund) return;

    try {
      setLoading(true);
      
      const apiUrl = import.meta.env.VITE_API_URL || 'https://club-jdw0.onrender.com';
      
      if (action === 'approve') {
        // Approve refund - cancel order and return points
        const response = await fetch(`${apiUrl}/api/redemptions/${redemption._id || redemption.id}/refund-approve`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: redemption.userId,
            pointsRefund: refundAmount,
            penaltyAmount: penaltyAmount,
            processedBy: currentUser?.displayName || 'Admin'
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to approve refund');
        }

        // Update local state
        setRedemptions(prev => prev.map(r => 
          (r._id || r.id) === (redemption._id || redemption.id) 
            ? { 
                ...r, 
                status: 'refund_approved', 
                adminNotes: `Refund approved by admin. ${penaltyMessage}Refunded: ${refundAmount} points.`,
                refundProcessedBy: currentUser?.displayName || 'Admin',
                refundProcessedAt: new Date().toISOString()
              } 
            : r
        ));

        toast.success(`Refund approved! ${refundAmount} points returned to ${redemption.userName}.${penaltyAmount > 0 ? ` (${penaltyAmount} point penalty applied)` : ''}`);
      } else {
        // Reject refund - restore original status
        const response = await fetch(`${apiUrl}/api/redemptions/${redemption._id || redemption.id}/refund-reject`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            processedBy: currentUser?.displayName || 'Admin',
            rejectionReason: 'Admin rejected the refund request'
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to reject refund');
        }

        const updatedRedemption = await response.json();
        setRedemptions(prev => prev.map(r => 
          (r._id || r.id) === (redemption._id || redemption.id) 
            ? {
                ...updatedRedemption,
                status: 'refund_rejected',
                refundProcessedBy: currentUser?.displayName || 'Admin',
                refundProcessedAt: new Date().toISOString()
              }
            : r
        ));

        toast.success(`Refund request rejected. Order status restored.`);
      }
    } catch (error) {
      console.error('Error processing refund:', error);
      toast.error(error instanceof Error ? error.message : "Failed to process refund. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'processing':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800"><Package className="w-3 h-3 mr-1" />Processing</Badge>;
      case 'shipped':
        return <Badge variant="secondary" className="bg-purple-100 text-purple-800"><Truck className="w-3 h-3 mr-1" />Shipped</Badge>;
      case 'delivered':
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Delivered</Badge>;
      case 'cancelled':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Cancelled</Badge>;
      case 'refund_requested':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800"><RotateCcw className="w-3 h-3 mr-1" />Refund Requested</Badge>;
      case 'refund_approved':
        return <Badge variant="secondary" className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Refund Approved</Badge>;
      case 'refund_rejected':
        return <Badge variant="secondary" className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Refund Rejected</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const stats = {
    total: redemptions.length,
    pending: redemptions.filter(r => r.status === 'pending').length,
    processing: redemptions.filter(r => r.status === 'processing').length,
    shipped: redemptions.filter(r => r.status === 'shipped').length,
    delivered: redemptions.filter(r => r.status === 'delivered').length,
    totalPointsRedeemed: redemptions.reduce((sum, r) => sum + r.pointsCost, 0)
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-2xl font-bold">Redemption Management</h3>
        <p className="text-muted-foreground">Manage student reward redemptions and track delivery status</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processing</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.processing}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shipped</CardTitle>
            <Truck className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.shipped}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.delivered}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Points Redeemed</CardTitle>
            <Award className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.totalPointsRedeemed.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Redemption Requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by student name, email, or reward..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              variant="outline" 
              onClick={seedSampleData} 
              disabled={isSeedingData}
              className="flex items-center gap-2"
            >
              {isSeedingData ? (
                <RotateCcw className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {isSeedingData ? "Creating..." : "Add Sample Data"}
            </Button>
          </div>

          {/* Redemptions Table */}
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[120px]">Request ID</TableHead>
                  <TableHead className="w-[200px]">Student</TableHead>
                  <TableHead className="w-[150px]">Reward</TableHead>
                  <TableHead className="w-[100px] text-center">Points</TableHead>
                  <TableHead className="w-[120px] text-center">Status</TableHead>
                  <TableHead className="w-[120px] text-center">Date</TableHead>
                  <TableHead className="w-[200px] text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4">
                      Loading redemption requests...
                    </TableCell>
                  </TableRow>
                ) : filteredRedemptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="flex flex-col items-center gap-2">
                        <Package className="h-8 w-8 text-muted-foreground" />
                        <p>No redemption requests found</p>
                        <Button 
                          variant="outline" 
                          onClick={seedSampleData} 
                          disabled={isSeedingData}
                          className="mt-2"
                        >
                          {isSeedingData ? "Creating..." : "Add Sample Data"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRedemptions.map((redemption) => (
                    <TableRow key={redemption._id || redemption.id}>
                      <TableCell className="font-medium text-sm">{(redemption._id || redemption.id)?.slice(-8) || 'N/A'}</TableCell>
                      <TableCell>
                        <div className="min-w-0">
                          <div className="font-medium text-sm truncate">{redemption.userName}</div>
                          <div className="text-xs text-gray-500 truncate">{redemption.userEmail}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{redemption.rewardName}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Award className="h-3 w-3 text-yellow-500" />
                          <span className="text-sm font-medium">{redemption.pointsCost.toLocaleString()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">{getStatusBadge(redemption.status)}</TableCell>
                      <TableCell className="text-center text-sm">{formatDate(redemption.createdAt)}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewDetails(redemption)}
                            className="h-8 px-2"
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdateStatus(redemption)}
                            className="h-8 px-2"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          {/* Refund Buttons - Only show for refund requests */}
                          {(redemption.status === 'refund_requested') && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAdminRefund(redemption, 'approve')}
                                className="h-8 px-2 text-green-600 border-green-200 hover:bg-green-50"
                                title="Approve Refund"
                              >
                                <CheckCircle className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAdminRefund(redemption, 'reject')}
                                className="h-8 px-2 text-red-600 border-red-200 hover:bg-red-50"
                                title="Reject Refund"
                              >
                                <XCircle className="h-3 w-3" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* View Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Eye className="h-5 w-5" />
              Redemption Details - {(selectedRedemption?._id || selectedRedemption?.id)?.slice(-8) || 'N/A'}
            </DialogTitle>
          </DialogHeader>
          
          {selectedRedemption && (
            <div className="space-y-6">
              {/* Student Information */}
              <div>
                <h4 className="font-semibold mb-4 flex items-center gap-2 text-base border-b pb-2">
                  <User className="h-4 w-4 text-blue-600" />
                  Student Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-lg border">
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-gray-700">Name:</span>
                    <p className="font-semibold text-gray-900">{selectedRedemption.userName}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-gray-700">Email:</span>
                    <p className="font-semibold text-gray-900 break-all">{selectedRedemption.userEmail}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-gray-700">Phone:</span>
                    <p className="font-semibold text-gray-900">{selectedRedemption.phoneNumber}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-gray-700">Request Date:</span>
                    <p className="font-semibold text-gray-900">{formatDate(selectedRedemption.createdAt)}</p>
                  </div>
                </div>
              </div>

              {/* Reward Information */}
              <div>
                <h4 className="font-semibold mb-4 flex items-center gap-2 text-base border-b pb-2">
                  <Package className="h-4 w-4 text-green-600" />
                  Reward Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-green-50 rounded-lg border">
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-gray-700">Reward:</span>
                    <p className="font-semibold text-gray-900">{selectedRedemption.rewardName}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-gray-700">Points Cost:</span>
                    <p className="font-semibold text-gray-900">{selectedRedemption.pointsCost.toLocaleString()} points</p>
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <span className="text-sm font-medium text-gray-700">Status:</span>
                    <div className="mt-2">{getStatusBadge(selectedRedemption.status)}</div>
                  </div>
                </div>
              </div>

              {/* Delivery Information */}
              <div>
                <h4 className="font-semibold mb-4 flex items-center gap-2 text-base border-b pb-2">
                  <MapPin className="h-4 w-4 text-orange-600" />
                  Delivery Information
                </h4>
                <div className="space-y-4 p-4 bg-orange-50 rounded-lg border">
                  <div className="space-y-1">
                    <span className="text-sm font-medium text-gray-700">Delivery Address:</span>
                    <p className="font-semibold text-gray-900">{selectedRedemption.deliveryAddress}</p>
                  </div>
                  {selectedRedemption.notes && (
                    <div className="space-y-1">
                      <span className="text-sm font-medium text-gray-700">Student Notes:</span>
                      <p className="font-semibold text-gray-900">{selectedRedemption.notes}</p>
                    </div>
                  )}
                  {selectedRedemption.trackingNumber && (
                    <div className="space-y-1">
                      <span className="text-sm font-medium text-gray-700">Tracking Number:</span>
                      <p className="font-semibold text-gray-900">{selectedRedemption.trackingNumber}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Admin Information */}
              {selectedRedemption.processedBy && (
                <div>
                  <h4 className="font-semibold mb-4 flex items-center gap-2 text-base border-b pb-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    Processing Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-yellow-50 rounded-lg border">
                    <div className="space-y-1">
                      <span className="text-sm font-medium text-gray-700">Processed By:</span>
                      <p className="font-semibold text-gray-900">{selectedRedemption.processedBy}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-sm font-medium text-gray-700">Processed Date:</span>
                      <p className="font-semibold text-gray-900">{formatDate(selectedRedemption.processedDate)}</p>
                    </div>
                    {selectedRedemption.adminNotes && (
                      <div className="md:col-span-2 space-y-1">
                        <span className="text-sm font-medium text-gray-700">Admin Notes:</span>
                        <p className="font-semibold text-gray-900">{selectedRedemption.adminNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Update Status Dialog */}
      <Dialog open={isUpdateStatusOpen} onOpenChange={setIsUpdateStatusOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Update Redemption Status
            </DialogTitle>
            <DialogDescription>
              Update the status and add notes for {selectedRedemption?.userName}'s redemption
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={updateForm.status} onValueChange={(value) => setUpdateForm(prev => ({ ...prev, status: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tracking Number (Optional)</Label>
              <Input
                placeholder="Enter tracking number if shipped"
                value={updateForm.trackingNumber}
                onChange={(e) => setUpdateForm(prev => ({ ...prev, trackingNumber: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>Admin Notes</Label>
              <Textarea
                placeholder="Add any notes about processing, delivery, or issues..."
                value={updateForm.adminNotes}
                onChange={(e) => setUpdateForm(prev => ({ ...prev, adminNotes: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsUpdateStatusOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleStatusUpdate}>
                Update Status
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RedemptionManager;
