import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, User, Minimize2, Maximize2, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
}

interface AIChatbotProps {
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
  onClose?: () => void;
}

const predefinedResponses: { [key: string]: string[] } = {
  'hello': [
    "Hello! I'm the SRU AIML Club AI assistant. How can I help you with AIML club activities today?",
    "Hi there! Welcome to SRU AIML Club. I can help with club events, projects, and information.",
    "Hey! I'm here to assist with SRU AIML Club related queries. What would you like to know?"
  ],
  'aiml': [
    "SRU AIML Club focuses on Artificial Intelligence and Machine Learning. We recently organized the AI & Fun Fiesta – Kahoot Challenge 2025 on Sep 2nd, and regularly conduct workshops, hackathons, and research sessions.",
    "Our AIML Club just completed the successful AI & Fun Fiesta – Kahoot Challenge 2025! We're dedicated to advancing AI/ML knowledge through hands-on projects, interactive events, and community building.",
    "The AIML Club conducts exciting events like our recent AI & Fun Fiesta – Kahoot Challenge 2025, plus regular sessions on Python, TensorFlow, PyTorch, data science, and cutting-edge AI research."
  ],
  'events': [
    "🎉 Recent: AI & Fun Fiesta – Kahoot Challenge 2025 (Sep 2nd) was a success! 📅 Upcoming ODD Semester 2025: Aug-Orientation & Python Bootcamp, Sep-Quiz & AI Tools Workshop, Oct-Certification Guidance & Web Dev Workshop, Nov-AI Hackathon & Project Showcase!",
    "AIML Club Events Schedule 2025: ✅ Completed Kahoot Challenge (Sep 2). 🔜 Coming up: Python Bootcamp (Aug), AI Tools Workshop (Sep), Expert Talk (Oct), 24-Hour AI Hackathon (Nov), and Student Project Expo (Nov)!",
    "Our exciting events lineup: Recent Kahoot Challenge success, plus upcoming Python training, AI/ML workshops, certification guidance, expert talks, hackathons, and project showcases throughout the semester!"
  ],
  'projects': [
    "AIML Club members work on exciting projects like: Computer Vision applications, NLP chatbots, Predictive analytics, Deep learning models, and research implementations.",
    "Current club projects include: Image recognition systems, Sentiment analysis tools, Recommendation engines, Time series forecasting, and AI ethics research."
  ],
  'chair': [
    "Our AIML Club Chair/President is Mahesh Chitikeshi, a passionate web developer and AI enthusiast. He leads the club with innovative ideas and technical expertise.",
    "Mahesh Chitikeshi serves as our Club Chair/President. He's an experienced web developer who has built this amazing platform for our club. Connect with him on LinkedIn!",
    "The club is led by Mahesh Chitikeshi (Chair/President), who is also the web developer behind this platform. His LinkedIn: https://www.linkedin.com/in/mahesh-chitikeshi-b7a0982b9/"
  ],
  'president': [
    "Our Club President is Mahesh Chitikeshi, a skilled web developer and AI researcher. He guides the club's technical direction and organizes innovative events.",
    "Mahesh Chitikeshi is our Club President and the mastermind behind this web platform. His expertise in web development and AI makes him an excellent leader.",
    "President Mahesh Chitikeshi combines web development skills with AI knowledge to lead our club effectively. Reach out to him: https://www.linkedin.com/in/mahesh-chitikeshi-b7a0982b9/"
  ],
  'mahesh': [
    "Mahesh Chitikeshi is our Club Chair/President and the web developer who created this amazing platform. He's passionate about AI/ML and full-stack development.",
    "Mahesh Chitikeshi leads our AIML Club as Chair/President. He's the talented web developer behind this website and a dedicated AI enthusiast. LinkedIn: https://www.linkedin.com/in/mahesh-chitikeshi-b7a0982b9/",
    "Our leader Mahesh Chitikeshi combines his web development expertise with AI knowledge to guide the club. He built this platform from scratch!"
  ],
  'developer': [
    "The web developer of this platform is Mahesh Chitikeshi, our Club Chair/President. He created this comprehensive system for our AIML Club community.",
    "This website was developed by Mahesh Chitikeshi, who also serves as our Club Chair/President. His technical skills in web development are exceptional!",
    "Mahesh Chitikeshi, our Club Chair/President, is the web developer behind this platform. Connect with him: https://www.linkedin.com/in/mahesh-chitikeshi-b7a0982b9/"
  ],
  'website': [
    "This website (www.sruaiml.club) was developed by Mahesh Chitikeshi, our Club Chair/President. It serves as the central hub for all AIML Club activities.",
    "Our club website was built by Mahesh Chitikeshi, showcasing his web development skills and dedication to the club. Visit www.sruaiml.club for more!",
    "The platform you're using was created by our Chair/President Mahesh Chitikeshi. It includes features like events, leaderboards, rewards, and this AI assistant!"
  ],
  'join': [
    "To join SRU AIML Club, simply register on our website (www.sruaiml.club), attend our weekly meetings, and participate in our AI/ML workshops and projects.",
    "Join us by signing up on our platform! We welcome all students interested in AI/ML, regardless of experience level. Our community is supportive and collaborative.",
    "Joining is easy! Register on www.sruaiml.club, follow our events calendar, and start participating in workshops and projects. Everyone is welcome!"
  ],
  'help': [
    "I can help you with: AIML Club events, Projects, Meeting schedules, How to join, About our Chair/President Mahesh Chitikeshi, and club activities.",
    "I'm here to assist with AIML Club related queries: Events, Projects, Leadership info, Registration, and club activities. What interests you?"
  ],
  'contact': [
    "Contact our Club Chair/President Mahesh Chitikeshi via LinkedIn: https://www.linkedin.com/in/mahesh-chitikeshi-b7a0982b9/ or email: aiml.club@sru.edu.in",
    "Reach out to our leadership team through our website www.sruaiml.club or connect with President Mahesh Chitikeshi on LinkedIn for any queries.",
    "For club inquiries, contact President Mahesh Chitikeshi (LinkedIn: https://www.linkedin.com/in/mahesh-chitikeshi-b7a0982b9/) or email us at aiml.club@sru.edu.in"
  ],
  'kahoot': [
    "The AI & Fun Fiesta – Kahoot Challenge 2025 was held on September 2nd, 2025! It was an interactive quiz combining AI, technology, logic, and pop culture for an engaging learning experience.",
    "Our recent Kahoot Challenge was amazing! Guided by Prof.(Dr) Sheshikala Martha, Rupesh Mishra PhD (Spain), and Dr. Johnson Kolluri. Check our LinkedIn post: https://www.linkedin.com/posts/sr-university_sru-sruniversity-sruevents-activity-7369240545958756357--rLA",
    "AI & Fun Fiesta – Kahoot Challenge 2025 (Sep 2) was a huge success! An interactive quiz event that made learning fun. See photos and updates on our LinkedIn!"
  ],
  'latest': [
    "Our latest event was the AI & Fun Fiesta – Kahoot Challenge 2025 on September 2nd! It combined AI, technology, logic, and pop culture in an interactive quiz format.",
    "The most recent AIML Club event was the successful AI & Fun Fiesta – Kahoot Challenge 2025, guided by distinguished faculty members. Check our LinkedIn for event highlights!",
    "Just completed: AI & Fun Fiesta – Kahoot Challenge 2025 (Sep 2, 2025)! An engaging learning experience with AI and tech quiz. LinkedIn post: https://www.linkedin.com/posts/sr-university_sru-sruniversity-sruevents-activity-7369240545958756357--rLA"
  ],
  'upcoming': [
    "🗓️ Upcoming AIML Club Events (ODD Semester 2025): Aug-Club Orientation & Python Bootcamp, Sep-Python Quiz & AI Tools Workshop, Oct-Certification Guidance & Web Dev Workshop, Nov-AI Hackathon (24hrs) & Project Showcase!",
    "Exciting events ahead! Python Bootcamp (beginner-to-advanced), AI Tools Workshop (ChatGPT, Copilot, Gemini), Expert Talk by industry professionals, 24-Hour AI Hackathon, and Student Project Expo coming soon!",
    "Our semester plan: Club orientation, Python training series, AI/ML certification guidance, web development workshop, expert talks on career opportunities, hackathon challenges, and project showcase events!"
  ],
  'python': [
    "🐍 Python Events: Python Bootcamp (Aug 2025) - beginner-to-advanced training series to strengthen coding and problem-solving skills, plus Python Basics Quiz (Sep 2025) to test your knowledge!",
    "Python learning path: Comprehensive bootcamp covering basics to advanced concepts, followed by a fun quiz to test your Python skills. Perfect for strengthening your programming foundation!",
    "Join our Python Bootcamp in August 2025! It's a complete training series designed to build strong coding and problem-solving skills, from beginner to advanced level."
  ],
  'workshop': [
    "🛠️ Workshops planned: AI Tools Workshop (Sep 2025) - hands-on with ChatGPT, Copilot, Gemini & practical use cases, plus Web Development Workshop (Oct 2025) - build projects with HTML, CSS, JS, APIs!",
    "Two major workshops coming: 1) AI Tools Workshop - practical experience with modern AI tools and their applications, 2) Web Development Workshop - hands-on project building with core web technologies!",
    "Workshop series: AI Tools training covering ChatGPT, GitHub Copilot, Google Gemini with real-world use cases, and Web Development workshop for building projects with HTML, CSS, JavaScript, and APIs."
  ],
  'hackathon': [
    "🏆 AI Hackathon (November 2025) - 24-Hour Challenge! Teams will solve real-world problems using AI/ML with mentor guidance. It's going to be an intense and exciting coding marathon!",
    "Get ready for our flagship event: 24-Hour AI Hackathon in November! Teams collaborate to solve real-world problems using AI/ML technologies with expert mentor support.",
    "November 2025: AI Hackathon - A 24-hour challenge where teams tackle real-world problems using artificial intelligence and machine learning, with experienced mentors providing guidance throughout!"
  ],
  'certification': [
    "📜 Certification Guidance (Sep 2025): Orientation on AI/ML certifications including AWS AI, Microsoft AI, and other industry-recognized credentials to boost your career prospects!",
    "We'll guide you through AI/ML certification paths! Learn about AWS AI certifications, Microsoft AI credentials, and other valuable industry certifications that enhance your professional profile.",
    "Certification session coming in September: Get insights on AI/ML certifications from major cloud providers like AWS and Microsoft, plus guidance on choosing the right certification path for your career."
  ],
  'default': [
    "I'm focused on AIML Club related queries! Ask me about our events, projects, how to join, or about our Chair/President Mahesh Chitikeshi.",
    "I specialize in SRU AIML Club information. Try asking about our activities, leadership, projects, or how to get involved!",
    "I'm here to help with AIML Club queries. Ask about our events, Chair/President Mahesh Chitikeshi, projects, or club activities!"
  ]
};

