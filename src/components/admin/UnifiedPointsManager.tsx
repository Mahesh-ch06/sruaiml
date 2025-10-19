import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Minus } from "lucide-react";
import { toast } from "sonner";

interface UserProfile {
  uid: string;
  fullName?: string;
  displayName?: string;
  email: string;
  activityPoints?: number;
}

interface UnifiedPointsManagerProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserProfile[];
  ProfileService: any;
  onPointsUpdated: () => void;
}

export const UnifiedPointsManager = ({
  isOpen,
  onClose,
  users,
  ProfileService,
  onPointsUpdated
}: UnifiedPointsManagerProps) => {
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [action, setAction] = useState<"add" | "remove">("add");
  const [pointsForm, setPointsForm] = useState({
    points: "",
    reason: ""
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedUser = users.find(u => u.uid === selectedUserId);

  const handleSubmit = async () => {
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
      if (action === "add") {
        await ProfileService.addActivityPoints(selectedUser.uid, points, pointsForm.reason);
        toast.success(`Successfully added ${points} points to ${selectedUser.fullName || selectedUser.displayName}`);
      } else {
        await ProfileService.removeActivityPoints(selectedUser.uid, points, pointsForm.reason);
        toast.success(`Successfully removed ${points} points from ${selectedUser.fullName || selectedUser.displayName}`);
      }
      
      resetForm();
      onPointsUpdated();
      onClose();
    } catch (error) {
      console.error('Error updating points:', error);
      toast.error(`Failed to ${action} points. Please try again.`);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setSelectedUserId("");
    setAction("add");
    setPointsForm({ points: "", reason: "" });
    setIsProcessing(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {action === "add" ? (
              <>
                <Plus className="h-5 w-5 text-green-600" />
                Add Points
              </>
            ) : (
              <>
                <Minus className="h-5 w-5 text-red-600" />
                Remove Points
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {action === "add" 
              ? "Award points to a user for their activities and achievements."
              : "Remove points from a user for penalties or corrections."
            }
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Action</Label>
            <Select value={action} onValueChange={(value: "add" | "remove") => setAction(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="add">Add Points</SelectItem>
                <SelectItem value="remove">Remove Points</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Select User</Label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a user" />
              </SelectTrigger>
              <SelectContent>
                {users.map(user => (
                  <SelectItem key={user.uid} value={user.uid}>
                    <div className="flex items-center justify-between w-full">
                      <span>{user.fullName || user.displayName || user.email.split('@')[0]}</span>
                      <span className="text-sm text-muted-foreground ml-2">
                        {user.activityPoints || 0} pts
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="points">Points Amount</Label>
            <Input
              id="points"
              type="number"
              placeholder="Enter points amount"
              value={pointsForm.points}
              onChange={(e) => setPointsForm(prev => ({ ...prev, points: e.target.value }))}
              min="1"
              disabled={isProcessing}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea
              id="reason"
              placeholder={`Enter reason for ${action === "add" ? "awarding" : "removing"} points`}
              value={pointsForm.reason}
              onChange={(e) => setPointsForm(prev => ({ ...prev, reason: e.target.value }))}
              disabled={isProcessing}
            />
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={handleSubmit} 
              disabled={isProcessing || !selectedUserId || !pointsForm.points || !pointsForm.reason}
              className={action === "add" ? "bg-green-600 hover:bg-green-700" : ""}
              variant={action === "remove" ? "destructive" : "default"}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {action === "add" ? "Adding" : "Removing"} Points...
                </>
              ) : (
                <>
                  {action === "add" ? (
                    <Plus className="h-4 w-4 mr-2" />
                  ) : (
                    <Minus className="h-4 w-4 mr-2" />
                  )}
                  {action === "add" ? "Add" : "Remove"} Points
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              onClick={handleClose}
              disabled={isProcessing}
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
