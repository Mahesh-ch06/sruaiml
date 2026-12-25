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
import { ContactSection } from "@/components/ui/contact";
import { 
  Gift, Award, ShoppingCart, Clock, CheckCircle, Truck, 
  Calendar, MapPin, Phone, User, Mail, Package, MessageSquare, RotateCcw, XCircle,
  Home, UserCircle, History, Search, Star, Heart, Shield, Eye, EyeOff,
  CreditCard, Wallet, Menu, ArrowLeft, Bell, Filter, HelpCircle, BookOpen,
  Smartphone, Monitor, Tablet, ChevronDown, ChevronUp, Info, AlertTriangle,
  Zap, Lock, Users, RefreshCw, Download, ExternalLink
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useFirebaseAuth";
import { useEnhancedUserProfile } from "@/hooks/useEnhancedUserProfile";
import { localStore, LOCAL_EVENTS } from "@/lib/local-store";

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

export const EnhancedRewardsStore = () => {
  const { currentUser } = useAuth();
  const { profile, refreshProfile } = useEnhancedUserProfile();
  
  // Navigation and UI state
  const [currentTab, setCurrentTab] = useState<'store' | 'orders' | 'profile' | 'help'>('store');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showPointsDetails, setShowPointsDetails] = useState(false);
  const [showSensitiveInfo, setShowSensitiveInfo] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showContactSupport, setShowContactSupport] = useState(false);
  
  // Store state
  const [redemptions, setRedemptions] = useState<RedemptionRequest[]>([]);
  const [isRedeemDialogOpen, setIsRedeemDialogOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [loading, setLoading] = useState(false);
  const [stockCounts, setStockCounts] = useState<{[key: string]: number}>(() => localStore.getStockCounts());
  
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
  
  // Get user points from profile
  const userPoints = profile?.activityPoints || 0;

  // Sample rewards data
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
    }
  ];

  useEffect(() => {
    loadRedemptions();
    loadFavorites();
    const syncRedemptions = () => {
      loadRedemptions();
      setStockCounts(localStore.getStockCounts());
    };
    window.addEventListener(LOCAL_EVENTS.redemptions, syncRedemptions);
    return () => window.removeEventListener(LOCAL_EVENTS.redemptions, syncRedemptions);
  }, [currentUser]);

  // Load favorites from localStorage
  const loadFavorites = () => {
    try {
      const saved = localStorage.getItem(`favorites_${currentUser?.uid}`);
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch (error) {
    }
  };

  // Save favorites to localStorage
  const saveFavorites = (newFavorites: string[]) => {
    try {
      localStorage.setItem(`favorites_${currentUser?.uid}`, JSON.stringify(newFavorites));
      setFavorites(newFavorites);
    } catch (error) {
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
        default: return 0;
      }
    });
  };

  const loadRedemptions = async () => {
    if (!currentUser?.uid) return;
    const allRedemptions = localStore.getRedemptions();
    const userRedemptions = allRedemptions.filter(
      (redemption) => redemption.userId === currentUser.uid
    );
    setRedemptions(userRedemptions);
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

    if (selectedReward.isLimited && stockCounts[selectedReward.id] <= 0) {
      toast.error("Sorry, this item is out of stock!");
      return;
    }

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

      localStore.createRedemption({
        userId: currentUser.uid,
        userName: profile?.fullName || currentUser.displayName || "",
        userEmail: currentUser.email || "",
        rewardId: selectedReward.id,
        rewardName: selectedReward.name,
        pointsCost: selectedReward.pointsCost,
        deliveryAddress:
          selectedReward.category === "Gift Cards"
            ? `Email delivery to: ${currentUser.email}`
            : redemptionForm.deliveryAddress,
        phoneNumber: redemptionForm.phoneNumber,
        notes:
          selectedReward.category === "Gift Cards"
            ? `Gift card will be delivered via email. ${redemptionForm.notes}`
            : redemptionForm.notes,
        isLimited: selectedReward.isLimited,
      });

      await loadRedemptions();
      setStockCounts(localStore.getStockCounts());
      await refreshProfile();

      setIsRedeemDialogOpen(false);
      setRedemptionForm({ deliveryAddress: "", phoneNumber: "", notes: "", alternatePhone: "", preferredDeliveryTime: "" });
      setSelectedReward(null);

      toast.success(`Successfully redeemed ${selectedReward.name}! Your order will be processed locally.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to process redemption. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const goToHome = () => {
    window.location.href = '/dashboard';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 overflow-y-auto">
      {/* Enhanced Header with Navigation */}
      <div className="bg-white shadow-lg border-b sticky top-0 z-50 backdrop-blur-sm bg-white/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Title */}
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={goToHome}
                className="flex items-center space-x-2 hover:bg-blue-50"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                  <Gift className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Rewards Store
                  </h1>
                  <p className="text-xs text-gray-500 hidden sm:block">SRUAIML Club • Secure Shopping</p>
                </div>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-1">
              <Button
                variant={currentTab === 'store' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentTab('store')}
                className="flex items-center space-x-2 px-3 py-2"
              >
                <ShoppingCart className="h-4 w-4" />
                <span className="font-medium">Store</span>
              </Button>
              <Button
                variant={currentTab === 'orders' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentTab('orders')}
                className="flex items-center space-x-2 px-3 py-2"
              >
                <Package className="h-4 w-4" />
                <span className="font-medium">My Orders</span>
                {redemptions.length > 0 && (
                  <Badge variant="secondary" className="ml-1 text-xs bg-blue-100 text-blue-700">
                    {redemptions.length}
                  </Badge>
                )}
              </Button>
              <Button
                variant={currentTab === 'profile' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentTab('profile')}
                className="flex items-center space-x-2 px-3 py-2"
              >
                <UserCircle className="h-4 w-4" />
                <span className="font-medium">Profile</span>
              </Button>
              <Button
                variant={currentTab === 'help' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentTab('help')}
                className="flex items-center space-x-2 px-3 py-2"
              >
                <HelpCircle className="h-4 w-4" />
                <span className="font-medium">Help</span>
              </Button>
            </div>

            {/* User Points and Menu */}
            <div className="flex items-center space-x-2">
              {/* Mobile Points Display */}
              <div className="flex sm:hidden items-center bg-gradient-to-r from-blue-100 to-purple-100 px-3 py-2 rounded-full shadow-sm">
                <Wallet className="h-4 w-4 text-blue-600" />
                <div className="ml-2">
                  <div className="text-sm font-bold text-blue-600">
                    {showSensitiveInfo ? userPoints.toLocaleString() : '****'}
                  </div>
                </div>
              </div>

              {/* Desktop Points Display */}
              <div className="hidden sm:flex items-center space-x-2 bg-gradient-to-r from-blue-100 to-purple-100 px-4 py-2 rounded-full shadow-sm">
                <Wallet className="h-4 w-4 text-blue-600" />
                <div className="text-center">
                  <div className="text-sm font-bold text-blue-600">
                    {showSensitiveInfo ? userPoints.toLocaleString() : '****'}
                  </div>
                  <div className="text-xs text-blue-500">Points Available</div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSensitiveInfo(!showSensitiveInfo)}
                  className="p-1 h-auto ml-1"
                >
                  {showSensitiveInfo ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </Button>
              </div>

              {/* Help Button (Desktop) */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentTab('help')}
                className="hidden md:flex items-center space-x-1 lg:hidden"
              >
                <HelpCircle className="h-4 w-4" />
              </Button>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Enhanced Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="lg:hidden border-t bg-white py-4 space-y-1 shadow-lg">
              <div className="px-4 py-2">
                <div className="text-sm font-semibold text-gray-700 mb-2">Navigation</div>
              </div>
              
              <Button
                variant={currentTab === 'store' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => { setCurrentTab('store'); setIsMobileMenuOpen(false); }}
                className="w-full justify-start mx-2"
              >
                <ShoppingCart className="h-4 w-4 mr-3" />
                <span className="font-medium">Store</span>
              </Button>
              
              <Button
                variant={currentTab === 'orders' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => { setCurrentTab('orders'); setIsMobileMenuOpen(false); }}
                className="w-full justify-start mx-2"
              >
                <Package className="h-4 w-4 mr-3" />
                <span className="font-medium">My Orders</span>
                {redemptions.length > 0 && (
                  <Badge variant="secondary" className="ml-auto bg-blue-100 text-blue-700">
                    {redemptions.length}
                  </Badge>
                )}
              </Button>
              
              <Button
                variant={currentTab === 'profile' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => { setCurrentTab('profile'); setIsMobileMenuOpen(false); }}
                className="w-full justify-start mx-2"
              >
                <UserCircle className="h-4 w-4 mr-3" />
                <span className="font-medium">Profile</span>
              </Button>
              
              <Button
                variant={currentTab === 'help' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => { setCurrentTab('help'); setIsMobileMenuOpen(false); }}
                className="w-full justify-start mx-2"
              >
                <HelpCircle className="h-4 w-4 mr-3" />
                <span className="font-medium">Help & Support</span>
              </Button>
              
              <Separator className="my-3" />
              
              <div className="px-4 py-2">
                <div className="text-sm font-semibold text-gray-700 mb-2">Quick Actions</div>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={goToHome}
                className="w-full justify-start mx-2"
              >
                <Home className="h-4 w-4 mr-3" />
                <span className="font-medium">Dashboard</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSensitiveInfo(!showSensitiveInfo)}
                className="w-full justify-start mx-2"
              >
                {showSensitiveInfo ? <EyeOff className="h-4 w-4 mr-3" /> : <Eye className="h-4 w-4 mr-3" />}
                <span className="font-medium">{showSensitiveInfo ? 'Hide' : 'Show'} Point Balance</span>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-12">
        <Tabs value={currentTab} onValueChange={(value) => setCurrentTab(value as any)} className="space-y-6 w-full">
          {/* Store Tab */}
          <TabsContent value="store" className="space-y-6 min-h-0">
            {/* Enhanced Points Card */}
            <Card className="border-0 bg-gradient-to-br from-blue-600 to-purple-700 text-white shadow-xl overflow-hidden">
              <CardContent className="p-8 relative">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-white/10 bg-[radial-gradient(circle_at_1px_1px,_white_1px,_transparent_0)] [background-size:24px_24px] opacity-20"></div>
                
                <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-6 sm:space-y-0">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg">
                      <Award className="h-10 w-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold mb-1">Your Activity Points</h3>
                      <p className="text-blue-100 mb-3">Redeem for exclusive rewards and benefits</p>
                      <div className="flex items-center space-x-2">
                        <Shield className="h-4 w-4 text-green-300" />
                        <span className="text-sm text-green-200 font-medium">Secure & Verified Account</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-5xl font-bold mb-2">
                      {showSensitiveInfo ? userPoints.toLocaleString() : '****'}
                    </div>
                    <p className="text-blue-100 mb-4">Available Balance</p>
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowPointsDetails(!showPointsDetails)}
                        className="bg-white/10 border-white/30 text-white hover:bg-white/20"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        {showPointsDetails ? 'Hide' : 'View'} Details
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowSensitiveInfo(!showSensitiveInfo)}
                        className="bg-white/10 border-white/30 text-white hover:bg-white/20"
                      >
                        {showSensitiveInfo ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
                
                {/* Points Details */}
                {showPointsDetails && (
                  <div className="mt-8 pt-6 border-t border-white/20">
                    <h4 className="font-semibold text-white mb-4">Points Breakdown</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg">
                        <div className="text-2xl font-bold text-green-300">+{userPoints + (redemptions.reduce((sum, r) => sum + r.pointsCost, 0))}</div>
                        <div className="text-sm text-white/80">Total Earned</div>
                      </div>
                      <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg">
                        <div className="text-2xl font-bold text-orange-300">-{redemptions.reduce((sum, r) => sum + r.pointsCost, 0)}</div>
                        <div className="text-sm text-white/80">Total Spent</div>
                      </div>
                      <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg">
                        <div className="text-2xl font-bold text-white">{userPoints}</div>
                        <div className="text-sm text-white/80">Current Balance</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Enhanced Filters and Search */}
            <Card className="shadow-lg border-0">
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-4 sm:space-y-6">
                  {/* Search Bar */}
                  <div className="flex flex-col gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
                      <Input
                        placeholder="Search rewards, categories, or descriptions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-12 pr-4 h-12 text-base sm:text-lg border-2 border-gray-200 focus:border-blue-500 rounded-xl shadow-sm"
                      />
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                      <Button
                        variant="outline"
                        onClick={() => setShowMobileFilters(!showMobileFilters)}
                        className="flex sm:hidden h-10 justify-center"
                      >
                        <Filter className="h-4 w-4 mr-2" />
                        Filters & Sort
                        {showMobileFilters ? <ChevronUp className="h-4 w-4 ml-2" /> : <ChevronDown className="h-4 w-4 ml-2" />}
                      </Button>
                      
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSearchTerm('');
                          setSelectedCategory('All');
                          setPriceFilter('all');
                          setSortBy('popular');
                        }}
                        className="h-10 sm:h-12 px-4 sm:px-6"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Clear All
                      </Button>
                      
                      <div className="hidden sm:flex items-center text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                        <Info className="h-4 w-4 mr-2" />
                        {getFilteredRewards().length} of {rewards.length} rewards
                      </div>
                    </div>
                  </div>
                  
                  {/* Advanced Filters */}
                  <div className={`${showMobileFilters ? 'block' : 'hidden'} sm:block`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                      {/* Category Filter */}
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700 flex items-center">
                          <Package className="h-4 w-4 mr-1" />
                          Category
                        </Label>
                        <select
                          value={selectedCategory}
                          onChange={(e) => setSelectedCategory(e.target.value)}
                          className="w-full px-3 py-2.5 sm:px-4 sm:py-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 bg-white shadow-sm transition-colors"
                        >
                          <option value="All">All Categories</option>
                          {[...new Set(rewards.map(r => r.category))].map((category) => (
                            <option key={category} value={category}>{category}</option>
                          ))}
                        </select>
                      </div>

                      {/* Price Filter */}
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700 flex items-center">
                          <CreditCard className="h-4 w-4 mr-1" />
                          Price Range
                        </Label>
                        <select
                          value={priceFilter}
                          onChange={(e) => setPriceFilter(e.target.value as any)}
                          className="w-full px-3 py-2.5 sm:px-4 sm:py-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 bg-white shadow-sm transition-colors"
                        >
                          <option value="all">All Prices</option>
                          <option value="low">Under 5,000 pts</option>
                          <option value="medium">5,000 - 15,000 pts</option>
                          <option value="high">Over 15,000 pts</option>
                        </select>
                      </div>

                      {/* Sort Filter */}
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700 flex items-center">
                          <Filter className="h-4 w-4 mr-1" />
                          Sort By
                        </Label>
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value as any)}
                          className="w-full px-3 py-2.5 sm:px-4 sm:py-3 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 bg-white shadow-sm transition-colors"
                        >
                          <option value="popular">Most Popular</option>
                          <option value="price-low">Price: Low to High</option>
                          <option value="price-high">Price: High to Low</option>
                          <option value="newest">Newest First</option>
                        </select>
                      </div>

                      {/* Results Count */}
                      <div className="space-y-2">
                        <Label className="text-sm font-semibold text-gray-700 flex items-center">
                          <Search className="h-4 w-4 mr-1" />
                          Results
                        </Label>
                        <div className="flex items-center justify-center h-10 sm:h-12 px-3 sm:px-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-100 shadow-sm">
                          <span className="text-sm font-semibold text-blue-700">
                            {getFilteredRewards().length} found
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Filters */}
                  <div className={`pt-4 border-t ${showMobileFilters ? 'block' : 'hidden'} sm:block`}>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <span className="text-sm font-semibold text-gray-700 flex items-center">
                        <Zap className="h-4 w-4 mr-1" />
                        Quick filters:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant={selectedCategory === 'Gift Cards' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSelectedCategory('Gift Cards')}
                          className="text-xs h-8 px-3"
                        >
                          <CreditCard className="h-3 w-3 mr-1" />
                          Gift Cards
                        </Button>
                        <Button
                          variant={selectedCategory === 'Electronics' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSelectedCategory('Electronics')}
                          className="text-xs h-8 px-3"
                        >
                          <Smartphone className="h-3 w-3 mr-1" />
                          Tech
                        </Button>
                        <Button
                          variant={priceFilter === 'low' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setPriceFilter('low')}
                          className="text-xs h-8 px-3"
                        >
                          <Award className="h-3 w-3 mr-1" />
                          Under 5K
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const favoriteRewards = getFilteredRewards().filter(r => favorites.includes(r.id));
                            if (favoriteRewards.length > 0) {
                              toast.success(`Found ${favoriteRewards.length} favorite items`);
                            } else {
                              toast.info('No favorite items found. Add some by clicking the heart icon!');
                            }
                          }}
                          className="text-xs h-8 px-3"
                        >
                          <Heart className="h-3 w-3 mr-1" />
                          Favorites ({favorites.length})
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Available Rewards */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold flex items-center gap-3">
                  <Gift className="h-7 w-7 text-blue-600" />
                  Available Rewards
                  {selectedCategory !== 'All' && (
                    <Badge variant="secondary" className="ml-2 bg-blue-100 text-blue-700 text-sm px-3 py-1">
                      {selectedCategory}
                    </Badge>
                  )}
                </h3>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {getFilteredRewards().map((reward) => (
                  <Card key={reward.id} className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 sm:hover:-translate-y-2 border-0 shadow-lg overflow-hidden bg-white">
                    <div className="relative">
                      {/* Product Image */}
                      <div className="relative w-full h-44 sm:h-52 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden">
                        <Package className="h-16 sm:h-20 w-16 sm:w-20 text-gray-400 group-hover:scale-110 sm:group-hover:scale-125 group-hover:text-blue-500 transition-all duration-300" />
                        
                        {/* Favorite Button */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleFavorite(reward.id)}
                          className="absolute top-2 sm:top-3 right-2 sm:right-3 p-1.5 sm:p-2 h-auto bg-white/90 backdrop-blur-sm hover:bg-white shadow-lg rounded-full"
                        >
                          <Heart 
                            className={`h-4 w-4 sm:h-5 sm:w-5 transition-colors ${favorites.includes(reward.id) ? 'fill-red-500 text-red-500' : 'text-gray-600 hover:text-red-500'}`} 
                          />
                        </Button>
                        
                        {/* Stock Badge */}
                        {reward.isLimited && (
                          <Badge 
                            variant={stockCounts[reward.id] > 0 ? "secondary" : "destructive"} 
                            className="absolute top-2 sm:top-3 left-2 sm:left-3 text-xs font-bold shadow-md"
                          >
                            {stockCounts[reward.id] > 0 ? `${stockCounts[reward.id]} left` : 'Out of Stock'}
                          </Badge>
                        )}
                        
                        {/* Popular Badge */}
                        {reward.pointsCost <= 5000 && (
                          <Badge variant="secondary" className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 bg-green-500 text-white shadow-md">
                            <Star className="h-3 w-3 mr-1 fill-current" />
                            Popular
                          </Badge>
                        )}
                      </div>
                      
                      <CardHeader className="pb-2 sm:pb-3 p-3 sm:p-6">
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-base sm:text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-tight pr-2">
                            {reward.name}
                          </CardTitle>
                        </div>
                        <div className="flex items-center flex-wrap gap-1 sm:gap-2 mt-2">
                          <Badge variant="outline" className="text-xs font-medium">{reward.category}</Badge>
                          {favorites.includes(reward.id) && (
                            <Badge variant="secondary" className="text-xs bg-red-50 text-red-600 border-red-200">
                              <Heart className="h-3 w-3 mr-1 fill-current" />
                              <span className="hidden sm:inline">Favorite</span>
                              <span className="sm:hidden">♥</span>
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-3 sm:space-y-4 pt-0 p-3 sm:p-6">
                        <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 sm:line-clamp-3 leading-relaxed">{reward.description}</p>
                        
                        <div className="space-y-3 sm:space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2.5 sm:p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg gap-2 sm:gap-0">
                            <div className="flex items-center gap-2">
                              <Award className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500 flex-shrink-0" />
                              <div>
                                <span className="font-bold text-lg sm:text-2xl text-gray-900">{reward.pointsCost.toLocaleString()}</span>
                                <span className="text-xs sm:text-sm text-gray-500 ml-1">pts</span>
                              </div>
                            </div>
                            <div className="text-left sm:text-right">
                              <div className="text-xs text-gray-500">Delivery</div>
                              <div className="text-xs font-semibold text-gray-700 line-clamp-1">{reward.estimatedDelivery}</div>
                            </div>
                          </div>
                        </div>

                        <Button
                          onClick={() => handleRedeemClick(reward)}
                          disabled={
                            userPoints < reward.pointsCost || 
                            !reward.available || 
                            (reward.isLimited && stockCounts[reward.id] <= 0)
                          }
                          className={`w-full transition-all duration-200 h-10 sm:h-12 text-xs sm:text-sm font-semibold ${
                            userPoints >= reward.pointsCost && (!reward.isLimited || stockCounts[reward.id] > 0)
                              ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl'
                              : 'bg-gray-100 text-gray-500 cursor-not-allowed'
                          }`}
                        >
                          {reward.isLimited && stockCounts[reward.id] <= 0 ? (
                            <>
                              <XCircle className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                              <span className="hidden sm:inline">Out of Stock</span>
                              <span className="sm:hidden">Sold Out</span>
                            </>
                          ) : userPoints >= reward.pointsCost ? (
                            <>
                              <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                              <span className="hidden sm:inline">Redeem Now</span>
                              <span className="sm:hidden">Redeem</span>
                            </>
                          ) : (
                            <>
                              <Wallet className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                              <span className="text-xs sm:text-sm">Need {(reward.pointsCost - userPoints).toLocaleString()} more</span>
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </div>
                  </Card>
                ))}

                {/* Coming Soon Card */}
                <Card className="border-dashed border-2 border-blue-300 group hover:border-blue-500 transition-colors bg-gradient-to-br from-blue-50 to-purple-50">
                  <CardContent className="p-8 text-center h-full flex flex-col justify-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:from-blue-200 group-hover:to-purple-200 transition-all duration-300 group-hover:scale-110">
                      <Gift className="h-10 w-10 text-blue-500 group-hover:text-blue-600 transition-colors" />
                    </div>
                    <h3 className="text-xl font-bold text-blue-700 mb-3 group-hover:text-blue-800 transition-colors">
                      More Rewards Coming Soon!
                    </h3>
                    <p className="text-sm text-blue-600 mb-6 leading-relaxed">
                      We're working on adding more exciting rewards. Stay tuned for updates!
                    </p>
                    <Button variant="outline" className="mt-auto border-blue-300 text-blue-600 hover:bg-blue-50">
                      <Bell className="h-4 w-4 mr-2" />
                      Notify Me
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6 min-h-0">
            <div>
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <Package className="h-7 w-7 text-blue-600" />
                Your Order History
              </h3>
              
              {redemptions.length > 0 ? (
                <div className="space-y-4">
                  {redemptions.map((redemption) => (
                    <Card key={redemption._id} className="shadow-lg border-0">
                      <CardContent className="p-8">
                        <div className="space-y-6">
                          {/* Header */}
                          <div className="flex items-start justify-between">
                            <div className="space-y-3">
                              <div className="flex items-center gap-4">
                                <h4 className="text-xl font-bold text-gray-900">{redemption.rewardName}</h4>
                                <Badge variant="secondary" className="px-3 py-1">
                                  {redemption.status.charAt(0).toUpperCase() + redemption.status.slice(1)}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-6 text-sm text-gray-600">
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4" />
                                  Ordered: {redemption.createdAt ? new Date(redemption.createdAt).toLocaleDateString() : 'N/A'}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Award className="h-4 w-4" />
                                  {redemption.pointsCost.toLocaleString()} points
                                </div>
                              </div>
                            </div>
                            <div className="text-right text-sm text-gray-500">
                              Order #{redemption._id?.slice(-8) || 'N/A'}
                            </div>
                          </div>

                          {/* Order Details */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
                            <div className="space-y-3">
                              <div className="flex items-start gap-2 text-sm">
                                <MapPin className="h-4 w-4 mt-1 text-gray-500" />
                                <div>
                                  <div className="font-semibold text-gray-800">Delivery Address</div>
                                  <div className="text-gray-600 mt-1">{redemption.deliveryAddress}</div>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2 text-sm">
                                <Phone className="h-4 w-4 text-gray-500" />
                                <div>
                                  <span className="font-semibold text-gray-800">Phone: </span>
                                  <span className="text-gray-600">{redemption.phoneNumber}</span>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-3">
                              {redemption.processedDate && (
                                <div className="flex items-center gap-2 text-sm">
                                  <CheckCircle className="h-4 w-4 text-green-500" />
                                  <div>
                                    <span className="font-semibold text-gray-800">Processed: </span>
                                    <span className="text-gray-600">
                                      {new Date(redemption.processedDate).toLocaleDateString()}
                                    </span>
                                  </div>
                                </div>
                              )}
                              
                              {redemption.processedBy && (
                                <div className="flex items-center gap-2 text-sm">
                                  <User className="h-4 w-4 text-gray-500" />
                                  <div>
                                    <span className="font-semibold text-gray-800">Processed by: </span>
                                    <span className="text-gray-600">{redemption.processedBy}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* User Notes & Admin Updates */}
                          {redemption.notes && (
                            <div className="pt-4 border-t">
                              <div className="text-sm">
                                <span className="font-semibold text-gray-800">Your Notes: </span>
                                <span className="text-gray-600">{redemption.notes}</span>
                              </div>
                            </div>
                          )}

                          {(redemption.trackingNumber || redemption.adminNotes) && (
                            <div className="pt-4 border-t space-y-2 text-sm">
                              {redemption.trackingNumber && (
                                <div>
                                  <span className="font-semibold text-gray-800">Tracking Number: </span>
                                  <span className="font-mono text-blue-700">{redemption.trackingNumber}</span>
                                </div>
                              )}
                              {redemption.adminNotes && (
                                <div>
                                  <span className="font-semibold text-gray-800">Admin Notes: </span>
                                  <span className="text-gray-600">{redemption.adminNotes}</span>
                                </div>
                              )}
                            </div>
                          )}

                          {['pending', 'processing', 'shipped'].includes(redemption.status) &&
                            redemption.rewardId !== 'amazon-gift-001' &&
                            !redemption.rewardName.toLowerCase().includes('amazon') && (
                              <div className="pt-4 border-t flex justify-end">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-orange-600 border-orange-200 hover:bg-orange-50"
                                  onClick={() => {
                                    const reason = window.prompt(
                                      `Request a refund for ${redemption.rewardName}? Please enter a reason:`,
                                      ''
                                    );
                                    if (!reason || !reason.trim()) return;
                                    try {
                                      const id = redemption._id || redemption.id;
                                      if (!id || !currentUser?.uid) return;
                                      const updated = localStore.requestRefund(
                                        id,
                                        currentUser.uid,
                                        reason.trim()
                                      );
                                      setRedemptions((prev) =>
                                        prev.map((r) =>
                                          (r._id || r.id) === id ? updated : r
                                        )
                                      );
                                      toast.success('Refund request submitted! Review it in Admin Panel.');
                                    } catch (err) {
                                      toast.error(
                                        err instanceof Error ? err.message : 'Failed to request refund'
                                      );
                                    }
                                  }}
                                >
                                  <RotateCcw className="h-4 w-4 mr-2" />
                                  Request Refund
                                </Button>
                              </div>
                            )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="shadow-lg border-0">
                  <CardContent className="p-12 text-center">
                    <div className="space-y-6">
                      <div className="mx-auto w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
                        <ShoppingCart className="h-10 w-10 text-gray-400" />
                      </div>
                      <div>
                        <h4 className="text-2xl font-bold text-gray-900 mb-3">No Orders Yet</h4>
                        <p className="text-gray-600 mb-6 text-lg">
                          You haven't placed any redemption orders yet. Start earning points and redeem exciting rewards!
                        </p>
                        <Button 
                          onClick={() => setCurrentTab('store')}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg px-8 py-3 text-lg"
                        >
                          Browse Rewards
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6 min-h-0">
            <Card className="shadow-lg border-0">
              <CardContent className="p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                    {currentUser?.displayName?.charAt(0) || 'U'}
                  </div>
                  <div className="text-center sm:text-left">
                    <h3 className="text-2xl font-bold text-gray-900">{currentUser?.displayName || 'User'}</h3>
                    <p className="text-gray-600 mb-2">{currentUser?.email}</p>
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <Shield className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-green-600 font-medium">Verified Account</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <div className="p-4 sm:p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl text-center">
                    <div className="text-2xl sm:text-3xl font-bold text-blue-600">{userPoints.toLocaleString()}</div>
                    <div className="text-sm text-blue-700 font-medium">Current Points</div>
                  </div>
                  <div className="p-4 sm:p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl text-center">
                    <div className="text-2xl sm:text-3xl font-bold text-green-600">{redemptions.length}</div>
                    <div className="text-sm text-green-700 font-medium">Total Orders</div>
                  </div>
                  <div className="p-4 sm:p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl text-center sm:col-span-2 lg:col-span-1">
                    <div className="text-2xl sm:text-3xl font-bold text-purple-600">{favorites.length}</div>
                    <div className="text-sm text-purple-700 font-medium">Favorites</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Help & Support Tab */}
          <TabsContent value="help" className="space-y-6 min-h-0">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Quick Help Cards */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="shadow-lg border-0">
                  <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-t-lg">
                    <CardTitle className="flex items-center gap-3 text-xl">
                      <BookOpen className="h-6 w-6 text-blue-600" />
                      How to Use the Rewards Store
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-600 font-bold text-sm">1</span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-800 mb-1">Earn Points</h4>
                            <p className="text-sm text-gray-600">Participate in events, complete activities, and engage with the SRUAIML community to earn activity points.</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-green-600 font-bold text-sm">2</span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-800 mb-1">Browse Rewards</h4>
                            <p className="text-sm text-gray-600">Explore our collection of rewards including gift cards, tech accessories, books, and exclusive experiences.</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-purple-600 font-bold text-sm">3</span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-800 mb-1">Redeem & Enjoy</h4>
                            <p className="text-sm text-gray-600">Use your points to redeem rewards. Track your orders and enjoy your rewards!</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <Heart className="h-5 w-5 text-red-500 mt-1 flex-shrink-0" />
                          <div>
                            <h4 className="font-semibold text-gray-800 mb-1">Add to Favorites</h4>
                            <p className="text-sm text-gray-600">Click the heart icon on any reward to save it to your favorites for quick access later.</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <Filter className="h-5 w-5 text-blue-500 mt-1 flex-shrink-0" />
                          <div>
                            <h4 className="font-semibold text-gray-800 mb-1">Use Filters</h4>
                            <p className="text-sm text-gray-600">Filter by category, price range, or use quick filters to find the perfect reward for your points.</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <Package className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                          <div>
                            <h4 className="font-semibold text-gray-800 mb-1">Track Orders</h4>
                            <p className="text-sm text-gray-600">Monitor your redemption status in the "My Orders" section and get updates on delivery.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Point System Explanation */}
                <Card className="shadow-lg border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-lg">
                      <Award className="h-5 w-5 text-yellow-500" />
                      Understanding Points System
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <h4 className="font-semibold text-green-800 mb-2">Ways to Earn Points:</h4>
                        <ul className="text-sm text-green-700 space-y-1">
                          <li>• Event Participation: 500-2000 points</li>
                          <li>• Workshop Attendance: 300-800 points</li>
                          <li>• Competition Wins: 1000-5000 points</li>
                          <li>• Community Engagement: 100-500 points</li>
                        </ul>
                      </div>
                      
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <h4 className="font-semibold text-blue-800 mb-2">Point Values:</h4>
                        <ul className="text-sm text-blue-700 space-y-1">
                          <li>• Low Cost: Under 5,000 points (Stationery, Certificates)</li>
                          <li>• Medium Cost: 5,000-15,000 points (Accessories, Books)</li>
                          <li>• High Cost: 15,000+ points (Electronics, Premium items)</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* FAQ Section */}
                <Card className="shadow-lg border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-lg">
                      <HelpCircle className="h-5 w-5 text-blue-500" />
                      Frequently Asked Questions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="space-y-4">
                      <div className="border-l-4 border-blue-500 pl-4">
                        <h4 className="font-semibold text-gray-800 mb-1">How long does delivery take?</h4>
                        <p className="text-sm text-gray-600">Physical items: 5-14 business days. Digital items (gift cards): Within 24 hours via email.</p>
                      </div>
                      
                      <div className="border-l-4 border-green-500 pl-4">
                        <h4 className="font-semibold text-gray-800 mb-1">Can I cancel my order?</h4>
                        <p className="text-sm text-gray-600">Yes, you can request cancellation for pending or processing orders. Some penalties may apply for shipped items.</p>
                      </div>
                      
                      <div className="border-l-4 border-orange-500 pl-4">
                        <h4 className="font-semibold text-gray-800 mb-1">Do points expire?</h4>
                        <p className="text-sm text-gray-600">No, your activity points never expire. Keep earning and redeem when you're ready!</p>
                      </div>
                      
                      <div className="border-l-4 border-purple-500 pl-4">
                        <h4 className="font-semibold text-gray-800 mb-1">What if my reward is out of stock?</h4>
                        <p className="text-sm text-gray-600">Limited items show stock count. We regularly restock popular items, so check back soon!</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar Help */}
              <div className="space-y-6">
                {/* Quick Stats */}
                <Card className="shadow-lg border-0">
                  <CardHeader>
                    <CardTitle className="text-lg">Your Statistics</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{userPoints.toLocaleString()}</div>
                      <div className="text-sm text-blue-700">Available Points</div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Total Orders</span>
                        <span className="font-semibold">{redemptions.length}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Favorites</span>
                        <span className="font-semibold">{favorites.length}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Account Status</span>
                        <Badge variant="secondary" className="bg-green-100 text-green-700">
                          <Shield className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Device Compatibility */}
                <Card className="shadow-lg border-0">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Monitor className="h-5 w-5" />
                      Device Support
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Smartphone className="h-5 w-5 text-green-500" />
                        <span className="text-sm">Mobile Optimized</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Tablet className="h-5 w-5 text-blue-500" />
                        <span className="text-sm">Tablet Friendly</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Monitor className="h-5 w-5 text-purple-500" />
                        <span className="text-sm">Desktop Ready</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Security Info */}
                <Card className="shadow-lg border-0">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Lock className="h-5 w-5" />
                      Security & Privacy
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <Shield className="h-4 w-4 text-green-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Secure Transactions</p>
                          <p className="text-xs text-gray-500">All redemptions are encrypted and secure</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Lock className="h-4 w-4 text-blue-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Privacy Protected</p>
                          <p className="text-xs text-gray-500">Your data is never shared with third parties</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Contact Support */}
                <Card className="shadow-lg border-0 bg-gradient-to-br from-blue-50 to-purple-50">
                  <CardContent className="p-6 text-center">
                    <HelpCircle className="h-12 w-12 text-blue-500 mx-auto mb-3" />
                    <h4 className="font-semibold text-gray-800 mb-2">Need More Help?</h4>
                    <p className="text-sm text-gray-600 mb-4">Contact our support team for personalized assistance with rewards, redemptions, and account issues</p>
                    <div className="space-y-3">
                      <Button 
                        variant="default" 
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                        onClick={() => setShowContactSupport(true)}
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        Open Support Center
                      </Button>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Button 
                          variant="outline" 
                          className="flex-1 text-sm"
                          onClick={() => window.open('mailto:sruaimlclub@gmail.com', '_blank')}
                        >
                          <Mail className="h-3 w-3 mr-2" />
                          Quick Email
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 text-sm"
                          onClick={() => window.open('tel:+917013295712', '_blank')}
                        >
                          <Phone className="h-3 w-3 mr-2" />
                          Call Support
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Enhanced Redemption Dialog */}
      <Dialog open={isRedeemDialogOpen} onOpenChange={setIsRedeemDialogOpen}>
        <DialogContent className="max-w-2xl mx-2 sm:mx-4 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
          <DialogHeader className="space-y-3 sm:space-y-4">
            <DialogTitle className="flex items-center gap-2 sm:gap-3 text-green-600 text-xl sm:text-2xl">
              <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
              Redeem Reward
            </DialogTitle>
            <DialogDescription className="text-sm sm:text-base text-gray-600">
              Complete your order for <span className="font-bold text-gray-800">{selectedReward?.name}</span>
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 sm:space-y-8">
            {/* Order Summary */}
            <div className="p-4 sm:p-6 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl border border-blue-200">
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4">Order Summary</h3>
              <div className="space-y-3 sm:space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-0">
                  <span className="text-gray-700 font-medium text-sm sm:text-base">Reward:</span>
                  <span className="font-bold text-gray-900 text-sm sm:text-base text-left sm:text-right">{selectedReward?.name}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-0">
                  <span className="text-gray-700 font-medium text-sm sm:text-base">Points Cost:</span>
                  <span className="text-lg sm:text-xl font-bold text-blue-600">{selectedReward?.pointsCost.toLocaleString()}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-0">
                  <span className="text-gray-700 font-medium text-sm sm:text-base">Delivery Time:</span>
                  <span className="font-semibold text-gray-800 text-sm sm:text-base text-left sm:text-right">{selectedReward?.estimatedDelivery}</span>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4 sm:space-y-6">
              {selectedReward?.category === "Gift Cards" ? (
                <>
                  <Alert className="p-3 sm:p-4">
                    <Mail className="h-4 w-4" />
                    <AlertTitle className="text-sm sm:text-base">Email Delivery</AlertTitle>
                    <AlertDescription className="text-xs sm:text-sm mt-1">
                      This gift card will be delivered to your registered email address within 24 hours of processing.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-2">
                    <Label className="text-sm sm:text-base font-semibold text-gray-700 flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email Address (Auto-filled)
                    </Label>
                    <Input
                      type="email"
                      value={currentUser?.email || ""}
                      disabled
                      className="bg-gray-50 text-gray-600 h-10 sm:h-12 text-sm sm:text-base"
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <Label className="text-sm sm:text-base font-semibold text-gray-700 flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Delivery Address <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    placeholder="Room number: 356&#10;Hostel/Building name&#10;Campus details, College name"
                    value={redemptionForm.deliveryAddress}
                    onChange={(e) => setRedemptionForm(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                    rows={4}
                    className="resize-none text-sm sm:text-base min-h-[80px]"
                  />
                  <p className="text-xs text-gray-500">Please provide complete address including room number, building, and campus details.</p>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-sm sm:text-base font-semibold text-gray-700 flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Phone Number <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="tel"
                  placeholder="+91 7013295712"
                  value={redemptionForm.phoneNumber}
                  onChange={(e) => setRedemptionForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  className="text-sm sm:text-base h-10 sm:h-12"
                />
                <p className="text-xs text-gray-500">We'll contact you for delivery coordination.</p>
              </div>

              <div className="space-y-2">
                <Label className="text-sm sm:text-base font-semibold text-gray-700 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Additional Notes <span className="text-gray-400">(Optional)</span>
                </Label>
                <Textarea
                  placeholder="Any special instructions or notes for delivery"
                  value={redemptionForm.notes}
                  onChange={(e) => setRedemptionForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                  className="resize-none text-sm sm:text-base min-h-[60px]"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 pt-4 sm:pt-6">
              <Button 
                variant="outline" 
                onClick={() => setIsRedeemDialogOpen(false)} 
                disabled={loading}
                className="w-full sm:flex-1 h-10 sm:h-12 text-sm sm:text-base border-gray-300 hover:bg-gray-50 order-2 sm:order-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleRedemption} 
                disabled={loading || !redemptionForm.phoneNumber || 
                  (selectedReward?.category !== "Gift Cards" && !redemptionForm.deliveryAddress)} 
                className="w-full sm:flex-1 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white h-10 sm:h-12 text-sm sm:text-base font-semibold order-1 sm:order-2 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                {loading ? (
                  <>
                    <Clock className="h-4 w-4 sm:h-5 sm:w-5 mr-2 animate-spin" />
                    <span className="text-sm sm:text-base">Processing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                    <span className="text-sm sm:text-base">Confirm Redemption</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Enhanced Contact Support Modal */}
      {showContactSupport && (
        <div className="fixed inset-0 z-50 bg-background overflow-y-auto h-screen w-screen">
          <ContactSection 
            onSubmit={(data) => {
              toast.success('Support request submitted successfully! We\'ll get back to you within 24 hours.');
              setShowContactSupport(false);
            }}
            onBack={() => setShowContactSupport(false)}
            navigationItems={[
              { 
                id: 'store', 
                label: 'Rewards Store', 
                icon: <ShoppingCart className="h-4 w-4" />, 
                onClick: () => {
                  setShowContactSupport(false);
                  setCurrentTab('store');
                }
              },
              { 
                id: 'orders', 
                label: 'My Orders', 
                icon: <History className="h-4 w-4" />, 
                onClick: () => {
                  setShowContactSupport(false);
                  setCurrentTab('orders');
                }
              },
              { 
                id: 'profile', 
                label: 'Profile', 
                icon: <UserCircle className="h-4 w-4" />, 
                onClick: () => {
                  setShowContactSupport(false);
                  setCurrentTab('profile');
                }
              },
              { 
                id: 'help', 
                label: 'Help & Support', 
                icon: <HelpCircle className="h-4 w-4" />, 
                onClick: () => {
                  setShowContactSupport(false);
                  setCurrentTab('help');
                },
                active: true 
              },
            ]}
            showBreadcrumb={true}
          />
        </div>
      )}
    </div>
  );
};

export default EnhancedRewardsStore;
