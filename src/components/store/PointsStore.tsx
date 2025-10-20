import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { 
  ShoppingCart, Star, Gift, Award, Crown, Gem,
  Coffee, Book, Shirt, Trophy, Medal, FileText,
  Smartphone, Headphones, Gamepad2, Monitor,
  Heart, Shield, Zap, Sparkles, Package,
  Filter, Search, ChevronDown, ExternalLink,
  ShoppingBag, CreditCard, CheckCircle, Clock
} from "lucide-react";

interface StoreItem {
  id: string;
  name: string;
  description: string;
  category: 'physical' | 'digital' | 'experience' | 'membership';
  subcategory: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  stock: number | 'unlimited';
  image: string;
  icon: React.ComponentType<any>;
  emoji: string;
  features: string[];
  estimatedDelivery?: string;
  availability: 'available' | 'limited' | 'coming_soon' | 'sold_out';
  popularity: number;
  requirements?: {
    minLevel?: number;
    achievements?: string[];
    specialConditions?: string[];
  };
}

interface Purchase {
  id: string;
  itemId: string;
  itemName: string;
  price: number;
  status: 'pending' | 'processing' | 'delivered' | 'completed';
  purchaseDate: string;
  deliveryDate?: string;
}

interface PointsStoreProps {
  userPoints: number;
  userLevel: number;
  userAchievements: string[];
  onPurchase: (item: StoreItem) => Promise<boolean>;
  purchases: Purchase[];
}

