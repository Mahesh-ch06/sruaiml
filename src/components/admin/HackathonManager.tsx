import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, Edit, Trash2, Search, Calendar, Trophy, Users, 
  Code, MapPin, Globe, Zap, Award, CheckCircle, Clock,
  AlertCircle, XCircle, RefreshCw, Download, Upload,
  Star, Target, Lightbulb, Rocket, Shield
} from "lucide-react";
import type { Hackathon, ProblemStatement, HackathonMode, HackathonStatus } from "@/types/hackathon";

interface HackathonManagerProps {
  onClose?: () => void;
}

export const HackathonManager: React.FC<HackathonManagerProps> = ({ onClose }) => {
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingHackathon, setEditingHackathon] = useState<Hackathon | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form state
  const [formData, setFormData] = useState<Partial<Hackathon>>({
    title: '',
    description: '',
    theme: '',
    startDate: '',
    endDate: '',
    registrationDeadline: '',
    status: 'upcoming',
    venue: '',
    mode: 'online',
    maxTeamSize: 4,
    minTeamSize: 1,
    prizePool: '',
    problemStatements: [],
    rules: [],
    prizes: [],
    contactEmail: '',
    contactPhone: '',
    registrationLink: '',
    submissionLink: ''
  });

  const [problemForm, setProblemForm] = useState<Partial<ProblemStatement>>({
    title: '',
    description: '',
    category: 'AI/ML',
    difficulty: 'Medium',
    tags: [],
    points: 100,
    resources: []
  });

  const [showProblemForm, setShowProblemForm] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [newResource, setNewResource] = useState('');
  const [newRule, setNewRule] = useState('');
  const [newPrize, setNewPrize] = useState({ position: '', prize: '' });

  useEffect(() => {
    fetchHackathons();
  }, []);

  const fetchHackathons = async () => {
    setLoading(true);
    try {
      // Mock data for now - replace with actual API call
      const mockHackathons: Hackathon[] = [
        {
          id: '1',
          title: 'AI Innovation Challenge 2025',
          description: 'Build innovative AI solutions for real-world problems',
          theme: 'Artificial Intelligence & Machine Learning',
          startDate: '2025-11-01T09:00:00Z',
          endDate: '2025-11-03T18:00:00Z',
          registrationDeadline: '2025-10-25T23:59:59Z',
          status: 'upcoming',
          mode: 'hybrid',
          venue: 'SRU Campus',
          maxTeamSize: 4,
          minTeamSize: 2,
          prizePool: '₹50,000',
          prizes: [
            { position: '1st Place', prize: '₹25,000' },
            { position: '2nd Place', prize: '₹15,000' },
            { position: '3rd Place', prize: '₹10,000' }
          ],
          problemStatements: [
            {
              id: 'p1',
              title: 'Smart Campus Navigation',
              description: 'Develop an AI-powered navigation system for campus',
              category: 'AI/ML',
              difficulty: 'Hard',
              tags: ['Computer Vision', 'Navigation', 'Mobile App'],
              points: 150,
              resources: ['https://example.com/dataset'],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          ],
          rules: [
            'Teams must have 2-4 members',
            'All code must be original',
            'Final submission by end date'
          ],
          contactEmail: 'hackathon@sru.edu',
          createdBy: 'admin',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          registeredTeams: 15
        }
      ];
      setHackathons(mockHackathons);
    } catch (error) {
      console.error('Error fetching hackathons:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHackathon = () => {
    setFormData({
      title: '',
      description: '',
      theme: '',
      startDate: '',
      endDate: '',
      registrationDeadline: '',
      status: 'upcoming',
      venue: '',
      mode: 'online',
      maxTeamSize: 4,
      minTeamSize: 1,
      prizePool: '',
      problemStatements: [],
      rules: [],
      prizes: [],
      contactEmail: '',
      contactPhone: ''
    });
    setEditingHackathon(null);
    setShowForm(true);
  };

  const handleEditHackathon = (hackathon: Hackathon) => {
    setFormData(hackathon);
    setEditingHackathon(hackathon);
    setShowForm(true);
  };

  const handleDeleteHackathon = async (id: string) => {
    if (!confirm('Are you sure you want to delete this hackathon?')) return;
    
    try {
      // API call to delete hackathon
      setHackathons(prev => prev.filter(h => h.id !== id));
    } catch (error) {
      console.error('Error deleting hackathon:', error);
    }
  };

  const handleSaveHackathon = async () => {
    try {
      const hackathonData: Hackathon = {
        ...formData,
        id: editingHackathon?.id || Date.now().toString(),
        createdBy: 'admin',
        createdAt: editingHackathon?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        problemStatements: formData.problemStatements || [],
        rules: formData.rules || [],
        prizes: formData.prizes || []
      } as Hackathon;

      if (editingHackathon) {
        setHackathons(prev => prev.map(h => h.id === hackathonData.id ? hackathonData : h));
      } else {
        setHackathons(prev => [...prev, hackathonData]);
      }

      setShowForm(false);
      setFormData({});
    } catch (error) {
      console.error('Error saving hackathon:', error);
    }
  };

  const addProblemStatement = () => {
    const problem: ProblemStatement = {
      ...problemForm,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: problemForm.tags || [],
      resources: problemForm.resources || []
    } as ProblemStatement;

    setFormData(prev => ({
      ...prev,
      problemStatements: [...(prev.problemStatements || []), problem]
    }));

    setProblemForm({
      title: '',
      description: '',
      category: 'AI/ML',
      difficulty: 'Medium',
      tags: [],
      points: 100,
      resources: []
    });
    setShowProblemForm(false);
  };

  const removeProblemStatement = (problemId: string) => {
    setFormData(prev => ({
      ...prev,
      problemStatements: prev.problemStatements?.filter(p => p.id !== problemId)
    }));
  };

  const addTag = () => {
    if (!newTag.trim()) return;
    setProblemForm(prev => ({
      ...prev,
      tags: [...(prev.tags || []), newTag.trim()]
    }));
    setNewTag('');
  };

  const addResource = () => {
    if (!newResource.trim()) return;
    setProblemForm(prev => ({
      ...prev,
      resources: [...(prev.resources || []), newResource.trim()]
    }));
    setNewResource('');
  };

  const addRule = () => {
    if (!newRule.trim()) return;
    setFormData(prev => ({
      ...prev,
      rules: [...(prev.rules || []), newRule.trim()]
    }));
    setNewRule('');
  };

  const addPrize = () => {
    if (!newPrize.position || !newPrize.prize) return;
    setFormData(prev => ({
      ...prev,
      prizes: [...(prev.prizes || []), newPrize]
    }));
    setNewPrize({ position: '', prize: '' });
  };

  const getStatusColor = (status: HackathonStatus) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: HackathonStatus) => {
    switch (status) {
      case 'upcoming': return <Clock className="h-4 w-4" />;
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'completed': return <Trophy className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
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

  const filteredHackathons = hackathons.filter(h =>
    h.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (showForm) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="h-6 w-6 text-blue-600" />
            {editingHackathon ? 'Edit Hackathon' : 'Create New Hackathon'}
          </h2>
          <Button variant="outline" onClick={() => setShowForm(false)}>
            Cancel
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Hackathon Title *</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="AI Innovation Challenge 2025"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description *</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe the hackathon..."
                rows={4}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Theme</label>
                <Input
                  value={formData.theme}
                  onChange={(e) => setFormData(prev => ({ ...prev, theme: e.target.value }))}
                  placeholder="e.g., AI & Machine Learning"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Prize Pool</label>
                <Input
                  value={formData.prizePool}
                  onChange={(e) => setFormData(prev => ({ ...prev, prizePool: e.target.value }))}
                  placeholder="₹50,000"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value: string) => setFormData(prev => ({ ...prev, status: value as HackathonStatus }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Mode</label>
                <Select 
                  value={formData.mode} 
                  onValueChange={(value: string) => setFormData(prev => ({ ...prev, mode: value as HackathonMode }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="offline">Offline</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Venue</label>
                <Input
                  value={formData.venue}
                  onChange={(e) => setFormData(prev => ({ ...prev, venue: e.target.value }))}
                  placeholder="SRU Campus"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Start Date</label>
                <Input
                  type="datetime-local"
                  value={formData.startDate?.slice(0, 16)}
                  onChange={(e) => setFormData(prev => ({ ...prev, startDate: new Date(e.target.value).toISOString() }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">End Date</label>
                <Input
                  type="datetime-local"
                  value={formData.endDate?.slice(0, 16)}
                  onChange={(e) => setFormData(prev => ({ ...prev, endDate: new Date(e.target.value).toISOString() }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Registration Deadline</label>
                <Input
                  type="datetime-local"
                  value={formData.registrationDeadline?.slice(0, 16)}
                  onChange={(e) => setFormData(prev => ({ ...prev, registrationDeadline: new Date(e.target.value).toISOString() }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Min Team Size</label>
                <Input
                  type="number"
                  value={formData.minTeamSize}
                  onChange={(e) => setFormData(prev => ({ ...prev, minTeamSize: parseInt(e.target.value) }))}
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Max Team Size</label>
                <Input
                  type="number"
                  value={formData.maxTeamSize}
                  onChange={(e) => setFormData(prev => ({ ...prev, maxTeamSize: parseInt(e.target.value) }))}
                  min="1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Contact Email</label>
                <Input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
                  placeholder="hackathon@sru.edu"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Contact Phone</label>
                <Input
                  value={formData.contactPhone}
                  onChange={(e) => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                  placeholder="+91 1234567890"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Registration Link</label>
                <Input
                  value={formData.registrationLink}
                  onChange={(e) => setFormData(prev => ({ ...prev, registrationLink: e.target.value }))}
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Submission Link</label>
                <Input
                  value={formData.submissionLink}
                  onChange={(e) => setFormData(prev => ({ ...prev, submissionLink: e.target.value }))}
                  placeholder="https://..."
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prizes Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Prizes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Position (e.g., 1st Place)"
                value={newPrize.position}
                onChange={(e) => setNewPrize(prev => ({ ...prev, position: e.target.value }))}
              />
              <Input
                placeholder="Prize (e.g., ₹25,000)"
                value={newPrize.prize}
                onChange={(e) => setNewPrize(prev => ({ ...prev, prize: e.target.value }))}
              />
              <Button onClick={addPrize}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.prizes && formData.prizes.length > 0 && (
              <div className="space-y-2">
                {formData.prizes.map((prize, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div>
                      <span className="font-medium">{prize.position}:</span> {prize.prize}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        prizes: prev.prizes?.filter((_, i) => i !== index)
                      }))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Rules Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Rules & Guidelines
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Add a rule..."
                value={newRule}
                onChange={(e) => setNewRule(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addRule()}
              />
              <Button onClick={addRule}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {formData.rules && formData.rules.length > 0 && (
              <ul className="space-y-2">
                {formData.rules.map((rule, index) => (
                  <li key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span>{rule}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        rules: prev.rules?.filter((_, i) => i !== index)
                      }))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Problem Statements Section */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Problem Statements
              </CardTitle>
              <Button onClick={() => setShowProblemForm(!showProblemForm)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Problem
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {showProblemForm && (
              <Card className="border-2 border-blue-200">
                <CardContent className="pt-6 space-y-4">
                  <Input
                    placeholder="Problem Title"
                    value={problemForm.title}
                    onChange={(e) => setProblemForm(prev => ({ ...prev, title: e.target.value }))}
                  />
                  <Textarea
                    placeholder="Problem Description"
                    value={problemForm.description}
                    onChange={(e) => setProblemForm(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Select 
                      value={problemForm.category} 
                      onValueChange={(value: string) => setProblemForm(prev => ({ ...prev, category: value as any }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AI/ML">AI/ML</SelectItem>
                        <SelectItem value="Web Development">Web Development</SelectItem>
                        <SelectItem value="Mobile App">Mobile App</SelectItem>
                        <SelectItem value="Blockchain">Blockchain</SelectItem>
                        <SelectItem value="IoT">IoT</SelectItem>
                        <SelectItem value="Data Science">Data Science</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select 
                      value={problemForm.difficulty} 
                      onValueChange={(value: string) => setProblemForm(prev => ({ ...prev, difficulty: value as any }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Easy">Easy</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>

                    <Input
                      type="number"
                      placeholder="Points"
                      value={problemForm.points}
                      onChange={(e) => setProblemForm(prev => ({ ...prev, points: parseInt(e.target.value) }))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Tags</label>
                    <div className="flex gap-2 mb-2">
                      <Input
                        placeholder="Add tag..."
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addTag()}
                      />
                      <Button onClick={addTag}>Add</Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {problemForm.tags?.map((tag, index) => (
                        <Badge key={index} variant="secondary">
                          {tag}
                          <button
                            className="ml-2"
                            onClick={() => setProblemForm(prev => ({
                              ...prev,
                              tags: prev.tags?.filter((_, i) => i !== index)
                            }))}
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Resources/Datasets</label>
                    <div className="flex gap-2 mb-2">
                      <Input
                        placeholder="Add resource URL..."
                        value={newResource}
                        onChange={(e) => setNewResource(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addResource()}
                      />
                      <Button onClick={addResource}>Add</Button>
                    </div>
                    {problemForm.resources && problemForm.resources.length > 0 && (
                      <ul className="space-y-1">
                        {problemForm.resources.map((resource, index) => (
                          <li key={index} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded">
                            <span className="truncate">{resource}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setProblemForm(prev => ({
                                ...prev,
                                resources: prev.resources?.filter((_, i) => i !== index)
                              }))}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={addProblemStatement} className="flex-1">
                      Add Problem Statement
                    </Button>
                    <Button variant="outline" onClick={() => setShowProblemForm(false)}>
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Display Added Problems */}
            {formData.problemStatements && formData.problemStatements.length > 0 && (
              <div className="space-y-3">
                {formData.problemStatements.map((problem) => (
                  <Card key={problem.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="pt-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg">{problem.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">{problem.description}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeProblemStatement(problem.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-3">
                        <Badge className={getDifficultyColor(problem.difficulty)}>
                          {problem.difficulty}
                        </Badge>
                        <Badge variant="outline">{problem.category}</Badge>
                        <Badge variant="secondary">{problem.points} points</Badge>
                        {problem.tags.map((tag, idx) => (
                          <Badge key={idx} variant="outline">{tag}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => setShowForm(false)}>
            Cancel
          </Button>
          <Button onClick={handleSaveHackathon} className="flex items-center gap-2">
            <Rocket className="h-4 w-4" />
            {editingHackathon ? 'Update Hackathon' : 'Create Hackathon'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="h-6 w-6 text-blue-600" />
            Hackathon Management
          </h2>
          <p className="text-gray-600">Manage hackathons and problem statements</p>
        </div>
        <Button onClick={handleCreateHackathon} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create Hackathon
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search hackathons..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Hackathons List */}
      {loading ? (
        <div className="flex justify-center items-center p-12">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHackathons.map((hackathon) => (
            <Card key={hackathon.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold">{hackathon.title}</h3>
                      <Badge className={getStatusColor(hackathon.status)}>
                        {getStatusIcon(hackathon.status)}
                        <span className="ml-1">{hackathon.status}</span>
                      </Badge>
                      <Badge variant="outline">
                        {hackathon.mode === 'online' ? <Globe className="h-3 w-3 mr-1" /> : <MapPin className="h-3 w-3 mr-1" />}
                        {hackathon.mode}
                      </Badge>
                    </div>
                    <p className="text-gray-600">{hackathon.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleEditHackathon(hackathon)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDeleteHackathon(hackathon.id)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>{new Date(hackathon.startDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span>{hackathon.registeredTeams || 0} teams</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Award className="h-4 w-4 text-gray-500" />
                    <span>{hackathon.prizePool || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Code className="h-4 w-4 text-gray-500" />
                    <span>{hackathon.problemStatements.length} problems</span>
                  </div>
                </div>

                {hackathon.problemStatements.length > 0 && (
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Lightbulb className="h-4 w-4" />
                      Problem Statements
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {hackathon.problemStatements.map((problem) => (
                        <div key={problem.id} className="p-3 bg-gray-50 rounded-lg">
                          <div className="font-medium">{problem.title}</div>
                          <div className="flex gap-2 mt-2">
                            <Badge className={getDifficultyColor(problem.difficulty)} variant="secondary">
                              {problem.difficulty}
                            </Badge>
                            <Badge variant="outline">{problem.category}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {filteredHackathons.length === 0 && (
            <div className="text-center p-12 bg-gray-50 rounded-lg">
              <Trophy className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">No Hackathons Found</h3>
              <p className="text-gray-600 mb-4">Create your first hackathon to get started</p>
              <Button onClick={handleCreateHackathon}>
                <Plus className="h-4 w-4 mr-2" />
                Create Hackathon
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
