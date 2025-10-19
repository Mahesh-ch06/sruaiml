import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, MapPin, Users, Plus, Loader2, CheckCircle, ArrowLeft } from "lucide-react";
import { EventApiService } from "@/lib/api-service";
import { toast } from "sonner";

interface CreateEventPageProps {
  onBack?: () => void;
  userEmail?: string;
  onEventCreated?: () => void;
}

export const CreateEventPage = ({ onBack, userEmail, onEventCreated }: CreateEventPageProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [eventCreated, setEventCreated] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startDate: "",
    startTime: "",
    venue: "",
    category: "academic",
    maxParticipants: "50",
    registrationLink: ""
  });

  const eventCategories = [
    { value: "academic", label: "Academic" },
    { value: "workshop", label: "Workshop" },
    { value: "seminar", label: "Seminar" },
    { value: "competition", label: "Competition" },
    { value: "social", label: "Social" }
  ];

  // Set default date to tomorrow and time to 10:00 AM
  React.useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    if (!formData.startDate) {
      setFormData(prev => ({
        ...prev,
        startDate: tomorrowStr,
        startTime: "10:00"
      }));
    }
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    const requiredFields = ['title', 'description', 'startDate', 'startTime', 'venue'];
    const missingFields = requiredFields.filter(field => !formData[field]);
    
    if (missingFields.length > 0) {
      toast.error(`Please fill in: ${missingFields.join(', ')}`);
      return false;
    }

    // Validate date is not in the past
    const eventDateTime = new Date(`${formData.startDate}T${formData.startTime}`);
    const now = new Date();
    
    if (eventDateTime <= now) {
      toast.error('Event date and time must be in the future');
      return false;
    }

    // Validate max participants
    const maxParticipants = parseInt(formData.maxParticipants);
    if (isNaN(maxParticipants) || maxParticipants < 1) {
      toast.error('Max participants must be at least 1');
      return false;
    }

    // Validate registration link if provided
    if (formData.registrationLink && !isValidUrl(formData.registrationLink)) {
      toast.error('Please enter a valid registration URL');
      return false;
    }

    return true;
  };

  const isValidUrl = (string: string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);

      // Combine date and time
      const eventDateTime = new Date(`${formData.startDate}T${formData.startTime}`);

      const eventData = {
        title: formData.title,
        description: formData.description,
        date: eventDateTime.toISOString(),
        startDate: eventDateTime.toISOString(),
        time: formData.startTime,
        location: formData.venue,
        venue: formData.venue,
        maxParticipants: parseInt(formData.maxParticipants),
        registrationLink: formData.registrationLink || '',
        category: formData.category,
        createdBy: userEmail || 'admin',
        status: 'upcoming',
        organizer: userEmail || 'Admin',
        registeredParticipants: []
      };

      console.log('Creating event with data:', eventData);
      
      const result = await EventApiService.createEvent(eventData);
      console.log('Event created successfully:', result);
      
      setEventCreated(true);
      toast.success("🎉 Event created successfully!");
      
      // Call callback if provided
      if (onEventCreated) {
        onEventCreated();
      }
      
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error(`Failed to create event: ${error.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      startDate: "",
      startTime: "10:00",
      venue: "",
      category: "academic",
      maxParticipants: "50",
      registrationLink: ""
    });
    setEventCreated(false);
    
    // Set default date again
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    setFormData(prev => ({
      ...prev,
      startDate: tomorrowStr,
      startTime: "10:00"
    }));
  };

  if (eventCreated) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="border-green-200 bg-green-50">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-800">Event Created Successfully! 🎉</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-green-800">{formData.title}</h3>
              <p className="text-green-700">
                Your event has been created and is now visible to all users.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button onClick={resetForm} variant="outline" className="border-green-300 text-green-700 hover:bg-green-100">
                <Plus className="h-4 w-4 mr-2" />
                Create Another Event
              </Button>
              {onBack && (
                <Button onClick={onBack} className="bg-green-600 hover:bg-green-700">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Events
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Create New Event</h1>
          <p className="text-muted-foreground mt-1">Add a new event for the community</p>
        </div>
        {onBack && (
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        )}
      </div>

      {/* Event Creation Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Event Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="e.g., AI Workshop Series"
                  className="mt-1"
                />
              </div>
              
              <div className="md:col-span-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe your event in detail..."
                  rows={4}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {eventCategories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="maxParticipants">Max Participants</Label>
                <Input
                  id="maxParticipants"
                  type="number"
                  value={formData.maxParticipants}
                  onChange={(e) => handleInputChange('maxParticipants', e.target.value)}
                  placeholder="50"
                  min="1"
                  className="mt-1"
                />
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="startDate" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Start Date *
                </Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleInputChange('startDate', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="startTime" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Start Time *
                </Label>
                <Input
                  id="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => handleInputChange('startTime', e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <Label htmlFor="venue" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Venue *
              </Label>
              <Input
                id="venue"
                value={formData.venue}
                onChange={(e) => handleInputChange('venue', e.target.value)}
                placeholder="e.g., Main Auditorium, Room 101, Online"
                className="mt-1"
              />
            </div>

            {/* Registration Link */}
            <div>
              <Label htmlFor="registrationLink">Registration Link (Optional)</Label>
              <Input
                id="registrationLink"
                type="url"
                value={formData.registrationLink}
                onChange={(e) => handleInputChange('registrationLink', e.target.value)}
                placeholder="https://example.com/register"
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                If provided, users will be redirected here when they click "Register"
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex items-center justify-end gap-4 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={isLoading}
              >
                Clear Form
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !formData.title || !formData.description || !formData.startDate || !formData.startTime || !formData.venue}
                className="min-w-[140px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Event
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Help Card */}
      <Card className="border-blue-200 bg-blue-50/50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mt-0.5">
              <Users className="h-3 w-3 text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Event Creation Tips</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Write a clear, descriptive title that captures attention</li>
                <li>• Provide detailed description including what attendees will learn/experience</li>
                <li>• Set appropriate participant limits based on venue capacity</li>
                <li>• Include registration link if you have external registration system</li>
                <li>• Events are visible to all users immediately after creation</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateEventPage;