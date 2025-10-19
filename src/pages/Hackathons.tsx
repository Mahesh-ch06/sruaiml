import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Trophy, Calendar, Users, MapPin, Globe, Clock, Award,
  Code, Lightbulb, Target, Zap, ExternalLink, Download,
  Filter, Search, Star, Rocket, CheckCircle, AlertCircle,
  Mail, Phone, Link as LinkIcon, TrendingUp, Brain
} from "lucide-react";
import type { Hackathon, ProblemStatement, HackathonFilters } from "@/types/hackathon";

export const HackathonsPage: React.FC = () => {
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHackathon, setSelectedHackathon] = useState<Hackathon | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<HackathonFilters>({
    status: 'all',
    mode: 'all',
    difficulty: 'all'
  });

  useEffect(() => {
    fetchHackathons();
  }, []);

  const fetchHackathons = async () => {
    setLoading(true);
    try {
      // Hack with Stack - Main Hackathon
      const mockHackathons: Hackathon[] = [
        {
          id: '1',
          title: 'Hack with Stack',
          description: 'Build innovative solutions across multiple tracks! Choose your domain and compete for amazing prizes and activity points.',
          theme: 'Multi-Track Innovation Challenge',
          startDate: '2025-10-16T09:00:00Z',
          endDate: '2025-10-18T18:00:00Z',
          registrationDeadline: '2025-11-16T23:59:59Z',
          status: 'upcoming',
          mode: 'hybrid',
          venue: 'SRU Campus',
          maxTeamSize: 5,
          minTeamSize: 2,
          prizePool: '$100',
          prizes: [
            { position: 'Ethereum Track Winner', prize: '$100 - Select this track if you\'re building on Ethereum to be eligible for the prizes!' },
            { position: 'All Participants', prize: 'Activity Points + Certificate - Get up to 1000 activity points for participation!' }
          ],
          problemStatements: [],
          rules: [
            'Choose from AI/ML, Web Development, Mobile App, or Blockchain tracks',
            'Problem statements will be announced soon',
            'Teams must have 2-5 members',
            'All participants receive certificates',
            'Get up to 1000 activity points for participation',
            'Ethereum track participants are eligible for $100 prize',
            'All code must be original and developed during the hackathon',
            'Final presentation is mandatory for all teams'
          ],
          contactEmail: 'chitikeshimahesh6@gmail.com',
          contactPhone: '7013295712',
          registrationLink: 'https://hack-with-stack.devfolio.co/application',
          submissionLink: '',
          createdBy: 'admin',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          registeredTeams: 0
        }
      ];
      setHackathons(mockHackathons);
    } catch (error) {
      console.error('Error fetching hackathons:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'AI/ML': return <Brain className="h-4 w-4" />;
      case 'Web Development': return <Code className="h-4 w-4" />;
      case 'Data Science': return <TrendingUp className="h-4 w-4" />;
      default: return <Lightbulb className="h-4 w-4" />;
    }
  };

  const filteredHackathons = hackathons.filter(h => {
    const matchesSearch = h.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         h.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filters.status === 'all' || h.status === filters.status;
    const matchesMode = filters.mode === 'all' || h.mode === filters.mode;
    return matchesSearch && matchesStatus && matchesMode;
  });

  if (selectedHackathon) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Enhanced Hero Banner Section */}
        <div className="relative h-[500px] bg-gradient-to-r from-gray-900 via-blue-900 to-gray-900 overflow-hidden">
          {/* Animated Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnptMCAzNmMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnoiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9nPjwvc3ZnPg==')] animate-pulse"></div>
          </div>
          
          <img 
            src="/images/hack-with-stack-banner.png" 
            alt="Hack with Stack" 
            className="absolute inset-0 w-full h-full object-cover opacity-70 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/70 to-transparent" />
          
          {/* Back Button */}
          <div className="absolute top-6 left-6 z-10">
            <Button 
              variant="secondary" 
              onClick={() => setSelectedHackathon(null)}
              className="bg-white/95 hover:bg-white shadow-2xl backdrop-blur-sm border-2 border-white/20 transition-all duration-300 hover:scale-105"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to All Hackathons
            </Button>
          </div>

          {/* Enhanced Hero Content */}
          <div className="absolute bottom-0 left-0 right-0 p-12 text-white">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center gap-3 mb-6 animate-fadeIn">
                <Badge className="bg-blue-600/90 hover:bg-blue-700 text-white text-sm px-4 py-2 backdrop-blur-sm border border-blue-400/30 shadow-lg">
                  <Clock className="h-4 w-4 mr-2" />
                  {selectedHackathon.status.toUpperCase()}
                </Badge>
                <Badge variant="outline" className="bg-white/10 text-white border-white/40 backdrop-blur-sm px-4 py-2 shadow-lg hover:bg-white/20 transition-all">
                  <MapPin className="h-4 w-4 mr-2" />
                  {selectedHackathon.mode}
                </Badge>
                <Badge variant="outline" className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-200 border-yellow-400/40 backdrop-blur-sm px-4 py-2 shadow-lg">
                  <Award className="h-4 w-4 mr-2" />
                  {selectedHackathon.prizePool} Prize Pool
                </Badge>
              </div>
              <h1 className="text-6xl font-extrabold mb-6 drop-shadow-2xl bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent animate-fadeIn">
                {selectedHackathon.title}
              </h1>
              <p className="text-2xl text-gray-100 max-w-4xl mb-8 leading-relaxed drop-shadow-lg animate-fadeIn">
                {selectedHackathon.description}
              </p>
              {selectedHackathon.theme && (
                <div className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-600/30 to-purple-600/30 backdrop-blur-md px-6 py-3 rounded-full border-2 border-white/20 shadow-2xl hover:scale-105 transition-transform duration-300">
                  <Target className="h-5 w-5 text-blue-300" />
                  <span className="text-base font-semibold text-white">{selectedHackathon.theme}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content with enhanced design */}
        <div className="max-w-7xl mx-auto px-6 -mt-24 relative z-10 pb-16">
          {/* Enhanced Quick Stats Cards with animations */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
            <Card className="border-0 shadow-2xl bg-white hover:shadow-3xl transition-all duration-300 hover:-translate-y-2 group">
              <CardContent className="p-8">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl group-hover:scale-110 transition-transform duration-300 shadow-md">
                    <Calendar className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 font-medium uppercase tracking-wide">Start Date</div>
                    <div className="font-bold text-xl text-gray-900 mt-1">{new Date(selectedHackathon.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-2xl bg-white hover:shadow-3xl transition-all duration-300 hover:-translate-y-2 group">
              <CardContent className="p-8">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl group-hover:scale-110 transition-transform duration-300 shadow-md">
                    <Clock className="h-8 w-8 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 font-medium uppercase tracking-wide">Duration</div>
                    <div className="font-bold text-xl text-gray-900 mt-1">
                      {Math.ceil((new Date(selectedHackathon.endDate).getTime() - new Date(selectedHackathon.startDate).getTime()) / (1000 * 60 * 60 * 24))} Days
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-2xl bg-white hover:shadow-3xl transition-all duration-300 hover:-translate-y-2 group">
              <CardContent className="p-8">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl group-hover:scale-110 transition-transform duration-300 shadow-md">
                    <Users className="h-8 w-8 text-purple-600" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 font-medium uppercase tracking-wide">Team Size</div>
                    <div className="font-bold text-xl text-gray-900 mt-1">{selectedHackathon.minTeamSize}-{selectedHackathon.maxTeamSize} Members</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-2xl bg-gradient-to-br from-yellow-400 via-orange-400 to-orange-500 text-white hover:shadow-3xl transition-all duration-300 hover:-translate-y-2 hover:scale-105 group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-300/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <Award className="h-8 w-8 text-white drop-shadow-md" />
                  </div>
                  <div>
                    <div className="text-sm text-white/90 font-medium uppercase tracking-wide">Prize Pool</div>
                    <div className="font-bold text-xl text-white mt-1 drop-shadow-md">{selectedHackathon.prizePool}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced CTA Button with countdown */}
          {selectedHackathon.registrationLink && (
            <div className="mb-12 text-center space-y-4">
              <div className="inline-block bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-3 rounded-full border-2 border-blue-200 shadow-md">
                <div className="flex items-center gap-2 text-gray-700">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <span className="font-semibold">
                    Registration closes: {new Date(selectedHackathon.registrationDeadline || '').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </div>
              <div>
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white px-16 py-8 text-xl font-bold shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 rounded-2xl border-2 border-white/20 group relative overflow-hidden"
                  onClick={() => window.open(selectedHackathon.registrationLink, '_blank')}
                >
                  <div className="absolute inset-0 bg-white/10 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                  <Rocket className="h-7 w-7 mr-3 animate-bounce" />
                  <span className="relative z-10">Register Now on Devfolio</span>
                  <ExternalLink className="h-6 w-6 ml-3 group-hover:rotate-12 transition-transform duration-300" />
                </Button>
                <p className="text-sm text-gray-500 mt-3 font-medium">
                  🎯 Limited slots available • Early bird registration open
                </p>
              </div>
            </div>
          )}

          {/* Enhanced Tabs Section */}
          <Tabs defaultValue="problems" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-gradient-to-r from-gray-50 to-gray-100 shadow-xl rounded-xl p-2 border border-gray-200">
              <TabsTrigger 
                value="problems" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 hover:scale-105 rounded-lg text-base font-semibold"
              >
                Problem Statements
              </TabsTrigger>
              <TabsTrigger 
                value="prizes" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-purple-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 hover:scale-105 rounded-lg text-base font-semibold"
              >
                Prizes
              </TabsTrigger>
              <TabsTrigger 
                value="rules" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-green-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 hover:scale-105 rounded-lg text-base font-semibold"
              >
                Rules
              </TabsTrigger>
              <TabsTrigger 
                value="contact" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-600 data-[state=active]:to-pink-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 hover:scale-105 rounded-lg text-base font-semibold"
              >
                Contact
              </TabsTrigger>
            </TabsList>

            <TabsContent value="problems" className="space-y-4 mt-8">
              <Card className="border-0 shadow-2xl hover:shadow-3xl transition-shadow duration-300 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 text-white border-b-4 border-blue-400 p-8">
                  <CardTitle className="flex items-center gap-3 text-3xl font-bold">
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Lightbulb className="h-8 w-8" />
                    </div>
                    Problem Statements ({selectedHackathon.problemStatements.length})
                  </CardTitle>
                  <p className="text-blue-100 mt-3 text-lg">Choose your challenge and build something amazing!</p>
                </CardHeader>
                <CardContent className="pt-8 p-8 space-y-4 bg-gradient-to-br from-gray-50 to-white">
                  {selectedHackathon.problemStatements.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="mb-6 relative">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-32 h-32 bg-blue-200 rounded-full animate-pulse opacity-20"></div>
                        </div>
                        <Clock className="h-20 w-20 mx-auto text-blue-600 relative z-10" />
                      </div>
                      <h3 className="text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
                        Problem Statements Coming Soon!
                      </h3>
                      <p className="text-gray-600 mb-8 text-lg">We're preparing exciting challenges across multiple tracks:</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
                        <div className="group p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border-2 border-blue-200 hover:border-blue-400 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                          <Brain className="h-10 w-10 mx-auto mb-3 text-blue-600 group-hover:scale-110 transition-transform" />
                          <div className="font-bold text-blue-900 text-lg">AI/ML</div>
                          <div className="text-sm text-blue-700 mt-1">Intelligence</div>
                        </div>
                        <div className="group p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border-2 border-green-200 hover:border-green-400 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                          <Code className="h-10 w-10 mx-auto mb-3 text-green-600 group-hover:scale-110 transition-transform" />
                          <div className="font-bold text-green-900 text-lg">Web Dev</div>
                          <div className="text-sm text-green-700 mt-1">Full Stack</div>
                        </div>
                        <div className="group p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border-2 border-purple-200 hover:border-purple-400 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                          <Zap className="h-10 w-10 mx-auto mb-3 text-purple-600 group-hover:scale-110 transition-transform" />
                          <div className="font-bold text-purple-900 text-lg">Mobile App</div>
                          <div className="text-sm text-purple-700 mt-1">iOS/Android</div>
                        </div>
                        <div className="group p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl border-2 border-orange-200 hover:border-orange-400 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">
                          <LinkIcon className="h-10 w-10 mx-auto mb-3 text-orange-600 group-hover:scale-110 transition-transform" />
                          <div className="font-bold text-orange-900 text-lg">Blockchain</div>
                          <div className="text-sm text-orange-700 mt-1">Web3/DeFi</div>
                        </div>
                      </div>
                      <div className="mt-10 p-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl max-w-2xl mx-auto">
                        <p className="text-white text-lg font-semibold">
                          ⚡ <strong>Stay tuned!</strong> Problem statements will be revealed on October 10, 2025
                        </p>
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="prizes" className="mt-8">
              <Card className="border-0 shadow-2xl hover:shadow-3xl transition-shadow duration-300 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 text-white border-b-4 border-yellow-400 p-8">
                  <CardTitle className="flex items-center gap-3 text-3xl font-bold">
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm animate-bounce">
                      <Trophy className="h-8 w-8" />
                    </div>
                    Prizes & Rewards
                  </CardTitle>
                  <p className="text-yellow-100 mt-3 text-lg">Win big rewards and recognition for your innovation!</p>
                </CardHeader>
                <CardContent className="space-y-8 pt-8 p-8 bg-gradient-to-br from-gray-50 to-white">
                  {selectedHackathon.prizes && selectedHackathon.prizes.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {selectedHackathon.prizes.map((prize, index) => (
                        <Card key={index} className={`group ${
                          index === 0 
                            ? 'bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 border-0 shadow-2xl transform hover:-translate-y-3 transition-all duration-300' 
                            : 'bg-gradient-to-br from-green-400 via-teal-400 to-cyan-400 border-0 shadow-xl transform hover:-translate-y-3 transition-all duration-300'
                        }`}>
                          <CardContent className="pt-10 pb-8 relative overflow-hidden">
                            {/* Animated background effect */}
                            <div className="absolute inset-0 opacity-20">
                              <div className="absolute inset-0 bg-white/10 group-hover:bg-white/20 transition-all duration-300"></div>
                            </div>
                            
                            <div className="text-center mb-6 relative z-10">
                              <div className="text-7xl mb-4 animate-bounce">
                                {index === 0 ? '🏆' : '🎖️'}
                              </div>
                              <h3 className="text-2xl font-extrabold text-white mb-4 drop-shadow-lg">{prize.position}</h3>
                            </div>
                            <div className="bg-white/95 backdrop-blur-md p-6 rounded-2xl border-2 border-white/50 shadow-xl relative z-10">
                              <p className="text-gray-900 text-center font-bold text-xl">{prize.prize}</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* Additional Highlights */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
                    <div className="group p-8 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border-2 border-blue-300 hover:border-blue-500 text-center shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                      <div className="p-4 bg-blue-200 rounded-full w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <Star className="h-10 w-10 text-blue-700" />
                      </div>
                      <div className="font-bold text-2xl text-gray-900 mb-2">Up to 1000</div>
                      <div className="text-blue-700 font-semibold text-lg">Activity Points</div>
                      <div className="text-sm text-gray-600 mt-2">Boost your profile ranking</div>
                    </div>
                    <div className="group p-8 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border-2 border-green-300 hover:border-green-500 text-center shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                      <div className="p-4 bg-green-200 rounded-full w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <CheckCircle className="h-10 w-10 text-green-700" />
                      </div>
                      <div className="font-bold text-2xl text-gray-900 mb-2">Certificate</div>
                      <div className="text-green-700 font-semibold text-lg">For All Participants</div>
                      <div className="text-sm text-gray-600 mt-2">Official recognition</div>
                    </div>
                    <div className="group p-8 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border-2 border-purple-300 hover:border-purple-500 text-center shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                      <div className="p-4 bg-purple-200 rounded-full w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <Award className="h-10 w-10 text-purple-700" />
                      </div>
                      <div className="font-bold text-2xl text-gray-900 mb-2">Special Prizes</div>
                      <div className="text-purple-700 font-semibold text-lg">Track-wise Winners</div>
                      <div className="text-sm text-gray-600 mt-2">Multiple categories</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="rules" className="mt-8">
              <Card className="border-0 shadow-2xl hover:shadow-3xl transition-shadow duration-300 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-red-600 via-pink-600 to-rose-600 text-white border-b-4 border-red-400 p-8">
                  <CardTitle className="flex items-center gap-3 text-3xl font-bold">
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                      <AlertCircle className="h-8 w-8" />
                    </div>
                    Rules & Guidelines
                  </CardTitle>
                  <p className="text-red-100 mt-3 text-lg">Read carefully to ensure fair play and smooth participation</p>
                </CardHeader>
                <CardContent className="pt-8 p-8 bg-gradient-to-br from-gray-50 to-white">
                  {selectedHackathon.rules && selectedHackathon.rules.length > 0 && (
                    <ul className="space-y-4">
                      {selectedHackathon.rules.map((rule, index) => (
                        <li key={index} className="group flex items-start gap-4 p-6 bg-gradient-to-r from-white to-gray-50 rounded-2xl border-2 border-gray-200 hover:border-green-400 hover:shadow-xl transition-all duration-300 hover:-translate-x-2">
                          <div className="flex-shrink-0 p-2 bg-green-100 rounded-full group-hover:bg-green-200 group-hover:scale-110 transition-all">
                            <CheckCircle className="h-6 w-6 text-green-600" />
                          </div>
                          <span className="text-gray-700 text-lg leading-relaxed pt-1">{rule}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  
                  {/* Important Notice */}
                  <div className="mt-8 p-6 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border-2 border-amber-300">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="font-bold text-amber-900 text-lg mb-2">Important Notice</h4>
                        <p className="text-amber-800">
                          Violation of any rules may result in disqualification. All decisions made by the organizing committee are final.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contact" className="mt-8">
              <Card className="border-0 shadow-2xl hover:shadow-3xl transition-shadow duration-300 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-green-600 via-teal-600 to-cyan-600 text-white border-b-4 border-green-400 p-8">
                  <CardTitle className="flex items-center gap-3 text-3xl font-bold">
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Mail className="h-8 w-8" />
                    </div>
                    Contact Information
                  </CardTitle>
                  <p className="text-green-100 mt-3 text-lg">Get in touch with us for any queries or assistance</p>
                </CardHeader>
                <CardContent className="space-y-6 pt-8 p-8 bg-gradient-to-br from-gray-50 to-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {selectedHackathon.contactEmail && (
                      <div className="group flex items-center gap-4 p-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl border-0 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                        <div className="p-4 bg-white/20 rounded-xl backdrop-blur-sm group-hover:scale-110 transition-transform">
                          <Mail className="h-8 w-8 text-white" />
                        </div>
                        <div>
                          <div className="text-sm text-blue-100 font-semibold mb-1">Email Us</div>
                          <a href={`mailto:${selectedHackathon.contactEmail}`} className="font-bold text-white text-lg hover:underline">
                            {selectedHackathon.contactEmail}
                          </a>
                        </div>
                      </div>
                    )}

                    {selectedHackathon.contactPhone && (
                      <div className="group flex items-center gap-4 p-6 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl border-0 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                        <div className="p-4 bg-white/20 rounded-xl backdrop-blur-sm group-hover:scale-110 transition-transform">
                          <Phone className="h-8 w-8 text-white" />
                        </div>
                        <div>
                          <div className="text-sm text-green-100 font-semibold mb-1">Call Us</div>
                          <a href={`tel:${selectedHackathon.contactPhone}`} className="font-bold text-white text-lg hover:underline">
                            {selectedHackathon.contactPhone}
                          </a>
                        </div>
                      </div>
                    )}

                    {selectedHackathon.venue && (
                      <div className="group md:col-span-2 flex items-center gap-4 p-6 bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl border-0 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                        <div className="p-4 bg-white/20 rounded-xl backdrop-blur-sm group-hover:scale-110 transition-transform">
                          <MapPin className="h-8 w-8 text-white" />
                        </div>
                        <div>
                          <div className="text-sm text-red-100 font-semibold mb-1">Event Venue</div>
                          <div className="font-bold text-white text-lg">{selectedHackathon.venue}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {selectedHackathon.registrationLink && (
                    <div className="mt-8 p-8 bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 rounded-2xl text-center shadow-2xl relative overflow-hidden">
                      {/* Animated background */}
                      <div className="absolute inset-0 bg-white/10 animate-pulse"></div>
                      
                      <div className="relative z-10">
                        <h3 className="text-2xl font-bold text-white mb-4">Ready to Join?</h3>
                        <p className="text-purple-100 mb-6">Register now on Devfolio and secure your spot!</p>
                        <Button
                          size="lg"
                          className="bg-white text-purple-600 hover:bg-gray-100 shadow-xl px-12 py-6 text-xl font-bold rounded-xl transform hover:scale-105 transition-all duration-300"
                          onClick={() => window.open(selectedHackathon.registrationLink, '_blank')}
                        >
                          <Rocket className="h-6 w-6 mr-3 animate-bounce" />
                          Register on Devfolio
                          <ExternalLink className="h-5 w-5 ml-3" />
                        </Button>
                        <p className="text-purple-100 mt-4 text-sm">🔥 Limited slots available - Register early!</p>
                      </div>
                    </div>
                  )}

                  {/* Social Media Section */}
                  <div className="mt-8 p-6 bg-gradient-to-r from-gray-100 to-gray-200 rounded-2xl">
                    <h4 className="text-center text-xl font-bold text-gray-800 mb-4">Follow Us for Updates</h4>
                    <div className="flex justify-center gap-4">
                      <div className="p-4 bg-blue-600 rounded-full hover:scale-110 transition-transform cursor-pointer shadow-lg">
                        <Users className="h-6 w-6 text-white" />
                      </div>
                      <div className="p-4 bg-purple-600 rounded-full hover:scale-110 transition-transform cursor-pointer shadow-lg">
                        <Mail className="h-6 w-6 text-white" />
                      </div>
                      <div className="p-4 bg-pink-600 rounded-full hover:scale-110 transition-transform cursor-pointer shadow-lg">
                        <Globe className="h-6 w-6 text-white" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-blue-50 to-gray-50">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="h-12 w-12 animate-bounce" />
            <h1 className="text-5xl font-bold">Hackathons & Challenges</h1>
          </div>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Unleash your creativity, compete with brilliant minds, and win amazing prizes!
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-8 pb-12">
        {/* Hackathon Cards */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading hackathons...</p>
          </div>
        ) : filteredHackathons.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHackathons.map((hackathon) => (
              <Card 
                key={hackathon.id} 
                className="cursor-pointer hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-0 shadow-lg bg-white overflow-hidden"
                onClick={() => setSelectedHackathon(hackathon)}
              >
                <div className="h-48 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 relative">
                  <div className="absolute inset-0 bg-black/30"></div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <Badge className={`${getStatusColor(hackathon.status)} mb-2`}>
                      {hackathon.status}
                    </Badge>
                    <h3 className="text-2xl font-bold text-white drop-shadow-lg">{hackathon.title}</h3>
                  </div>
                </div>
                <CardContent className="pt-6">
                  <p className="text-gray-600 mb-4 line-clamp-2">{hackathon.description}</p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-700">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      <span>{new Date(hackathon.startDate).toLocaleDateString('en-GB')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-700">
                      <Users className="h-4 w-4 text-purple-600" />
                      <span>{hackathon.minTeamSize}-{hackathon.maxTeamSize} members</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-700">
                      <Award className="h-4 w-4 text-yellow-600" />
                      <span className="font-semibold text-yellow-600">{hackathon.prizePool}</span>
                    </div>
                  </div>

                  <Button className="w-full mt-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                    View Details
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-lg">
            <AlertCircle className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Hackathons Found</h3>
            <p className="text-gray-600">Check back later for upcoming hackathons!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HackathonsPage;
