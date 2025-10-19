import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Users, MapPin, Clock, Shield, ArrowRight, ExternalLink, Loader2, Plus, Info, RotateCcw } from "lucide-react";
import { EventApiService } from "@/lib/api-service";
import { toast } from "sonner";

interface Event {
  _id: string;
  title: string;
  description: string;
  category: string;
  startDate: string;
  date?: string;
  endDate?: string;
  venue?: string;
  location?: string;
  organizer?: string;
  maxParticipants?: number;
  registeredParticipants?: any[];
  registrationLink?: string;
  status?: string;
}

interface EventsAndClubsPageProps {
  userRole?: string;
  userEmail?: string;
  onNavigateToAdmin?: () => void;
}

export const EventsAndClubsPage = ({ userRole, userEmail, onNavigateToAdmin }: EventsAndClubsPageProps) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [registeringEventId, setRegisteringEventId] = useState<string | null>(null);
  
  // Event creation form state
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    venue: "",
    category: "academic",
    maxParticipants: "50",
    registrationLink: ""
  });

  const eventCategories = [
    "academic", "workshop", "seminar", "competition", "social"
  ];

  // Check if user can create events (admin or specific emails)
  const canCreateEvents = userRole === 'admin' || 
    userEmail === 'maheshch1094@gmail.com' || 
    userEmail === 'nikhilnakka52@gmail.com';

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      // Fetch all events, not just upcoming ones
      const allEvents = await EventApiService.getEvents(50);
      setEvents(allEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async () => {
    try {
      // Validate required fields
      if (!newEvent.title || !newEvent.description || !newEvent.startDate || !newEvent.startTime || !newEvent.venue) {
        toast.error('Please fill in all required fields');
        return;
      }

      setIsCreatingEvent(true);

      // Combine date and time for the start date
      const startDateTime = new Date(`${newEvent.startDate}T${newEvent.startTime}`);
      let endDateTime = null;
      
      // Handle end date if provided
      if (newEvent.endDate && newEvent.endTime) {
        endDateTime = new Date(`${newEvent.endDate}T${newEvent.endTime}`);
        // Validate that end date is after start date
        if (endDateTime <= startDateTime) {
          toast.error('End date must be after start date');
          setIsCreatingEvent(false);
          return;
        }
      }

      const eventData = {
        title: newEvent.title,
        description: newEvent.description,
        startDate: startDateTime.toISOString(),
        endDate: endDateTime ? endDateTime.toISOString() : null,
        date: startDateTime.toISOString(), // Keep for backward compatibility
        time: newEvent.startTime,
        venue: newEvent.venue,
        location: newEvent.venue, // Keep for backward compatibility
        maxParticipants: parseInt(newEvent.maxParticipants) || 50,
        registrationLink: newEvent.registrationLink || '',
        category: newEvent.category || 'academic',
        createdBy: userEmail || 'admin',
        status: 'upcoming',
        organizer: userEmail || 'Admin',
        registeredParticipants: []
      };

      console.log('Creating event with data:', eventData);
      
      const result = await EventApiService.createEvent(eventData);
      
      // Reset form
      setNewEvent({
        title: "",
        description: "",
        startDate: "",
        startTime: "",
        endDate: "",
        endTime: "",
        venue: "",
        category: "academic",
        maxParticipants: "50",
        registrationLink: ""
      });
      
      setIsCreateEventOpen(false);
      toast.success("🎉 Event created successfully!");
      
      // Refresh the events list
      await fetchEvents();
      
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error(`Failed to create event: ${error.message}`);
    } finally {
      setIsCreatingEvent(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid date';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return 'No time';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid time';
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleRegister = async (event: Event) => {
    setRegisteringEventId(event._id);
    
    try {
      if (event.registrationLink) {
        // If there's an external registration link, open it and also increment count
        window.open(event.registrationLink, '_blank');
        
        // Also increment the local count for tracking
        try {
          const result = await EventApiService.registerForEvent(event._id, {
            type: 'external_link_click',
            timestamp: new Date().toISOString()
          });
          
          if (result.success) {
            // Update the local events state to reflect the new count
            setEvents(prevEvents => 
              prevEvents.map(e => 
                e._id === event._id 
                  ? { ...e, registeredParticipants: result.event.registeredParticipants }
                  : e
              )
            );
            toast.success('Registration tracked! You will be redirected to the registration form.');
          }
        } catch (error) {
          console.error('Error tracking registration:', error);
          // Don't show error to user since the main action (opening link) still worked
        }
      } else {
        // For events without external links, register directly
        const result = await EventApiService.registerForEvent(event._id, {
          type: 'direct_registration',
          timestamp: new Date().toISOString()
        });
        
        if (result.success) {
          // Update the local events state to reflect the new count
          setEvents(prevEvents => 
            prevEvents.map(e => 
              e._id === event._id 
                ? { ...e, registeredParticipants: result.event.registeredParticipants }
                : e
            )
          );
          toast.success(`Successfully registered! Total registrations: ${result.totalRegistrations}`);
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      if (error.message.includes('full capacity')) {
        toast.error('Sorry, this event is at full capacity!');
      } else {
        toast.error('Registration failed. Please try again.');
      }
    } finally {
      setRegisteringEventId(null);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Events & Clubs</h2>
          <p className="text-muted-foreground mt-1">Discover upcoming events and club activities</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={fetchEvents} size="sm">
            <RotateCcw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          
          {canCreateEvents && (
            <Dialog open={isCreateEventOpen} onOpenChange={setIsCreateEventOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Create Event
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Event</DialogTitle>
                  <DialogDescription>
                    Fill in the details to create a new campus event
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Event Title *</Label>
                      <Input
                        id="title"
                        value={newEvent.title}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Enter event title"
                      />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select value={newEvent.category} onValueChange={(value) => setNewEvent(prev => ({ ...prev, category: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {eventCategories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category.charAt(0).toUpperCase() + category.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={newEvent.description}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter event description"
                      rows={3}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="startDate">Start Date *</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={newEvent.startDate}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, startDate: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="startTime">Start Time *</Label>
                      <Input
                        id="startTime"
                        type="time"
                        value={newEvent.startTime}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, startTime: e.target.value }))}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="endDate">End Date (Optional)</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={newEvent.endDate}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, endDate: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endTime">End Time (Optional)</Label>
                      <Input
                        id="endTime"
                        type="time"
                        value={newEvent.endTime}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, endTime: e.target.value }))}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="venue">Venue *</Label>
                      <Input
                        id="venue"
                        value={newEvent.venue}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, venue: e.target.value }))}
                        placeholder="Enter event venue"
                      />
                    </div>
                    <div>
                      <Label htmlFor="maxParticipants">Max Participants</Label>
                      <Input
                        id="maxParticipants"
                        type="number"
                        value={newEvent.maxParticipants}
                        onChange={(e) => setNewEvent(prev => ({ ...prev, maxParticipants: e.target.value }))}
                        placeholder="Enter max participants"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="registrationLink">Registration Link (Optional)</Label>
                    <Input
                      id="registrationLink"
                      type="url"
                      value={newEvent.registrationLink}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, registrationLink: e.target.value }))}
                      placeholder="https://example.com/register"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Users will be redirected to this link when they click "Register"
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 pt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsCreateEventOpen(false)}
                    disabled={isCreatingEvent}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreateEvent}
                    disabled={isCreatingEvent || !newEvent.title || !newEvent.startDate || !newEvent.startTime || !newEvent.venue}
                  >
                    {isCreatingEvent ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Create Event'
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
          
          {userRole === 'admin' && onNavigateToAdmin && (
            <Button variant="outline" onClick={onNavigateToAdmin} className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Admin Portal
            </Button>
          )}
        </div>
      </div>

      {/* Help Card for Event Creation */}
      {canCreateEvents && (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-blue-900 mb-1">Event Creation Guide</h4>
                <p className="text-sm text-blue-700 mb-2">
                  You have permission to create events! Click the "Create Event" button above to add new events.
                </p>
                <ul className="text-xs text-blue-600 space-y-1">
                  <li>• Fill in all required fields (marked with *)</li>
                  <li>• Add a clear description for better engagement</li>
                  <li>• Include a registration link if you have one</li>
                  <li>• Events will appear immediately after creation</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {events.length === 0 ? (
        /* No Events Available State */
        <div className="flex flex-col items-center justify-center py-16 space-y-6">
          <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
            <Calendar className="h-12 w-12 text-muted-foreground" />
          </div>
          
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-semibold text-muted-foreground">No Events Available</h3>
            <p className="text-muted-foreground max-w-md">
              {canCreateEvents 
                ? "Get started by creating your first event using the button above!" 
                : "We're currently working on exciting events and activities for you. Check back later for upcoming events and club activities!"
              }
            </p>
          </div>

          {canCreateEvents ? (
            <Card className="w-full max-w-md border-2 border-dashed border-primary/50 bg-primary/5">
              <CardContent className="pt-6 text-center space-y-4">
                <Plus className="h-8 w-8 text-primary mx-auto" />
                <div>
                  <h4 className="font-semibold text-primary">Create Your First Event</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    You have the permissions to create and manage events. Start by adding your first event!
                  </p>
                </div>
                <Button onClick={() => setIsCreateEventOpen(true)} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Event
                </Button>
              </CardContent>
            </Card>
          ) : userRole === 'admin' ? (
            <Card className="w-full max-w-md border-2 border-dashed border-primary/50 bg-primary/5">
              <CardContent className="pt-6 text-center space-y-4">
                <Shield className="h-8 w-8 text-primary mx-auto" />
                <div>
                  <h4 className="font-semibold text-primary">Admin Access</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    As an admin, you can create and manage events through the admin portal.
                  </p>
                </div>
                {onNavigateToAdmin && (
                  <Button onClick={onNavigateToAdmin} className="w-full">
                    Go to Admin Portal
                  </Button>
                )}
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
            <h3 className="text-xl font-semibold">
              {events.length === 1 ? 'Event' : 'Events'} ({events.length})
            </h3>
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
                  
                  <div className="space-y-3">
                    {/* Start Date and Time */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-sm">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span>
                          <span className="text-xs text-muted-foreground">Start:</span> {formatDate(event.startDate || event.date)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <Clock className="h-4 w-4 text-primary" />
                        <span>{formatTime(event.startDate || event.date)}</span>
                      </div>
                    </div>

                    {/* End Date and Time (if available) */}
                    {event.endDate && (
                      <div className="flex items-center justify-between border-t pt-2">
                        <div className="flex items-center space-x-2 text-sm">
                          <Calendar className="h-4 w-4 text-primary opacity-70" />
                          <span>
                            <span className="text-xs text-muted-foreground">End:</span> {formatDate(event.endDate)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <Clock className="h-4 w-4 text-primary opacity-70" />
                          <span>{formatTime(event.endDate)}</span>
                        </div>
                      </div>
                    )}

                    {/* Duration Display (if end date is available) */}
                    {event.endDate && (
                      <div className="text-xs text-muted-foreground text-center py-1 bg-slate-50 rounded">
                        Duration: {(() => {
                          const start = new Date(event.startDate || event.date);
                          const end = new Date(event.endDate);
                          const diffMs = end.getTime() - start.getTime();
                          const diffHours = Math.round(diffMs / (1000 * 60 * 60));
                          
                          if (diffHours >= 24) {
                            const days = Math.floor(diffHours / 24);
                            const hours = diffHours % 24;
                            return hours > 0 ? `${days} days, ${hours} hours` : `${days} days`;
                          }
                          return `${diffHours} hours`;
                        })()}
                      </div>
                    )}

                    {/* Venue and Registration Info */}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="flex items-center space-x-2 text-sm">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span>{event.venue || event.location || 'Venue TBA'}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <Users className="h-4 w-4 text-primary" />
                        <span className={
                          event.maxParticipants && 
                          event.registeredParticipants?.length >= event.maxParticipants
                            ? "text-red-600 font-semibold" 
                            : ""
                        }>
                          {event.registeredParticipants?.length || 0}
                          {event.maxParticipants ? `/${event.maxParticipants}` : ''} registered
                          {event.maxParticipants && 
                           event.registeredParticipants?.length >= event.maxParticipants && (
                            <span className="ml-1 text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                              FULL
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button 
                      className="w-full" 
                      onClick={() => handleRegister(event)}
                      disabled={
                        registeringEventId === event._id ||
                        (event.maxParticipants && 
                        event.registeredParticipants?.length >= event.maxParticipants)
                      }
                    >
                      {registeringEventId === event._id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Registering...
                        </>
                      ) : (
                        <>
                          {event.registrationLink ? (
                            <>
                              Register Now
                              <ExternalLink className="h-4 w-4 ml-2" />
                            </>
                          ) : (
                            'Register'
                          )}
                        </>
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