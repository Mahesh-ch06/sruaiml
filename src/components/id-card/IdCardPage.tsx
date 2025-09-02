import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Download, QrCode, Calendar, MapPin, Award, Shield } from "lucide-react";
import { useEnhancedUserProfile } from "@/hooks/useEnhancedUserProfile";
import { Skeleton } from "@/components/ui/skeleton";

export const IdCardPage = () => {
  const { profile, loading } = useEnhancedUserProfile();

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Digital ID Card</h2>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          Download
        </Button>
      </div>

      <div className="flex justify-center">
        <Card className="w-full max-w-md bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-xl">
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <div className="flex justify-between items-start">
                <div className="text-left">
                  <h3 className="text-lg font-bold">Campus University</h3>
                  <p className="text-sm opacity-90">Student ID Card</p>
                  {profile.role === 'admin' && (
                    <Badge className="mt-1 bg-red-500/20 text-red-100 border-red-400/30">
                      <Shield className="h-3 w-3 mr-1" />
                      Admin
                    </Badge>
                  )}
                </div>
                <QrCode className="h-12 w-12 opacity-80" />
              </div>
              
              <Avatar className="h-24 w-24 mx-auto border-4 border-white/20">
                <AvatarImage src={profile.profilePictureUrl} />
                <AvatarFallback className="text-lg bg-white/20 text-white font-bold">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              
              <div className="space-y-2">
                <h4 className="text-xl font-bold">{displayName}</h4>
                <p className="text-white/90">{department}</p>
                <div className="flex justify-center gap-2">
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
                <div className="flex justify-between text-sm">
                  <span className="opacity-90">Student ID:</span>
                  <span className="font-mono">{hallTicket}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="opacity-90">Valid Until:</span>
                  <span>{validUntilDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="opacity-90">Status:</span>
                  <Badge 
                    variant={profile.status === 'active' ? 'default' : 'destructive'} 
                    className={`text-xs ${
                      profile.status === 'active' 
                        ? 'bg-green-500/20 text-green-100 border-green-400/30' 
                        : 'bg-red-500/20 text-red-100 border-red-400/30'
                    }`}
                  >
                    {profile.status.charAt(0).toUpperCase() + profile.status.slice(1)}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="opacity-90">Member Since:</span>
                  <span>{new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Access Privileges
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span>Library Access</span>
              <Badge 
                variant="outline" 
                className={profile.status === 'active' ? 'text-green-600 border-green-600' : 'text-red-600 border-red-600'}
              >
                {profile.status === 'active' ? 'Active' : 'Restricted'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Hostel Access</span>
              <Badge 
                variant="outline" 
                className={profile.status === 'active' ? 'text-green-600 border-green-600' : 'text-red-600 border-red-600'}
              >
                {profile.status === 'active' ? 'Active' : 'Restricted'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Cafeteria</span>
              <Badge 
                variant="outline" 
                className={profile.status === 'active' ? 'text-green-600 border-green-600' : 'text-red-600 border-red-600'}
              >
                {profile.status === 'active' ? 'Active' : 'Restricted'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Lab Access</span>
              <Badge 
                variant="outline" 
                className={profile.status === 'active' ? 'text-green-600 border-green-600' : 'text-red-600 border-red-600'}
              >
                {profile.status === 'active' ? 'Active' : 'Restricted'}
              </Badge>
            </div>
            {profile.role === 'admin' && (
              <div className="flex items-center justify-between pt-2 border-t">
                <span className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Admin Access
                </span>
                <Badge variant="outline" className="text-purple-600 border-purple-600">
                  Full Access
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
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
                {profile.isProfileComplete ? 'Complete' : 'Incomplete'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Last Login</span>
              <span className="text-sm text-gray-600">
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
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Button className="w-full justify-center">
              <QrCode className="h-4 w-4 mr-2" />
              Show QR Code
            </Button>
            <Button variant="outline" className="w-full justify-center">
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-center"
              disabled={profile.status === 'banned'}
            >
              {profile.status === 'banned' ? 'Card Suspended' : 'Report Lost Card'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};