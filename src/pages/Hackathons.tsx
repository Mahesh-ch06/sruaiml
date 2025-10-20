import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  Calendar, 
  Clock, 
  Users, 
  Code, 
  Award, 
  ArrowLeft,
  ExternalLink,
  MapPin
} from "lucide-react";

const HackathonsPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.history.back()}
                className="flex items-center space-x-2 hover:bg-blue-50"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                  <Trophy className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    AI Hackathons
                  </h1>
                  <p className="text-xs text-gray-500">SRU AI-ML Club Events</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            AI & ML Hackathons
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Join our exciting hackathons and coding challenges to showcase your AI/ML skills, 
            learn from peers, and compete for amazing prizes!
          </p>
        </div>

        {/* Upcoming Hackathon */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Calendar className="h-6 w-6 text-blue-600" />
            Upcoming Hackathon
          </h3>
          
          <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-600 to-purple-700 text-white overflow-hidden">
            <CardContent className="p-8">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between space-y-6 lg:space-y-0">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-4">
                    <Badge className="bg-yellow-500 text-yellow-900 hover:bg-yellow-400">
                      Featured Event
                    </Badge>
                    <Badge className="bg-white/20 text-white hover:bg-white/30">
                      24 Hours
                    </Badge>
                  </div>
                  <h4 className="text-3xl font-bold mb-4">24-Hour AI Hackathon 2025</h4>
                  <p className="text-blue-100 mb-6 text-lg leading-relaxed">
                    Join us for an intense 24-hour coding marathon where teams collaborate to solve 
                    real-world problems using cutting-edge AI and Machine Learning technologies. 
                    Expert mentors will guide you throughout the journey!
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-blue-300" />
                      <div>
                        <p className="font-semibold">Date</p>
                        <p className="text-blue-200">November 15-16, 2025</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-blue-300" />
                      <div>
                        <p className="font-semibold">Duration</p>
                        <p className="text-blue-200">24 Hours Non-stop</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-blue-300" />
                      <div>
                        <p className="font-semibold">Venue</p>
                        <p className="text-blue-200">SR University Campus</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-blue-300" />
                      <div>
                        <p className="font-semibold">Team Size</p>
                        <p className="text-blue-200">2-4 Members</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="text-center lg:text-right">
                  <div className="mb-6">
                    <div className="text-4xl font-bold mb-2">₹50,000</div>
                    <p className="text-blue-200">Total Prize Pool</p>
                  </div>
                  <div className="space-y-3">
                    <Button className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-8 py-3">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Register Now
                    </Button>
                    <p className="text-sm text-blue-200">Registration opens soon!</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Past Hackathons */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Trophy className="h-6 w-6 text-purple-600" />
            Past Events & Success Stories
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5 text-blue-600" />
                  AI Innovation Challenge 2024
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  A 48-hour hackathon focused on developing innovative AI solutions for 
                  healthcare, education, and sustainability.
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Participants:</span>
                    <span className="font-semibold">120+ Students</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Teams:</span>
                    <span className="font-semibold">30 Teams</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Prize Pool:</span>
                    <span className="font-semibold">₹75,000</span>
                  </div>
                </div>
                <Button variant="outline" className="w-full mt-4">
                  View Results
                </Button>
              </CardContent>
            </Card>

            <Card className="shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-green-600" />
                  ML Coding Sprint 2024
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  A fast-paced 12-hour coding competition focused on machine learning 
                  algorithms and data science challenges.
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Participants:</span>
                    <span className="font-semibold">80+ Students</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Individual Event:</span>
                    <span className="font-semibold">Solo Competition</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Prize Pool:</span>
                    <span className="font-semibold">₹25,000</span>
                  </div>
                </div>
                <Button variant="outline" className="w-full mt-4">
                  View Gallery
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to Code & Compete?
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Stay updated with our latest hackathons and coding competitions. 
            Join our community to never miss an opportunity to showcase your skills!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-blue-600 hover:bg-blue-700">
              Join AIML Club
            </Button>
            <Button variant="outline">
              Follow Updates
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HackathonsPage;