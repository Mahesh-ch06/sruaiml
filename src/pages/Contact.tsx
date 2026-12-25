import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Globe,
  Heart,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Users,
  Zap,
} from "lucide-react";

const Contact = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "f01743b9-867e-4fb9-a16e-206b3bf69f10",
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          from_name: "SRUAIML Contact Form",
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success("Message sent! Thank you for contacting us. We'll get back to you soon.");
        setFormData({
          name: "",
          email: "",
          subject: "",
          message: "",
        });
      } else {
        throw new Error("Failed to send message");
      }
    } catch {
      toast.error("Error sending message. Please try again later or contact us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const stats = [
    { icon: Users, label: "Active Members", value: "500+" },
    { icon: BookOpen, label: "Workshops Held", value: "25+" },
    { icon: Zap, label: "Projects Built", value: "15+" },
    { icon: Heart, label: "Response Time", value: "< 24 hrs" },
  ];

  const faqs = [
    {
      question: "How can I join SRU × AIML Club?",
      answer: "Create an account on the student portal and register for upcoming club events and workshops.",
    },
    {
      question: "What kind of events do you organize?",
      answer: "We run hands-on workshops, paper discussions, coding sprints, 24-hour hackathons, and speaker sessions.",
    },
    {
      question: "Can I contribute to projects?",
      answer: "Yes—students at any level can join project tracks, submit PRs, and earn verified activity points.",
    },
    {
      question: "How do I stay updated?",
      answer: "Sign in to your student dashboard for live club notifications and upcoming event schedules.",
    },
    {
      question: "Are there any membership fees?",
      answer: "Membership is completely free for all SR University students.",
    },
    {
      question: "What skill level do I need?",
      answer: "All levels are welcome, from first-year beginners to experienced builders.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Badge variant="outline" className="border-slate-200 text-slate-700 bg-slate-50">
            Contact &amp; Support
          </Badge>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Hero */}
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 mb-2">
            Get in Touch
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-950 mb-4 leading-tight">
            Let&apos;s Start a Conversation
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Have questions about club membership, sponsorships, workshops, or project tracks? Reach out to the SRU × AIML team directly.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="border-slate-200/90 bg-white shadow-xs rounded-xl">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-slate-950 tabular-nums-kpi">{stat.value}</div>
                    <div className="text-xs text-slate-500">{stat.label}</div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Contact Info + Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <Card className="border-slate-200/90 bg-white shadow-xs rounded-xl">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-slate-950">
                  <Globe className="h-5 w-5 text-blue-600" />
                  Contact Information
                </CardTitle>
                <CardDescription>
                  Direct channels to reach club organizers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Email</h3>
                    <p className="text-sm text-slate-700 font-medium">aiml.club@sru.edu.in</p>
                    <p className="text-xs text-slate-500 mt-0.5">Primary inbox</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Phone</h3>
                    <p className="text-sm text-slate-700 font-medium">+91 7013295712</p>
                    <p className="text-xs text-slate-500 mt-0.5">During campus hours</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Campus Location</h3>
                    <p className="text-sm text-slate-600">
                      SR University, Warangal, Telangana 506371
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Clock className="h-4 w-4 text-slate-600" />
                    <h3 className="text-sm font-semibold text-slate-900">Office Hours</h3>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Monday – Friday</span>
                      <span className="font-medium text-slate-900">9:00 AM – 6:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Saturday</span>
                      <span className="font-medium text-slate-900">10:00 AM – 4:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Sunday</span>
                      <span className="font-medium text-slate-500">Closed</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-950 text-white rounded-xl">
              <CardContent className="p-6 space-y-3">
                <h3 className="font-semibold text-base text-white">Quick Links</h3>
                <div className="space-y-2.5">
                  <Button asChild variant="secondary" className="w-full justify-start bg-slate-800 hover:bg-slate-700 text-white border-0">
                    <Link to="/signup">
                      <Users className="h-4 w-4 mr-2 text-blue-400" />
                      Join Our Community
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" className="w-full justify-start bg-slate-800 hover:bg-slate-700 text-white border-0">
                    <Link to="/hackathons">
                      <BookOpen className="h-4 w-4 mr-2 text-blue-400" />
                      Explore Hackathons
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <Card className="border-slate-200/90 bg-white shadow-xs rounded-xl">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2 text-slate-950">
                  <Send className="h-5 w-5 text-blue-600" />
                  Send us a Message
                </CardTitle>
                <CardDescription>
                  Submit your inquiry and our coordinators will follow up promptly.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="name" className="text-sm font-medium text-slate-700">
                        Full Name *
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Your full name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="h-10 bg-white border-slate-200"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-sm font-medium text-slate-700">
                        Email Address *
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="name@campus.edu"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="h-10 bg-white border-slate-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="subject" className="text-sm font-medium text-slate-700">
                      Subject *
                    </Label>
                    <Input
                      id="subject"
                      name="subject"
                      type="text"
                      placeholder="What is this regarding?"
                      value={formData.subject}
                      onChange={handleInputChange}
                      required
                      className="h-10 bg-white border-slate-200"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="message" className="text-sm font-medium text-slate-700">
                      Message *
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      placeholder="Write your message..."
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      className="min-h-[150px] bg-white border-slate-200 resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving Message...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* FAQ */}
        <section className="mt-16">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 mb-2">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Quick answers about membership, events, and campus projects.
            </p>
          </div>

          <Card className="border-slate-200/90 bg-white shadow-xs rounded-xl">
            <CardContent className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {faqs.map((faq) => (
                <div key={faq.question} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-1">{faq.question}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* Bottom CTA */}
        <Card className="mt-12 border-slate-800 bg-slate-950 text-white rounded-2xl">
          <CardContent className="p-8 sm:p-12 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Ready to Join Our Community?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base mb-6 max-w-xl mx-auto">
              Create your student portal account to connect with peers and access club workshops.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-500 text-white">
                <Link to="/signup">Join SRU × AIML</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-slate-700 bg-transparent text-white hover:bg-slate-800 hover:text-white"
              >
                <Link to="/dashboard">Explore Dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Contact;
