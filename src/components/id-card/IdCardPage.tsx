import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Download, QrCode, Calendar, MapPin, Award, Shield, 
  Printer, Smartphone, Wifi, CreditCard, Camera,
  Copy, Share2, Eye, EyeOff, RefreshCw, Globe, 
  Mail, Phone, ExternalLink, Github, Linkedin,
  Instagram, Twitter, Facebook, Youtube
} from "lucide-react";
import { useEnhancedUserProfile } from "@/hooks/useEnhancedUserProfile";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useRef } from "react";
import { toast } from "sonner";

export const IdCardPage = () => {
  const { profile, loading } = useEnhancedUserProfile();
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [showNFCDialog, setShowNFCDialog] = useState(false);
  const [showSecurityInfo, setShowSecurityInfo] = useState(false);
  const [cardTheme, setCardTheme] = useState('default');
  const cardRef = useRef<HTMLDivElement>(null);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="flex justify-center">
          <Skeleton className="w-full max-w-md h-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-lg text-gray-600">Profile not found</p>
          <p className="text-sm text-gray-500">Please complete your profile first</p>
        </div>
      </div>
    );
  }

  // Generate current academic year based on profile creation date
  const createdYear = new Date(profile.createdAt).getFullYear();
  const currentYear = new Date().getFullYear();
  const yearsSinceJoining = currentYear - createdYear + 1;
  
  // Calculate graduation year (assuming 4-year program)
  const graduationYear = createdYear + 4;
  const validUntilDate = new Date(graduationYear, 4, 31); // May 31st of graduation year

  // Get user initials for avatar
  const getInitials = () => {
    if (profile.fullName) {
      return profile.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    if (profile.displayName) {
      return profile.displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return profile.email[0].toUpperCase();
  };

  const displayName = profile.fullName || profile.displayName || profile.email.split('@')[0];
  const hallTicket = profile.hallTicket || 'Not Set';
  const department = profile.department || 'General Studies';
  const academicYear = profile.academicYear || `${yearsSinceJoining}${yearsSinceJoining === 1 ? 'st' : yearsSinceJoining === 2 ? 'nd' : yearsSinceJoining === 3 ? 'rd' : 'th'} Year`;

  // QR Code data generation
  const generateQRData = () => {
    return JSON.stringify({
      id: profile.uid,
      name: displayName,
      hallTicket: hallTicket,
      department: department,
      status: profile.status,
      validUntil: validUntilDate.toISOString(),
      cardNumber: `SRUC${profile.uid?.slice(-6)}`,
      timestamp: new Date().toISOString()
    });
  };

  // Department theme colors
  const getDepartmentTheme = () => {
    const themes = {
      'Computer Science': 'from-blue-600 to-cyan-600',
      'Information Technology': 'from-purple-600 to-pink-600',
      'Electronics': 'from-green-600 to-teal-600',
      'Mechanical': 'from-orange-600 to-red-600',
      'Civil': 'from-gray-600 to-slate-600',
      'Electrical': 'from-yellow-600 to-orange-600',
      'default': 'from-blue-600 to-purple-600'
    };
    return themes[department] || themes['default'];
  };

  // Download ID card as image
  const downloadCard = async () => {
    try {
      // This would use html2canvas in a real implementation
      toast.success("ID Card download started! (Feature coming soon)");
    } catch (error) {
      toast.error("Failed to download ID card");
    }
  };

  // Copy card details to clipboard
  const copyCardDetails = async () => {
    const cardData = `
Student Name: ${displayName}
Student ID: ${hallTicket}
Department: ${department}
Academic Year: ${academicYear}
Status: ${profile.status}
Valid Until: ${validUntilDate.toLocaleDateString()}
Website: https://www.sruaiml.club
Email: aiml.club@sru.edu.in
    `.trim();
    
    try {
      await navigator.clipboard.writeText(cardData);
      toast.success("Card details copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy card details");
    }
  };

  // Copy website URL
  const copyWebsiteURL = async () => {
    try {
      await navigator.clipboard.writeText('https://www.sruaiml.club');
      toast.success("Website URL copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy website URL");
    }
  };

  // Copy email
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('aiml.club@sru.edu.in');
      toast.success("Email copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy email");
    }
  };

  // Simulate NFC tap
  const simulateNFCTap = () => {
    setShowNFCDialog(true);
    // Simulate platform access check with website features
    setTimeout(() => {
      const platformFeatures = [
        'Dashboard & Profile Management',
        'Event Registration System',
        'Rewards Store Access',
        'Leaderboard & Rankings',
        'Digital ID Verification'
      ];
      
      if (profile.role === 'admin') {
        toast.success("✅ Admin Platform Access Granted - Full Control!");
      } else {
        const randomFeature = platformFeatures[Math.floor(Math.random() * platformFeatures.length)];
        toast.success(`✅ Platform Access: ${randomFeature} Available!`);
      }
      setShowNFCDialog(false);
    }, 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-3xl font-bold">Digital ID Card</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={copyCardDetails}>
            <Copy className="h-4 w-4 mr-2" />
            Copy Details
          </Button>
          <Button onClick={downloadCard}>
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </div>
      </div>

      <div className="flex justify-center">
        <Card 
          ref={cardRef}
          className={`w-full max-w-md bg-gradient-to-br ${getDepartmentTheme()} text-white shadow-2xl relative overflow-hidden border-0`}
        >
          {/* Security Pattern Background */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-full h-full">
              <div className="grid grid-cols-8 grid-rows-8 h-full w-full">
                {Array.from({ length: 64 }).map((_, i) => (
                  <div key={i} className="border border-white/20" />
                ))}
              </div>
            </div>
          </div>
          
          {/* Watermark */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-5">
            <Shield className="h-32 w-32" />
          </div>

          <CardContent className="p-6 relative z-10">
            <div className="text-center space-y-4">
              <div className="flex justify-between items-start">
                <div className="text-left">
                  <h3 className="text-lg font-bold">SRU AI/ML Club</h3>
                  <p className="text-sm opacity-90">Student ID Card</p>
                  <p className="text-xs opacity-75 font-mono">#{hallTicket}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Globe className="h-3 w-3 opacity-75" />
                    <span className="text-xs opacity-75">www.sruaiml.club</span>
                  </div>
                  {profile.role === 'admin' && (
                    <Badge className="mt-1 bg-red-500/20 text-red-100 border-red-400/30">
                      <Shield className="h-3 w-3 mr-1" />
                      Admin
                    </Badge>
                  )}
                </div>
                <div className="text-right">
                  <div 
                    className="h-16 w-16 bg-white/20 rounded-lg flex items-center justify-center cursor-pointer hover:bg-white/30 transition-colors"
                    onClick={() => setShowQRDialog(true)}
                  >
                    <QrCode className="h-12 w-12" />
                  </div>
                  <p className="text-xs opacity-75 mt-1">Tap for QR</p>
                </div>
              </div>
              
              <Avatar className="h-28 w-28 mx-auto border-4 border-white/30 shadow-lg">
                <AvatarImage src={profile.profilePictureUrl} />
                <AvatarFallback className="text-xl bg-white/20 text-white font-bold">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              
              <div className="space-y-2">
                <h4 className="text-xl font-bold tracking-wide">{displayName}</h4>
                <p className="text-white/90 font-medium">{department}</p>
                <div className="flex justify-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    <Calendar className="h-3 w-3 mr-1" />
                    {academicYear}
                  </Badge>
                  <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-100 border-yellow-400/30">
                    <Award className="h-3 w-3 mr-1" />
                    {profile.activityPoints} pts
                  </Badge>
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/20 space-y-2">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="opacity-75 block">Student ID</span>
                    <span className="font-mono font-bold">{hallTicket}</span>
                  </div>
                  <div>
                    <span className="opacity-75 block">Valid Until</span>
                    <span className="font-bold">{validUntilDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
                
                <div className="flex justify-between items-center text-sm pt-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${
                      profile.status === 'active' ? 'bg-green-400' : 
                      profile.status === 'inactive' ? 'bg-yellow-400' : 'bg-red-400'
                    } animate-pulse`} />
                    <span className="capitalize font-medium">{profile.status}</span>
                  </div>
                  <span className="opacity-75">
                    Since {new Date(profile.createdAt).getFullYear()}
                  </span>
                </div>
              </div>

              {/* NFC/RFID Simulation */}
              <div className="pt-3 border-t border-white/20">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full text-white hover:bg-white/20"
                  onClick={simulateNFCTap}
                >
                  <Wifi className="h-4 w-4 mr-2" />
                  Tap for Platform Access
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Platform Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Digital Platform Access */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                    <div className="absolute inset-0 w-3 h-3 bg-green-500 rounded-full animate-ping opacity-30" />
                  </div>
                  <div>
                    <span className="font-medium text-green-900">Dashboard & Profile</span>
                    <p className="text-xs text-green-700">24/7 Web Access</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-green-700 border-green-500 bg-green-100">
                  {profile.status === 'active' ? 'Full Access' : 'Limited'}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                    <div className="absolute inset-0 w-3 h-3 bg-blue-500 rounded-full animate-ping opacity-30" />
                  </div>
                  <div>
                    <span className="font-medium text-blue-900">Events & Registration</span>
                    <p className="text-xs text-blue-700">Live Event Booking</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-blue-700 border-blue-500 bg-blue-100">
                  {profile.status === 'active' ? 'Enabled' : 'Restricted'}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse" />
                    <div className="absolute inset-0 w-3 h-3 bg-purple-500 rounded-full animate-ping opacity-30" />
                  </div>
                  <div>
                    <span className="font-medium text-purple-900">Rewards Store</span>
                    <p className="text-xs text-purple-700">Points: {profile.activityPoints}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-purple-700 border-purple-500 bg-purple-100">
                  {profile.activityPoints >= 1000 ? 'Unlocked' : 'Locked'}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse" />
                    <div className="absolute inset-0 w-3 h-3 bg-orange-500 rounded-full animate-ping opacity-30" />
                  </div>
                  <div>
                    <span className="font-medium text-orange-900">Leaderboard & Ranking</span>
                    <p className="text-xs text-orange-700">Live Competition</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-orange-700 border-orange-500 bg-orange-100">
                  {profile.status === 'active' ? 'Ranked' : 'Unranked'}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg border border-teal-200">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-3 h-3 bg-teal-500 rounded-full animate-pulse" />
                    <div className="absolute inset-0 w-3 h-3 bg-teal-500 rounded-full animate-ping opacity-30" />
                  </div>
                  <div>
                    <span className="font-medium text-teal-900">Digital ID Card</span>
                    <p className="text-xs text-teal-700">QR Code & NFC</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-teal-700 border-teal-500 bg-teal-100">
                  {profile.isProfileComplete ? 'Active' : 'Incomplete'}
                </Badge>
              </div>
            </div>

            {/* Admin Platform Access */}
            {profile.role === 'admin' && (
              <div className="pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-red-50 to-purple-50 rounded-lg border border-purple-300">
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-purple-600" />
                    <div>
                      <span className="font-medium text-purple-900">Admin Dashboard</span>
                      <p className="text-xs text-purple-700">User Management • Analytics</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-purple-700 border-purple-600 bg-purple-100 font-semibold">
                    Full Control
                  </Badge>
                </div>
              </div>
            )}

            {/* Membership Level Summary */}
            <div className="pt-3 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Membership Tier:</span>
                <Badge 
                  variant="outline" 
                  className={`${
                    profile.role === 'admin' 
                      ? 'text-purple-700 border-purple-600 bg-purple-50' 
                      : profile.activityPoints >= 10000
                      ? 'text-yellow-700 border-yellow-600 bg-yellow-50'
                      : profile.activityPoints >= 5000
                      ? 'text-blue-700 border-blue-600 bg-blue-50'
                      : profile.activityPoints >= 1000
                      ? 'text-green-700 border-green-600 bg-green-50'
                      : 'text-gray-700 border-gray-600 bg-gray-50'
                  } font-medium`}
                >
                  {profile.role === 'admin' 
                    ? 'Administrator' 
                    : profile.activityPoints >= 10000
                    ? 'Gold Member'
                    : profile.activityPoints >= 5000
                    ? 'Silver Member'
                    : profile.activityPoints >= 1000
                    ? 'Bronze Member'
                    : 'Basic Member'}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-gray-600">Website URL:</span>
                <a 
                  href="https://www.sruaiml.club" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 font-mono text-xs underline"
                >
                  www.sruaiml.club
                </a>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-gray-600">Valid Until:</span>
                <span className="text-gray-800 font-mono text-xs">
                  {validUntilDate.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric',
                    year: 'numeric' 
                  })}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Profile Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span>Activity Points</span>
              <Badge variant="outline" className="text-yellow-600 border-yellow-600 font-mono">
                {profile.activityPoints.toLocaleString()}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Profile Complete</span>
              <Badge 
                variant="outline" 
                className={profile.isProfileComplete ? 'text-green-600 border-green-600' : 'text-orange-600 border-orange-600'}
              >
                {profile.isProfileComplete ? '100%' : 'Incomplete'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Last Login</span>
              <span className="text-sm text-gray-600 font-mono">
                {new Date(profile.lastLoginAt).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Account Status</span>
              <Badge 
                variant={profile.status === 'active' ? 'default' : 'destructive'}
                className={
                  profile.status === 'active' 
                    ? 'bg-green-100 text-green-800 border-green-300' 
                    : profile.status === 'inactive'
                    ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
                    : 'bg-red-100 text-red-800 border-red-300'
                }
              >
                {profile.status.charAt(0).toUpperCase() + profile.status.slice(1)}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Member Level</span>
              <Badge 
                variant="outline" 
                className="text-blue-600 border-blue-600"
              >
                {profile.activityPoints >= 10000 ? 'Gold' : 
                 profile.activityPoints >= 5000 ? 'Silver' : 
                 profile.activityPoints >= 1000 ? 'Bronze' : 'Starter'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1 md:col-span-2 xl:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Academic Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span>Department</span>
              <span className="font-medium">{department}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Academic Year</span>
              <Badge variant="outline" className="text-blue-600 border-blue-600">
                {academicYear}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Hall Ticket</span>
              <span className="font-mono text-sm">{hallTicket}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Valid Until</span>
              <span className="text-sm">{validUntilDate.toLocaleDateString()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Card Type</span>
              <Badge 
                variant="outline" 
                className={profile.role === 'admin' ? 'text-purple-600 border-purple-600' : 'text-blue-600 border-blue-600'}
              >
                {profile.role === 'admin' ? 'Admin Card' : 'Student Card'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Website & Digital Presence Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Digital Presence
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-blue-600" />
                  Club Website
                </span>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-blue-600 border-blue-600">
                    Live
                  </Badge>
                  <Button size="sm" variant="ghost" onClick={() => window.open('https://www.sruaiml.club', '_blank')}>
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-green-600" />
                  Club Email
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono">aiml.club@sru.edu.in</span>
                  <Button size="sm" variant="ghost" onClick={copyEmail}>
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-orange-600" />
                  Support
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono">+91 70132-95712</span>
                  <Button size="sm" variant="ghost" onClick={() => navigator.clipboard.writeText('+917013295712').then(() => toast.success("Phone number copied!"))}>
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t">
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Share2 className="h-4 w-4" />
                Social Media
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="justify-start"
                  onClick={() => window.open('https://github.com/Mahesh-ch06', '_blank')}
                >
                  <Github className="h-4 w-4 mr-2" />
                  GitHub
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="justify-start"
                  onClick={() => window.open('https://www.linkedin.com/in/mahesh-chitikeshi-b7a0982b9/', '_blank')}
                >
                  <Linkedin className="h-4 w-4 mr-2" />
                  LinkedIn
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="justify-start"
                  onClick={() => window.open('https://instagram.com/mahesh_ch06', '_blank')}
                >
                  <Instagram className="h-4 w-4 mr-2" />
                  Instagram
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="justify-start"
                  onClick={() => window.open('https://youtube.com/@maheshch06', '_blank')}
                >
                  <Youtube className="h-4 w-4 mr-2" />
                  YouTube
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Platform Features
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Dashboard Access</span>
                <Badge variant="outline" className="text-green-600 border-green-600">
                  Available
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <span>Event Registration</span>
                <Badge variant="outline" className="text-blue-600 border-blue-600">
                  Active
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span>Rewards Store</span>
                <Badge variant="outline" className="text-purple-600 border-purple-600">
                  {profile.activityPoints >= 1000 ? 'Unlocked' : 'Locked'}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span>Digital ID Card</span>
                <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                  Current
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span>Leaderboard</span>
                <Badge variant="outline" className="text-red-600 border-red-600">
                  Live Ranking
                </Badge>
              </div>
            </div>

            <div className="pt-3 border-t">
              <h4 className="text-sm font-semibold mb-3">Quick Links</h4>
              <div className="space-y-2">
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="w-full justify-start"
                  onClick={() => window.open('https://www.sruaiml.club', '_blank')}
                >
                  <Globe className="h-4 w-4 mr-2" />
                  Visit Website
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="w-full justify-start"
                  onClick={() => window.open('mailto:aiml.club@sru.edu.in', '_blank')}
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Contact Support
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="w-full justify-start"
                  onClick={() => toast.info("Mobile app coming soon!")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download App
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Website QR Code Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Quick Access Codes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center mx-auto">
                <QrCode className="h-12 w-12 text-blue-600" />
              </div>
              <h4 className="font-medium">Website Access</h4>
              <p className="text-sm text-gray-500">Scan to visit our website</p>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => window.open('https://www.sruaiml.club', '_blank')}
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Open Site
              </Button>
            </div>
            
            <div className="text-center space-y-2">
              <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center mx-auto">
                <Smartphone className="h-12 w-12 text-green-600" />
              </div>
              <h4 className="font-medium">Student Portal</h4>
              <p className="text-sm text-gray-500">Access your dashboard</p>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => window.open('/', '_blank')}
              >
                <Globe className="h-3 w-3 mr-1" />
                Portal
              </Button>
            </div>
            
            <div className="text-center space-y-2">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex items-center justify-center mx-auto">
                <Share2 className="h-12 w-12 text-purple-600" />
              </div>
              <h4 className="font-medium">Social Links</h4>
              <p className="text-sm text-gray-500">Connect with us</p>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => window.open('https://github.com/Mahesh-ch06', '_blank')}
              >
                <Share2 className="h-3 w-3 mr-1" />
                Follow
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button 
              className="w-full justify-center"
              onClick={() => setShowQRDialog(true)}
            >
              <QrCode className="h-4 w-4 mr-2" />
              Show QR Code
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-center"
              onClick={downloadCard}
            >
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-center"
              onClick={simulateNFCTap}
              disabled={profile.status === 'banned'}
            >
              <Smartphone className="h-4 w-4 mr-2" />
              NFC Access
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-center"
              onClick={() => setShowSecurityInfo(!showSecurityInfo)}
            >
              {showSecurityInfo ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
              Security Info
            </Button>
          </div>
          
          {/* Security Information Panel */}
          {showSecurityInfo && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Security Features
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Card Number:</span>
                  <span className="font-mono">SRUC{profile.uid?.slice(-6)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Security Level:</span>
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    Level {profile.role === 'admin' ? '5' : '3'}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>Last Verified:</span>
                  <span>{new Date().toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>QR Encryption:</span>
                  <Badge variant="outline" className="text-blue-600 border-blue-600">
                    AES-256
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enhanced QR Code Dialog */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>QR Code - Student Verification</DialogTitle>
            <DialogDescription>
              Scan this QR code for instant student verification and campus access.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center space-y-4">
            <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
              {/* This would be a real QR code in production */}
              <div className="w-48 h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded flex items-center justify-center">
                <div className="text-center">
                  <QrCode className="h-16 w-16 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-500">QR Code</p>
                  <p className="text-xs text-gray-400 mt-1">#{profile.uid?.slice(-8)}</p>
                </div>
              </div>
            </div>
            
            <div className="w-full space-y-3">
              <div className="text-center space-y-2">
                <p className="text-sm font-medium">Valid for: {displayName}</p>
                <p className="text-xs text-gray-500">ID: {hallTicket}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <Globe className="h-6 w-6 mx-auto text-blue-600 mb-1" />
                  <p className="text-xs font-medium">Website</p>
                  <p className="text-xs text-gray-500">www.sruaiml.club</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <Mail className="h-6 w-6 mx-auto text-green-600 mb-1" />
                  <p className="text-xs font-medium">Email</p>
                  <p className="text-xs text-gray-500">aiml.club@sru.edu.in</p>
                </div>
              </div>
              
              <div className="flex gap-2 justify-center">
                <Button size="sm" variant="outline" onClick={copyCardDetails}>
                  <Copy className="h-3 w-3 mr-1" />
                  Copy Data
                </Button>
                <Button size="sm" variant="outline">
                  <Share2 className="h-3 w-3 mr-1" />
                  Share
                </Button>
                <Button size="sm" variant="outline" onClick={() => window.open('https://sru-aiml.vercel.app', '_blank')}>
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Visit Site
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Enhanced NFC Access Dialog */}
      <Dialog open={showNFCDialog} onOpenChange={setShowNFCDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Platform Access Verification</DialogTitle>
            <DialogDescription>
              Simulating digital platform access verification for SRU AI/ML Club...
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center space-y-4 py-6">
            <div className="relative">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center animate-pulse">
                <Wifi className="h-12 w-12 text-blue-600" />
              </div>
              <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-ping" />
              <div className="absolute inset-0 border-2 border-blue-300 rounded-full animate-ping animation-delay-200" />
            </div>
            <div className="text-center space-y-2">
              <p className="font-medium">Verifying Access Credentials...</p>
              <p className="text-sm text-gray-600">{displayName}</p>
              <p className="text-xs text-gray-500">ID: {hallTicket}</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <div className={`w-2 h-2 rounded-full ${
                  profile.status === 'active' ? 'bg-green-500' : 
                  profile.status === 'inactive' ? 'bg-yellow-500' : 'bg-red-500'
                } animate-pulse`} />
                <span className="text-xs capitalize text-gray-600">
                  Status: {profile.status}
                </span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Membership Tier: {profile.role === 'admin' ? 'Administrator' : 
                            profile.activityPoints >= 10000 ? 'Gold Member' :
                            profile.activityPoints >= 5000 ? 'Silver Member' :
                            profile.activityPoints >= 1000 ? 'Bronze Member' : 'Basic Member'}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};