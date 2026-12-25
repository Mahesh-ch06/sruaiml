import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Award,
  Calendar,
  Clock,
  Code2,
  ExternalLink,
  MapPin,
  Trophy,
  Users,
} from "lucide-react";

const HackathonsPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="text-slate-600 hover:text-slate-950"
            >
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Home
            </Button>
            <div className="h-5 w-px bg-slate-200" />
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-slate-950 rounded-lg flex items-center justify-center">
                <Trophy className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-bold text-slate-950 leading-none">
                  AI Hackathons
                </h1>
                <p className="text-[11px] text-slate-500 mt-0.5">SRU × AIML Club</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link to="/login">Member Login</Link>
            </Button>
            <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
              <Link to="/signup">Join Club</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Intro */}
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 mb-2">
            Competitions &amp; Sprints
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 mb-3">
            AI &amp; ML Hackathons
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Build working prototypes under real constraints, collaborate with campus peers, and present solutions to industry mentors.
          </p>
        </div>

        {/* Upcoming Featured Hackathon */}
        <section className="mb-14">
          <div className="flex items-center gap-2 mb-5">
            <Calendar className="h-5 w-5 text-blue-600" />
            <h3 className="text-xl font-bold text-slate-950">Upcoming Flagship Event</h3>
          </div>

          <Card className="border border-slate-800 bg-slate-950 text-white rounded-2xl shadow-sm overflow-hidden">
            <CardContent className="p-7 sm:p-10">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                <div className="flex-1 space-y-5">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-blue-600 text-white hover:bg-blue-600 border-0">
                      Featured Event
                    </Badge>
                    <Badge variant="outline" className="border-slate-700 text-slate-300 bg-slate-900">
                      24 Hours
                    </Badge>
                  </div>

                  <div>
                    <h4 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                      24-Hour AI Innovation Hackathon
                    </h4>
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                      An intense 24-hour engineering sprint where student teams architect applied AI systems across healthcare, education, and developer productivity with live mentor reviews.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-800">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-blue-400" /> Date
                      </p>
                      <p className="text-sm font-semibold text-white">Upcoming Cohort</p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-blue-400" /> Duration
                      </p>
                      <p className="text-sm font-semibold text-white">24 Hours</p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-blue-400" /> Venue
                      </p>
                      <p className="text-sm font-semibold text-white">SRU Campus</p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-blue-400" /> Team Size
                      </p>
                      <p className="text-sm font-semibold text-white">2–4 Members</p>
                    </div>
                  </div>
                </div>

                <div className="w-full lg:w-auto lg:text-right border-t lg:border-t-0 lg:border-l border-slate-800 pt-6 lg:pt-0 lg:pl-8 shrink-0">
                  <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">Prize Pool</p>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums-kpi mb-4">
                    ₹50,000
                  </div>
                  <Button asChild className="w-full lg:w-auto bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 h-10">
                    <Link to="/login">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Register in Portal
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Past Hackathons */}
        <section className="mb-14">
          <div className="flex items-center gap-2 mb-5">
            <Award className="h-5 w-5 text-blue-600" />
            <h3 className="text-xl font-bold text-slate-950">Past Events &amp; Milestones</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-slate-200/90 bg-white shadow-xs hover:border-slate-300 transition-colors rounded-xl">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2.5 text-lg text-slate-950">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                    <Code2 className="h-4 w-4 text-blue-600" />
                  </div>
                  AI Innovation Challenge 2024
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600 leading-relaxed">
                  A 48-hour buildathon focused on applied AI solutions for campus sustainability, healthcare triage, and adaptive learning.
                </p>
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 block">Participants</span>
                    <span className="font-bold text-slate-900 tabular-nums-kpi">120+</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Teams</span>
                    <span className="font-bold text-slate-900 tabular-nums-kpi">30 Teams</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Prize Pool</span>
                    <span className="font-bold text-slate-900 tabular-nums-kpi">₹75,000</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200/90 bg-white shadow-xs hover:border-slate-300 transition-colors rounded-xl">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2.5 text-lg text-slate-950">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                    <Award className="h-4 w-4 text-slate-700" />
                  </div>
                  ML Coding Sprint 2024
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600 leading-relaxed">
                  A fast-paced 12-hour competitive data science sprint covering feature engineering, model tuning, and evaluation metrics.
                </p>
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 block">Participants</span>
                    <span className="font-bold text-slate-900 tabular-nums-kpi">80+</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Format</span>
                    <span className="font-bold text-slate-900">Individual</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Prize Pool</span>
                    <span className="font-bold text-slate-900 tabular-nums-kpi">₹25,000</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Bottom CTA */}
        <Card className="border-slate-200 bg-white rounded-2xl shadow-xs">
          <CardContent className="p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-slate-950 mb-1.5">
                Ready to compete in the next sprint?
              </h3>
              <p className="text-sm text-slate-600 max-w-xl">
                Create a portal account to register for club hackathons, track announcements, and earn activity points.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
                <Link to="/signup">Join AIML Club</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/contact">Contact Team</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default HackathonsPage;