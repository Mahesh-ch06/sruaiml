import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronRight, Menu, X, Linkedin, ExternalLink, Users, Target, TrendingUp, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AnimatedGroup } from '@/components/ui/animated-group'
import { cn } from '@/lib/utils'

interface TeamMember {
    name: string;
    position: string;
    year?: string;
    image: string;
    linkedin: string;
    portfolio?: string;
}

const transitionVariants = {
    item: {
        hidden: {
            opacity: 0,
            filter: 'blur(12px)',
            y: 12,
        },
        visible: {
            opacity: 1,
            filter: 'blur(0px)',
            y: 0,
            transition: {
                type: 'spring' as const,
                bounce: 0.3,
                duration: 1.5,
            },
        },
    },
}

// Team members data with photo support
const teamMembers = [
    {
        name: "Johnson Kolluri",
        position: "Faculty Coordinator",
        image: "/images/team/johnson-kolluri.jpg", // Add actual photo path here
        linkedin: "https://www.linkedin.com/in/johnson-kolluri-667a0320/",
    },
    {
        name: "Mahesh Chitikeshi",
        position: "Club Chair",
        year: "3rd Year",
        image: "/images/team/mahesh-chitikeshi.jpg", // Add actual photo path here
        linkedin: "https://www.linkedin.com/in/mahesh-chitikeshi-b7a0982b9/",
        portfolio: "https://mahesh.contact/"
    },
    {
        name: "Nikhil Nakka",
        position: "Web Master",
        year: "3rd Year",
        image: "/images/team/nikhil-nakka.png", // PNG format for Nikhil Nakka
        linkedin: "https://www.linkedin.com/in/nikhilnakka18/"
    },
    {
        name: "Maduri Vedasree",
        position: "Vice Chair",
        year: "3rd Year",
        image: "/images/team/maduri-vedasree.jpg", // Add actual photo path here
        linkedin: "https://linkedin.com/in/maduri-vedasree"
    },
    {
        name: "G Kruthik Roshan",
        position: "Secretary",
        year: "3rd Year",
        image: "/images/team/g-kruthik-roshan.jpg", // Add actual photo path here
        linkedin: "https://www.linkedin.com/in/kruthikroshan/"
    },
    {
        name: "to be announced",
        position: "Training & Development",
        year: "3rd Year",
        image: "/images/team/mallika.jpg", // Add actual photo path here
        linkedin: "https://linkedin.com/in/mallika"
    },
    {
        name: "Om Prakash",
        position: "Treasurer",
        year: "3rd Year",
        image: "/images/team/om-prakash.jpg", // Add actual photo path here
        linkedin: "https://www.linkedin.com/in/mallepula-omprakash-goud/"
    },
    {
        name: "Ganta Charvika",
        position: "Marketing/Pr Secretary",
        year: "3rd Year",
        image: "/images/team/ganta-charvika.jpg", // Add actual photo path here
        linkedin: "https://linkedin.com/in/ganta-charvika"
    },
    {
        name: "Bhusarapu Ranhitha",
        position: "Content and Creative Head",  
        year: "2nd Year",
        image: "/images/team/muthulatha.jpg", // Add actual photo path here
        linkedin: "https://linkedin.com/in/muthulatha-r"
    },
    {
        name: "Mamidi Harshini",
        position: "Management Head",
        year: "2nd Year", 
        image: "/images/team/navya-sri.jpg", // Add actual photo path here
        linkedin: "https://linkedin.com/in/navya-sri"
    },
    {
        name: "Dikshita Venumuddala",
        position: "Designer",
        year: "1st Year",
        image: "/images/team/nandini.jpg", // Add actual photo path here
        linkedin: "https://linkedin.com/in/nandini"
    },
    {
        name: "Namilikonda Keerthi",
        position: "Student Representative",
        year: "1st Year",
        image: "/images/team/alekhya.jpg", // Add actual photo path here
        linkedin: "https://linkedin.com/in/alekhya"
    },
    {
        name: "Cheppela Anirudh Bharadwaj",
        position: "Digitial and Social Media Head",
        year: "1st Year",
        image: "/images/team/vaishnaviu.jpg", // Add actual photo path here
        linkedin: "https://linkedin.com/in/vaishnaviu"
    }
]

