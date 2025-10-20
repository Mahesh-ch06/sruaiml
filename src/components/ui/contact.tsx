import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Mail, Phone, MapPin, Clock, Users, BookOpen, ArrowLeft, Home, 
  HelpCircle, MessageSquare, Star, Award, ShoppingCart, History,
  Menu, X, ExternalLink, Globe, Shield, Zap, CheckCircle
} from 'lucide-react';

interface ContactSectionProps {
  /**
   * The title for the contact section.
   */
  title?: string;
  /**
   * The subtitle or main message for the introductory part.
   */
  mainMessage?: string;
  /**
   * The contact email to display.
   */
  contactEmail?: string;
  /**
   * The contact phone number to display.
   */
  contactPhone?: string;
  /**
   * Array of social media links. Each object should have an 'id', 'name', 'iconSrc', and 'href'.
   */
  socialLinks?: Array<{ id: string; name: string; iconSrc: string; href: string }>;
  /**
   * Placeholder image for the background.
   */
  backgroundImageSrc?: string;
  /**
   * Callback function when the form is submitted.
   * @param data The form data.
   */
  onSubmit?: (data: any) => void;
  /**
   * Callback function when the back button is clicked.
   */
  onBack?: () => void;
  /**
   * Navigation items for the top menu bar.
   */
  navigationItems?: Array<{ id: string; label: string; icon: React.ReactNode; onClick: () => void; active?: boolean }>;
  /**
   * Show navigation breadcrumb.
   */
  showBreadcrumb?: boolean;
}

const defaultSocialLinks = [
  { 
    id: '1', 
    name: 'Instagram', 
    iconSrc: 'https://cdn.jsdelivr.net/npm/simple-icons@v5/icons/instagram.svg', 
    href: '#instagram' 
  },
  { 
    id: '2', 
    name: 'LinkedIn', 
    iconSrc: 'https://cdn.jsdelivr.net/npm/simple-icons@v5/icons/linkedin.svg', 
    href: '#linkedin' 
  },
  { 
    id: '3', 
    name: 'GitHub', 
    iconSrc: 'https://cdn.jsdelivr.net/npm/simple-icons@v5/icons/github.svg', 
    href: '#github' 
  },
];

