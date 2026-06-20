'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import {
  GraduationCap,
  Video,
  Sparkles,
  Globe,
  Building,
  Users,
  CreditCard,
  Code,
  Calculator,
  FlaskConical,
  Languages,
  Briefcase,
  Palette,
  Menu,
  ArrowRight,
  Star,
  Check,
  Twitter,
  Linkedin,
  Youtube,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
} from 'lucide-react'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
}

const features = [
  { icon: Video, title: 'Live Interactive Classes', description: 'Real-time video sessions with screen sharing, whiteboards, and breakout rooms for immersive learning.' },
  { icon: Sparkles, title: 'AI-Powered Learning', description: 'Personalized learning paths, smart recommendations, and AI-assisted tutoring to accelerate progress.' },
  { icon: Globe, title: 'Global Teacher Marketplace', description: 'Connect with expert teachers worldwide. Find the perfect instructor for any subject or skill level.' },
  { icon: Building, title: 'Institute Management', description: 'Comprehensive tools for institutes to manage courses, students, teachers, and analytics effortlessly.' },
  { icon: Users, title: 'Parent Dashboard', description: 'Track your child\'s progress, attendance, and performance with real-time updates and insights.' },
  { icon: CreditCard, title: 'Multi-Currency Payments', description: 'Seamless payment processing in 50+ currencies with flexible pricing and subscription options.' },
]

const categories = [
  { icon: Code, name: 'Programming', count: 2400 },
  { icon: Calculator, name: 'Mathematics', count: 1850 },
  { icon: FlaskConical, name: 'Science', count: 1620 },
  { icon: Languages, name: 'Languages', count: 980 },
  { icon: Briefcase, name: 'Business', count: 1340 },
  { icon: Palette, name: 'Arts', count: 760 },
]

const pricingPlans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for getting started',
    features: ['Access free courses', 'Basic search & filters', 'Community forum access', '5 saved courses', 'Email support'],
    cta: 'Get Started Free',
    popular: false,
  },
  {
    name: 'Pro',
    price: '$9.99',
    period: '/month',
    description: 'Best for serious learners',
    features: ['Unlimited course access', 'AI-powered recommendations', 'Live class recordings', 'Certificate of completion', 'Priority support', 'Offline viewing', 'Progress analytics'],
    cta: 'Start Pro Trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For institutes & organizations',
    features: ['Everything in Pro', 'Institute management', 'Custom branding', 'API access', 'Dedicated account manager', 'SSO integration', 'Advanced analytics', 'Bulk enrollment'],
    cta: 'Contact Sales',
    popular: false,
  },
]

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Computer Science Student',
    avatar: 'SC',
    quote: 'TeachUs Connect completely transformed my learning experience. The AI-powered recommendations helped me discover courses I never knew I needed, and the live classes feel just like being in a real classroom.',
    rating: 5,
  },
  {
    name: 'Dr. Michael Torres',
    role: 'Mathematics Teacher',
    avatar: 'MT',
    quote: 'As an educator, this platform gives me all the tools I need to deliver engaging lessons. The interactive whiteboard and student analytics are game-changers for my teaching methodology.',
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    role: 'Parent',
    avatar: 'PS',
    quote: 'The parent dashboard gives me complete visibility into my children\'s progress. I can see their attendance, grades, and even communicate directly with their teachers. It\'s incredibly reassuring.',
    rating: 5,
  },
]

const navLinks = ['Home', 'About', 'Courses', 'Teachers', 'Institutes', 'Pricing', 'Contact']

