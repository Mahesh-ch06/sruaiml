import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { 
  Gift, Award, ShoppingCart, Clock, CheckCircle, Truck, 
  Calendar, MapPin, Phone, User, Mail, Package, MessageSquare, RotateCcw, XCircle,
  Home, UserCircle, History, Filter, Search, Star, Heart, Shield, Eye, EyeOff,
  CreditCard, Wallet, Settings, HelpCircle, LogOut, Menu, ArrowLeft
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useFirebaseAuth";
import { useEnhancedUserProfile } from "@/hooks/useEnhancedUserProfile";

interface Reward {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
  image: string;
  category: string;
  available: boolean;
  estimatedDelivery: string;
  stock?: number;
  isLimited?: boolean;
}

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

import { EnhancedRewardsStore } from './EnhancedRewardsStore';

// Use the enhanced rewards store with better navigation and security
export const RewardsStore = () => {
  return <EnhancedRewardsStore />;
  
  // Navigation and UI state
  const [currentTab, setCurrentTab] = useState<'store' | 'orders' | 'profile' | 'settings'>('store');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showPointsDetails, setShowPointsDetails] = useState(false);
  
  // Store state
  const [redemptions, setRedemptions] = useState<RedemptionRequest[]>([]);
  const [isRedeemDialogOpen, setIsRedeemDialogOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [loading, setLoading] = useState(false);
  const [stockCounts, setStockCounts] = useState<{[key: string]: number}>({
    'amazon-gift-001': 2,
    'laptop-bag-001': 2
  });
  
  // Filters and search
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [priceFilter, setPriceFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price-low' | 'price-high' | 'newest'>('popular');
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Security and form state
  const [redemptionForm, setRedemptionForm] = useState({
    deliveryAddress: "",
    phoneNumber: "",
    notes: "",
    alternatePhone: "",
    preferredDeliveryTime: ""
  });
  const [showSensitiveInfo, setShowSensitiveInfo] = useState(false);
  
  // Get user points from profile
  const userPoints = profile?.activityPoints || 0;

  // Available rewards
  const rewards: Reward[] = [
    {
      id: "pen-001",
      name: "SRUAIML Premium Pen",
      description: "High-quality branded pen with SRUAIML logo. Perfect for taking notes during lectures and events.",
      pointsCost: 3000,
      image: "/images/rewards/pen.jpg",
      category: "Stationery",
      available: true,
      estimatedDelivery: "7-10 business days"
    },
    {
      id: "certificate-001",
      name: "Event Participation Certificate (Hardcopy)",
      description: "Official hardcopy certificate recognizing your participation in SRUAIML events. Professionally printed on high-quality paper.",
      pointsCost: 2150,
      image: "/images/rewards/certificate.jpg",
      category: "Certificates",
      available: true,
      estimatedDelivery: "7-10 business days"
    },
    {
      id: "amazon-gift-001",
      name: "Amazon Gift Card ₹500",
      description: "Amazon gift card worth ₹500. Perfect for purchasing books, electronics, or any other items from Amazon. Gift card code will be delivered via email within 24 hours of processing.",
      pointsCost: 10000,
      image: "/images/rewards/amazon-gift-card.jpg",
      category: "Gift Cards",
      available: true,
      estimatedDelivery: "Email delivery within 24 hours",
      stock: 2,
      isLimited: true
    },
    {
      id: "laptop-bag-001",
      name: "Premium Laptop Bag",
      description: "High-quality laptop bag with multiple compartments, perfect for students. Fits laptops up to 15.6 inches. Durable and water-resistant material with comfortable shoulder straps.",
      pointsCost: 15000,
      image: "/images/rewards/laptop-bag.jpg",
      category: "Accessories",
      available: true,
      estimatedDelivery: "7-14 business days",
      stock: 2,
      isLimited: true
    },
    {
      id: "bluetooth-speaker-001",
      name: "Wireless Bluetooth Speaker",
      description: "High-quality portable Bluetooth speaker with excellent sound quality. Perfect for music, podcasts, and calls. 8-hour battery life with quick charge feature.",
      pointsCost: 12000,
      image: "/images/rewards/bluetooth-speaker.jpg",
      category: "Electronics",
      available: true,
      estimatedDelivery: "7-10 business days"
    },
    {
      id: "water-bottle-001",
      name: "Insulated Water Bottle",
      description: "Premium stainless steel water bottle with double-wall insulation. Keeps drinks cold for 24 hours and hot for 12 hours. 750ml capacity with leak-proof design.",
      pointsCost: 10000,
      image: "/images/rewards/water-bottle.jpg",
      category: "Accessories",
      available: true,
      estimatedDelivery: "5-7 business days"
    },
    {
      id: "coding-book-001",
      name: "Programming Books Bundle",
      description: "Collection of 3 bestselling programming books covering Python, JavaScript, and Data Structures. Perfect for enhancing your coding skills.",
      pointsCost: 12500,
      image: "/images/rewards/coding-books.jpg",
      category: "Books",
      available: true,
      estimatedDelivery: "7-10 business days"
    },
    {
      id: "tech-meetup-001",
      name: "Exclusive Tech Meetup Access",
      description: "VIP access to monthly tech meetups with industry experts, networking opportunities, and exclusive workshops. Valid for 6 months.",
      pointsCost: 20000,
      image: "/images/rewards/tech-meetup.jpg",
      category: "Events",
      available: true,
      estimatedDelivery: "Digital access within 2 hours"
    },
    {
      id: "swag-kit-001",
      name: "SRUAIML Swag Kit",
      description: "Official SRUAIML merchandise kit including t-shirt, hoodie, stickers, notebook, and pen. Show your club pride!",
      pointsCost: 9500,
      image: "/images/rewards/swag-kit.jpg",
      category: "Merchandise",
      available: true,
      estimatedDelivery: "5-7 business days"
    },
    {
      id: "mentorship-001",
      name: "1-on-1 Mentorship Session",
      description: "Personalized 1-hour mentorship session with senior club members or industry professionals. Career guidance, project reviews, and skill development.",
      pointsCost: 15000,
      image: "/images/rewards/mentorship.jpg",
      category: "Services",
      available: true,
      estimatedDelivery: "Scheduled within 7 days"
    }
  ];

  useEffect(() => {
    loadRedemptions();
    loadFavorites();
  }, [currentUser]);

  // Load favorites from localStorage
  const loadFavorites = () => {
    try {
      const saved = localStorage.getItem(`favorites_${currentUser?.uid}`);
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch (error) {
      console.warn('Failed to load favorites:', error);
    }
  };

  // Save favorites to localStorage
  const saveFavorites = (newFavorites: string[]) => {
    try {
      localStorage.setItem(`favorites_${currentUser?.uid}`, JSON.stringify(newFavorites));
      setFavorites(newFavorites);
    } catch (error) {
      console.warn('Failed to save favorites:', error);
    }
  };

  // Toggle favorite status
  const toggleFavorite = (rewardId: string) => {
    const newFavorites = favorites.includes(rewardId)
      ? favorites.filter(id => id !== rewardId)
      : [...favorites, rewardId];
    saveFavorites(newFavorites);
    toast.success(favorites.includes(rewardId) ? 'Removed from favorites' : 'Added to favorites');
  };

  // Enhanced reward filtering
  const getFilteredRewards = () => {
    return rewards.filter(reward => {
      // Category filter
      const matchesCategory = selectedCategory === 'All' || reward.category === selectedCategory;
      
      // Search filter
      const matchesSearch = searchTerm === '' || 
        reward.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reward.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reward.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Price filter
      const matchesPrice = (() => {
        switch (priceFilter) {
          case 'low': return reward.pointsCost <= 5000;
          case 'medium': return reward.pointsCost > 5000 && reward.pointsCost <= 15000;
          case 'high': return reward.pointsCost > 15000;
          default: return true;
        }
      })();
      
      return matchesCategory && matchesSearch && matchesPrice;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'price-low': return a.pointsCost - b.pointsCost;
        case 'price-high': return b.pointsCost - a.pointsCost;
        case 'newest': return b.id.localeCompare(a.id);
        default: return 0; // popular - could implement view counts later
      }
    });
  };

  // Navigation helpers
  const goToHome = () => {
    window.location.href = '/dashboard';
  };

  const goToProfile = () => {
    setCurrentTab('profile');
  };

  const goToOrders = () => {
    setCurrentTab('orders');
  };

  const goToSettings = () => {
    setCurrentTab('settings');
  };

  const loadRedemptions = async () => {
    if (!currentUser?.uid) return;
    
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'https://club-jdw0.onrender.com';
      const response = await fetch(`${apiUrl}/api/redemptions`);
      if (response.ok) {
        const data = await response.json();
        const allRedemptions = data.redemptions || data || [];
        // Filter redemptions for current user
        const userRedemptions = allRedemptions.filter((redemption: RedemptionRequest) => 
          redemption.userId === currentUser.uid
        );
        setRedemptions(userRedemptions);
        if (userRedemptions.length > 0) {
          toast.success(`✅ ${userRedemptions.length} redemption orders loaded`);
        }
      } else {
        // If no redemptions found, show empty state
        setRedemptions([]);
      }
    } catch (error) {
      // Silently handle error and show empty state
      setRedemptions([]);
    }
  };

  const handleRedeemClick = (reward: Reward) => {
    if (userPoints < reward.pointsCost) {
      toast.error(`Insufficient points! You need ${reward.pointsCost - userPoints} more points.`);
      return;
    }
    setSelectedReward(reward);
    setIsRedeemDialogOpen(true);
  };

  const handleRedemption = async () => {
    if (!selectedReward || !redemptionForm.phoneNumber) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Check stock for limited items
    if (selectedReward.isLimited && stockCounts[selectedReward.id] <= 0) {
      toast.error("Sorry, this item is out of stock!");
      return;
    }

    // For physical items, delivery address is required
    if (selectedReward.category !== "Gift Cards" && !redemptionForm.deliveryAddress) {
      toast.error("Please provide a delivery address");
      return;
    }

    if (!currentUser?.uid) {
      toast.error("User not authenticated");
      return;
    }

    try {
      setLoading(true);
      
      // Create redemption request via API
      const redemptionData = {
        userId: currentUser.uid,
        userName: currentUser.displayName || "",
        userEmail: currentUser.email || "",
        rewardId: selectedReward.id,
        rewardName: selectedReward.name,
        pointsCost: selectedReward.pointsCost,
        deliveryAddress: selectedReward.category === "Gift Cards" 
          ? `Email delivery to: ${currentUser.email}` 
          : redemptionForm.deliveryAddress,
        phoneNumber: redemptionForm.phoneNumber,
        notes: selectedReward.category === "Gift Cards" 
          ? `Gift card will be delivered via email. ${redemptionForm.notes}` 
          : redemptionForm.notes
      };

      const apiUrl = import.meta.env.VITE_API_URL || 'https://club-jdw0.onrender.com';
      const response = await fetch(`${apiUrl}/api/redemptions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(redemptionData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create redemption');
      }

      const newRedemption = await response.json();
      
      // Update local state
      setRedemptions(prev => [newRedemption, ...prev]);
      
      // Reduce stock for limited items
      if (selectedReward.isLimited) {
        setStockCounts(prev => ({
          ...prev,
          [selectedReward.id]: Math.max(0, prev[selectedReward.id] - 1)
        }));
      }
      
      // Refresh user profile to update points
      if (profile) {
        profile.activityPoints = (profile.activityPoints || 0) - selectedReward.pointsCost;
      }
      
      // Close dialog and reset form
      setIsRedeemDialogOpen(false);
      setRedemptionForm({ deliveryAddress: "", phoneNumber: "", notes: "" });
      setSelectedReward(null);
      
      toast.success(`Successfully redeemed ${selectedReward.name}! Your order will be processed within 24 hours.`);
    } catch (error) {
      console.error('Error processing redemption:', error);
      toast.error(error instanceof Error ? error.message : "Failed to process redemption. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefund = async (redemption: RedemptionRequest) => {
    if (!redemption.rewardId || !redemption.pointsCost) {
      toast.error("Cannot process refund - missing redemption data");
      return;
    }

    // Check if it's an Amazon gift card - no refunds allowed
    if (redemption.rewardId === 'amazon-gift-001' || redemption.rewardName.toLowerCase().includes('amazon')) {
      toast.error("Amazon Gift Cards cannot be cancelled or refunded");
      return;
    }

    // Only allow refund requests for pending, processing, or shipped orders
    if (!['pending', 'processing', 'shipped'].includes(redemption.status)) {
      toast.error("Refunds can only be requested for pending, processing, or shipped orders");
      return;
    }

    // Calculate potential penalty based on current status
    let penaltyAmount = 0;
    let penaltyMessage = "";
    
    if (redemption.status === 'processing') {
      penaltyAmount = 300;
      penaltyMessage = " (300 point processing penalty will apply)";
    } else if (redemption.status === 'shipped') {
      penaltyAmount = 1000;
      penaltyMessage = " (1000 point shipping penalty will apply)";
    }

    const refundAmount = Math.max(0, redemption.pointsCost - penaltyAmount);
    
    // Ask for refund reason
    const refundReason = window.prompt(
      `Please provide a reason for requesting a refund for ${redemption.rewardName}:\n\n` +
      `Original cost: ${redemption.pointsCost} points\n` +
      `Estimated refund: ${refundAmount} points${penaltyMessage}\n\n` +
      `Note: Your refund request will be reviewed by an admin.`,
      ""
    );

    if (!refundReason || refundReason.trim() === "") {
      toast.error("Refund reason is required");
      return;
    }

    try {
      setLoading(true);
      
      const apiUrl = import.meta.env.VITE_API_URL || 'https://club-jdw0.onrender.com';
      const response = await fetch(`${apiUrl}/api/redemptions/${redemption._id || redemption.id}/refund-request`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUser?.uid,
          refundReason: refundReason.trim(),
          originalStatus: redemption.status
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to submit refund request');
      }

      // Update local state - DO NOT refund points yet
      setRedemptions(prev => prev.map(r => 
        (r._id || r.id) === (redemption._id || redemption.id) 
          ? { 
              ...r, 
              status: 'refund_requested',
              refundReason: refundReason.trim(),
              refundRequestedAt: new Date().toISOString()
            } 
          : r
      ));

      // DO NOT restore stock or refund points - wait for admin approval
      
      toast.success(
        `Refund request submitted successfully! An admin will review your request. You will be notified once it's processed.`
      );
    } catch (error) {
      console.error('Error submitting refund request:', error);
      toast.error(error instanceof Error ? error.message : "Failed to submit refund request. Please contact support.");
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
        return <Badge variant="destructive">Cancelled</Badge>;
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

  const getStatusOrder = (status: string): number => {
    switch (status) {
      case 'pending': return 0;
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'delivered': return 3;
      case 'cancelled': return -1;
      case 'refund_requested': return -2;
      case 'refund_approved': return -3;
      case 'refund_rejected': return -4;
      default: return 0;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Enhanced Header with Navigation */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Title */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Gift className="h-8 w-8 text-blue-600" />
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Rewards Store
                  </h1>
                  <p className="text-xs text-gray-500 hidden sm:block">SRUAIML Club</p>
                </div>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              <Button
                variant={currentTab === 'store' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentTab('store')}
                className="flex items-center space-x-2"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Store</span>
              </Button>
              <Button
                variant={currentTab === 'orders' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentTab('orders')}
                className="flex items-center space-x-2"
              >
                <Package className="h-4 w-4" />
                <span>My Orders</span>
              </Button>
              <Button
                variant={currentTab === 'profile' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentTab('profile')}
                className="flex items-center space-x-2"
              >
                <UserCircle className="h-4 w-4" />
                <span>Profile</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={goToHome}
                className="flex items-center space-x-2"
              >
                <Home className="h-4 w-4" />
                <span>Dashboard</span>
              </Button>
            </div>

            {/* User Points and Menu */}
            <div className="flex items-center space-x-4">
              {/* Points Display */}
              <div className="hidden sm:flex items-center space-x-2 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full">
                <Wallet className="h-5 w-5 text-blue-600" />
                <div className="text-right">
                  <div className="text-lg font-bold text-blue-600">
                    {showSensitiveInfo ? userPoints.toLocaleString() : '****'}
                  </div>
                  <div className="text-xs text-blue-500">Points</div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSensitiveInfo(!showSensitiveInfo)}
                  className="p-1 h-auto"
                >
                  {showSensitiveInfo ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t bg-white py-4 space-y-2">
              <Button
                variant={currentTab === 'store' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => { setCurrentTab('store'); setIsMobileMenuOpen(false); }}
                className="w-full justify-start"
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Store
              </Button>
              <Button
                variant={currentTab === 'orders' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => { setCurrentTab('orders'); setIsMobileMenuOpen(false); }}
                className="w-full justify-start"
              >
                <Package className="h-4 w-4 mr-2" />
                My Orders
              </Button>
              <Button
                variant={currentTab === 'profile' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => { setCurrentTab('profile'); setIsMobileMenuOpen(false); }}
                className="w-full justify-start"
              >
                <UserCircle className="h-4 w-4 mr-2" />
                Profile
              </Button>
              <Separator />
              <Button
                variant="ghost"
                size="sm"
                onClick={goToHome}
                className="w-full justify-start"
              >
                <Home className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logout()}
                className="w-full justify-start text-red-600 hover:text-red-700"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={currentTab} onValueChange={(value) => setCurrentTab(value as any)} className="space-y-6">
          {/* Store Tab */}
          <TabsContent value="store" className="space-y-6">{/* Enhanced Points Card */}
        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 via-white to-purple-50 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Award className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Your Activity Points</h3>
                  <p className="text-gray-600">Redeem for exclusive rewards and benefits</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Shield className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600 font-medium">Secure & Verified</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {showSensitiveInfo ? userPoints.toLocaleString() : '****'}
                </div>
                <p className="text-sm text-gray-500 mb-2">Available Balance</p>
                <div className="flex items-center justify-end space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPointsDetails(!showPointsDetails)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    {showPointsDetails ? 'Hide' : 'View'} Details
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSensitiveInfo(!showSensitiveInfo)}
                  >
                    {showSensitiveInfo ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Points Details */}
            {showPointsDetails && (
              <div className="mt-6 pt-6 border-t space-y-3">
                <h4 className="font-semibold text-gray-800">Points Breakdown</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-green-50 p-3 rounded-lg">
                    <div className="text-lg font-semibold text-green-600">+{profile?.pointsEarned || 0}</div>
                    <div className="text-sm text-green-700">Total Earned</div>
                  </div>
                  <div className="bg-orange-50 p-3 rounded-lg">
                    <div className="text-lg font-semibold text-orange-600">-{profile?.pointsSpent || 0}</div>
                    <div className="text-sm text-orange-700">Total Spent</div>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="text-lg font-semibold text-blue-600">{userPoints}</div>
                    <div className="text-sm text-blue-700">Current Balance</div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

      {/* User Points Card */}
      <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Award className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-blue-900">Your Activity Points</h3>
                <p className="text-blue-600">Use points to redeem amazing rewards</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-blue-600">{userPoints.toLocaleString()}</div>
              <p className="text-sm text-blue-500">Available Points</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Filter and Search */}
      <Card>
        <CardContent className="p-4 space-y-4">
          {/* Search Bar */}
          <div className="flex items-center gap-2">
            <Input
              placeholder="Search rewards..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
          
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 items-center">
            <span className="font-medium text-gray-700 mr-2">Filter by category:</span>
            {['All', ...new Set(rewards.map(r => r.category))].map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="text-xs"
              >
                {category}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Available Rewards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Available Rewards
            {selectedCategory !== 'All' && (
              <Badge variant="secondary" className="ml-2">{selectedCategory}</Badge>
            )}
          </h3>
          <p className="text-sm text-gray-500">
            {rewards.filter(reward => {
              const matchesCategory = selectedCategory === 'All' || reward.category === selectedCategory;
              const matchesSearch = searchTerm === '' || 
                reward.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                reward.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                reward.category.toLowerCase().includes(searchTerm.toLowerCase());
              return matchesCategory && matchesSearch;
            }).length} rewards found
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rewards
            .filter(reward => {
              const matchesCategory = selectedCategory === 'All' || reward.category === selectedCategory;
              const matchesSearch = searchTerm === '' || 
                reward.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                reward.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                reward.category.toLowerCase().includes(searchTerm.toLowerCase());
              return matchesCategory && matchesSearch;
            })
            .map((reward) => (
            <Card key={reward.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                  <Package className="h-16 w-16 text-gray-400" />
                </div>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{reward.name}</CardTitle>
                  {reward.isLimited && (
                    <Badge variant={stockCounts[reward.id] > 0 ? "secondary" : "destructive"} className="text-xs">
                      {stockCounts[reward.id] > 0 ? `${stockCounts[reward.id]} left` : 'Out of Stock'}
                    </Badge>
                  )}
                </div>
                <Badge variant="outline" className="w-fit">{reward.category}</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-600">{reward.description}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Award className="h-4 w-4 text-yellow-500" />
                    <span className="font-semibold text-lg">{reward.pointsCost.toLocaleString()}</span>
                    <span className="text-sm text-gray-500">points</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Truck className="h-4 w-4" />
                    {reward.estimatedDelivery}
                  </div>
                </div>

                <Button
                  onClick={() => handleRedeemClick(reward)}
                  disabled={
                    userPoints < reward.pointsCost || 
                    !reward.available || 
                    (reward.isLimited && stockCounts[reward.id] <= 0)
                  }
                  className="w-full"
                  variant={userPoints >= reward.pointsCost && (!reward.isLimited || stockCounts[reward.id] > 0) ? "default" : "secondary"}
                >
                  {reward.isLimited && stockCounts[reward.id] <= 0 ? (
                    "Out of Stock"
                  ) : userPoints >= reward.pointsCost ? (
                    <>
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Redeem Now
                    </>
                  ) : (
                    <>
                      Need {(reward.pointsCost - userPoints).toLocaleString()} more points
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}

          {/* Coming Soon Card */}
          <Card className="border-dashed border-2 border-gray-300">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Gift className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-600 mb-2">More Rewards Coming Soon!</h3>
              <p className="text-sm text-gray-500">
                We're working on adding more exciting rewards. Stay tuned!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Redemption History */}
      {/* Redemption History Section */}
      <div>
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Your Redemption History
        </h3>
        
        {redemptions.length > 0 ? (
          <div className="space-y-4">
            {redemptions.map((redemption) => (
              <Card key={redemption._id}>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-4">
                          <h4 className="font-semibold">{redemption.rewardName}</h4>
                          {getStatusBadge(redemption.status)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Ordered: {redemption.createdAt ? new Date(redemption.createdAt).toLocaleDateString() : 'N/A'}
                          </div>
                          <div className="flex items-center gap-1">
                            <Award className="h-4 w-4" />
                            {redemption.pointsCost.toLocaleString()} points
                          </div>
                        </div>
                      </div>
                      <div className="text-right text-sm text-gray-500">
                        Order #{redemption._id?.slice(-8) || 'N/A'}
                      </div>
                    </div>

                    {/* Order Progress */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">Order Progress</span>
                        {redemption.trackingNumber && (
                          <span className="text-blue-600">Tracking: {redemption.trackingNumber}</span>
                        )}
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          {['pending', 'processing', 'shipped', 'delivered'].map((step, index) => {
                            const isActive = getStatusOrder(redemption.status) >= index;
                            const isCurrent = getStatusOrder(redemption.status) === index;
                            
                            return (
                              <div key={step} className="flex flex-col items-center flex-1">
                                <div className={`w-3 h-3 rounded-full border-2 ${
                                  isActive 
                                    ? 'bg-blue-600 border-blue-600' 
                                    : 'bg-gray-200 border-gray-300'
                                } ${isCurrent ? 'ring-2 ring-blue-200' : ''}`} />
                                <span className={`text-xs mt-1 capitalize ${
                                  isActive ? 'text-blue-600 font-medium' : 'text-gray-500'
                                }`}>
                                  {step}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex">
                          {[0, 1, 2].map((index) => (
                            <div 
                              key={index}
                              className={`h-1 flex-1 ${index > 0 ? 'ml-1' : ''} ${
                                getStatusOrder(redemption.status) > index 
                                  ? 'bg-blue-600' 
                                  : 'bg-gray-200'
                              }`} 
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Order Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
                      <div className="space-y-2">
                        <div className="flex items-start gap-1 text-sm">
                          <MapPin className="h-4 w-4 mt-0.5 text-gray-500" />
                          <div>
                            <div className="font-medium text-gray-700">Delivery Address</div>
                            <div className="text-gray-600">{redemption.deliveryAddress}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="h-4 w-4 text-gray-500" />
                          <div>
                            <span className="font-medium text-gray-700">Phone: </span>
                            <span className="text-gray-600">{redemption.phoneNumber}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {redemption.processedDate && (
                          <div className="flex items-center gap-1 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <div>
                              <span className="font-medium text-gray-700">Processed: </span>
                              <span className="text-gray-600">
                                {new Date(redemption.processedDate).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        )}
                        
                        {redemption.processedBy && (
                          <div className="flex items-center gap-1 text-sm">
                            <User className="h-4 w-4 text-gray-500" />
                            <div>
                              <span className="font-medium text-gray-700">Processed by: </span>
                              <span className="text-gray-600">{redemption.processedBy}</span>
                            </div>
                          </div>
                        )}
                        
                        {(redemption.status === 'shipped' || redemption.status === 'delivered') && (
                          <div className="flex items-center gap-1 text-sm">
                            <Truck className="h-4 w-4 text-blue-500" />
                            <div>
                              <span className="font-medium text-gray-700">Estimated Delivery: </span>
                              <span className="text-gray-600">7-10 business days</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Admin Notes */}
                    {redemption.adminNotes && (
                      <div className="pt-2 border-t">
                        <div className="p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-start gap-2">
                            <MessageSquare className="h-4 w-4 text-blue-600 mt-0.5" />
                            <div>
                              <div className="font-medium text-blue-800 text-sm">Admin Update</div>
                              <div className="text-blue-700 text-sm">{redemption.adminNotes}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* User Notes */}
                    {redemption.notes && (
                      <div className="pt-2">
                        <div className="text-sm">
                          <span className="font-medium text-gray-700">Your Notes: </span>
                          <span className="text-gray-600">{redemption.notes}</span>
                        </div>
                      </div>
                    )}

                    {/* Refund Button */}
                    {(['pending', 'processing', 'shipped'].includes(redemption.status)) && 
                     redemption.rewardId !== 'amazon-gift-001' && 
                     !redemption.rewardName.toLowerCase().includes('amazon') && (
                      <div className="pt-3 border-t">
                        <Button
                          onClick={() => handleRefund(redemption)}
                          disabled={loading}
                          variant="outline"
                          size="sm"
                          className="w-full text-red-600 border-red-200 hover:bg-red-50"
                        >
                          Request Refund
                          {redemption.status === 'processing' && (
                            <span className="ml-1 text-xs">(300pt penalty)</span>
                          )}
                          {redemption.status === 'shipped' && (
                            <span className="ml-1 text-xs">(1000pt penalty)</span>
                          )}
                        </Button>
                      </div>
                    )}

                    {/* Refund Status Info */}
                    {(redemption.status === 'refund_requested') && (
                      <div className="pt-3 border-t">
                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                          <p className="text-sm text-orange-800 font-medium">Refund Request Pending</p>
                          <p className="text-xs text-orange-600 mt-1">
                            Your refund request is being reviewed by an admin.
                          </p>
                          {redemption.refundReason && (
                            <p className="text-xs text-orange-600 mt-1">
                              <strong>Reason:</strong> {redemption.refundReason}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {(redemption.status === 'refund_approved') && (
                      <div className="pt-3 border-t">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <p className="text-sm text-green-800 font-medium">Refund Approved</p>
                          <p className="text-xs text-green-600 mt-1">
                            Your refund has been processed and points have been returned to your account.
                          </p>
                        </div>
                      </div>
                    )}

                    {(redemption.status === 'refund_rejected') && (
                      <div className="pt-3 border-t">
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                          <p className="text-sm text-red-800 font-medium">Refund Request Rejected</p>
                          <p className="text-xs text-red-600 mt-1">
                            Your refund request was not approved. The order remains active.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                  <ShoppingCart className="h-6 w-6 text-gray-400" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No Orders Yet</h4>
                  <p className="text-gray-500 mb-4">
                    You haven't placed any redemption orders yet. Start earning points and redeem exciting rewards!
                  </p>
                  <Button 
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Browse Rewards
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Redemption Dialog */}
      <Dialog open={isRedeemDialogOpen} onOpenChange={setIsRedeemDialogOpen}>
        <DialogContent className="max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
          <DialogHeader className="space-y-3">
            <DialogTitle className="flex items-center gap-2 text-green-600 text-lg">
              <ShoppingCart className="h-5 w-5" />
              Redeem Reward
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              Complete your order for <span className="font-medium text-gray-800">{selectedReward?.name}</span>
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
              <h3 className="text-sm font-semibold text-gray-800 mb-3">Order Summary</h3>
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <span className="text-sm text-gray-600 font-medium">Reward:</span>
                  <span className="text-sm font-semibold text-gray-800 sm:text-right">{selectedReward?.name}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <span className="text-sm text-gray-600 font-medium">Points Cost:</span>
                  <span className="text-sm font-bold text-blue-600">{selectedReward?.pointsCost.toLocaleString()}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <span className="text-sm text-gray-600 font-medium">Delivery Time:</span>
                  <span className="text-sm font-semibold text-gray-800">{selectedReward?.estimatedDelivery}</span>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-5">
              {/* Conditional rendering based on reward category */}
              {selectedReward?.category === "Gift Cards" ? (
                // For Gift Cards - Email delivery
                <>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-blue-800 mb-2">
                      <Mail className="h-4 w-4" />
                      <span className="font-medium">Email Delivery</span>
                    </div>
                    <p className="text-sm text-blue-700">
                      This gift card will be delivered to your registered email address within 24 hours of processing.
                      No physical delivery address required.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      Email Address (Auto-filled)
                    </Label>
                    <Input
                      type="email"
                      value={currentUser?.email || ""}
                      disabled
                      className="bg-gray-50 text-gray-600"
                    />
                    <p className="text-xs text-gray-500">Gift card code will be sent to this email address.</p>
                  </div>
                </>
              ) : (
                // For Physical Items - Address delivery
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    Delivery Address <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    placeholder="Room number: 356&#10;Hostel/Building name&#10;Campus details, College name"
                    value={redemptionForm.deliveryAddress}
                    onChange={(e) => setRedemptionForm(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                    rows={4}
                    className="resize-none text-sm"
                  />
                  <p className="text-xs text-gray-500">Please provide complete address including room number, building, and campus details.</p>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <Phone className="h-4 w-4" />
                  Phone Number <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="tel"
                  placeholder="+91 7013295712"
                  value={redemptionForm.phoneNumber}
                  onChange={(e) => setRedemptionForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  className="text-sm"
                />
                <p className="text-xs text-gray-500">We'll contact you for delivery coordination.</p>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" />
                  Additional Notes <span className="text-gray-400">(Optional)</span>
                </Label>
                <Textarea
                  placeholder="Any special instructions or notes for delivery&#10;e.g., Best time to contact, alternate contact, etc."
                  value={redemptionForm.notes}
                  onChange={(e) => setRedemptionForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                  className="resize-none text-sm"
                />
              </div>
            </div>

            {/* Delivery Information */}
            <div className="p-4 bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-3">
                <div className="p-1 bg-amber-100 rounded-full">
                  {selectedReward?.category === "Gift Cards" ? (
                    <Mail className="h-4 w-4 text-amber-600" />
                  ) : (
                    <Truck className="h-4 w-4 text-amber-600" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-amber-800 mb-1">
                    {selectedReward?.category === "Gift Cards" ? "Email Delivery Information" : "Delivery Information"}
                  </h4>
                  <div className="text-sm text-amber-700 space-y-1">
                    {selectedReward?.category === "Gift Cards" ? (
                      <>
                        <p>• Gift card code will be sent to your email within <strong>24 hours</strong></p>
                        <p>• Check your inbox and spam folder for the gift card email</p>
                        <p>• Contact support if you don't receive it within 48 hours</p>
                      </>
                    ) : (
                      <>
                        <p>• Physical delivery will take <strong>{selectedReward?.estimatedDelivery || "7-10 business days"}</strong></p>
                        <p>• You will receive updates via email and SMS</p>
                        <p>• Make sure your phone number is active for delivery coordination</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button 
                variant="outline" 
                onClick={() => setIsRedeemDialogOpen(false)} 
                disabled={loading}
                className="flex-1 sm:flex-none sm:px-6"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleRedemption} 
                disabled={loading || !redemptionForm.phoneNumber || 
                  (selectedReward?.category !== "Gift Cards" && !redemptionForm.deliveryAddress)} 
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Confirm Redemption
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RewardsStore;
