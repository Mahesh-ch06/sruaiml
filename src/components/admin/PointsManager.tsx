import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Minus } from "lucide-react";
import { toast } from "sonner";

interface PointsManagerProps {
  selectedUser: any;
  isAddPointsOpen: boolean;
  isRemovePointsOpen: boolean;
  onCloseAddPoints: () => void;
  onCloseRemovePoints: () => void;
  onAddPoints: (userId: string, points: number, reason: string) => Promise<void>;
  onRemovePoints: (userId: string, points: number, reason: string) => Promise<void>;
}

export const PointsManager = ({
  selectedUser,
  isAddPointsOpen,
  isRemovePointsOpen,
  onCloseAddPoints,
  onCloseRemovePoints,
  onAddPoints,
  onRemovePoints
}: PointsManagerProps) => {
  const [pointsForm, setPointsForm] = useState({
    points: "",
    reason: ""
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleAddPoints = async () => {
    if (!selectedUser || !pointsForm.points || !pointsForm.reason) {
      toast.error('Please fill in all fields');
      return;
    }

    const points = parseInt(pointsForm.points);
    if (isNaN(points) || points <= 0) {
      toast.error('Please enter a valid positive number for points');
      return;
    }

    setIsProcessing(true);
    try {
      await onAddPoints(selectedUser.uid, points, pointsForm.reason);
      toast.success(`Successfully added ${points} points to ${selectedUser.fullName || selectedUser.displayName}`);
      setPointsForm({ points: "", reason: "" });
      onCloseAddPoints();
    } catch (error) {
      console.error('Error adding points:', error);
      toast.error('Failed to add points. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemovePoints = async () => {
    if (!selectedUser || !pointsForm.points || !pointsForm.reason) {
      toast.error('Please fill in all fields');
      return;
    }

    const points = parseInt(pointsForm.points);
    if (isNaN(points) || points <= 0) {
      toast.error('Please enter a valid positive number for points');
      return;
    }

    setIsProcessing(true);
    try {
      await onRemovePoints(selectedUser.uid, points, pointsForm.reason);
      toast.success(`Successfully removed ${points} points from ${selectedUser.fullName || selectedUser.displayName}`);
      setPointsForm({ points: "", reason: "" });
      onCloseRemovePoints();
    } catch (error) {
      console.error('Error removing points:', error);
      toast.error('Failed to remove points. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setPointsForm({ points: "", reason: "" });
    setIsProcessing(false);
  };

  return (
    <>
      {/* Add Points Dialog */}
      <Dialog 
        open={isAddPointsOpen} 
        onOpenChange={(open) => {
          if (!open) {
            resetForm();
            onCloseAddPoints();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-green-600" />
              Add Points to {selectedUser?.fullName || selectedUser?.displayName}
            </DialogTitle>
            <DialogDescription>
              Award points to this user for their activities or achievements.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="add-points">Points to Add</Label>
              <Input
                id="add-points"
                type="number"
                placeholder="Enter points amount"
                value={pointsForm.points}
                onChange={(e) => setPointsForm(prev => ({ ...prev, points: e.target.value }))}
                min="1"
                disabled={isProcessing}
              />
            </div>
            <div>
              <Label htmlFor="add-reason">Reason</Label>
              <Textarea
                id="add-reason"
                placeholder="Enter reason for adding points"
                value={pointsForm.reason}
                onChange={(e) => setPointsForm(prev => ({ ...prev, reason: e.target.value }))}
                disabled={isProcessing}
              />
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleAddPoints} 
                disabled={isProcessing || !pointsForm.points || !pointsForm.reason}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Adding Points...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Points
                  </>
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  resetForm();
                  onCloseAddPoints();
                }}
                disabled={isProcessing}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Remove Points Dialog */}
      <Dialog 
        open={isRemovePointsOpen} 
        onOpenChange={(open) => {
          if (!open) {
            resetForm();
            onCloseRemovePoints();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Minus className="h-5 w-5 text-red-600" />
              Remove Points from {selectedUser?.fullName || selectedUser?.displayName}
            </DialogTitle>
            <DialogDescription>
              Remove points from this user for penalties or corrections.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="remove-points">Points to Remove</Label>
              <Input
                id="remove-points"
                type="number"
                placeholder="Enter points amount"
                value={pointsForm.points}
                onChange={(e) => setPointsForm(prev => ({ ...prev, points: e.target.value }))}
                min="1"
                disabled={isProcessing}
              />
            </div>
            <div>
              <Label htmlFor="remove-reason">Reason</Label>
              <Textarea
                id="remove-reason"
                placeholder="Enter reason for removing points"
                value={pointsForm.reason}
                onChange={(e) => setPointsForm(prev => ({ ...prev, reason: e.target.value }))}
                disabled={isProcessing}
              />
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleRemovePoints} 
                disabled={isProcessing || !pointsForm.points || !pointsForm.reason}
                variant="destructive"
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Removing Points...
                  </>
                ) : (
                  <>
                    <Minus className="h-4 w-4 mr-2" />
                    Remove Points
                  </>
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  resetForm();
                  onCloseRemovePoints();
                }}
                disabled={isProcessing}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