export function LandingPage() {
  const { setCurrentView } = useAppStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('landing')}>
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-600">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Teach<span className="text-emerald-600">Us</span> Connect
              </span>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-6">
              {navLinks.map((link) => (
                <button
                  key={link}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  {link}
                </button>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-3">
              <Button variant="ghost" onClick={() => setCurrentView('login')}>
                Log In
              </Button>
              <Button
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => setCurrentView('register')}
              >
                Register
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </div>

            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <div className="flex flex-col gap-6 mt-8">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-600">
                      <GraduationCap className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-xl font-bold">
                      Teach<span className="text-emerald-600">Us</span>
                    </span>
                  </div>
                  <nav className="flex flex-col gap-3">
                    {navLinks.map((link) => (
                      <button
                        key={link}
                        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors text-left py-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {link}
                      </button>
                    ))}
                  </nav>
                  <div className="flex flex-col gap-3 pt-4 border-t">
                    <Button variant="outline" onClick={() => { setCurrentView('login'); setMobileMenuOpen(false) }}>
                      Log In
                    </Button>
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => { setCurrentView('register'); setMobileMenuOpen(false) }}
                    >
                      Register
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-background" />
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-200/30 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-200/30 rounded-full blur-3xl" />

          <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="max-w-4xl mx-auto text-center"
            >
              <motion.div variants={fadeInUp}>
                <Badge className="mb-6 bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800">
                  🎓 #1 Global EdTech Marketplace
                </Badge>
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6"
              >
                Transform Education with{' '}
                <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                  TeachUs Connect
                </span>
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto"
              >
                The world&apos;s most comprehensive EdTech platform connecting students, teachers, parents, and institutes across 150+ countries with AI-powered learning experiences.
              </motion.p>

              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
                <Button
                  size="lg"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-base px-8 h-12"
                  onClick={() => setCurrentView('register')}
                >
                  Start Learning
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-base px-8 h-12 border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                  onClick={() => setCurrentView('register')}
                >
                  Teach on TeachUs
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </motion.div>

              <motion.div
                variants={fadeInUp}
                className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 max-w-2xl mx-auto"
              >
                {[
                  { value: '50K+', label: 'Students' },
                  { value: '5K+', label: 'Teachers' },
                  { value: '1K+', label: 'Institutes' },
                  { value: '10K+', label: 'Courses' },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="text-2xl sm:text-3xl font-bold text-emerald-600">{stat.value}</div>
                    <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 sm:py-24 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="text-center mb-12 sm:mb-16"
            >
              <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold mb-4">
                Everything You Need to{' '}
                <span className="text-emerald-600">Excel</span>
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Powerful features designed for the modern education ecosystem, from interactive classrooms to AI-driven insights.
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {features.map((feature) => {
                const Icon = feature.icon
                return (
                  <motion.div key={feature.title} variants={fadeInUp}>
                    <Card className="h-full border hover:shadow-lg transition-all duration-300 hover:border-emerald-200 dark:hover:border-emerald-800 group">
                      <CardHeader>
                        <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mb-3 group-hover:bg-emerald-200 dark:group-hover:bg-emerald-900/60 transition-colors">
                          <Icon className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <CardTitle className="text-lg">{feature.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </motion.div>
          </div>
        </section>

        {/* Course Categories Section */}
        <section className="py-16 sm:py-24 bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="text-center mb-12 sm:mb-16"
            >
              <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold mb-4">
                Explore by{' '}
                <span className="text-emerald-600">Category</span>
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Browse thousands of courses across diverse subjects and find your perfect learning path.
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
            >
              {categories.map((category) => {
                const Icon = category.icon
                return (
                  <motion.div key={category.name} variants={fadeInUp}>
                    <Card className="cursor-pointer hover:shadow-md transition-all duration-300 hover:border-emerald-200 dark:hover:border-emerald-800 group text-center">
                      <CardContent className="p-6">
                        <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mx-auto mb-3 group-hover:bg-emerald-200 dark:group-hover:bg-emerald-900/60 transition-colors">
                          <Icon className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <h3 className="font-semibold text-sm mb-1">{category.name}</h3>
                        <p className="text-xs text-muted-foreground">{category.count.toLocaleString()} courses</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </motion.div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16 sm:py-24 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="text-center mb-12 sm:mb-16"
            >
              <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold mb-4">
                How It <span className="text-emerald-600">Works</span>
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Get started in just three simple steps and begin your learning journey today.
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 relative"
            >
              {/* Connecting line for desktop */}
              <div className="hidden md:block absolute top-16 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-emerald-300 via-teal-300 to-emerald-300 dark:from-emerald-700 dark:via-teal-700 dark:to-emerald-700" />

              {[
                { step: '01', title: 'Sign Up', description: 'Create your free account in seconds. Choose your role as a student, teacher, parent, or institute.' },
                { step: '02', title: 'Choose Course', description: 'Browse our extensive catalog, filter by category, level, or language, and enroll in courses that match your goals.' },
                { step: '03', title: 'Start Learning', description: 'Dive into interactive lessons, live classes, and AI-powered study tools. Track your progress in real-time.' },
              ].map((item) => (
                <motion.div key={item.step} variants={fadeInUp} className="text-center relative">
                  <div className="w-16 h-16 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xl font-bold mx-auto mb-6 relative z-10 shadow-lg shadow-emerald-200 dark:shadow-emerald-900/50">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground text-sm max-w-xs mx-auto leading-relaxed">{item.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-16 sm:py-24 bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="text-center mb-12 sm:mb-16"
            >
              <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold mb-4">
                Simple, Transparent{' '}
                <span className="text-emerald-600">Pricing</span>
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Choose the plan that fits your needs. Upgrade or downgrade anytime.
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto"
            >
              {pricingPlans.map((plan) => (
                <motion.div key={plan.name} variants={fadeInUp}>
                  <Card className={`h-full relative ${plan.popular ? 'border-emerald-500 shadow-xl shadow-emerald-100 dark:shadow-emerald-900/30' : 'border'}`}>
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge className="bg-emerald-600 text-white hover:bg-emerald-600 px-3">
                          Most Popular
                        </Badge>
                      </div>
                    )}
                    <CardHeader className="text-center pb-2">
                      <CardTitle className="text-lg font-semibold">{plan.name}</CardTitle>
                      <div className="mt-4">
                        <span className="text-4xl font-bold">{plan.price}</span>
                        <span className="text-muted-foreground text-sm">{plan.period}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <ul className="space-y-3 mb-8">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2 text-sm">
                            <Check className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Button
                        className={`w-full ${plan.popular ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}`}
                        variant={plan.popular ? 'default' : 'outline'}
                        onClick={() => setCurrentView('register')}
                      >
                        {plan.cta}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-16 sm:py-24 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="text-center mb-12 sm:mb-16"
            >
              <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold mb-4">
                What Our Users{' '}
                <span className="text-emerald-600">Say</span>
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join thousands of satisfied users who have transformed their educational journey with TeachUs Connect.
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {testimonials.map((testimonial) => (
                <motion.div key={testimonial.name} variants={fadeInUp}>
                  <Card className="h-full border hover:shadow-lg transition-shadow duration-300">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-1 mb-4">
                        {Array.from({ length: testimonial.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-6 italic">
                        &ldquo;{testimonial.quote}&rdquo;
                      </p>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                          {testimonial.avatar}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{testimonial.name}</p>
                          <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 sm:py-24 bg-gradient-to-r from-emerald-600 to-teal-600">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
            >
              <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Transform Your Education?
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-lg text-emerald-100 max-w-2xl mx-auto mb-8">
                Join 50,000+ students and 5,000+ teachers already using TeachUs Connect. Start your journey today — it&apos;s free.
              </motion.p>
              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  size="lg"
                  className="bg-white text-emerald-700 hover:bg-emerald-50 font-semibold px-8 h-12"
                  onClick={() => setCurrentView('register')}
                >
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-white border-white/30 hover:bg-white/10 px-8 h-12"
                  onClick={() => setCurrentView('login')}
                >
                  Sign In
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {/* Brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-600">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">
                  Teach<span className="text-emerald-400">Us</span> Connect
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                The world&apos;s leading EdTech marketplace connecting learners and educators across the globe with innovative technology.
              </p>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
                  <Twitter className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
                  <Linkedin className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
                  <Youtube className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                {['About Us', 'Courses', 'Become a Teacher', 'Pricing', 'Blog'].map((link) => (
                  <li key={link}>
                    <button className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2">
                {['Help Center', 'Community', 'Privacy Policy', 'Terms of Service', 'Accessibility'].map((link) => (
                  <li key={link}>
                    <button className="text-sm text-slate-400 hover:text-emerald-400 transition-colors">
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-white font-semibold mb-4">Contact Us</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-sm text-slate-400">
                  <Mail className="h-4 w-4 text-emerald-400" />
                  hello@teachusconnect.com
                </li>
                <li className="flex items-center gap-2 text-sm text-slate-400">
                  <Phone className="h-4 w-4 text-emerald-400" />
                  +1 (555) 123-4567
                </li>
                <li className="flex items-start gap-2 text-sm text-slate-400">
                  <MapPin className="h-4 w-4 text-emerald-400 mt-0.5" />
                  123 Education Lane, San Francisco, CA 94102
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-10 pt-8 text-center">
            <p className="text-sm text-slate-500">
              © 2025 TeachUs Connect. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