const getRandomResponse = (responses: string[]): string => {
  return responses[Math.floor(Math.random() * responses.length)];
};

const generateAIResponse = (userMessage: string): string => {
  const lowerMessage = userMessage.toLowerCase();
  
  // Greetings
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return getRandomResponse(predefinedResponses.hello);
  }
  
  // Leadership queries (check these FIRST before other keywords)
  else if (lowerMessage.includes('chair') || lowerMessage.includes('chairman') || lowerMessage.includes('who chair') || lowerMessage.includes('club chair')) {
    return getRandomResponse(predefinedResponses.chair);
  } else if (lowerMessage.includes('president') || lowerMessage.includes('who president') || lowerMessage.includes('club president')) {
    return getRandomResponse(predefinedResponses.president);
  } else if (lowerMessage.includes('mahesh') || lowerMessage.includes('chitikeshi') || lowerMessage.includes('who mahesh')) {
    return getRandomResponse(predefinedResponses.mahesh);
  }
  
  // Technical queries
  else if (lowerMessage.includes('developer') || lowerMessage.includes('web dev') || lowerMessage.includes('who made') || lowerMessage.includes('who built') || lowerMessage.includes('who created')) {
    return getRandomResponse(predefinedResponses.developer);
  } else if (lowerMessage.includes('website') || lowerMessage.includes('platform') || lowerMessage.includes('site')) {
    return getRandomResponse(predefinedResponses.website);
  }
  
  // AIML Club specific queries (moved after leadership to avoid conflicts)
  else if (lowerMessage.includes('aiml club') || lowerMessage.includes('about aiml') || lowerMessage.includes('machine learning club') || lowerMessage.includes('artificial intelligence club')) {
    return getRandomResponse(predefinedResponses.aiml);
  }
  
  // Club activities
  else if (lowerMessage.includes('event') || lowerMessage.includes('schedule') || lowerMessage.includes('calendar')) {
    return getRandomResponse(predefinedResponses.events);
  } else if (lowerMessage.includes('upcoming') || lowerMessage.includes('future') || lowerMessage.includes('planned') || lowerMessage.includes('semester')) {
    return getRandomResponse(predefinedResponses.upcoming);
  } else if (lowerMessage.includes('python') || lowerMessage.includes('bootcamp') || lowerMessage.includes('coding')) {
    return getRandomResponse(predefinedResponses.python);
  } else if (lowerMessage.includes('workshop') || lowerMessage.includes('training') || lowerMessage.includes('hands-on')) {
    return getRandomResponse(predefinedResponses.workshop);
  } else if (lowerMessage.includes('hackathon') || lowerMessage.includes('competition') || lowerMessage.includes('24-hour') || lowerMessage.includes('challenge')) {
    return getRandomResponse(predefinedResponses.hackathon);
  } else if (lowerMessage.includes('certification') || lowerMessage.includes('aws') || lowerMessage.includes('microsoft') || lowerMessage.includes('credential')) {
    return getRandomResponse(predefinedResponses.certification);
  } else if (lowerMessage.includes('kahoot') || lowerMessage.includes('fun fiesta') || lowerMessage.includes('quiz')) {
    return getRandomResponse(predefinedResponses.kahoot);
  } else if (lowerMessage.includes('latest') || lowerMessage.includes('recent') || lowerMessage.includes('last event') || lowerMessage.includes('september 2')) {
    return getRandomResponse(predefinedResponses.latest);
  } else if (lowerMessage.includes('project') || lowerMessage.includes('research') || lowerMessage.includes('collaboration') || lowerMessage.includes('showcase')) {
    return getRandomResponse(predefinedResponses.projects);
  } else if (lowerMessage.includes('join') || lowerMessage.includes('member') || lowerMessage.includes('register') || lowerMessage.includes('signup')) {
    return getRandomResponse(predefinedResponses.join);
  }
  
  // Contact and support
  else if (lowerMessage.includes('contact') || lowerMessage.includes('reach') || lowerMessage.includes('email') || lowerMessage.includes('linkedin')) {
    return getRandomResponse(predefinedResponses.contact);
  } else if (lowerMessage.includes('help') || lowerMessage.includes('assist') || lowerMessage.includes('support')) {
    return getRandomResponse(predefinedResponses.help);
  }
  
  // General AI/ML queries (moved to end to avoid conflicts)
  else if (lowerMessage.includes('ai') || lowerMessage.includes('artificial intelligence') || lowerMessage.includes('machine learning') || lowerMessage.includes('aiml')) {
    return getRandomResponse(predefinedResponses.aiml);
  }
  
  // Default response for non-AIML related queries
  else {
    return getRandomResponse(predefinedResponses.default);
  }
};