export function HeroSection() {
    const [imageErrors, setImageErrors] = React.useState<Set<number>>(new Set())

    const handleImageError = (index: number) => {
        setImageErrors(prev => new Set(prev).add(index))
    }

    // Helper function to get the correct image path
    const getImagePath = (member: TeamMember) => {
        // Special case for Nikhil Nakka who has PNG
        if (member.name === "Nikhil Nakka") {
            return "/images/team/nikhil-nakka.png"
        }
        return member.image
    }

    return (
        <>
            <HeroHeader />
            <main className="overflow-hidden">
                <div
                    aria-hidden
                    className="z-[2] absolute inset-0 pointer-events-none isolate opacity-50 contain-strict hidden lg:block">
                    <div className="w-[35rem] h-[80rem] -translate-y-[350px] absolute left-0 top-0 -rotate-45 rounded-full bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,hsla(220,100%,50%,.08)_0,hsla(220,100%,30%,.02)_50%,hsla(220,100%,20%,0)_80%)]" />
                    <div className="h-[80rem] absolute left-0 top-0 w-56 -rotate-45 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,hsla(220,100%,50%,.06)_0,hsla(220,100%,30%,.02)_80%,transparent_100%)] [translate:5%_-50%]" />
                    <div className="h-[80rem] -translate-y-[350px] absolute left-0 top-0 w-56 -rotate-45 bg-[radial-gradient(50%_50%_at_50%_50%,hsla(220,100%,50%,.04)_0,hsla(220,100%,30%,.02)_80%,transparent_100%)]" />
                </div>
                <section>
                    <div className="relative pt-32 pb-20">
                        <div className="mx-auto max-w-7xl px-6">
                            <div className="text-center">
                                <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-8">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                    Artificial Intelligence & Machine Learning Club
                                </div>
                        
                                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6">
                                    SRU × AIML CLUB
                                </h1>
                                
                                <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-12 leading-relaxed">
                                    Learn practical AI skills, build real projects, and prepare for the future of technology. 
                                    Join our community of students mastering artificial intelligence and machine learning.
                                </p>

                                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
                                    <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg">
                                        <Link to="/signup">
                                            Join the Club
                                        </Link>
                                    </Button>
                                    <Button asChild size="lg" variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-3 text-lg">
                                        <Link to="/login">
                                            Member Login
                                        </Link>
                                    </Button>
                                </div>

                                {/* Scroll Down Button */}
                                <div className="flex justify-center mb-8">
                                    <button
                                        onClick={() => {
                                            const websiteDevSection = document.getElementById('website-development');
                                            websiteDevSection?.scrollIntoView({ behavior: 'smooth' });
                                        }}
                                        className="group flex flex-col items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors duration-300"
                                        aria-label="Scroll to Website Development section"
                                    >
                                        <span className="text-sm font-medium">Scroll Down</span>
                                        <div className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center group-hover:animate-bounce">
                                            <ChevronDown className="w-4 h-4" />
                                        </div>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="mx-auto max-w-5xl px-6 mt-16">
                            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
                                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-12 text-white text-center">
                                    <div className="text-4xl mb-4">🎯</div>
                                    <h3 className="text-2xl font-semibold mb-2">Future-Ready Learning</h3>
                                    <p className="text-blue-100">Master the technologies that are shaping tomorrow</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                
                {/* About Section */}
                <section id="about" className="py-20 bg-gray-50">
                    <div className="mx-auto max-w-7xl px-6">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Join SRU × AIML Club?</h2>
                            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                                We're building the next generation of AI professionals through hands-on learning and practical experience.
                            </p>
                        </div>
                        
                        <div className="grid md:grid-cols-3 gap-8">
                            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">Learn with Peers</h3>
                                <p className="text-gray-600">
                                    Collaborate with like-minded students, share knowledge, and grow together in a supportive community environment.
                                </p>
                            </div>
                            
                            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-6">
                                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">Hands-on Projects</h3>
                                <p className="text-gray-600">
                                    Work on real-world AI applications and build a portfolio that demonstrates your skills to future employers.
                                </p>
                            </div>
                            
                            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-6">
                                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">Career Growth</h3>
                                <p className="text-gray-600">
                                    Develop skills that are in high demand and open doors to exciting career opportunities in the tech industry.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* What We Offer */}
                <section id="features" className="py-20">
                    <div className="mx-auto max-w-7xl px-6">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl font-bold text-gray-900 mb-4">What We Offer</h2>
                            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                                Comprehensive learning experiences designed to prepare you for the AI-driven future
                            </p>
                        </div>
                        
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            <div className="p-6 rounded-xl border border-gray-200 hover:border-blue-300 transition-colors">
                                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Tools Training</h3>
                                <p className="text-gray-600">Master ChatGPT, GitHub Copilot, and other cutting-edge AI tools for productivity and development.</p>
                            </div>
                            
                            <div className="p-6 rounded-xl border border-gray-200 hover:border-purple-300 transition-colors">
                                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Web Development</h3>
                                <p className="text-gray-600">Build modern web applications with AI integration using the latest frameworks and technologies.</p>
                            </div>
                            
                            <div className="p-6 rounded-xl border border-gray-200 hover:border-green-300 transition-colors">
                                <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Freelancing Skills</h3>
                                <p className="text-gray-600">Learn how to monetize your AI and development skills through freelancing and remote work.</p>
                            </div>
                            
                            <div className="p-6 rounded-xl border border-gray-200 hover:border-orange-300 transition-colors">
                                <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Portfolio Development</h3>
                                <p className="text-gray-600">Create impressive projects that showcase your skills to potential employers and clients.</p>
                            </div>
                            
                            <div className="p-6 rounded-xl border border-gray-200 hover:border-indigo-300 transition-colors">
                                <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Mentorship</h3>
                                <p className="text-gray-600">Get guidance from experienced professionals and connect with industry experts.</p>
                            </div>
                            
                            <div className="p-6 rounded-xl border border-gray-200 hover:border-red-300 transition-colors">
                                <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Certifications</h3>
                                <p className="text-gray-600">Earn certificates that validate your skills and enhance your professional profile.</p>
                            </div>
                            
                            <div className="p-6 rounded-xl border border-gray-200 hover:border-yellow-300 transition-colors">
                                <div className="w-10 h-10 bg-yellow-600 rounded-lg flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Hackathons & Challenges</h3>
                                <p className="text-gray-600">Participate in exciting hackathons, solve real-world problem statements, and win amazing prizes.</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Our Mission */}
                <section id="solution" className="py-20 bg-gray-900 text-white">
                    <div className="mx-auto max-w-4xl px-6 text-center">
                        <h2 className="text-4xl font-bold mb-8">Our Mission</h2>
                        <div className="space-y-6 text-lg leading-relaxed">
                            <p className="text-gray-300">
                                Artificial Intelligence is transforming how we work, learn, and solve problems. 
                                From writing research papers to building applications, AI tools are becoming essential skills for students and professionals.
                            </p>
                            <p className="text-white font-medium">
                                Our mission is simple: teach you to use AI effectively and help you build real, working solutions 
                                that can generate income through freelancing and career opportunities.
                            </p>
                            <p className="text-gray-300">
                                We focus on practical, hands-on learning that prepares you for the demands of the modern tech industry.
                            </p>
                        </div>
                        
                        <div className="grid md:grid-cols-3 gap-8 mt-16">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0-0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold mb-2">AI Mastery</h3>
                                <p className="text-gray-400">Learn to leverage AI tools for maximum productivity and creativity</p>
                            </div>
                            
                            <div className="text-center">
                                <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold mb-2">Real Projects</h3>
                                <p className="text-gray-400">Build functional applications that solve actual problems</p>
                            </div>
                            
                            <div className="text-center">
                                <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold mb-2">Earn Income</h3>
                                <p className="text-gray-400">Develop skills that translate directly to earning opportunities</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Team Section with Photos */}
                <section className="py-20 bg-gray-50">
                    <div className="mx-auto max-w-7xl px-6">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
                            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                                Dedicated leaders working to advance AI education and empower students with practical skills
                            </p>
                        </div>
                        
                        {/* Team Photos Grid */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                            {teamMembers.map((member, index) => (
                                <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                                    {/* Photo Container */}
                                    <div className="relative h-64 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-700 overflow-hidden">
                                        {getImagePath(member) && !imageErrors.has(index) ? (
                                            <img 
                                                src={getImagePath(member)} 
                                                alt={member.name}
                                                className="w-full h-full object-cover object-center"
                                                style={{
                                                    objectPosition: 'center top'
                                                }}
                                                onError={() => handleImageError(index)}
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border-2 border-white/30">
                                                    <span className="text-3xl font-bold text-white">
                                                        {member.name.split(' ').map(n => n[0]).join('')}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                        {/* Overlay for better text readability */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                                    </div>
                                    
                                    {/* Member Info */}
                                    <div className="p-6 text-center">
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
                                        <p className="text-blue-600 font-semibold mb-1">{member.position}</p>
                                        {member.year && (
                                            <p className="text-sm text-gray-500 mb-4">{member.year}</p>
                                        )}
                                        
                                        {/* Social Links */}
                                        <div className="flex gap-2 justify-center">
                                            {member.linkedin && (
                                                <a 
                                                    href={member.linkedin} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors"
                                                    title="LinkedIn Profile"
                                                >
                                                    <Linkedin className="w-5 h-5" />
                                                </a>
                                            )}
                                            {member.portfolio && (
                                                <a 
                                                    href={member.portfolio} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center w-10 h-10 bg-purple-600 hover:bg-purple-700 text-white rounded-full transition-colors"
                                                    title="Portfolio Website"
                                                >
                                                    <ExternalLink className="w-5 h-5" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        

                    </div>
                </section>
                
                {/* Call to Action */}
                <section id="pricing" className="py-20 bg-slate-600">
                    <div className="mx-auto max-w-4xl px-6 text-center">
                        <h2 className="text-4xl font-bold text-white mb-6">Ready to Start Your AI Journey?</h2>
                        <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                            Join SRU × AIML Club today and become part of a community that's preparing for the future of technology.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button asChild size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 text-lg">
                                <Link to="/signup">
                                    Join the Club
                                </Link>
                            </Button>
                            <Button asChild size="lg" variant="outline" className="border-white text-black hover:bg-white hover:text-blue-600 px-8 py-3 text-lg">
                                <Link to="/login">
                                    Member Login
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>
                
                {/* Developer Attribution */}
                <section id="website-development" className="py-16 bg-gray-800">
                    <div className="mx-auto max-w-6xl px-6">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold text-white mb-4">Website Development</h2>
                            <p className="text-gray-300">Built by talented developers with expertise in modern web technologies</p>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                            <div className="bg-white rounded-xl p-8 text-center">
                                <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center mx-auto mb-6">
                                    <span className="text-2xl font-bold text-white">MC</span>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">Mahesh Chitikeshi</h3>
                                <p className="text-blue-600 font-semibold mb-1">Full Stack Developer</p>
                                <p className="text-gray-600 text-sm mb-6">Club Chair & Lead Developer</p>
                                <div className="flex justify-center gap-4">
                                    <a 
                                        href="https://linkedin.com/in/mahesh-chitikeshi" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                                    >
                                        <Linkedin className="w-5 h-5" />
                                        LinkedIn
                                    </a>
                                    <a 
                                        href="https://mahesh.contact" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                                    >
                                        <ExternalLink className="w-5 h-5" />
                                        Portfolio
                                    </a>
                                </div>
                            </div>
                            
                            <div className="bg-white rounded-xl p-8 text-center">
                                <div className="w-20 h-20 rounded-full bg-green-600 flex items-center justify-center mx-auto mb-6">
                                    <span className="text-2xl font-bold text-white">NN</span>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">Nikhil Nakka</h3>
                                <p className="text-green-600 font-semibold mb-1">Web Master & Full Stack Developer</p>
                                <p className="text-gray-600 text-sm mb-6">Co-Developer & Technical Lead</p>
                                <div className="flex justify-center">
                                    <a 
                                        href="https://www.linkedin.com/in/nikhilnakka18/" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                                    >
                                        <Linkedin className="w-5 h-5" />
                                        LinkedIn
                                    </a>
                                </div>
                            </div>
                        </div>
                        
                        <div className="text-center mt-12">
                            <div className="inline-flex items-center gap-4 text-gray-400">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded bg-blue-500 flex items-center justify-center">
                                        <span className="text-white text-xs font-bold">TS</span>
                                    </div>
                                    <span>TypeScript</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded bg-cyan-500 flex items-center justify-center">
                                        <span className="text-white text-xs font-bold">R</span>
                                    </div>
                                    <span>React</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded bg-purple-500 flex items-center justify-center">
                                        <span className="text-white text-xs font-bold">V</span>
                                    </div>
                                    <span>Vite</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="bg-gray-900 py-12 text-white">
                    <div className="mx-auto max-w-7xl px-6">
                        <div className="flex flex-col md:flex-row justify-between items-center">
                            <div className="flex items-center gap-2 mb-4 md:mb-0">
                                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                                    </svg>
                                </div>
                                <span className="text-xl font-bold">SRU × AIML CLUB</span>
                            </div>
                            <div className="text-center md:text-right">
                                <p className="text-gray-300 text-sm mb-2">
                                    Empowering students with AI and ML knowledge
                                </p>
                                <p className="text-gray-400 text-xs">
                                    © 2025 SRU × AIML CLUB. All rights reserved.
                                </p>
                            </div>
                        </div>
                    </div>
                </footer>
            </main>
        </>
    )
}

const menuItems = [
    { name: 'Features', href: '#features' },
    { name: 'Solution', href: '#solution' },
    { name: 'Hackathons', href: '/hackathons' },
    { name: 'Pricing', href: '#pricing' },
    { name: 'About', href: '#about' },
]

const HeroHeader = () => {
    const [menuState, setMenuState] = React.useState(false)
    const [isScrolled, setIsScrolled] = React.useState(false)

    React.useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        if (!href.startsWith('#')) {
            setMenuState(false)
            return
        }
        e.preventDefault()
        const targetId = href.replace('#', '')
        const targetElement = document.getElementById(targetId)
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' })
            setMenuState(false) // Close mobile menu after clicking
        }
    }
    return (
        <header>
            <nav
                data-state={menuState && 'active'}
                className="fixed z-20 w-full px-2 group">
                <div className={cn('mx-auto mt-2 max-w-6xl px-6 transition-all duration-300 lg:px-12', isScrolled && 'bg-background/50 max-w-4xl rounded-2xl border backdrop-blur-lg lg:px-5')}>
                    <div className="relative flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
                        <div className="flex w-full justify-between lg:w-auto">
                            <Link
                                to="/"
                                aria-label="home"
                                className="flex items-center space-x-2">
                                <Logo />
                            </Link>

                            <button
                                onClick={() => setMenuState(!menuState)}
                                aria-label={menuState == true ? 'Close Menu' : 'Open Menu'}
                                className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden">
                                <Menu className="in-data-[state=active]:rotate-180 group-data-[state=active]:scale-0 group-data-[state=active]:opacity-0 m-auto size-6 duration-200" />
                                <X className="group-data-[state=active]:rotate-0 group-data-[state=active]:scale-100 group-data-[state=active]:opacity-100 absolute inset-0 m-auto size-6 -rotate-180 scale-0 opacity-0 duration-200" />
                            </button>
                        </div>

                        <div className="absolute inset-0 m-auto hidden size-fit lg:block">
                            <ul className="flex gap-8 text-sm">
                                {menuItems.map((item, index) => (
                                    <li key={index}>
                                        <a
                                            href={item.href}
                                            onClick={(e) => handleSmoothScroll(e, item.href)}
                                            className="text-muted-foreground hover:text-accent-foreground block duration-150 cursor-pointer">
                                            <span>{item.name}</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-background group-data-[state=active]:block lg:group-data-[state=active]:flex mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 rounded-3xl border p-6 shadow-2xl shadow-zinc-300/20 md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:gap-6 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none dark:shadow-none dark:lg:bg-transparent">
                            <div className="lg:hidden">
                                <ul className="space-y-6 text-base">
                                    {menuItems.map((item, index) => (
                                        <li key={index}>
                                            <a
                                                href={item.href}
                                                onClick={(e) => handleSmoothScroll(e, item.href)}
                                                className="text-muted-foreground hover:text-accent-foreground block duration-150 cursor-pointer">
                                                <span>{item.name}</span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="flex w-full flex-col space-y-3 sm:flex-row sm:items-center sm:gap-3 sm:space-y-0 md:w-fit">
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className={cn(isScrolled && 'lg:hidden')}>
                                    <Link to="/login">
                                        <span>Login</span>
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="sm"
                                    className={cn(isScrolled && 'lg:hidden')}>
                                    <Link to="/signup">
                                        <span>Sign Up</span>
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="sm"
                                    className={cn(isScrolled ? 'lg:inline-flex' : 'hidden')}>
                                    <Link to="/signup">
                                        <span>Get Started</span>
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    )
}

const Logo = ({ className }: { className?: string }) => {
    return (
        <div className={cn('flex items-center gap-2', className)}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-gray-800 to-black bg-clip-text text-transparent">
                SRU × AIML
            </span>
        </div>
    )
}
