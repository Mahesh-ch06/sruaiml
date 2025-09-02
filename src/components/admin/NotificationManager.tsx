import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { 
  Bell, Send, Users, UserCheck, MessageSquare, Calendar as CalendarIcon, 
  MapPin, Clock, Trophy, AlertTriangle, Info, CheckCircle, X, 
  Eye, Trash2, Edit, Plus, Filter, Search, Download, Upload,
  Megaphone, Mail, Smartphone, Globe, Target, Settings, History,
  User, Building, GraduationCap, Code, PartyPopper, Award, BookOpen
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface NotificationTemplate {
  id: string;
  name: string;
  type: 'event' | 'announcement' | 'reminder' | 'alert' | 'achievement' | 'academic';
  title: string;
  description: string;
  icon: any;
  color: string;
  fields: string[];
}

interface NotificationHistory {
  id: string;
  title: string;
  message: string;
  type: string;
  recipients: number;
  sentAt: Date;
  status: 'sent' | 'pending' | 'failed';
  readCount: number;
  clickCount: number;
}

interface User {
  id: string;
  name: string;
  email: string;
  hallTicket: string;
  department: string;
  year: string;
  status: 'active' | 'inactive';
  lastSeen: Date;
}

export const NotificationManager = ({ ProfileService }: { ProfileService: any }) => {
  const [activeTab, setActiveTab] = useState("send");
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [filterYear, setFilterYear] = useState("all");
  const [notificationHistory, setNotificationHistory] = useState<NotificationHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Notification form state
  const [notificationForm, setNotificationForm] = useState({
    title: "",
    message: "",
    type: "announcement" as "event" | "announcement" | "reminder" | "alert" | "achievement" | "academic",
    priority: "medium" as "low" | "medium" | "high" | "urgent",
    sendMethod: "app" as "app" | "email" | "sms",
    scheduledDate: null as Date | null,
    scheduledTime: "",
    
    // Event specific fields
    eventTitle: "",
    eventDate: null as Date | null,
    eventTime: "",
    eventLocation: "",
    roomNumber: "",
    building: "",
    registrationLink: "",
    registrationDeadline: null as Date | null,
    maxParticipants: "",
    eventType: "",
    instructor: "",
    prerequisites: "",
    
    // Academic fields
    course: "",
    assignment: "",
    dueDate: null as Date | null,
    semester: "",
    
    // Achievement fields
    achievementType: "",
    winner: "",
    position: "",
    prize: "",
    
    // Advanced options
    enablePushNotification: true,
    enableEmailNotification: false,
    enableSMSNotification: false,
    attachmentUrl: "",
    actionButtonText: "",
    actionButtonUrl: "",
    expiryDate: null as Date | null,
    tags: [] as string[],
  });

  const templates: NotificationTemplate[] = [
    {
      id: "event",
      name: "Event Notification",
      type: "event",
      title: "New Event Announcement",
      description: "Notify about upcoming events, workshops, seminars",
      icon: CalendarIcon,
      color: "blue",
      fields: ["eventTitle", "eventDate", "eventTime", "eventLocation", "roomNumber", "building", "registrationLink", "registrationDeadline", "maxParticipants", "eventType", "instructor", "prerequisites"]
    },
    {
      id: "announcement",
      name: "General Announcement",
      type: "announcement",
      title: "Important Announcement",
      description: "General club announcements and updates",
      icon: Megaphone,
      color: "purple",
      fields: ["title", "message"]
    },
    {
      id: "reminder",
      name: "Reminder",
      type: "reminder",
      title: "Friendly Reminder",
      description: "Reminders for deadlines, events, tasks",
      icon: Clock,
      color: "orange",
      fields: ["title", "message", "dueDate"]
    },
    {
      id: "alert",
      name: "Important Alert",
      type: "alert",
      title: "Urgent Alert",
      description: "Critical information that needs immediate attention",
      icon: AlertTriangle,
      color: "red",
      fields: ["title", "message"]
    },
    {
      id: "achievement",
      name: "Achievement/Award",
      type: "achievement",
      title: "Congratulations!",
      description: "Celebrate achievements, competition results, awards",
      icon: Trophy,
      color: "green",
      fields: ["achievementType", "winner", "position", "prize", "message"]
    },
    {
      id: "academic",
      name: "Academic Notice",
      type: "academic",
      title: "Academic Update",
      description: "Course updates, assignments, academic schedules",
      icon: BookOpen,
      color: "indigo",
      fields: ["course", "assignment", "dueDate", "semester", "message"]
    }
  ];

  const departments = ["All", "Computer Science", "Information Technology", "Electronics", "Mechanical", "Civil", "Other"];
  const years = ["All", "1st Year", "2nd Year", "3rd Year", "4th Year"];

  useEffect(() => {
    loadUsers();
    loadNotificationHistory();
  }, []);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      
      // Try to load real users from ProfileService
      let realUsers: User[] = [];
      try {
        const allProfiles = await ProfileService.getAllProfilesAdmin();
        console.log('Raw profiles from API:', allProfiles); // Debug log
        
        realUsers = allProfiles.map((profile: any) => {
          // Map department properly
          const department = profile.department 
            ? profile.department.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())
            : 'Not specified';
          
          // Map year properly  
          const year = profile.year || profile.academicYear || 'Not specified';
          const formattedYear = year.includes('year') ? year : `${year} Year`;
          
          // Map status properly - check multiple possible status fields
          let status = 'inactive'; // default
          if (profile.status === 'active' || 
              profile.accountStatus === 'active' || 
              profile.isActive === true ||
              profile.active === true) {
            status = 'active';
          }
          
          console.log(`User ${profile.name}: status = ${status}, raw status = ${profile.status}`); // Debug log
          
          return {
            id: profile.uid || profile.id,
            name: profile.name || profile.fullName || profile.displayName || 'Unknown User',
            email: profile.email || 'No email',
            hallTicket: profile.hallTicket || profile.studentId || 'N/A',
            department: department,
            year: formattedYear,
            status: status,
            lastSeen: profile.lastLoginAt ? new Date(profile.lastLoginAt) : 
                     profile.updatedAt ? new Date(profile.updatedAt) :
                     profile.createdAt ? new Date(profile.createdAt) : new Date()
          };
        });
        
        console.log('Mapped users:', realUsers); // Debug log
        
        if (realUsers.length > 0) {
          setUsers(realUsers);
          return;
        }
      } catch (apiError) {
        console.log("API not available, using mock data:", apiError);
      }
      
      // Fallback to enhanced mock data if API fails
      const mockUsers: User[] = [
        { id: "1", name: "Mahesh Chitikeshi", email: "mahesh@sru.edu", hallTicket: "CS21B1001", department: "Computer Science", year: "3rd Year", status: "active", lastSeen: new Date() },
        { id: "2", name: "G Kruthik Roshan", email: "kruthik@sru.edu", hallTicket: "IT21B1002", department: "Information Technology", year: "2nd Year", status: "active", lastSeen: new Date() },
        { id: "3", name: "Johnson Kolluri", email: "johnson@sru.edu", hallTicket: "CS21B1003", department: "Computer Science", year: "4th Year", status: "active", lastSeen: new Date(Date.now() - 3600000) },
        { id: "4", name: "V Abhinav", email: "abhinav@sru.edu", hallTicket: "EC21B1004", department: "Electronics", year: "3rd Year", status: "active", lastSeen: new Date(Date.now() - 7200000) },
        { id: "5", name: "Om Prakash", email: "om@sru.edu", hallTicket: "ME21B1005", department: "Mechanical", year: "2nd Year", status: "active", lastSeen: new Date() },
        { id: "6", name: "Nikhil Nakka", email: "nikhil@sru.edu", hallTicket: "CE21B1006", department: "Civil", year: "4th Year", status: "inactive", lastSeen: new Date(Date.now() - 86400000) },
        { id: "7", name: "Priya Sharma", email: "priya@sru.edu", hallTicket: "CS22B1007", department: "Computer Science", year: "2nd Year", status: "active", lastSeen: new Date(Date.now() - 1800000) },
        { id: "8", name: "Arjun Kumar", email: "arjun@sru.edu", hallTicket: "IT22B1008", department: "Information Technology", year: "1st Year", status: "active", lastSeen: new Date() },
      ];
      setUsers(mockUsers);
    } catch (error) {
      console.error("Error loading users:", error);
      toast.error("Failed to load users");
    } finally {
      setIsLoading(false);
    }
  };

  const loadNotificationHistory = async () => {
    try {
      // Mock data for now - replace with actual API call
      const mockHistory: NotificationHistory[] = [
        {
          id: "1",
          title: "AI Workshop Tomorrow",
          message: "Don't forget about the AI workshop...",
          type: "event",
          recipients: 25,
          sentAt: new Date(Date.now() - 3600000),
          status: "sent",
          readCount: 20,
          clickCount: 15
        },
        {
          id: "2",
          title: "Assignment Deadline",
          message: "Machine Learning assignment due...",
          type: "reminder",
          recipients: 30,
          sentAt: new Date(Date.now() - 86400000),
          status: "sent",
          readCount: 28,
          clickCount: 12
        }
      ];
      setNotificationHistory(mockHistory);
    } catch (error) {
      console.error("Error loading notification history:", error);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.hallTicket.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment === "all" || user.department === filterDepartment;
    const matchesYear = filterYear === "all" || user.year === filterYear;
    
    return matchesSearch && matchesDepartment && matchesYear;
  });

  const handleUserSelect = (userId: string, selected: boolean) => {
    if (selected) {
      setSelectedUsers([...selectedUsers, userId]);
    } else {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    }
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  const handleTemplateSelect = (template: NotificationTemplate) => {
    setNotificationForm({
      ...notificationForm,
      type: template.type,
      title: template.title,
      message: template.description
    });
  };

  const handleSendNotification = async () => {
    if (!notificationForm.title.trim() || !notificationForm.message.trim()) {
      toast.error("Please fill in title and message");
      return;
    }

    if (selectedUsers.length === 0) {
      toast.error("Please select at least one recipient");
      return;
    }

    try {
      setIsLoading(true);
      
      // Mock API call - replace with actual implementation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newNotification: NotificationHistory = {
        id: Date.now().toString(),
        title: notificationForm.title,
        message: notificationForm.message,
        type: notificationForm.type,
        recipients: selectedUsers.length,
        sentAt: new Date(),
        status: "sent",
        readCount: 0,
        clickCount: 0
      };
      
      setNotificationHistory([newNotification, ...notificationHistory]);
      
      // Reset form
      setNotificationForm({
        ...notificationForm,
        title: "",
        message: "",
        eventTitle: "",
        eventLocation: "",
        roomNumber: "",
        building: "",
        registrationLink: "",
        maxParticipants: "",
        eventType: "",
        instructor: "",
        prerequisites: "",
      });
      setSelectedUsers([]);
      
      toast.success(`Notification sent to ${selectedUsers.length} users successfully!`);
      setActiveTab("history");
      
    } catch (error) {
      console.error("Error sending notification:", error);
      toast.error("Failed to send notification");
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'event': return CalendarIcon;
      case 'announcement': return Megaphone;
      case 'reminder': return Clock;
      case 'alert': return AlertTriangle;
      case 'achievement': return Trophy;
      case 'academic': return BookOpen;
      default: return Bell;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'event': return 'blue';
      case 'announcement': return 'purple';
      case 'reminder': return 'orange';
      case 'alert': return 'red';
      case 'achievement': return 'green';
      case 'academic': return 'indigo';
      default: return 'gray';
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">Notification Management</h2>
          <p className="text-muted-foreground text-sm sm:text-base">Send notifications and manage communication with club members</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="text-xs">
            <Download className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Export History</span>
            <span className="sm:hidden">Export</span>
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            <Settings className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Settings</span>
            <span className="sm:hidden">Config</span>
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-4 h-auto">
          <TabsTrigger value="send" className="text-xs sm:text-sm px-2 sm:px-4 py-2">
            <Send className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Send Notification</span>
            <span className="sm:hidden">Send</span>
          </TabsTrigger>
          <TabsTrigger value="recipients" className="text-xs sm:text-sm px-2 sm:px-4 py-2">
            <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Select Recipients</span>
            <span className="sm:hidden">Users</span>
          </TabsTrigger>
          <TabsTrigger value="templates" className="text-xs sm:text-sm px-2 sm:px-4 py-2">
            <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Templates</span>
            <span className="sm:hidden">Temp</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="text-xs sm:text-sm px-2 sm:px-4 py-2">
            <History className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">History & Analytics</span>
            <span className="sm:hidden">History</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="send" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                    <Send className="h-5 w-5" />
                    Compose Notification
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Notification Type</Label>
                      <Select value={notificationForm.type} onValueChange={(value: any) => setNotificationForm({...notificationForm, type: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="event">📅 Event</SelectItem>
                          <SelectItem value="announcement">📢 Announcement</SelectItem>
                          <SelectItem value="reminder">⏰ Reminder</SelectItem>
                          <SelectItem value="alert">🚨 Alert</SelectItem>
                          <SelectItem value="achievement">🏆 Achievement</SelectItem>
                          <SelectItem value="academic">📚 Academic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={notificationForm.priority} onValueChange={(value: any) => setNotificationForm({...notificationForm, priority: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">🟢 Low</SelectItem>
                          <SelectItem value="medium">🟡 Medium</SelectItem>
                          <SelectItem value="high">🟠 High</SelectItem>
                          <SelectItem value="urgent">🔴 Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      value={notificationForm.title}
                      onChange={(e) => setNotificationForm({...notificationForm, title: e.target.value})}
                      placeholder="Enter notification title..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message *</Label>
                    <Textarea
                      id="message"
                      value={notificationForm.message}
                      onChange={(e) => setNotificationForm({...notificationForm, message: e.target.value})}
                      placeholder="Enter your message..."
                      rows={4}
                    />
                  </div>

                  {/* Event Specific Fields */}
                  {notificationForm.type === 'event' && (
                    <div className="space-y-4 p-4 bg-blue-50 rounded-lg border">
                      <h4 className="font-semibold text-blue-900 flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4" />
                        Event Details
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Event Title</Label>
                          <Input
                            value={notificationForm.eventTitle}
                            onChange={(e) => setNotificationForm({...notificationForm, eventTitle: e.target.value})}
                            placeholder="AI/ML Workshop"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Event Type</Label>
                          <Select value={notificationForm.eventType} onValueChange={(value) => setNotificationForm({...notificationForm, eventType: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="workshop">Workshop</SelectItem>
                              <SelectItem value="seminar">Seminar</SelectItem>
                              <SelectItem value="competition">Competition</SelectItem>
                              <SelectItem value="hackathon">Hackathon</SelectItem>
                              <SelectItem value="meetup">Meetup</SelectItem>
                              <SelectItem value="conference">Conference</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Date</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className="w-full justify-start text-left">
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {notificationForm.eventDate ? format(notificationForm.eventDate, "MMM dd, yyyy") : "Select date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={notificationForm.eventDate || undefined}
                                onSelect={(date) => setNotificationForm({...notificationForm, eventDate: date || null})}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="space-y-2">
                          <Label>Time</Label>
                          <Input
                            type="time"
                            value={notificationForm.eventTime}
                            onChange={(e) => setNotificationForm({...notificationForm, eventTime: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Max Participants</Label>
                          <Input
                            type="number"
                            value={notificationForm.maxParticipants}
                            onChange={(e) => setNotificationForm({...notificationForm, maxParticipants: e.target.value})}
                            placeholder="50"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Building</Label>
                          <Input
                            value={notificationForm.building}
                            onChange={(e) => setNotificationForm({...notificationForm, building: e.target.value})}
                            placeholder="Main Block"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Room Number</Label>
                          <Input
                            value={notificationForm.roomNumber}
                            onChange={(e) => setNotificationForm({...notificationForm, roomNumber: e.target.value})}
                            placeholder="Room 201"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Location</Label>
                          <Input
                            value={notificationForm.eventLocation}
                            onChange={(e) => setNotificationForm({...notificationForm, eventLocation: e.target.value})}
                            placeholder="Computer Lab"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Instructor/Speaker</Label>
                          <Input
                            value={notificationForm.instructor}
                            onChange={(e) => setNotificationForm({...notificationForm, instructor: e.target.value})}
                            placeholder="Dr. John Smith"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Registration Link</Label>
                          <Input
                            type="url"
                            value={notificationForm.registrationLink}
                            onChange={(e) => setNotificationForm({...notificationForm, registrationLink: e.target.value})}
                            placeholder="https://forms.google.com/..."
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Registration Deadline</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className="w-full justify-start text-left">
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {notificationForm.registrationDeadline ? format(notificationForm.registrationDeadline, "MMM dd, yyyy") : "Select deadline"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={notificationForm.registrationDeadline || undefined}
                                onSelect={(date) => setNotificationForm({...notificationForm, registrationDeadline: date || null})}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="space-y-2">
                          <Label>Prerequisites</Label>
                          <Input
                            value={notificationForm.prerequisites}
                            onChange={(e) => setNotificationForm({...notificationForm, prerequisites: e.target.value})}
                            placeholder="Basic Python knowledge"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Academic Specific Fields */}
                  {notificationForm.type === 'academic' && (
                    <div className="space-y-4 p-4 bg-indigo-50 rounded-lg border">
                      <h4 className="font-semibold text-indigo-900 flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        Academic Details
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Course</Label>
                          <Input
                            value={notificationForm.course}
                            onChange={(e) => setNotificationForm({...notificationForm, course: e.target.value})}
                            placeholder="Machine Learning"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Assignment/Topic</Label>
                          <Input
                            value={notificationForm.assignment}
                            onChange={(e) => setNotificationForm({...notificationForm, assignment: e.target.value})}
                            placeholder="Neural Networks Project"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Due Date</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className="w-full justify-start text-left">
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {notificationForm.dueDate ? format(notificationForm.dueDate, "MMM dd, yyyy") : "Select due date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={notificationForm.dueDate || undefined}
                                onSelect={(date) => setNotificationForm({...notificationForm, dueDate: date || null})}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="space-y-2">
                          <Label>Semester</Label>
                          <Select value={notificationForm.semester} onValueChange={(value) => setNotificationForm({...notificationForm, semester: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select semester" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="fall2024">Fall 2024</SelectItem>
                              <SelectItem value="spring2025">Spring 2025</SelectItem>
                              <SelectItem value="summer2025">Summer 2025</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Achievement Specific Fields */}
                  {notificationForm.type === 'achievement' && (
                    <div className="space-y-4 p-4 bg-green-50 rounded-lg border">
                      <h4 className="font-semibold text-green-900 flex items-center gap-2">
                        <Trophy className="h-4 w-4" />
                        Achievement Details
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Achievement Type</Label>
                          <Select value={notificationForm.achievementType} onValueChange={(value) => setNotificationForm({...notificationForm, achievementType: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="competition">Competition Win</SelectItem>
                              <SelectItem value="hackathon">Hackathon Victory</SelectItem>
                              <SelectItem value="project">Best Project</SelectItem>
                              <SelectItem value="academic">Academic Excellence</SelectItem>
                              <SelectItem value="leadership">Leadership Award</SelectItem>
                              <SelectItem value="innovation">Innovation Prize</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Winner</Label>
                          <Input
                            value={notificationForm.winner}
                            onChange={(e) => setNotificationForm({...notificationForm, winner: e.target.value})}
                            placeholder="John Doe"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Position</Label>
                          <Select value={notificationForm.position} onValueChange={(value) => setNotificationForm({...notificationForm, position: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select position" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1st">🥇 1st Place</SelectItem>
                              <SelectItem value="2nd">🥈 2nd Place</SelectItem>
                              <SelectItem value="3rd">🥉 3rd Place</SelectItem>
                              <SelectItem value="winner">🏆 Winner</SelectItem>
                              <SelectItem value="runner-up">🎖️ Runner-up</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Prize</Label>
                          <Input
                            value={notificationForm.prize}
                            onChange={(e) => setNotificationForm({...notificationForm, prize: e.target.value})}
                            placeholder="₹10,000 cash prize"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Advanced Options */}
                  <div className="space-y-4 p-4 bg-gray-50 rounded-lg border">
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Delivery Options
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="push"
                          checked={notificationForm.enablePushNotification}
                          onCheckedChange={(checked) => setNotificationForm({...notificationForm, enablePushNotification: checked})}
                        />
                        <Label htmlFor="push" className="flex items-center gap-2">
                          <Smartphone className="h-4 w-4" />
                          Push Notification
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="email"
                          checked={notificationForm.enableEmailNotification}
                          onCheckedChange={(checked) => setNotificationForm({...notificationForm, enableEmailNotification: checked})}
                        />
                        <Label htmlFor="email" className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Email
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="sms"
                          checked={notificationForm.enableSMSNotification}
                          onCheckedChange={(checked) => setNotificationForm({...notificationForm, enableSMSNotification: checked})}
                        />
                        <Label htmlFor="sms" className="flex items-center gap-2">
                          <Smartphone className="h-4 w-4" />
                          SMS
                        </Label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Action Button Text</Label>
                        <Input
                          value={notificationForm.actionButtonText}
                          onChange={(e) => setNotificationForm({...notificationForm, actionButtonText: e.target.value})}
                          placeholder="Register Now"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Action Button URL</Label>
                        <Input
                          type="url"
                          value={notificationForm.actionButtonUrl}
                          onChange={(e) => setNotificationForm({...notificationForm, actionButtonUrl: e.target.value})}
                          placeholder="https://example.com"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Recipients Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">{selectedUsers.length}</div>
                      <div className="text-sm text-muted-foreground">Selected Recipients</div>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Total Users:</span>
                        <span className="font-medium">{users.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Active Users:</span>
                        <span className="font-medium text-green-600">{users.filter(u => u.status === 'active').length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Filtered Users:</span>
                        <span className="font-medium">{filteredUsers.length}</span>
                      </div>
                    </div>

                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => setActiveTab("recipients")}
                    >
                      Select Recipients
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 bg-card border rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-${getTypeColor(notificationForm.type)}-100`}>
                          {(() => {
                            const Icon = getTypeIcon(notificationForm.type);
                            return <Icon className={`h-4 w-4 text-${getTypeColor(notificationForm.type)}-600`} />;
                          })()}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">
                            {notificationForm.title || "Notification Title"}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-1">
                            {notificationForm.message || "Your notification message will appear here..."}
                          </p>
                          {notificationForm.actionButtonText && (
                            <Button size="sm" className="mt-2 h-6 text-xs">
                              {notificationForm.actionButtonText}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground text-center">
                      This is how your notification will appear
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button 
                onClick={handleSendNotification} 
                disabled={isLoading || selectedUsers.length === 0}
                className="w-full"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send to {selectedUsers.length} {selectedUsers.length === 1 ? 'user' : 'users'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="recipients" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                Select Recipients
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Choose who will receive your notification
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search and Filters */}
              <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Search by name, email, or hall ticket..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 text-sm"
                    />
                  </div>
                </div>
                <div className="flex gap-2 sm:gap-3">
                  <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                    <SelectTrigger className="w-full sm:w-48">
                      <Building className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      <SelectItem value="Computer Science">Computer Science</SelectItem>
                      <SelectItem value="Information Technology">Information Technology</SelectItem>
                      <SelectItem value="Electronics">Electronics</SelectItem>
                      <SelectItem value="Mechanical">Mechanical</SelectItem>
                      <SelectItem value="Civil">Civil</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterYear} onValueChange={setFilterYear}>
                    <SelectTrigger className="w-full sm:w-32">
                      <GraduationCap className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Years</SelectItem>
                      <SelectItem value="1st Year">1st Year</SelectItem>
                      <SelectItem value="2nd Year">2nd Year</SelectItem>
                      <SelectItem value="3rd Year">3rd Year</SelectItem>
                      <SelectItem value="4th Year">4th Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Quick Select Options */}
              <div className="flex flex-wrap gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setSelectedUsers(users.filter(u => u.status === 'active').map(u => u.id))}
                  className="text-xs"
                >
                  <UserCheck className="h-3 w-3 mr-1" />
                  All Active ({users.filter(u => u.status === 'active').length})
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setSelectedUsers(users.filter(u => u.department === 'Computer Science').map(u => u.id))}
                  className="text-xs"
                >
                  <Code className="h-3 w-3 mr-1" />
                  CS Students ({users.filter(u => u.department === 'Computer Science').length})
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setSelectedUsers(filteredUsers.map(u => u.id))}
                  className="text-xs"
                >
                  <Filter className="h-3 w-3 mr-1" />
                  Filtered ({filteredUsers.length})
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setSelectedUsers([])}
                  className="text-xs"
                >
                  <X className="h-3 w-3 mr-1" />
                  Clear All
                </Button>
              </div>

              {/* Selection Summary */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="select-all"
                      checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                      onCheckedChange={handleSelectAll}
                    />
                    <Label htmlFor="select-all" className="text-sm font-medium">
                      Select All Visible ({filteredUsers.length})
                    </Label>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <Badge variant="secondary">
                    {selectedUsers.length} of {users.length} selected
                  </Badge>
                  <div className="text-muted-foreground">
                    Showing {filteredUsers.length} users
                  </div>
                </div>
              </div>

              {/* Loading State */}
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-2 text-muted-foreground">Loading users...</span>
                </div>
              ) : (
                <>
                  {/* Mobile Card View */}
                  <div className="block sm:hidden space-y-3">
                    {filteredUsers.map(user => (
                      <Card key={user.id} className="p-4">
                        <div className="flex items-start space-x-3">
                          <Checkbox
                            checked={selectedUsers.includes(user.id)}
                            onCheckedChange={(checked) => handleUserSelect(user.id, checked as boolean)}
                            className="mt-1"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium text-sm truncate">{user.name}</h4>
                              <Badge 
                                variant={user.status === 'active' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {user.status === 'active' ? (
                                  <div className="flex items-center space-x-1">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span>Active</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center space-x-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                                    <span>Inactive</span>
                                  </div>
                                )}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{user.hallTicket}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs text-muted-foreground">{user.department}</span>
                              <span className="text-xs text-muted-foreground">{user.year}</span>
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              Last seen: {(() => {
                                const now = new Date();
                                const timeDiff = now.getTime() - user.lastSeen.getTime();
                                const minutes = Math.floor(timeDiff / 60000);
                                const hours = Math.floor(minutes / 60);
                                const days = Math.floor(hours / 24);
                                
                                if (minutes < 5) return "Just now";
                                if (minutes < 60) return `${minutes}m ago`;
                                if (hours < 24) return `${hours}h ago`;
                                return `${days}d ago`;
                              })()}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>

                  {/* Desktop Table View */}
                  <div className="hidden sm:block border rounded-lg overflow-hidden">
                    <div className="max-h-96 overflow-y-auto">
                      <Table>
                        <TableHeader className="sticky top-0 bg-background">
                          <TableRow>
                            <TableHead className="w-12 px-4"></TableHead>
                            <TableHead className="min-w-48">User</TableHead>
                            <TableHead className="min-w-32">Department</TableHead>
                            <TableHead className="w-24">Year</TableHead>
                            <TableHead className="w-20">Status</TableHead>
                            <TableHead className="w-32">Last Seen</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredUsers.map(user => (
                            <TableRow key={user.id} className="hover:bg-muted/50">
                              <TableCell className="px-4">
                                <Checkbox
                                  checked={selectedUsers.includes(user.id)}
                                  onCheckedChange={(checked) => handleUserSelect(user.id, checked as boolean)}
                                />
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-3">
                                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    <User className="h-4 w-4 text-primary" />
                                  </div>
                                  <div>
                                    <div className="font-medium text-sm">{user.name}</div>
                                    <div className="text-xs text-muted-foreground">{user.hallTicket}</div>
                                    <div className="text-xs text-muted-foreground">{user.email}</div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-2">
                                  <Building className="h-3 w-3 text-muted-foreground" />
                                  <span className="text-sm">{user.department}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center space-x-2">
                                  <GraduationCap className="h-3 w-3 text-muted-foreground" />
                                  <span className="text-sm">{user.year}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge 
                                  variant={user.status === 'active' ? 'default' : 'secondary'}
                                  className="text-xs"
                                >
                                  {user.status === 'active' ? (
                                    <div className="flex items-center space-x-1">
                                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                      <span>Active</span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center space-x-1">
                                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                                      <span>Inactive</span>
                                    </div>
                                  )}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="text-xs text-muted-foreground">
                                  {(() => {
                                    const now = new Date();
                                    const timeDiff = now.getTime() - user.lastSeen.getTime();
                                    const minutes = Math.floor(timeDiff / 60000);
                                    const hours = Math.floor(minutes / 60);
                                    const days = Math.floor(hours / 24);
                                    
                                    if (minutes < 5) return "Just now";
                                    if (minutes < 60) return `${minutes}m ago`;
                                    if (hours < 24) return `${hours}h ago`;
                                    return `${days}d ago`;
                                  })()}
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </>
              )}

              {/* No Results */}
              {!isLoading && filteredUsers.length === 0 && (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No users found</h3>
                  <p className="text-muted-foreground">
                    Try adjusting your search or filter criteria
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setActiveTab("send")}
                  disabled={selectedUsers.length === 0}
                  className="flex-1 sm:flex-none"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Continue to Compose ({selectedUsers.length})
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => {
                    setSearchTerm("");
                    setFilterDepartment("all");
                    setFilterYear("all");
                    setSelectedUsers([]);
                  }}
                  className="flex-1 sm:flex-none"
                >
                  <X className="h-4 w-4 mr-2" />
                  Reset Filters
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map(template => {
              const Icon = template.icon;
              return (
                <Card 
                  key={template.id} 
                  className={`hover:shadow-lg transition-all cursor-pointer border-${template.color}-200 hover:border-${template.color}-300`}
                  onClick={() => handleTemplateSelect(template)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-${template.color}-100 flex items-center justify-center`}>
                        <Icon className={`h-6 w-6 text-${template.color}-600`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-2">{template.name}</h3>
                        <p className="text-sm text-muted-foreground mb-3">{template.description}</p>
                        <Badge variant="outline" className={`text-${template.color}-700 border-${template.color}-300`}>
                          {template.type}
                        </Badge>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-4">
                      Use Template
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Notification History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {notificationHistory.map(notification => {
                  const Icon = getTypeIcon(notification.type);
                  const color = getTypeColor(notification.type);
                  
                  return (
                    <div key={notification.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-start gap-4 flex-1">
                        <div className={`w-10 h-10 rounded-lg bg-${color}-100 flex items-center justify-center`}>
                          <Icon className={`h-5 w-5 text-${color}-600`} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{notification.title}</h4>
                          <p className="text-sm text-muted-foreground">{notification.message}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span>Sent to {notification.recipients} users</span>
                            <span>•</span>
                            <span>{notification.readCount} read</span>
                            <span>•</span>
                            <span>{notification.clickCount} clicked</span>
                            <span>•</span>
                            <span>{format(notification.sentAt, "MMM dd, yyyy 'at' h:mm a")}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={notification.status === 'sent' ? 'default' : notification.status === 'pending' ? 'secondary' : 'destructive'}
                        >
                          {notification.status}
                        </Badge>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
