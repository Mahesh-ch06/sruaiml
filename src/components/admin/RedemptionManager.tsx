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
  User, Mail, Edit, RotateCcw, AlertTriangle
} from "lucide-react";
import { toast } from "sonner";

interface RedemptionRequest {
  _id?: string;
  id?: string;
  userId: string;
  userName: string;
  userEmail: string;
  rewardId: string;
  rewardName: string;
  pointsCost: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  deliveryAddress: string;
  phoneNumber: string;
  notes?: string;
  adminNotes?: string;
  processedBy?: string;
  processedDate?: string;
  trackingNumber?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const RedemptionManager = () => {
  const [redemptions, setRedemptions] = useState<RedemptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRedemption, setSelectedRedemption] = useState<RedemptionRequest | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isUpdateStatusOpen, setIsUpdateStatusOpen] = useState(false);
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
      const response = await fetch('/api/redemptions');
      if (response.ok) {
        const data = await response.json();
        setRedemptions(data.redemptions || []);
        toast.success("Redemption requests loaded successfully");
      } else {
        throw new Error('Failed to load redemptions');
      }
    } catch (error) {
      console.error("Error loading redemptions:", error);
      toast.error("Failed to load redemption requests");
    } finally {
      setLoading(false);
    }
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

      const response = await fetch(`/api/redemptions/${redemptionId}`, {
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
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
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
          </div>

          {/* Redemptions Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request ID</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Reward</TableHead>
                  <TableHead>Points</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Request Date</TableHead>
                  <TableHead>Actions</TableHead>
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
                    <TableCell colSpan={7} className="text-center py-4">
                      No redemption requests found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRedemptions.map((redemption) => (
                    <TableRow key={redemption._id || redemption.id}>
                      <TableCell className="font-medium">{redemption._id || redemption.id}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{redemption.userName}</div>
                          <div className="text-sm text-gray-500">{redemption.userEmail}</div>
                        </div>
                      </TableCell>
                      <TableCell>{redemption.rewardName}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Award className="h-4 w-4 text-yellow-500" />
                          <span>{redemption.pointsCost.toLocaleString()}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(redemption.status)}</TableCell>
                      <TableCell>{redemption.createdAt ? new Date(redemption.createdAt).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewDetails(redemption)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdateStatus(redemption)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Update
                          </Button>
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Redemption Details - {selectedRedemption?.id}
            </DialogTitle>
          </DialogHeader>
          
          {selectedRedemption && (
            <div className="space-y-6">
              {/* Student Information */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Student Information
                </h4>
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <span className="text-sm text-gray-600">Name:</span>
                    <p className="font-medium">{selectedRedemption.userName}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Email:</span>
                    <p className="font-medium">{selectedRedemption.userEmail}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Phone:</span>
                    <p className="font-medium">{selectedRedemption.phoneNumber}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Request Date:</span>
                    <p className="font-medium">{selectedRedemption.createdAt ? new Date(selectedRedemption.createdAt).toLocaleDateString() : 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Reward Information */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Reward Information
                </h4>
                <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50 rounded-lg">
                  <div>
                    <span className="text-sm text-gray-600">Reward:</span>
                    <p className="font-medium">{selectedRedemption.rewardName}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Points Cost:</span>
                    <p className="font-medium">{selectedRedemption.pointsCost.toLocaleString()} points</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-sm text-gray-600">Status:</span>
                    <div className="mt-1">{getStatusBadge(selectedRedemption.status)}</div>
                  </div>
                </div>
              </div>

              {/* Delivery Information */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Delivery Information
                </h4>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="mb-2">
                    <span className="text-sm text-gray-600">Delivery Address:</span>
                    <p className="font-medium">{selectedRedemption.deliveryAddress}</p>
                  </div>
                  {selectedRedemption.notes && (
                    <div className="mb-2">
                      <span className="text-sm text-gray-600">Student Notes:</span>
                      <p className="font-medium">{selectedRedemption.notes}</p>
                    </div>
                  )}
                  {selectedRedemption.trackingNumber && (
                    <div>
                      <span className="text-sm text-gray-600">Tracking Number:</span>
                      <p className="font-medium">{selectedRedemption.trackingNumber}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Admin Information */}
              {selectedRedemption.processedBy && (
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    Processing Information
                  </h4>
                  <div className="grid grid-cols-2 gap-4 p-4 bg-yellow-50 rounded-lg">
                    <div>
                      <span className="text-sm text-gray-600">Processed By:</span>
                      <p className="font-medium">{selectedRedemption.processedBy}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600">Processed Date:</span>
                      <p className="font-medium">{selectedRedemption.processedDate ? new Date(selectedRedemption.processedDate).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    {selectedRedemption.adminNotes && (
                      <div className="col-span-2">
                        <span className="text-sm text-gray-600">Admin Notes:</span>
                        <p className="font-medium">{selectedRedemption.adminNotes}</p>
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
