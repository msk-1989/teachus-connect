'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAppStore, type Course } from '@/store/useAppStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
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
  Search,
  Filter,
  Clock,
  DollarSign,
  BookOpen,
  User,
  Shield,
  Lock,
  Eye,
  Heart,
  Award,
  Zap,
  Wifi,
  RefreshCw,
  FileText,
  BarChart3,
  Wallet,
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

const categoryFilterOptions = ['All', 'Programming', 'Mathematics', 'Science', 'Languages', 'Business', 'Arts']
const levelFilterOptions = ['All Levels', 'Beginner', 'Intermediate', 'Advanced']
const priceFilterOptions = ['Any Price', 'Free', 'Under $25', 'Under $50', '$50+']
const languageFilterOptions = ['All Languages', 'English', 'Hindi', 'Arabic', 'Spanish', 'French']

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

const courseGradients = [
  'from-emerald-500 to-teal-600',
  'from-teal-500 to-cyan-600',
  'from-emerald-600 to-green-600',
  'from-cyan-500 to-emerald-600',
  'from-green-500 to-teal-600',
  'from-teal-600 to-emerald-500',
]

function CourseDiscoverySection() {
  const { navigate } = useAppStore()
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedLevel, setSelectedLevel] = useState('All Levels')
  const [selectedPrice, setSelectedPrice] = useState('Any Price')
  const [selectedLanguage, setSelectedLanguage] = useState('All Languages')

  useEffect(() => {
    fetchFeaturedCourses()
  }, [])

  const fetchFeaturedCourses = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/courses?isFeatured=true&limit=6')
      const data = await res.json()
      if (data.courses) {
        setFeaturedCourses(data.courses)
      }
    } catch {
      // Use fallback data
      setFeaturedCourses([])
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number, currency: string, isFree: boolean) => {
    if (isFree) return 'Free'
    const symbols: Record<string, string> = { USD: '$', INR: '₹', GBP: '£', EUR: '€', AED: 'د.إ', AUD: 'A$', CAD: 'C$', SGD: 'S$', SAR: '﷼', QAR: '﷼' }
    return `${symbols[currency] || '$'}${price}`
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`h-3.5 w-3.5 ${
          i < Math.floor(rating)
            ? 'fill-amber-400 text-amber-400'
            : i < rating
            ? 'fill-amber-400/50 text-amber-400'
            : 'text-gray-300 dark:text-gray-600'
        }`}
      />
    ))
  }

  return (
    <section className="py-16 sm:py-24 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="text-center mb-8 sm:mb-12"
        >
          <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold mb-4">
            Explore Our{' '}
            <span className="text-emerald-600">Courses</span>
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover top-rated courses from expert instructors around the world
          </motion.p>
        </motion.div>

        {/* Search & Filters */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={fadeInUp}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[140px]">
                  <Filter className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categoryFilterOptions.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  {levelFilterOptions.map((level) => (
                    <SelectItem key={level} value={level}>{level}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedPrice} onValueChange={setSelectedPrice}>
                <SelectTrigger className="w-[130px]">
                  <DollarSign className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
                  <SelectValue placeholder="Price" />
                </SelectTrigger>
                <SelectContent>
                  {priceFilterOptions.map((price) => (
                    <SelectItem key={price} value={price}>{price}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger className="w-[140px]">
                  <Globe className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  {languageFilterOptions.map((lang) => (
                    <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>

        {/* Course Grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
        >
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-40 w-full" />
                <CardContent className="p-4 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-1/3" />
                </CardContent>
              </Card>
            ))
          ) : featuredCourses.length > 0 ? (
            featuredCourses.map((course, index) => (
              <motion.div key={course.id} variants={fadeInUp}>
                <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
                  {/* Thumbnail */}
                  <div className={`h-40 bg-gradient-to-br ${courseGradients[index % courseGradients.length]} relative flex items-center justify-center`}>
                    <BookOpen className="h-12 w-12 text-white/40" />
                    {course.isFree && (
                      <Badge className="absolute top-3 left-3 bg-emerald-600 text-white hover:bg-emerald-600">
                        Free
                      </Badge>
                    )}
                    {course.level && (
                      <Badge variant="secondary" className="absolute top-3 right-3 bg-white/90 text-xs capitalize">
                        {course.level}
                      </Badge>
                    )}
                  </div>

                  <CardContent className="p-4">
                    <h3 className="font-semibold text-sm mb-1 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                      {course.title}
                    </h3>
                    
                    <div className="flex items-center gap-2 mb-2">
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {course.teacher?.user?.name || 'Expert Instructor'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 mb-3">
                      {renderStars(course.rating || 0)}
                      <span className="text-xs text-muted-foreground ml-1">
                        ({course.totalReviews || 0})
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-600">
                        {formatPrice(course.price, course.currency || 'USD', course.isFree)}
                      </span>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8"
                        onClick={() => navigate('register')}
                      >
                        Enroll Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          ) : (
            // Fallback placeholder courses when no data
            Array.from({ length: 6 }).map((_, i) => {
              const placeholderCourses = [
                { title: 'Complete Python Bootcamp', teacher: 'Dr. Sarah Mitchell', rating: 4.8, reviews: 2453, price: 49.99, isFree: false, level: 'Beginner' },
                { title: 'Advanced Mathematics', teacher: 'Prof. James Wilson', rating: 4.9, reviews: 1820, price: 0, isFree: true, level: 'Intermediate' },
                { title: 'Web Development Masterclass', teacher: 'Emily Chen', rating: 4.7, reviews: 3102, price: 39.99, isFree: false, level: 'Beginner' },
                { title: 'Data Science & ML', teacher: 'Dr. Raj Patel', rating: 4.8, reviews: 2105, price: 59.99, isFree: false, level: 'Advanced' },
                { title: 'English Fluency Course', teacher: 'Maria Garcia', rating: 4.6, reviews: 890, price: 0, isFree: true, level: 'Beginner' },
                { title: 'Business Strategy', teacher: 'Alex Thompson', rating: 4.7, reviews: 1540, price: 29.99, isFree: false, level: 'Intermediate' },
              ]
              const pc = placeholderCourses[i]
              return (
                <motion.div key={i} variants={fadeInUp}>
                  <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
                    <div className={`h-40 bg-gradient-to-br ${courseGradients[i]} relative flex items-center justify-center`}>
                      <BookOpen className="h-12 w-12 text-white/40" />
                      {pc.isFree && (
                        <Badge className="absolute top-3 left-3 bg-emerald-600 text-white hover:bg-emerald-600">
                          Free
                        </Badge>
                      )}
                      <Badge variant="secondary" className="absolute top-3 right-3 bg-white/90 text-xs capitalize">
                        {pc.level}
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-sm mb-1 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                        {pc.title}
                      </h3>
                      <div className="flex items-center gap-2 mb-2">
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{pc.teacher}</span>
                      </div>
                      <div className="flex items-center gap-1 mb-3">
                        {renderStars(pc.rating)}
                        <span className="text-xs text-muted-foreground ml-1">({pc.reviews})</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-600">
                          {pc.isFree ? 'Free' : `$${pc.price}`}
                        </span>
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8"
                          onClick={() => navigate('register')}
                        >
                          Enroll Now
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })
          )}
        </motion.div>

        {/* View All Link */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="text-center"
        >
          <Button
            variant="outline"
            size="lg"
            className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950/30 gap-2"
            onClick={() => navigate('register')}
          >
            View All Courses
            <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.div>
      </div>
    </section>
  )
}

export function LandingPage() {
  const { navigate } = useAppStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('landing')}>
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
              <Button variant="ghost" onClick={() => navigate('login')}>
                Log In
              </Button>
              <Button
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => navigate('register')}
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
                    <Button variant="outline" onClick={() => { navigate('login'); setMobileMenuOpen(false) }}>
                      Log In
                    </Button>
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => { navigate('register'); setMobileMenuOpen(false) }}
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
                  onClick={() => navigate('register')}
                >
                  Start Learning
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-base px-8 h-12 border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                  onClick={() => navigate('register')}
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

        {/* Course Discovery Section */}
        <CourseDiscoverySection />

        {/* How It Works Section */}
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
                        onClick={() => navigate('register')}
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

        {/* About Hidayah Connect Section */}
        <section className="py-16 sm:py-24 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="text-center mb-12 sm:mb-16"
            >
              <motion.div variants={fadeInUp}>
                <Badge className="mb-4 bg-teal-100 text-teal-800 hover:bg-teal-100 dark:bg-teal-900/40 dark:text-teal-300 border-teal-200 dark:border-teal-800">
                  <BookOpen className="h-3 w-3 mr-1" /> Islamic Education Platform
                </Badge>
              </motion.div>
              <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold mb-4">
                About <span className="text-teal-600">Hidayah Connect</span>
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
                A specialized Islamic education platform integrated within TeachUs Connect, providing authentic, scholar-verified content for Muslim communities worldwide.
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto"
            >
              {[
                { icon: BookOpen, title: 'Quran & Tajweed', description: 'Learn Quran recitation with proper Tajweed rules from certified instructors.' },
                { icon: Globe, title: 'Multi-language Support', description: 'Courses available in Arabic, English, Urdu, Malay, and many more languages.' },
                { icon: Award, title: 'Scholar-Verified', description: 'All content is reviewed and verified by qualified Islamic scholars.' },
                { icon: Heart, title: 'Community Learning', description: 'Study circles, group discussions, and collaborative learning experiences.' },
                { icon: Shield, title: 'Authentic Sources', description: 'Content based on authentic Hadith and established Islamic scholarship.' },
                { icon: Users, title: 'All Ages Welcome', description: 'Programs designed for children, adults, and families to learn together.' },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <motion.div key={item.title} variants={fadeInUp}>
                    <Card className="h-full border hover:border-teal-200 dark:hover:border-teal-800 hover:shadow-lg transition-all duration-300 group">
                      <CardHeader>
                        <div className="w-12 h-12 rounded-lg bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center mb-3 group-hover:bg-teal-200 dark:group-hover:bg-teal-900/60 transition-colors">
                          <Icon className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                        </div>
                        <CardTitle className="text-base">{item.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </motion.div>
          </div>
        </section>

        {/* Secure Learning Section */}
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
                Secure <span className="text-emerald-600">Learning</span> Environment
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Your safety is our top priority. We implement industry-leading security measures to protect every member of our community.
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto"
            >
              {[
                { icon: Shield, title: 'Verified Teachers', description: 'Every teacher undergoes identity verification and background checks.' },
                { icon: Lock, title: 'Encrypted Data', description: 'All data is encrypted at rest and in transit using AES-256 encryption.' },
                { icon: Eye, title: 'Content Moderation', description: 'AI-powered and human-reviewed content moderation around the clock.' },
                { icon: Wifi, title: 'Safe Payments', description: 'PCI DSS compliant payment processing with fraud detection systems.' },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <motion.div key={item.title} variants={fadeInUp}>
                    <Card className="h-full border hover:border-emerald-200 dark:hover:border-emerald-800 hover:shadow-lg transition-all duration-300 text-center group">
                      <CardContent className="p-6">
                        <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mx-auto mb-4 group-hover:bg-emerald-200 dark:group-hover:bg-emerald-900/60 transition-colors">
                          <Icon className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <h3 className="font-semibold mb-2">{item.title}</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </motion.div>
          </div>
        </section>

        {/* Student Benefits Section */}
        <section className="py-16 sm:py-24 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-100px' }}
                variants={staggerContainer}
              >
                <motion.div variants={fadeInUp}>
                  <Badge className="mb-4 bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800">
                    <BookOpen className="h-3 w-3 mr-1" /> For Students
                  </Badge>
                </motion.div>
                <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold mb-4">
                  Supercharge Your <span className="text-emerald-600">Learning</span>
                </motion.h2>
                <motion.p variants={fadeInUp} className="text-muted-foreground mb-8 leading-relaxed">
                  Access 10,000+ courses from expert teachers worldwide. Learn at your own pace with AI-powered tools that adapt to your unique learning style.
                </motion.p>
                <motion.div variants={staggerContainer} className="space-y-4">
                  {[
                    { icon: BookOpen, text: '10,000+ courses across every subject and skill level' },
                    { icon: Zap, text: 'AI-powered personalized learning paths & recommendations' },
                    { icon: Award, text: 'Industry-recognized certificates of completion' },
                    { icon: BarChart3, text: 'Real-time progress tracking & performance analytics' },
                    { icon: Wallet, text: 'Free courses & affordable pricing options' },
                    { icon: Globe, text: 'Learn in 20+ languages from teachers in 150+ countries' },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <motion.div key={item.text} variants={fadeInUp} className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
                          <Icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <span className="text-sm font-medium">{item.text}</span>
                      </motion.div>
                    )
                  })}
                </motion.div>
                <motion.div variants={fadeInUp} className="mt-8">
                  <Button
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => navigate('register')}
                  >
                    Start Learning Free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6 }}
                className="relative"
              >
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Courses', value: '10K+', color: 'from-emerald-500 to-teal-600' },
                    { label: 'Teachers', value: '5K+', color: 'from-teal-500 to-cyan-600' },
                    { label: 'Countries', value: '150+', color: 'from-cyan-500 to-emerald-600' },
                    { label: 'Certificates', value: '1M+', color: 'from-emerald-600 to-green-600' },
                  ].map((stat) => (
                    <Card key={stat.label} className="overflow-hidden">
                      <div className={`h-24 bg-gradient-to-br ${stat.color} flex flex-col items-center justify-center text-white`}>
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <div className="text-xs opacity-90">{stat.label}</div>
                      </div>
                    </Card>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Tutor Benefits Section */}
        <section className="py-16 sm:py-24 bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.6 }}
                className="order-2 lg:order-1"
              >
                <Card className="border-2 border-emerald-200 dark:border-emerald-800">
                  <CardContent className="p-6 sm:p-8">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg">
                        <span className="font-medium text-sm">Monthly Earnings</span>
                        <span className="text-emerald-600 font-bold text-lg">Up to $5,000+</span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-teal-50 dark:bg-teal-950/30 rounded-lg">
                        <span className="font-medium text-sm">Revenue Share</span>
                        <span className="text-teal-600 font-bold text-lg">70-85%</span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-cyan-50 dark:bg-cyan-950/30 rounded-lg">
                        <span className="font-medium text-sm">Global Reach</span>
                        <span className="text-cyan-600 font-bold text-lg">50K+ Students</span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg">
                        <span className="font-medium text-sm">Payout Frequency</span>
                        <span className="text-emerald-600 font-bold text-lg">Bi-weekly</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-100px' }}
                variants={staggerContainer}
                className="order-1 lg:order-2"
              >
                <motion.div variants={fadeInUp}>
                  <Badge className="mb-4 bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800">
                    <GraduationCap className="h-3 w-3 mr-1" /> For Teachers
                  </Badge>
                </motion.div>
                <motion.h2 variants={fadeInUp} className="text-3xl sm:text-4xl font-bold mb-4">
                  Teach & <span className="text-emerald-600">Earn</span> Globally
                </motion.h2>
                <motion.p variants={fadeInUp} className="text-muted-foreground mb-8 leading-relaxed">
                  Share your expertise with millions of students worldwide. Create courses, conduct live classes, and earn competitive revenue — all from the comfort of your home.
                </motion.p>
                <motion.div variants={staggerContainer} className="space-y-4">
                  {[
                    { icon: Globe, text: 'Reach millions of students across 150+ countries' },
                    { icon: Wallet, text: 'Earn 70-85% revenue share on course sales' },
                    { icon: BarChart3, text: 'Detailed analytics dashboard & student insights' },
                    { icon: Award, text: 'Verified teacher badge & professional profile' },
                    { icon: Shield, text: 'Identity verification builds trust with students' },
                    { icon: Video, text: 'Live class tools with whiteboard & screen sharing' },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <motion.div key={item.text} variants={fadeInUp} className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
                          <Icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <span className="text-sm font-medium">{item.text}</span>
                      </motion.div>
                    )
                  })}
                </motion.div>
                <motion.div variants={fadeInUp} className="mt-8">
                  <Button
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => navigate('register')}
                  >
                    Start Teaching Today
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              </motion.div>
            </div>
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
                  onClick={() => navigate('register')}
                >
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-white border-white/30 hover:bg-white/10 px-8 h-12"
                  onClick={() => navigate('login')}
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
                {[
                  { label: 'About Us', action: () => navigate('about') },
                  { label: 'Courses', action: () => {} },
                  { label: 'Become a Teacher', action: () => navigate('register') },
                  { label: 'Pricing', action: () => {} },
                  { label: 'Blog', action: () => {} },
                ].map((link) => (
                  <li key={link.label}>
                    <button
                      className="text-sm text-slate-400 hover:text-emerald-400 transition-colors"
                      onClick={link.action}
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2">
                {[
                  { label: 'Terms & Conditions', action: () => navigate('terms') },
                  { label: 'Privacy Policy', action: () => navigate('privacy') },
                  { label: 'Refund Policy', action: () => navigate('refund-policy') },
                  { label: 'Community Guidelines', action: () => navigate('community-guidelines') },
                  { label: 'Help Center', action: () => {} },
                ].map((link) => (
                  <li key={link.label}>
                    <button
                      className="text-sm text-slate-400 hover:text-emerald-400 transition-colors"
                      onClick={link.action}
                    >
                      {link.label}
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
