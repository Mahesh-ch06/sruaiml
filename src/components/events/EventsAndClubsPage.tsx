import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, MapPin, Clock, Shield, ArrowRight, ExternalLink, Loader2 } from "lucide-react";
import { EventApiService } from "@/lib/api-service";
import { toast } from "sonner";

interface Event {
  _id: string;
  title: string;
  description: string;
  category: string;
  date: string; // Changed from startDate
  time: string; // Added time field
  location: string; // Changed from venue  
  maxParticipants: number;
  currentParticipants: number; // Changed from registeredParticipants
  registrationLink?: string;
  createdBy: string; // Changed from organizer
  isActive: boolean; // Changed from status
}

interface EventsAndClubsPageProps {
  userRole?: string;
  onNavigateToAdmin?: () => void;
}

export const EventsAndClubsPage = ({ userRole, onNavigateToAdmin }: EventsAndClubsPageProps) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const upcomingEvents = await EventApiService.getUpcomingEvents(20);
      setEvents(upcomingEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleRegister = (event: Event) => {
    if (event.registrationLink) {
      window.open(event.registrationLink, '_blank');
    } else {
      toast.info('Registration will be available soon!');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold">Events & Clubs</h2>
          {userRole === 'admin' && (
            <Button onClick={onNavigateToAdmin} className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Manage Events
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Events & Clubs</h2>
        {userRole === 'admin' && (
          <Button onClick={onNavigateToAdmin} className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Manage Events
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>

      {events.length === 0 ? (
        /* No Events Available State */
        <div className="flex flex-col items-center justify-center py-16 space-y-6">
          <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
            <Calendar className="h-12 w-12 text-muted-foreground" />
          </div>
          
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-semibold text-muted-foreground">No Events Available</h3>
            <p className="text-muted-foreground max-w-md">
              We're currently working on exciting events and activities for you. Check back later for upcoming events and club activities!
            </p>
          </div>

          {userRole === 'admin' ? (
            <Card className="w-full max-w-md border-2 border-dashed border-primary/50 bg-primary/5">
              <CardContent className="pt-6 text-center space-y-4">
                <Shield className="h-8 w-8 text-primary mx-auto" />
                <div>
                  <h4 className="font-semibold text-primary">Admin Access</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    As an admin, you can create and manage events through the admin portal.
                  </p>
                </div>
                <Button onClick={onNavigateToAdmin} className="w-full">
                  Go to Admin Portal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Badge variant="outline" className="px-4 py-2">
              Stay tuned for updates!
            </Badge>
          )}
        </div>
      ) : (
        /* Events Display */
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold">Upcoming Events ({events.length})</h3>
            <Button variant="outline" onClick={fetchEvents} size="sm">
              <ArrowRight className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <Card key={event._id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg line-clamp-2">{event.title}</CardTitle>
                    <Badge variant="outline">{event.category}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {event.description}
                  </p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar className="h-4 w-4 text-primary" />
                      <span>{formatDate(event.date)}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <Clock className="h-4 w-4 text-primary" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <Users className="h-4 w-4 text-primary" />
                      <span>
                        {event.currentParticipants || 0}
                        {event.maxParticipants ? `/${event.maxParticipants}` : ''} registered
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button 
                      className="w-full" 
                      onClick={() => handleRegister(event)}
                      disabled={
                        event.maxParticipants && 
                        event.currentParticipants >= event.maxParticipants
                      }
                    >
                      {event.registrationLink ? (
                        <>
                          Register Now
                          <ExternalLink className="h-4 w-4 ml-2" />
                        </>
                      ) : (
                        'Register'
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};