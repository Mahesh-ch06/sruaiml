import React from 'react'
import { Link } from 'react-router-dom'
import {
    ArrowRight,
    Award,
    Calendar,
    Code2,
    Compass,
    ExternalLink,
    IdCard,
    Layers,
    Linkedin,
    Menu,
    Sparkles,
    Terminal,
    Trophy,
    Users,
    X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface TeamMember {
    name: string
    position: string
    year?: string
    image: string
    linkedin: string
    portfolio?: string
}

const teamMembers: TeamMember[] = [
    {
        name: "Johnson Kolluri",
        position: "Faculty Coordinator",
        image: "/images/team/johnson-kolluri.jpg",
        linkedin: "https://www.linkedin.com/in/johnson-kolluri-667a0320/",
    },
    {
        name: "Mahesh Chitikeshi",
        position: "Club Chair",
        year: "3rd Year",
        image: "/images/team/mahesh-chitikeshi.jpg",
        linkedin: "https://www.linkedin.com/in/mahesh-chitikeshi-b7a0982b9/",
        portfolio: "https://mahesh.contact/",
    },
    {
        name: "Nikhil Nakka",
        position: "Web Master",
        year: "3rd Year",
        image: "/images/team/nikhil-nakka.png",
        linkedin: "https://www.linkedin.com/in/nikhilnakka18/",
    },
    {
        name: "Maduri Vedasree",
        position: "Vice Chair",
        year: "3rd Year",
        image: "/images/team/maduri-vedasree.jpg",
        linkedin: "https://linkedin.com/in/maduri-vedasree",
    },
    {
        name: "G Kruthik Roshan",
        position: "Secretary",
        year: "3rd Year",
        image: "/images/team/g-kruthik-roshan.jpg",
        linkedin: "https://www.linkedin.com/in/kruthikroshan/",
    },
    {
        name: "To Be Announced",
        position: "Training & Development Lead",
        year: "3rd Year",
        image: "/images/team/mallika.jpg",
        linkedin: "https://linkedin.com/in/mallika",
    },
    {
        name: "Om Prakash",
        position: "Treasurer",
        year: "3rd Year",
        image: "/images/team/om-prakash.jpg",
        linkedin: "https://www.linkedin.com/in/mallepula-omprakash-goud/",
    },
    {
        name: "Ganta Charvika",
        position: "Marketing & PR Secretary",
        year: "3rd Year",
        image: "/images/team/ganta-charvika.jpg",
        linkedin: "https://linkedin.com/in/ganta-charvika",
    },
    {
        name: "Bhusarapu Ranhitha",
        position: "Content & Creative Head",
        year: "2nd Year",
        image: "/images/team/muthulatha.jpg",
        linkedin: "https://linkedin.com/in/muthulatha-r",
    },
    {
        name: "Mamidi Harshini",
        position: "Management Head",
        year: "2nd Year",
        image: "/images/team/navya-sri.jpg",
        linkedin: "https://linkedin.com/in/navya-sri",
    },
    {
        name: "Dikshita Venumuddala",
        position: "Design Lead",
        year: "1st Year",
        image: "/images/team/nandini.jpg",
        linkedin: "https://linkedin.com/in/nandini",
    },
    {
        name: "Namilikonda Keerthi",
        position: "Student Representative",
        year: "1st Year",
        image: "/images/team/alekhya.jpg",
        linkedin: "https://linkedin.com/in/alekhya",
    },
    {
        name: "Cheppela Anirudh Bharadwaj",
        position: "Digital & Social Media Head",
        year: "1st Year",
        image: "/images/team/vaishnaviu.jpg",
        linkedin: "https://linkedin.com/in/vaishnaviu",
    },
]

const portalHighlights = [
    {
        title: "Workshops & Labs",
        metric: "25+ Sessions",
        description: "Hands-on LLM, RAG, and applied ML sessions led by peer mentors.",
        icon: Terminal,
    },
    {
        title: "Activity Points Ledger",
        metric: "Live Tracking",
        description: "Earn verifiable club points from check-ins, sprints, and demos.",
        icon: Award,
    },
    {
        title: "Campus Leaderboard",
        metric: "Real-Time Rank",
        description: "Track your standing across departments and academic cohorts.",
        icon: Trophy,
    },
    {
        title: "Rewards & Digital ID",
        metric: "Club Merch",
        description: "Redeem points for club gear and verify status with your ID card.",
        icon: IdCard,
    },
]

const offerings = [
    {
        title: "Applied AI Tooling",
        description: "Build fluency with modern coding copilots, prompt workflows, and LLM APIs.",
        icon: Sparkles,
    },
    {
        title: "Full-Stack AI Apps",
        description: "Ship production web applications combining React, TypeScript, and AI workflows.",
        icon: Code2,
    },
    {
        title: "Portfolio Engineering",
        description: "Turn workshop prototypes into documented repositories recruiters can inspect.",
        icon: Layers,
    },
    {
        title: "Peer & Alumni Mentorship",
        description: "Get direct architecture reviews and career feedback from senior builders.",
        icon: Users,
    },
    {
        title: "Verified Certifications",
        description: "Earn completion records backed by real attendance and project submissions.",
        icon: Award,
    },
    {
        title: "Hackathons & Challenges",
        description: "Compete in 24-hour campus AI sprints and solve practical problem statements.",
        icon: Trophy,
    },
]

export function HeroSection() {
    const [imageErrors, setImageErrors] = React.useState<Set<number>>(new Set())

    const handleImageError = (index: number) => {
        setImageErrors((prev) => new Set(prev).add(index))
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <HeroHeader />

            <main>
                {/* Hero Section */}
                <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 bg-white border-b border-slate-200/80">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-3xl text-center">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 mb-4">
                                SR University • AI &amp; Machine Learning Chapter
                            </p>
                            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-950 leading-[1.08] mb-6">
                                SRU × AIML Club
                            </h1>
                            <p className="text-base sm:text-lg lg:text-xl text-slate-600 leading-relaxed mb-8">
                                Master practical AI engineering, ship real-world projects with fellow builders, track your club contributions, and compete in campus hackathons.
                            </p>

                            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                                <Button
                                    asChild
                                    size="lg"
                                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-7 h-11 font-semibold shadow-sm"
                                >
                                    <Link to="/signup">
                                        Join the Club
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="w-full sm:w-auto border-slate-300 bg-white text-slate-800 hover:bg-slate-50 px-7 h-11 font-semibold"
                                >
                                    <Link to="/login">Member Login</Link>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="ghost"
                                    className="w-full sm:w-auto text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-5 h-11 font-medium"
                                >
                                    <Link to="/hackathons">
                                        <Calendar className="mr-2 h-4 w-4 text-blue-600" />
                                        Hackathons
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        {/* Portal Overview Frame */}
                        <div className="mt-14 sm:mt-16 rounded-2xl border border-slate-200 bg-slate-50/80 p-2 sm:p-3 shadow-sm">
                            <div className="rounded-xl border border-slate-200/90 bg-white p-5 sm:p-7">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-slate-100">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Member Portal Overview
                                        </p>
                                        <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                                            Everything built for student builders
                                        </h2>
                                    </div>
                                    <div className="flex items-center gap-6 text-sm">
                                        <div>
                                            <span className="font-bold text-slate-900 tabular-nums-kpi">500+</span>
                                            <span className="text-slate-500 ml-1.5">Members</span>
                                        </div>
                                        <div className="h-4 w-px bg-slate-200" />
                                        <div>
                                            <span className="font-bold text-slate-900 tabular-nums-kpi">15+</span>
                                            <span className="text-slate-500 ml-1.5">Shipped Projects</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    {portalHighlights.map((item) => {
                                        const Icon = item.icon
                                        return (
                                            <div
                                                key={item.title}
                                                className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 hover:bg-white hover:border-slate-300 transition-colors"
                                            >
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="h-9 w-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                                                        <Icon className="h-4 w-4 text-blue-600" />
                                                    </div>
                                                    <span className="text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 rounded-md px-2 py-0.5">
                                                        {item.metric}
                                                    </span>
                                                </div>
                                                <h3 className="font-semibold text-slate-900 text-sm mb-1">
                                                    {item.title}
                                                </h3>
                                                <p className="text-xs text-slate-600 leading-relaxed">
                                                    {item.description}
                                                </p>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* About Section */}
                <section id="about" className="py-16 sm:py-24 bg-slate-50">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="max-w-2xl mb-12">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600 mb-2">
                                Why Join Us
                            </p>
                            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mb-3">
                                Built for Practical Mastery
                            </h2>
                            <p className="text-base sm:text-lg text-slate-600">
                                We bridge classroom theory and real software engineering through weekly labs, mentorship, and team builds.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                            {[
                                {
                                    title: "Peer Learning Community",
                                    description:
                                        "Collaborate alongside motivated SR University students, exchange code reviews, and accelerate together.",
                                    icon: Users,
                                },
                                {
                                    title: "Production AI Projects",
                                    description:
                                        "Move past toy notebooks—architect, evaluate, and ship applied machine learning applications.",
                                    icon: Code2,
                                },
                                {
                                    title: "Career & Research Readiness",
                                    description:
                                        "Build portfolio depth, hackathon experience, and technical communication that stand out.",
                                    icon: Compass,
                                },
                            ].map((card) => {
                                const Icon = card.icon
                                return (
                                    <div
                                        key={card.title}
                                        className="bg-white p-7 rounded-xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition-colors"
                                    >
                                        <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-center mb-5">
                                            <Icon className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-slate-900 mb-2">
                                            {card.title}
                                        </h3>
                                        <p className="text-sm text-slate-600 leading-relaxed">
                                            {card.description}
                                        </p>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </section>

                {/* What We Offer */}
                <section id="features" className="py-16 sm:py-24 bg-white border-y border-slate-200/80">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="max-w-2xl mb-12">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600 mb-2">
                                Curriculum &amp; Tracks
                            </p>
                            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mb-3">
                                What We Offer
                            </h2>
                            <p className="text-base sm:text-lg text-slate-600">
                                Structured hands-on programs designed to take you from fundamentals to deployed products.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {offerings.map((item) => {
                                const Icon = item.icon
                                return (
                                    <div
                                        key={item.title}
                                        className="p-6 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-white hover:border-slate-300 transition-colors"
                                    >
                                        <div className="w-9 h-9 bg-slate-900 text-white rounded-lg flex items-center justify-center mb-4">
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <h3 className="text-base font-semibold text-slate-900 mb-1.5">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm text-slate-600 leading-relaxed">
                                            {item.description}
                                        </p>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </section>

                {/* Our Mission */}
                <section id="solution" className="py-16 sm:py-24 bg-slate-950 text-white">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="max-w-3xl mx-auto text-center mb-14">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400 mb-3">
                                Our Mission
                            </p>
                            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-5">
                                Turning AI Curiosity Into Real Capability
                            </h2>
                            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                                Artificial Intelligence is reshaping software, research, and product engineering. Our mission is straightforward: help every student build fluent engineering habits and ship working AI solutions that create real career opportunities.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                            {[
                                {
                                    title: "AI Mastery",
                                    description: "Adopt modern AI tooling and model workflows for rigorous research and faster shipping.",
                                },
                                {
                                    title: "Real Projects",
                                    description: "Move beyond tutorials by collaborating on open-source club products and labs.",
                                },
                                {
                                    title: "Real Opportunities",
                                    description: "Translate practical skills into hackathon wins, freelance builds, and internships.",
                                },
                            ].map((pillar, idx) => (
                                <div
                                    key={pillar.title}
                                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-6"
                                >
                                    <div className="text-xs font-mono text-blue-400 mb-3">
                                        0{idx + 1}
                                    </div>
                                    <h3 className="text-lg font-semibold text-white mb-2">
                                        {pillar.title}
                                    </h3>
                                    <p className="text-sm text-slate-400 leading-relaxed">
                                        {pillar.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Team Section */}
                <section id="team" className="py-16 sm:py-24 bg-slate-50">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="max-w-2xl mb-12">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600 mb-2">
                                Leadership
                            </p>
                            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mb-3">
                                Meet Our Team
                            </h2>
                            <p className="text-base sm:text-lg text-slate-600">
                                Faculty advisors and student leads organizing workshops, hackathons, and open engineering tracks.
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                            {teamMembers.map((member, index) => (
                                <div
                                    key={index}
                                    className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-xs hover:border-slate-300 hover:shadow-md transition-all"
                                >
                                    <div className="relative h-56 bg-slate-100 overflow-hidden border-b border-slate-100">
                                        {member.image && !imageErrors.has(index) ? (
                                            <img
                                                src={member.image}
                                                alt={member.name}
                                                className="w-full h-full object-cover object-top"
                                                onError={() => handleImageError(index)}
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                                                <div className="w-16 h-16 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                                                    <span className="text-lg font-bold text-white">
                                                        {member.name
                                                            .split(' ')
                                                            .map((n) => n[0])
                                                            .join('')
                                                            .slice(0, 2)}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-5">
                                        <h3 className="text-base font-bold text-slate-900 truncate">
                                            {member.name}
                                        </h3>
                                        <p className="text-xs font-semibold text-blue-600 mt-0.5">
                                            {member.position}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-1 h-4">
                                            {member.year || 'Faculty Advisor'}
                                        </p>

                                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                                            {member.linkedin && (
                                                <a
                                                    href={member.linkedin}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 px-2.5 py-1.5 rounded-md transition-colors"
                                                    title="LinkedIn Profile"
                                                >
                                                    <Linkedin className="w-3.5 h-3.5" />
                                                    LinkedIn
                                                </a>
                                            )}
                                            {member.portfolio && (
                                                <a
                                                    href={member.portfolio}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-md transition-colors"
                                                    title="Portfolio Website"
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                    Portfolio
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
                <section id="pricing" className="py-16 sm:py-20 bg-white border-t border-slate-200/80">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="rounded-2xl bg-slate-950 text-white px-6 py-12 sm:px-12 sm:py-16 text-center">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400 mb-3">
                                Open to All SRU Students
                            </p>
                            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                                Ready to Start Building?
                            </h2>
                            <p className="text-base sm:text-lg text-slate-300 mb-8 max-w-2xl mx-auto">
                                Membership is free. Create your student portal account to register for upcoming workshops, earn activity points, and climb the leaderboard.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <Button
                                    asChild
                                    size="lg"
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-8 h-11 font-semibold"
                                >
                                    <Link to="/signup">Join the Club</Link>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="border-slate-700 bg-transparent text-white hover:bg-slate-800 hover:text-white px-8 h-11 font-semibold"
                                >
                                    <Link to="/login">Member Login</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Website Development Attribution */}
                <section id="website-development" className="py-16 bg-slate-50 border-t border-slate-200/80">
                    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-10">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 mb-2">
                                Platform Engineering
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950">
                                Built by Club Developers
                            </h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-white border border-slate-200/90 rounded-xl p-7 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                                            <span className="text-sm font-bold text-white">MC</span>
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900">Mahesh Chitikeshi</h3>
                                            <p className="text-xs font-semibold text-blue-600">Full Stack Developer • Club Chair</p>
                                        </div>
                                    </div>
                                    <p className="text-sm text-slate-600 mb-5">
                                        System architecture, portal workflows, rewards engine, and club administration tooling.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2.5">
                                    <a
                                        href="https://linkedin.com/in/mahesh-chitikeshi"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg transition-colors"
                                    >
                                        <Linkedin className="w-3.5 h-3.5" />
                                        LinkedIn
                                    </a>
                                    <a
                                        href="https://mahesh.contact"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-medium border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg transition-colors"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                        Portfolio
                                    </a>
                                </div>
                            </div>

                            <div className="bg-white border border-slate-200/90 rounded-xl p-7 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shrink-0">
                                            <span className="text-sm font-bold text-white">NN</span>
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900">Nikhil Nakka</h3>
                                            <p className="text-xs font-semibold text-blue-600">Web Master &amp; Full Stack Developer</p>
                                        </div>
                                    </div>
                                    <p className="text-sm text-slate-600 mb-5">
                                        Frontend UI delivery, event operations, and member platform maintenance.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2.5">
                                    <a
                                        href="https://www.linkedin.com/in/nikhilnakka18/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg transition-colors"
                                    >
                                        <Linkedin className="w-3.5 h-3.5" />
                                        LinkedIn
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="bg-slate-950 border-t border-slate-800 py-12 text-white">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                            <div>
                                <div className="flex items-center gap-2.5 mb-2">
                                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                                        </svg>
                                    </div>
                                    <span className="font-display text-lg font-bold tracking-tight">
                                        SRU × AIML Club
                                    </span>
                                </div>
                                <p className="text-slate-400 text-xs">
                                    © {new Date().getFullYear()} SRU × AIML Club. SR University, Warangal.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-300">
                                <Link to="/hackathons" className="hover:text-white transition-colors">
                                    Hackathons
                                </Link>
                                <Link to="/contact" className="hover:text-white transition-colors">
                                    Contact
                                </Link>
                                <Link to="/terms" className="hover:text-white transition-colors">
                                    Terms
                                </Link>
                                <Link to="/login" className="hover:text-white transition-colors">
                                    Member Login
                                </Link>
                            </div>
                        </div>
                    </div>
                </footer>
            </main>
        </div>
    )
}

const menuItems = [
    { name: 'About', href: '#about' },
    { name: 'Features', href: '#features' },
    { name: 'Mission', href: '#solution' },
    { name: 'Hackathons', href: '/hackathons' },
    { name: 'Team', href: '#team' },
    { name: 'Contact', href: '/contact' },
]

const HeroHeader = () => {
    const [menuState, setMenuState] = React.useState(false)
    const [isScrolled, setIsScrolled] = React.useState(false)

    React.useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 24)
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
            setMenuState(false)
        }
    }

    return (
        <header className="fixed top-0 inset-x-0 z-40">
            <nav
                className={cn(
                    'transition-all duration-200 border-b',
                    isScrolled
                        ? 'bg-white/95 backdrop-blur-md border-slate-200/90 shadow-xs'
                        : 'bg-white/80 backdrop-blur-sm border-transparent'
                )}
            >
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Link to="/" aria-label="SRU AIML Home" className="flex items-center gap-2.5 shrink-0">
                            <Logo />
                        </Link>

                        <ul className="hidden lg:flex items-center gap-7 text-sm font-medium">
                            {menuItems.map((item) => (
                                <li key={item.name}>
                                    {item.href.startsWith('/') ? (
                                        <Link
                                            to={item.href}
                                            className="text-slate-600 hover:text-slate-950 transition-colors"
                                        >
                                            {item.name}
                                        </Link>
                                    ) : (
                                        <a
                                            href={item.href}
                                            onClick={(e) => handleSmoothScroll(e, item.href)}
                                            className="text-slate-600 hover:text-slate-950 transition-colors"
                                        >
                                            {item.name}
                                        </a>
                                    )}
                                </li>
                            ))}
                        </ul>

                        <div className="hidden lg:flex items-center gap-2.5">
                            <Button asChild variant="ghost" size="sm" className="text-slate-700 hover:text-slate-950">
                                <Link to="/login">Login</Link>
                            </Button>
                            <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-white px-4">
                                <Link to="/signup">Join Club</Link>
                            </Button>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMenuState(!menuState)}
                            aria-label={menuState ? 'Close Menu' : 'Open Menu'}
                            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
                        >
                            {menuState ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
                    </div>

                    {menuState && (
                        <div className="lg:hidden pb-5 pt-3 border-t border-slate-200 space-y-4">
                            <ul className="space-y-2.5 text-sm font-medium">
                                {menuItems.map((item) => (
                                    <li key={item.name}>
                                        {item.href.startsWith('/') ? (
                                            <Link
                                                to={item.href}
                                                onClick={() => setMenuState(false)}
                                                className="block py-1.5 text-slate-700 hover:text-blue-600"
                                            >
                                                {item.name}
                                            </Link>
                                        ) : (
                                            <a
                                                href={item.href}
                                                onClick={(e) => handleSmoothScroll(e, item.href)}
                                                className="block py-1.5 text-slate-700 hover:text-blue-600"
                                            >
                                                {item.name}
                                            </a>
                                        )}
                                    </li>
                                ))}
                            </ul>
                            <div className="flex gap-2.5 pt-2">
                                <Button asChild variant="outline" size="sm" className="flex-1">
                                    <Link to="/login" onClick={() => setMenuState(false)}>Login</Link>
                                </Button>
                                <Button asChild size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                                    <Link to="/signup" onClick={() => setMenuState(false)}>Join Club</Link>
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </nav>
        </header>
    )
}

const Logo = ({ className }: { className?: string }) => {
    return (
        <div className={cn('flex items-center gap-2.5', className)}>
            <div className="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center shadow-xs">
                <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-950">
                SRU × AIML
            </span>
        </div>
    )
}