export const ContactSection: React.FC<ContactSectionProps> = ({
  title = "Need Help with the Rewards Store?",
  mainMessage = "We're here to help! 🎯",
  contactEmail = "aiml.club@sru.edu.in",
  contactPhone = "+91 7013295712",
  socialLinks = defaultSocialLinks,
  backgroundImageSrc = "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2071&q=80",
  onSubmit,
  onBack,
  navigationItems,
  showBreadcrumb = true,
}) => {
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    studentId: '',
    issue: '',
    urgency: [],
  });

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (type: string, checked: boolean) => {
    setFormData((prev) => {
      const currentTypes = prev.urgency;
      if (checked) {
        return { ...prev, urgency: [...currentTypes, type] };
      } else {
        return { ...prev, urgency: currentTypes.filter((t) => t !== type) };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      onSubmit?.(formData);
      console.log("Support ticket submitted:", formData);
      
      // Reset form after successful submission
      setFormData({
        name: '',
        email: '',
        studentId: '',
        issue: '',
        urgency: [],
      });
      
      alert("Support ticket submitted successfully! We'll get back to you within 24 hours.");
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("There was an error submitting your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const urgencyOptions = [
    'Account Issues', 'Redemption Problems', 'Points Not Added', 'Delivery Issues',
    'Technical Bug', 'Feature Request', 'General Question'
  ];

  const defaultNavigationItems = [
    { 
      id: 'store', 
      label: 'Rewards Store', 
      icon: <ShoppingCart className="h-4 w-4" />, 
      onClick: () => onBack?.() 
    },
    { 
      id: 'orders', 
      label: 'My Orders', 
      icon: <History className="h-4 w-4" />, 
      onClick: () => console.log('Navigate to orders') 
    },
    { 
      id: 'profile', 
      label: 'Profile', 
      icon: <Users className="h-4 w-4" />, 
      onClick: () => console.log('Navigate to profile') 
    },
    { 
      id: 'help', 
      label: 'Help & Support', 
      icon: <HelpCircle className="h-4 w-4" />, 
      onClick: () => {}, 
      active: true 
    },
  ];

  const navItems = navigationItems || defaultNavigationItems;

  return (
    <section className="relative w-full min-h-screen bg-background overflow-y-auto">
      {/* Background Image with Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-500 ease-in-out"
        style={{ backgroundImage: `url(${backgroundImageSrc})` }}
      >
        <div className="absolute inset-0 bg-black/40" />
        
        {/* Animated Particles */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="absolute bg-white/10 rounded-full animate-pulse"
              style={{
                width: `${Math.random() * 15 + 5}px`,
                height: `${Math.random() * 15 + 5}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${Math.random() * 3 + 2}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Main Content Overlay */}
      <div className="relative z-10 w-full min-h-screen">
        <div className="flex flex-col items-center p-4 md:p-6 lg:p-8 space-y-6 pb-16">

        {/* Enhanced Header with Navigation */}
        <div className="w-full max-w-7xl mb-6 sm:mb-8">
          <div className="bg-card/95 backdrop-blur-lg rounded-xl shadow-2xl border border-white/20 overflow-hidden">
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-white/10">
              <div className="flex items-center space-x-3">
                {/* Back Button */}
                {onBack && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onBack}
                    className="hover:bg-white/10 text-foreground"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                )}
                
                {/* Logo and Branding */}
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div>
                    <h1 className="font-bold text-lg sm:text-xl text-foreground">SRU AI-ML Club</h1>
                    <p className="text-xs sm:text-sm text-muted-foreground">Customer Support Center</p>
                  </div>
                </div>
              </div>

              {/* Desktop Navigation */}
              <div className="hidden lg:flex items-center space-x-1">
                {navItems.map((item) => (
                  <Button
                    key={item.id}
                    variant={item.active ? "default" : "ghost"}
                    onClick={item.onClick}
                    className={`flex items-center space-x-2 ${
                      item.active 
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white" 
                        : "text-foreground hover:bg-white/10"
                    }`}
                  >
                    {item.icon}
                    <span className="hidden xl:inline">{item.label}</span>
                  </Button>
                ))}
              </div>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden text-foreground hover:bg-white/10"
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>

              {/* Status Indicators - Desktop Only */}
              <div className="hidden sm:flex lg:hidden items-center space-x-4">
                <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                  <Clock className="w-3 h-3 mr-1" />
                  24/7 Support
                </Badge>
              </div>
            </div>

            {/* Mobile Navigation Menu */}
            {isMobileMenuOpen && (
              <div className="lg:hidden border-t border-white/10 bg-card/98 backdrop-blur-lg">
                <div className="p-4 space-y-2">
                  {navItems.map((item) => (
                    <Button
                      key={item.id}
                      variant={item.active ? "default" : "ghost"}
                      onClick={() => {
                        item.onClick();
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full justify-start space-x-2 ${
                        item.active 
                          ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white" 
                          : "text-foreground hover:bg-white/10"
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </Button>
                  ))}
                  <Separator className="my-3 bg-white/10" />
                  <div className="flex items-center justify-between text-sm text-muted-foreground px-3 py-2">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-3 h-3" />
                      <span>Secure Support</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Zap className="w-3 h-3" />
                      <span>Fast Response</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Breadcrumb Navigation */}
            {showBreadcrumb && (
              <div className="px-4 sm:px-6 py-3 bg-gradient-to-r from-blue-50/50 to-purple-50/50 border-b border-white/10">
                <div className="flex items-center space-x-2 text-sm">
                  <Home className="w-3 h-3 text-muted-foreground" />
                  <span className="text-muted-foreground">Rewards Store</span>
                  <span className="text-muted-foreground">›</span>
                  <span className="text-muted-foreground">Help & Support</span>
                  <span className="text-muted-foreground">›</span>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-200">
                    <MessageSquare className="w-3 h-3 mr-1" />
                    Contact Support
                  </Badge>
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="hidden sm:block px-4 sm:px-6 py-3 bg-gradient-to-r from-white/5 to-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-muted-foreground">99.9% Response Rate</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span className="text-muted-foreground">Avg. 2hr Response</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-muted-foreground">4.9/5 Rating</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                    Support Online
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Section - Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 w-full max-w-7xl auto-rows-max items-start">
          
          {/* Left Side: Title and Quick Info */}
          <div className="flex flex-col justify-start lg:justify-center p-4 lg:p-6 space-y-6">
            <div>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight drop-shadow-2xl">
                {title}
              </h2>
              <p className="text-lg md:text-xl text-white/90 mt-4 drop-shadow-lg">
                Our support team is here to assist you with any questions about the rewards store, point redemption, or account issues.
              </p>
            </div>
            
            {/* Quick Contact Info */}
            <div className="space-y-4 bg-black/20 backdrop-blur-sm rounded-xl p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Quick Contact</h3>
              
              <div className="flex items-center space-x-3 text-white/90">
                <Mail className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="text-sm text-white/70">Email us at</p>
                  <a href={`mailto:${contactEmail}`} className="text-blue-300 hover:text-blue-200 transition-colors">
                    {contactEmail}
                  </a>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 text-white/90">
                <Phone className="w-5 h-5 text-green-400" />
                <div>
                  <p className="text-sm text-white/70">Call us at</p>
                  <a href={`tel:${contactPhone}`} className="text-green-300 hover:text-green-200 transition-colors">
                    {contactPhone}
                  </a>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 text-white/90">
                <MapPin className="w-5 h-5 text-red-400" />
                <div>
                  <p className="text-sm text-white/70">Visit us at</p>
                  <p className="text-white">SR University, Warangal</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Contact Form */}
          <div className="bg-background/95 backdrop-blur-lg p-4 sm:p-6 md:p-8 rounded-xl shadow-2xl border border-white/10 w-full">
            <h3 className="text-2xl font-bold text-foreground mb-2">{mainMessage}</h3>
            <p className="text-muted-foreground mb-6">Fill out the form below and we'll get back to you as soon as possible.</p>

            {/* Social Links */}
            <div className="mb-6 pb-6 border-b border-border">
              <p className="text-sm text-muted-foreground mb-3">Connect with us on social media</p>
              <div className="flex items-center space-x-3">
                {socialLinks.map((link) => (
                  <Button key={link.id} variant="outline" size="icon" asChild className="hover:scale-110 transition-transform">
                    <a href={link.href} aria-label={link.name} target="_blank" rel="noopener noreferrer">
                      <img src={link.iconSrc} alt={link.name} className="h-4 w-4 dark:invert" />
                    </a>
                  </Button>
                ))}
              </div>
            </div>

            {/* Support Form */}
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input 
                    id="name" 
                    name="name" 
                    placeholder="Your full name" 
                    value={formData.name} 
                    onChange={handleChange} 
                    required 
                    className="transition-all duration-200 focus:scale-[1.02]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input 
                    id="email" 
                    name="email" 
                    type="email" 
                    placeholder="your.email@sru.edu.in" 
                    value={formData.email} 
                    onChange={handleChange} 
                    required 
                    className="transition-all duration-200 focus:scale-[1.02]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="studentId">Student ID (Optional)</Label>
                <Input 
                  id="studentId" 
                  name="studentId" 
                  placeholder="Your student ID for account-related issues" 
                  value={formData.studentId} 
                  onChange={handleChange} 
                  className="transition-all duration-200 focus:scale-[1.02]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="issue">Describe your issue *</Label>
                <Textarea
                  id="issue"
                  name="issue"
                  placeholder="Please describe your issue in detail. Include any error messages, steps you've taken, and what you expected to happen..."
                  className="min-h-[120px] transition-all duration-200 focus:scale-[1.02]"
                  value={formData.issue}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-4">
                <Label className="text-base font-semibold">Issue Category (Select all that apply)</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {urgencyOptions.map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <Checkbox
                        id={option.replace(/\s/g, '-').toLowerCase()}
                        checked={formData.urgency.includes(option)}
                        onCheckedChange={(checked) => handleCheckboxChange(option, checked as boolean)}
                        className="transition-all duration-200 hover:scale-110"
                      />
                      <Label 
                        htmlFor={option.replace(/\s/g, '-').toLowerCase()} 
                        className="text-sm font-normal cursor-pointer hover:text-primary transition-colors"
                      >
                        {option}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-[1.02] shadow-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    Send Support Request
                  </>
                )}
              </Button>
            </form>

            <p className="text-xs text-muted-foreground mt-4 text-center pb-4">
              We typically respond within 24 hours. For urgent issues, please call us directly.
            </p>
          </div>
        </div>

        {/* Enhanced Footer */}
        <div className="w-full max-w-7xl mt-8">
          <div className="bg-card/90 backdrop-blur-lg rounded-xl shadow-xl border border-white/20 overflow-hidden">
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Quick Links */}
                <div>
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    Quick Links
                  </h3>
                  <div className="space-y-2">
                    <Button variant="ghost" size="sm" className="justify-start h-8 px-2 w-full">
                      <Award className="w-3 h-3 mr-2" />
                      Rewards Catalog
                    </Button>
                    <Button variant="ghost" size="sm" className="justify-start h-8 px-2 w-full">
                      <History className="w-3 h-3 mr-2" />
                      Order History
                    </Button>
                    <Button variant="ghost" size="sm" className="justify-start h-8 px-2 w-full">
                      <Users className="w-3 h-3 mr-2" />
                      Community
                    </Button>
                  </div>
                </div>

                {/* Support Info */}
                <div>
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4" />
                    Support Hours
                  </h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      <span>Mon-Fri: 9AM-6PM</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      <span>Sat-Sun: 10AM-4PM</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-3 h-3" />
                      <span>24/7 Online Chat</span>
                    </div>
                  </div>
                </div>

                {/* Contact Methods */}
                <div>
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Get in Touch
                  </h3>
                  <div className="space-y-2">
                    <Button variant="ghost" size="sm" asChild className="justify-start h-8 px-2 w-full">
                      <a href={`mailto:${contactEmail}`}>
                        <Mail className="w-3 h-3 mr-2" />
                        Email Support
                      </a>
                    </Button>
                    <Button variant="ghost" size="sm" asChild className="justify-start h-8 px-2 w-full">
                      <a href={`tel:${contactPhone}`}>
                        <Phone className="w-3 h-3 mr-2" />
                        Call Support
                      </a>
                    </Button>
                    <Button variant="ghost" size="sm" className="justify-start h-8 px-2 w-full">
                      <Globe className="w-3 h-3 mr-2" />
                      Visit Campus
                    </Button>
                  </div>
                </div>
              </div>

              <Separator className="my-6 bg-white/10" />

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <p className="text-sm text-muted-foreground">
                    © 2025 SRU AI-ML Club. All rights reserved.
                  </p>
                  <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                    <Shield className="w-3 h-3 mr-1" />
                    Secure
                  </Badge>
                </div>
                
                <div className="flex items-center space-x-2">
                  {socialLinks.map((link) => (
                    <Button key={link.id} variant="ghost" size="icon" asChild className="h-8 w-8 hover:bg-white/10">
                      <a href={link.href} target="_blank" rel="noopener noreferrer">
                        <img src={link.iconSrc} alt={link.name} className="h-3 w-3 dark:invert" />
                      </a>
                    </Button>
                  ))}
                  <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10">
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        </div>
      </div>
    </section>
  );
};