export const PointsStore: React.FC<PointsStoreProps> = ({
  userPoints,
  userLevel,
  userAchievements,
  onPurchase,
  purchases
}) => {
  const [items, setItems] = useState<StoreItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<StoreItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRarity, setSelectedRarity] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('popularity');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState<StoreItem[]>([]);
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    initializeStore();
  }, []);

  useEffect(() => {
    filterAndSortItems();
  }, [items, selectedCategory, selectedRarity, sortBy, searchQuery]);

  const initializeStore = () => {
    const storeItems: StoreItem[] = [
      // Physical Items
      {
        id: 'aiml_tshirt',
        name: 'AIML Club T-Shirt',
        description: 'Premium quality cotton t-shirt with exclusive AIML club design',
        category: 'physical',
        subcategory: 'Apparel',
        price: 500,
        originalPrice: 800,
        discount: 37,
        rarity: 'common',
        stock: 50,
        image: '/images/store/tshirt.jpg',
        icon: Shirt,
        emoji: '👕',
        features: ['100% Cotton', 'Exclusive Design', 'Multiple Sizes', 'Machine Washable'],
        estimatedDelivery: '7-10 days',
        availability: 'available',
        popularity: 85
      },
      {
        id: 'aiml_mug',
        name: 'AIML Coffee Mug',
        description: 'Start your day with AI motivation! Ceramic mug with inspirational quotes',
        category: 'physical',
        subcategory: 'Accessories',
        price: 300,
        rarity: 'common',
        stock: 100,
        image: '/images/store/mug.jpg',
        icon: Coffee,
        emoji: '☕',
        features: ['Ceramic Material', 'Dishwasher Safe', 'Heat Resistant', 'Motivational Quotes'],
        estimatedDelivery: '5-7 days',
        availability: 'available',
        popularity: 75
      },
      {
        id: 'premium_notebook',
        name: 'AI Research Notebook',
        description: 'Premium leather-bound notebook for your AI journey and research notes',
        category: 'physical',
        subcategory: 'Stationery',
        price: 750,
        rarity: 'rare',
        stock: 25,
        image: '/images/store/notebook.jpg',
        icon: Book,
        emoji: '📓',
        features: ['Leather Bound', '200 Pages', 'Grid Layout', 'Bookmark Ribbon'],
        estimatedDelivery: '10-14 days',
        availability: 'limited',
        popularity: 60,
        requirements: { minLevel: 5 }
      },

      // Digital Items
      {
        id: 'premium_course',
        name: 'Advanced ML Course Access',
        description: 'Unlock exclusive advanced machine learning course content',
        category: 'digital',
        subcategory: 'Education',
        price: 1200,
        rarity: 'epic',
        stock: 'unlimited',
        image: '/images/store/course.jpg',
        icon: Monitor,
        emoji: '🎓',
        features: ['20+ Hours Content', 'Expert Instructors', 'Certificates', 'Lifetime Access'],
        availability: 'available',
        popularity: 95,
        requirements: { minLevel: 10, achievements: ['Knowledge Hunter'] }
      },
      {
        id: 'ai_toolkit',
        name: 'AI Developer Toolkit',
        description: 'Collection of premium AI development tools and resources',
        category: 'digital',
        subcategory: 'Tools',
        price: 800,
        rarity: 'rare',
        stock: 'unlimited',
        image: '/images/store/toolkit.jpg',
        icon: Package,
        emoji: '🛠️',
        features: ['Code Templates', 'Dataset Access', 'Model Libraries', 'Documentation'],
        availability: 'available',
        popularity: 70
      },
      {
        id: 'profile_themes',
        name: 'Premium Profile Themes',
        description: 'Exclusive profile themes and customization options',
        category: 'digital',
        subcategory: 'Customization',
        price: 400,
        rarity: 'common',
        stock: 'unlimited',
        image: '/images/store/themes.jpg',
        icon: Sparkles,
        emoji: '🎨',
        features: ['10 Themes', 'Custom Colors', 'Animated Backgrounds', 'Special Effects'],
        availability: 'available',
        popularity: 80
      },

      // Experiences
      {
        id: 'mentorship_session',
        name: '1-on-1 AI Mentorship',
        description: 'Personal mentorship session with industry AI experts',
        category: 'experience',
        subcategory: 'Mentorship',
        price: 2000,
        rarity: 'legendary',
        stock: 10,
        image: '/images/store/mentorship.jpg',
        icon: Award,
        emoji: '🎯',
        features: ['1 Hour Session', 'Industry Expert', 'Career Guidance', 'Project Review'],
        estimatedDelivery: 'Schedule within 7 days',
        availability: 'limited',
        popularity: 100,
        requirements: { minLevel: 15, achievements: ['Community Champion'] }
      },
      {
        id: 'workshop_access',
        name: 'Exclusive Workshop Pass',
        description: 'Access to premium workshops and masterclasses',
        category: 'experience',
        subcategory: 'Events',
        price: 1500,
        rarity: 'epic',
        stock: 30,
        image: '/images/store/workshop.jpg',
        icon: Trophy,
        emoji: '🏆',
        features: ['Live Sessions', 'Q&A Access', 'Recording Access', 'Certificate'],
        availability: 'available',
        popularity: 90,
        requirements: { minLevel: 8 }
      },

      // Memberships
      {
        id: 'vip_membership',
        name: 'VIP Club Membership',
        description: 'Premium membership with exclusive benefits and privileges',
        category: 'membership',
        subcategory: 'Premium',
        price: 3000,
        rarity: 'legendary',
        stock: 50,
        image: '/images/store/vip.jpg',
        icon: Crown,
        emoji: '👑',
        features: ['Priority Support', 'Exclusive Events', 'Special Badge', 'Monthly Rewards'],
        availability: 'limited',
        popularity: 95,
        requirements: { minLevel: 20, achievements: ['Streak Master', 'Community Champion'] }
      },
      {
        id: 'early_access',
        name: 'Early Access Pass',
        description: 'Get early access to new features and content',
        category: 'membership',
        subcategory: 'Access',
        price: 1000,
        rarity: 'rare',
        stock: 100,
        image: '/images/store/early_access.jpg',
        icon: Zap,
        emoji: '⚡',
        features: ['Beta Features', 'First Look', 'Feedback Priority', '30 Days Early'],
        availability: 'available',
        popularity: 85
      }
    ];

    setItems(storeItems);
    setFilteredItems(storeItems);
  };

  const filterAndSortItems = () => {
    let filtered = [...items];

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Filter by rarity
    if (selectedRarity !== 'all') {
      filtered = filtered.filter(item => item.rarity === selectedRarity);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subcategory.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort items
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price_low':
          return a.price - b.price;
        case 'price_high':
          return b.price - a.price;
        case 'popularity':
          return b.popularity - a.popularity;
        case 'rarity': {
          const rarityOrder = { common: 1, rare: 2, epic: 3, legendary: 4 };
          return rarityOrder[b.rarity] - rarityOrder[a.rarity];
        }
        default:
          return b.popularity - a.popularity;
      }
    });

    setFilteredItems(filtered);
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-gray-400 to-gray-600';
      case 'rare': return 'from-blue-400 to-blue-600';
      case 'epic': return 'from-purple-400 to-purple-600';
      case 'legendary': return 'from-yellow-400 to-yellow-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'physical': return 'bg-green-500';
      case 'digital': return 'bg-blue-500';
      case 'experience': return 'bg-purple-500';
      case 'membership': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const canPurchase = (item: StoreItem) => {
    if (userPoints < item.price) return false;
    if (item.availability === 'sold_out' || item.availability === 'coming_soon') return false;
    if (item.stock !== 'unlimited' && item.stock <= 0) return false;
    
    if (item.requirements) {
      if (item.requirements.minLevel && userLevel < item.requirements.minLevel) return false;
      if (item.requirements.achievements) {
        const hasRequiredAchievements = item.requirements.achievements.every(req =>
          userAchievements.includes(req)
        );
        if (!hasRequiredAchievements) return false;
      }
    }
    
    return true;
  };

  const handlePurchase = async (item: StoreItem) => {
    if (!canPurchase(item)) return;

    setLoading(true);
    try {
      const success = await onPurchase(item);
      if (success) {
        toast.success(
          <div className="flex items-center gap-3">
            <CheckCircle className="h-6 w-6 text-green-500" />
            <div>
              <div className="font-bold">Purchase Successful!</div>
              <div className="text-sm">{item.name} purchased</div>
            </div>
          </div>
        );

        // Update stock if not unlimited
        if (item.stock !== 'unlimited') {
          setItems(prev => prev.map(i => 
            i.id === item.id ? { ...i, stock: (i.stock as number) - 1 } : i
          ));
        }
      }
    } catch (error) {
      toast.error('Purchase failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item: StoreItem) => {
    setCart(prev => [...prev, item]);
    toast.success(`${item.name} added to cart! 🛒`);
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(item => item.id !== itemId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <ShoppingCart className="h-8 w-8 text-blue-500" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Points Store
          </h1>
          <Gift className="h-8 w-8 text-purple-500" />
        </div>
        
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Redeem your points for amazing rewards, exclusive merchandise, and premium experiences!
        </p>
      </div>

      {/* User Points Display */}
      <Card className="p-6 text-center bg-gradient-to-br from-blue-50 to-purple-100 dark:from-blue-950/20 dark:to-purple-900/20">
        <div className="flex items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            <Gem className="h-8 w-8 text-blue-500" />
            <div>
              <div className="text-3xl font-bold text-blue-600">{userPoints.toLocaleString()}</div>
              <div className="text-sm text-blue-600/80">Available Points</div>
            </div>
          </div>
          
          <div className="h-8 w-px bg-gray-300 dark:bg-gray-600" />
          
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-purple-500" />
            <div>
              <div className="text-xl font-bold text-purple-600">{purchases.length}</div>
              <div className="text-sm text-purple-600/80">Total Purchases</div>
            </div>
          </div>

          <Dialog open={showCart} onOpenChange={setShowCart}>
            <DialogTrigger asChild>
              <Button variant="outline" className="relative">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Cart ({cart.length})
                {cart.length > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-red-500">
                    {cart.length}
                  </Badge>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Shopping Cart</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {cart.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">Your cart is empty</p>
                ) : (
                  <>
                    {cart.map((item, index) => (
                      <div key={`${item.id}-${index}`} className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center gap-3">
                          <div className="text-xl">{item.emoji}</div>
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-muted-foreground">{item.price} points</div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFromCart(item.id)}
                        >
                          ×
                        </Button>
                      </div>
                    ))}
                    <div className="border-t pt-4">
                      <div className="flex justify-between font-bold">
                        <span>Total:</span>
                        <span>{cartTotal.toLocaleString()} points</span>
                      </div>
                      <Button 
                        className="w-full mt-4" 
                        disabled={cartTotal > userPoints}
                        onClick={() => {
                          // Implement batch purchase
                          cart.forEach(item => handlePurchase(item));
                          setCart([]);
                          setShowCart(false);
                        }}
                      >
                        Purchase All
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </Card>

      {/* Filters and Search */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>

          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="physical">Physical</SelectItem>
              <SelectItem value="digital">Digital</SelectItem>
              <SelectItem value="experience">Experience</SelectItem>
              <SelectItem value="membership">Membership</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedRarity} onValueChange={setSelectedRarity}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Rarity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Rarities</SelectItem>
              <SelectItem value="common">Common</SelectItem>
              <SelectItem value="rare">Rare</SelectItem>
              <SelectItem value="epic">Epic</SelectItem>
              <SelectItem value="legendary">Legendary</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="popularity">Popularity</SelectItem>
            <SelectItem value="price_low">Price: Low to High</SelectItem>
            <SelectItem value="price_high">Price: High to Low</SelectItem>
            <SelectItem value="rarity">Rarity</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Store Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <StoreItemCard
            key={item.id}
            item={item}
            canPurchase={canPurchase(item)}
            onPurchase={() => handlePurchase(item)}
            onAddToCart={() => addToCart(item)}
            loading={loading}
            userPoints={userPoints}
          />
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No items found</h3>
          <p className="text-muted-foreground">Try adjusting your filters or search query</p>
        </div>
      )}
    </div>
  );
};

interface StoreItemCardProps {
  item: StoreItem;
  canPurchase: boolean;
  onPurchase: () => void;
  onAddToCart: () => void;
  loading: boolean;
  userPoints: number;
}

const StoreItemCard: React.FC<StoreItemCardProps> = ({
  item,
  canPurchase,
  onPurchase,
  onAddToCart,
  loading,
  userPoints
}) => {
  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-gray-400 to-gray-600';
      case 'rare': return 'from-blue-400 to-blue-600';
      case 'epic': return 'from-purple-400 to-purple-600';
      case 'legendary': return 'from-yellow-400 to-yellow-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'physical': return 'bg-green-500';
      case 'digital': return 'bg-blue-500';
      case 'experience': return 'bg-purple-500';
      case 'membership': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getRequirementText = () => {
    if (!item.requirements) return null;
    const reqs = [];
    if (item.requirements.minLevel) reqs.push(`Level ${item.requirements.minLevel}+`);
    if (item.requirements.achievements) reqs.push(`${item.requirements.achievements.length} achievements`);
    return reqs.join(', ');
  };

  return (
    <Card className={`relative overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-lg ${
      !canPurchase ? 'opacity-60' : ''
    }`}>
      {item.discount && (
        <div className="absolute top-2 left-2 z-10">
          <Badge className="bg-red-500 text-white">
            -{item.discount}%
          </Badge>
        </div>
      )}

      {item.availability === 'limited' && (
        <div className="absolute top-2 right-2 z-10">
          <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
            Limited
          </Badge>
        </div>
      )}

      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className={`p-3 rounded-full bg-gradient-to-r ${getRarityColor(item.rarity)} text-white`}>
            <item.icon className="h-6 w-6" />
          </div>
          <div className="text-3xl">{item.emoji}</div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{item.name}</CardTitle>
            <Badge className={`${getCategoryColor(item.category)} text-white`}>
              {item.category}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{item.description}</p>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Price */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <Gem className="h-5 w-5 text-blue-500" />
            <span className="text-2xl font-bold">{item.price.toLocaleString()}</span>
            {item.originalPrice && (
              <span className="text-lg text-muted-foreground line-through">
                {item.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
          <div className="text-sm text-muted-foreground">points</div>
        </div>

        {/* Features */}
        <div className="space-y-2">
          <div className="text-sm font-medium">Features:</div>
          <div className="space-y-1">
            {item.features.slice(0, 3).map((feature, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-3 w-3 text-green-500" />
                {feature}
              </div>
            ))}
          </div>
        </div>

        {/* Stock and Delivery */}
        <div className="flex justify-between text-sm">
          <div className="flex items-center gap-1">
            <Package className="h-4 w-4" />
            {item.stock === 'unlimited' ? 'Unlimited' : `${item.stock} left`}
          </div>
          {item.estimatedDelivery && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-4 w-4" />
              {item.estimatedDelivery}
            </div>
          )}
        </div>

        {/* Requirements */}
        {getRequirementText() && (
          <div className="text-sm text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20 p-2 rounded">
            <Shield className="h-4 w-4 inline mr-1" />
            Requires: {getRequirementText()}
          </div>
        )}

        {/* Purchase Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            onClick={onAddToCart}
            disabled={!canPurchase}
            className="flex items-center gap-2"
          >
            <ShoppingCart className="h-4 w-4" />
            Add to Cart
          </Button>
          <Button 
            onClick={onPurchase} 
            disabled={!canPurchase || loading}
            className="flex items-center gap-2"
          >
            {loading ? 'Processing...' : (
              <>
                <CreditCard className="h-4 w-4" />
                Buy Now
              </>
            )}
          </Button>
        </div>

        {!canPurchase && userPoints < item.price && (
          <div className="text-center text-sm text-red-500">
            Need {(item.price - userPoints).toLocaleString()} more points
          </div>
        )}
      </CardContent>
    </Card>
  );
};