export const AIChatbot: React.FC<AIChatbotProps> = ({
  isMinimized = false,
  onToggleMinimize,
  onClose
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: "Hello! I'm the SRU AIML Club AI assistant. 🎉 We just completed our successful Kahoot Challenge! Ask me about our exciting ODD Semester 2025 events: Python Bootcamp, AI Tools Workshop, 24-Hour Hackathon, Expert Talks, and more!",
      role: 'assistant',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage.trim(),
      role: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI thinking time
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: generateAIResponse(userMessage.content),
        role: 'assistant',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 2000); // 1-3 seconds delay
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickActions = [
    "Show me upcoming events",
    "Tell me about Python Bootcamp",
    "What's the AI Hackathon about?",
    "Who is the Club Chair/President?"
  ];

  const handleQuickAction = (action: string) => {
    setInputMessage(action);
    inputRef.current?.focus();
  };

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={onToggleMinimize}
          className="h-12 w-12 rounded-full bg-primary hover:bg-primary/90 shadow-lg"
          size="icon"
        >
          <Bot className="h-6 w-6" />
        </Button>
      </div>
    );
  }

  // Check if this is being used as a floating component or a page component
  const isFloating = onToggleMinimize || onClose;

  if (isFloating) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bot className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">AIML Club AI Assistant</CardTitle>
            </div>
            <div className="flex items-center space-x-1">
              <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                Online
              </Badge>
              {onToggleMinimize && (
                <Button variant="ghost" size="icon" onClick={onToggleMinimize} className="h-8 w-8">
                  <Minimize2 className="h-4 w-4" />
                </Button>
              )}
              {onClose && (
                <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0 flex flex-col h-96 overflow-hidden">
          <ScrollArea className="flex-1 px-3 overflow-y-auto overflow-x-hidden" ref={scrollAreaRef}>
            <div className="space-y-3 pb-4 pt-4 w-full">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-2 w-full ${
                    message.role === 'user' ? 'flex-row-reverse' : ''
                  }`}
                >
                  <Avatar className="h-7 w-7 flex-shrink-0 mt-1">
                    <AvatarFallback className={
                      message.role === 'user' 
                        ? 'bg-primary text-primary-foreground text-xs' 
                        : 'bg-secondary text-xs'
                    }>
                      {message.role === 'user' ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`flex flex-col min-w-0 ${
                    message.role === 'user' 
                      ? 'items-end max-w-[calc(100%-2.5rem)]' 
                      : 'items-start max-w-[calc(100%-2.5rem)]'
                  }`}>
                    <div
                      className={`
                        ${message.role === 'user' ? 'user-message' : 'bot-message'}
                        rounded-xl px-3 py-2 text-xs leading-relaxed w-full
                        ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-foreground border border-border'
                        }
                      `}
                      style={{
                        overflowWrap: 'break-word',
                        whiteSpace: 'pre-wrap',
                        maxWidth: '100%',
                        boxSizing: 'border-box'
                      }}
                    >
                      {message.content}
                    </div>
                    <span className={`text-xs text-muted-foreground mt-1 px-1 ${
                      message.role === 'user' ? 'text-right' : 'text-left'
                    }`}>
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex items-start gap-2 w-full">
                  <Avatar className="h-7 w-7 flex-shrink-0 mt-1">
                    <AvatarFallback className="bg-secondary text-xs">
                      <Bot className="h-3 w-3" />
                    </AvatarFallback>
                  </Avatar>
                  <div 
                    className="bot-message bg-muted rounded-xl px-3 py-2 border border-border text-xs max-w-[calc(100%-2.5rem)] w-full"
                    style={{overflowWrap: 'break-word', boxSizing: 'border-box'}}
                  >
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span className="text-muted-foreground">AI is typing...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {messages.length === 1 && (
            <div className="px-4">
              <div className="grid grid-cols-1 gap-2 mb-4">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickAction(action)}
                    className="text-xs h-8 justify-start"
                  >
                    {action}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="px-4 pb-4">
            <div className="flex space-x-2">
              <Input
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me about AIML Club..."
                className="flex-1"
                disabled={isTyping}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                size="icon"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Bot className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-3xl font-bold">AIML Club AI Assistant</h2>
            <p className="text-muted-foreground">Your smart AIML club companion</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">
            Online
          </Badge>
          {onToggleMinimize && (
            <Button variant="ghost" size="icon" onClick={onToggleMinimize}>
              <Minimize2 className="h-4 w-4" />
            </Button>
          )}
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <Card className="h-[600px] flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center space-x-2">
            <Bot className="h-5 w-5 text-primary" />
            <span>AIML Club AI Assistant</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col space-y-4 p-0 overflow-hidden">
          <ScrollArea className="flex-1 px-3 overflow-y-auto overflow-x-hidden" ref={scrollAreaRef}>
            <div className="space-y-3 pb-4 pt-4 w-full">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-2 w-full ${
                    message.role === 'user' ? 'flex-row-reverse' : ''
                  }`}
                >
                  <Avatar className="h-7 w-7 flex-shrink-0 mt-1">
                    <AvatarFallback className={
                      message.role === 'user' 
                        ? 'bg-primary text-primary-foreground text-xs' 
                        : 'bg-secondary text-xs'
                    }>
                      {message.role === 'user' ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`flex flex-col min-w-0 ${
                    message.role === 'user' 
                      ? 'items-end max-w-[calc(100%-2.5rem)]' 
                      : 'items-start max-w-[calc(100%-2.5rem)]'
                  }`}>
                    <div
                      className={`
                        ${message.role === 'user' ? 'user-message' : 'bot-message'}
                        rounded-xl px-3 py-2 text-sm leading-relaxed w-full
                        ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-foreground border border-border'
                        }
                      `}
                      style={{
                        overflowWrap: 'break-word',
                        whiteSpace: 'pre-wrap',
                        maxWidth: '100%',
                        boxSizing: 'border-box'
                      }}
                    >
                      {message.content}
                    </div>
                    <span className={`text-xs text-muted-foreground mt-1 px-1 ${
                      message.role === 'user' ? 'text-right' : 'text-left'
                    }`}>
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex items-start gap-2 w-full">
                  <Avatar className="h-7 w-7 flex-shrink-0 mt-1">
                    <AvatarFallback className="bg-secondary text-xs">
                      <Bot className="h-3 w-3" />
                    </AvatarFallback>
                  </Avatar>
                  <div 
                    className="bot-message bg-muted rounded-xl px-3 py-2 border border-border text-sm max-w-[calc(100%-2.5rem)] w-full"
                    style={{overflowWrap: 'break-word', boxSizing: 'border-box'}}
                  >
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span className="text-muted-foreground">AI is typing...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {messages.length === 1 && (
            <div className="px-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickAction(action)}
                    className="text-xs h-8 justify-start"
                  >
                    {action}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="px-4 pb-4">
            <div className="flex space-x-2">
              <Input
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me about AIML Club activities..."
                className="flex-1"
                disabled={isTyping}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                size="icon"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIChatbot;
