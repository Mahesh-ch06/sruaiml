/**
 * Professional Sidebar Navigation Component
 * Features: Color-coded navigation, gradient backgrounds, professional animations
 * Author: SRU AI/ML Dashboard Team
 * Version: 2.0 - Professional Design System
 */

import React from 'react';
import { 
  User, ShoppingBag, Calendar, CreditCard, FileText, Store, MessageSquare, Users,
  TrendingUp, BookOpen, Target, Newspaper, MessageCircle, Bot, Briefcase, Shield,
  LogOut, Package, Trophy, UserCog, IdCard, Home, Award, Coins, Gift, Bell, 
  BarChart3, Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

// TypeScript Interfaces for Professional Development
interface SidebarNavProps {
  activeSection: string;
  setActiveSection: (section: string) => void;
  handleSignOut: () => void;
  profile?: {
    fullName?: string;
    activityPoints?: number;
    rank?: number;
    isAdmin?: boolean;
    role?: string;
  };
}

interface MenuItem {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  textColor: string;
  badge?: string;
}

interface AdvancedFeature {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}

/**
 * Professional Sidebar Navigation Component
 * 
 * @description A modern, responsive sidebar navigation with gradient backgrounds,
 * color-coded menu items, and professional animations. Features a welcome section,
 * main navigation, and coming soon features.
 * 
 * @param activeSection - Currently active navigation section
 * @param setActiveSection - Function to update active section
 * @param handleSignOut - Function to handle user logout
 * @param profile - User profile data including name, points, rank
 * 
 * @returns JSX.Element - Rendered sidebar navigation component
 */
export const SidebarNav = ({ 
  activeSection, 
  setActiveSection, 
  handleSignOut, 
  profile 
}: SidebarNavProps) => {
  // Premium Navigation Menu Items with Elite Color Coding
  const menuItems = [
    { 
      key: "overview", 
      label: "Dashboard", 
      icon: Home, 
      color: "from-blue-600 via-blue-700 to-indigo-700",
      bgColor: "bg-blue-50 hover:bg-blue-100",
      textColor: "text-blue-700"
    },
    { 
      key: "profile", 
      label: "My Profile", 
      icon: User, 
      color: "from-purple-600 via-purple-700 to-pink-600",
      bgColor: "bg-purple-50 hover:bg-purple-100",
      textColor: "text-purple-700"
    },
    { 
      key: "points", 
      label: "Activity Points", 
      icon: Coins, 
      color: "from-emerald-500 via-green-600 to-teal-600",
      bgColor: "bg-green-50 hover:bg-green-100",
      textColor: "text-green-700",
      badge: profile?.activityPoints ? profile.activityPoints.toLocaleString() : "0"
    },
    { 
      key: "events", 
      label: "Events & Clubs", 
      icon: Calendar, 
      color: "from-orange-500 via-red-500 to-pink-500",
      bgColor: "bg-orange-50 hover:bg-orange-100",
      textColor: "text-orange-700"
    },
    { 
      key: "leaderboard", 
      label: "Leaderboard", 
      icon: Trophy, 
      color: "from-amber-500 via-yellow-500 to-orange-500",
      bgColor: "bg-yellow-50 hover:bg-yellow-100",
      textColor: "text-yellow-700"
    },
    { 
      key: "store", 
      label: "Rewards Store", 
      icon: Gift, 
      color: "from-indigo-500 to-indigo-600",
      bgColor: "bg-indigo-50 hover:bg-indigo-100",
      textColor: "text-indigo-700"
    },
    { 
      key: "id-card", 
      label: "Student ID Card", 
      icon: IdCard, 
      color: "from-teal-500 to-teal-600",
      bgColor: "bg-teal-50 hover:bg-teal-100",
      textColor: "text-teal-700"
    },
    ...(profile?.role === 'admin' ? [{
      key: "admin", 
      label: "Admin Panel", 
      icon: Shield, 
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50 hover:bg-red-100",
      textColor: "text-red-700",
      badge: "Admin"
    }] : []),
  ];

  // Advanced Features - Coming Soon Section
  const advancedFeatures = [
    { 
      id: 'notifications', 
      icon: Bell, 
      label: 'Smart Alerts' 
    },
    { 
      id: 'analytics', 
      icon: BarChart3, 
      label: 'AI Analytics' 
    },
    { 
      id: 'certificates', 
      icon: Award, 
      label: 'E-Certificates' 
    },
    { 
      id: 'community', 
      icon: Users, 
      label: 'Study Groups' 
    },
    { 
      id: 'rewards', 
      icon: Gift, 
      label: 'Premium Store' 
    },
    { 
      id: 'settings', 
      icon: Settings, 
      label: 'Preferences' 
    }
  ];

  return (
    <div className="h-full w-full bg-gradient-to-b from-slate-50/50 to-white/50 backdrop-blur-sm">
      <div className="space-y-8 pr-4 py-6 px-2 animate-in slide-in-from-left-5 duration-700">
        {/* Premium User Profile Card */}
        <div className="relative overflow-hidden rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600"></div>
          <div className="absolute inset-0 opacity-30 bg-gradient-to-br from-blue-400 to-purple-500"></div>
          <div className="relative p-6 text-white backdrop-blur-sm border border-white/20 shadow-2xl rounded-2xl">
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-br from-white/20 to-white/5 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20 shadow-lg">
                  <User className="h-7 w-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white shadow-sm animate-pulse"></div>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg mb-1 tracking-tight">Welcome Back!</h3>
                <p className="text-white/90 text-sm font-medium">{profile?.fullName?.split(' ')[0] || 'Student'}</p>
                <p className="text-white/70 text-xs mt-1">Ready to learn today?</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10 hover:bg-white/15 transition-all duration-300 group">
                <div className="flex items-center gap-2 mb-1">
                  <Coins className="h-4 w-4 text-yellow-300" />
                  <span className="text-white/80 text-xs font-medium">Points</span>
                </div>
                <div className="font-bold text-lg text-white group-hover:scale-105 transition-transform duration-200">
                  {profile?.activityPoints?.toLocaleString() || '0'}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10 hover:bg-white/15 transition-all duration-300 group">
                <div className="flex items-center gap-2 mb-1">
                  <Trophy className="h-4 w-4 text-orange-300" />
                  <span className="text-white/80 text-xs font-medium">Rank</span>
                </div>
                <div className="font-bold text-lg text-white group-hover:scale-105 transition-transform duration-200">
                  #{profile?.rank || '...'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Navigation */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase">Navigation</h3>
            <div className="w-12 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
          </div>
          
          <div className="space-y-1">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = activeSection === item.key;
              return (
                <div key={item.key} className="relative group">
                  <Button
                    variant="ghost"
                    className={`w-full justify-start h-14 rounded-2xl border-0 transition-all duration-500 ease-out ${
                      isActive 
                        ? `bg-gradient-to-r ${item.color} text-white shadow-lg shadow-${item.color.split('-')[1]}-500/25 scale-[1.02] border border-white/20` 
                        : `hover:bg-white/80 text-slate-700 hover:shadow-lg hover:scale-[1.01] border border-transparent hover:border-slate-200`
                    }`}
                    onClick={() => setActiveSection(item.key)}
                  >
                    {/* Animated Background Glow */}
                    {isActive && (
                      <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent rounded-2xl"></div>
                    )}
                    
                    {/* Icon Container */}
                    <div className={`relative w-10 h-10 rounded-xl flex items-center justify-center mr-4 transition-all duration-300 ${
                      isActive 
                        ? 'bg-white/20 backdrop-blur-sm shadow-lg' 
                        : 'bg-slate-100 group-hover:bg-white group-hover:shadow-md'
                    }`}>
                      <Icon className={`h-5 w-5 transition-all duration-300 ${
                        isActive ? 'text-white' : 'text-slate-600 group-hover:text-slate-700'
                      }`} />
                      {isActive && (
                        <div className="absolute inset-0 bg-white/10 rounded-xl animate-pulse"></div>
                      )}
                    </div>
                    
                    {/* Text Content */}
                    <div className="flex-1 text-left">
                      <span className={`font-semibold text-sm tracking-wide ${
                        isActive ? 'text-white' : 'text-slate-700 group-hover:text-slate-800'
                      }`}>
                        {item.label}
                      </span>
                    </div>
                    
                    {/* Badge */}
                    {item.badge && (
                      <Badge 
                        variant="secondary" 
                        className={`text-xs font-medium transition-all duration-300 ${
                          isActive 
                            ? 'bg-white/20 text-white border-white/30 shadow-sm' 
                            : 'bg-slate-200 text-slate-600 group-hover:bg-white group-hover:shadow-sm'
                        }`}
                      >
                        {item.badge}
                      </Badge>
                    )}
                    
                    {/* Active Indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full shadow-lg"></div>
                    )}
                  </Button>
                  
                  {/* Hover Effect Underline */}
                  <div className={`absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r ${item.color} rounded-full transform transition-all duration-300 ${
                    isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-30'
                  }`}></div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Premium Coming Soon Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase">Coming Soon</h3>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse delay-75"></div>
              <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse delay-150"></div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-4 border border-slate-200/50 shadow-sm">
            <div className="space-y-2">
              {advancedFeatures.slice(0, 3).map((section, index) => {
                const Icon = section.icon;
                return (
                  <div
                    key={section.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/60 backdrop-blur-sm border border-white/80 hover:bg-white/80 transition-all duration-300 group cursor-not-allowed"
                  >
                    <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center shadow-sm">
                      <Icon className="h-4 w-4 text-slate-500" />
                      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-lg"></div>
                    </div>
                    
                    <div className="flex-1">
                      <span className="text-sm font-medium text-slate-600 group-hover:text-slate-700 transition-colors">
                        {section.label}
                      </span>
                    </div>
                    
                    <Badge 
                      variant="outline" 
                      className="text-xs text-orange-600 border-orange-200 bg-orange-50 font-medium px-2 py-1"
                    >
                      Soon
                    </Badge>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-4 pt-3 border-t border-slate-200/50">
              <p className="text-xs text-slate-500 text-center font-medium">
                🚀 More features launching soon!
              </p>
            </div>
          </div>
        </div>

        {/* Premium Sign Out Section */}
        <div className="pt-6 pb-8 border-t border-gradient-to-r from-slate-200 to-slate-100">
          <Button
            variant="ghost"
            className="w-full justify-start h-12 text-sm text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-2xl group transition-all duration-300 border border-transparent hover:border-red-200 hover:shadow-lg hover:shadow-red-500/10"
            onClick={handleSignOut}
          >
            <div className="relative w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-red-100 flex items-center justify-center mr-4 transition-all duration-300 shadow-sm group-hover:shadow-md">
              <LogOut className="h-4 w-4 text-slate-500 group-hover:text-red-600 transition-colors duration-300" />
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <span className="font-semibold tracking-wide">Sign Out</span>
            
            {/* Animated Arrow */}
            <div className="ml-auto opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1">
              <svg className="w-4 h-4 text-slate-400 group-hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Button>
          
          {/* Additional spacing for mobile scrolling */}
          <div className="h-4 lg:hidden"></div>
        </div>
      </div>
    </div>
  );
};

// Export for use in other components
export default SidebarNav;