'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { ChatPanel } from '@/components/teachus/ChatPanel'
import { CourseDetailModal } from '@/components/teachus/CourseDetailModal'
import { PaymentModal } from '@/components/teachus/PaymentModal'
import { CertificateView } from '@/components/teachus/CertificateView'

// shadcn/ui components
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { ScrollArea } from '@/components/ui/scroll-area'

// Icons
import {
  BookOpen,
  Video,
  FileText,
  MessageSquare,
  Clock,
  TrendingUp,
  Play,
  Calendar,
  Users,
  Star,
  ChevronRight,
  ChevronLeft,
  Loader2,
  GraduationCap,
  Award,
  CheckCircle,
  AlertCircle,
  Circle,
  Eye,
  Send,
  MonitorPlay,
  Search,
  Filter,
  Globe,
  DollarSign,
  ArrowRight,
  Sparkles,
  Headphones,
  CreditCard,
  Wallet,
  Shield,
  Bell,
  Download,
  Mic,
  MicOff,
  Hand,
  X,
  Plus,
  Settings,
  HelpCircle,
  Edit,
  ArrowUpRight,
  Timer,
  Pause,
  Volume2,
  FileCheck,
  ThumbsUp,
  AlertTriangle,
  ExternalLink,
  Hash,
} from 'lucide-react'

// ==================== TYPES ====================

interface Enrollment {
  id: string
  studentId: string
  courseId: string
  progress: number
  status: string
  enrolledAt: string
  completedAt: string | null
  course: {
    id: string
    title: string
    description?: string
    thumbnail?: string
    category?: string
    level: string
    language: string
    price: number
    currency: string
    isFree: boolean
    isPublished: boolean
    isFeatured: boolean
    teacherId: string
    instituteId?: string
    totalLessons: number
    totalDuration: number
    totalEnrolled: number
    rating: number
    totalReviews: number
    teacher?: {
      id: string
      user: { id: string; name: string; avatar?: string }
    }
    subjects?: SubjectData[]
  }
}

interface SubjectData {
  id: string
  name: string
  description?: string
  order: number
  chapters: ChapterData[]
}

interface ChapterData {
  id: string
  name: string
  order: number
  lessons: LessonData[]
}

interface LessonData {
  id: string
  title: string
  type: string
  duration: number
  isFree: boolean
  isPublished: boolean
  description?: string
  contentUrl?: string
  contentText?: string
}

interface AssignmentData {
  id: string
  courseId: string
  title: string
  description?: string
  dueDate: string
  type: string
  maxMarks: number
  course?: { id: string; title: string }
  submissions: AssignmentSubmissionData[]
}

interface AssignmentSubmissionData {
  id: string
  studentId: string
  content?: string
  fileUrl?: string
  marks?: number
  feedback?: string
  status: string
  submittedAt: string
  gradedAt?: string
}

interface LiveClassItem {
  id: string
  courseId: string
  teacherId: string
  title: string
  description?: string
  agoraChannel?: string
  startTime: string
  endTime?: string
  status: string
  recordingUrl?: string
  courseName?: string
  teacherName?: string
  teacherAvatar?: string
}

interface CertificateData {
  id: string
  studentId: string
  courseId: string
  enrollmentId?: string
  certificateNumber: string
  issuedAt: string
  certificateUrl?: string
  course?: { id: string; title: string }
}

interface TransactionData {
  id: string
  studentId: string
  courseId?: string
  amount: number
  currency: string
  paymentMethod: string
  transactionId?: string
  status: string
  createdAt: string
  course?: { id: string; title: string }
}

// ==================== HELPERS ====================

const gradients = [
  'from-emerald-500 to-teal-600',
  'from-teal-500 to-cyan-600',
  'from-emerald-600 to-green-700',
  'from-green-500 to-emerald-600',
  'from-cyan-500 to-teal-600',
  'from-emerald-400 to-teal-500',
]

function getGradient(id: string) {
  const idx = id ? id.charCodeAt(id.length - 1) % gradients.length : 0
  return gradients[idx]
}

function formatDuration(mins: number) {
  if (mins < 60) return `${mins}m`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  })
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit'
  })
}

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

const levelColors: Record<string, string> = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-amber-100 text-amber-700',
  advanced: 'bg-rose-100 text-rose-700',
}

const typeIcons: Record<string, React.ReactNode> = {
  video: <Video className="h-3.5 w-3.5" />,
  pdf: <FileText className="h-3.5 w-3.5" />,
  audio: <Headphones className="h-3.5 w-3.5" />,
  text: <FileText className="h-3.5 w-3.5" />,
  quiz: <FileCheck className="h-3.5 w-3.5" />,
}

const assessmentTypeColors: Record<string, string> = {
  quiz: 'bg-cyan-100 text-cyan-700',
  assignment: 'bg-amber-100 text-amber-700',
  exam: 'bg-rose-100 text-rose-700',
}

// ==================== MAIN COMPONENT ====================

export function StudentPortal() {
  const { currentUser, currentTab, currentScreen, screenParams, setCurrentTab, setCurrentScreen } = useAppStore()

  if (!currentUser) return null

  // Route to the correct screen
  switch (currentTab) {
    case 'dashboard':
      return <DashboardTab screen={currentScreen} />
    case 'browse-courses':
      return <BrowseCoursesTab screen={currentScreen} />
    case 'my-courses':
      return <MyCoursesTab screen={currentScreen} />
    case 'live-classes':
      return <LiveClassesTab screen={currentScreen} />
    case 'assessments':
      return <AssessmentsTab screen={currentScreen} />
    case 'certificates':
      return <CertificatesTab screen={currentScreen} />
    case 'wallet':
      return <WalletTab screen={currentScreen} />
    case 'reviews':
      return <ReviewsTab screen={currentScreen} />
    case 'safety':
      return <SafetyTab screen={currentScreen} />
    case 'messages':
      return <ChatPanel userId={currentUser.id} />
    case 'profile':
      return <ProfileTab screen={currentScreen} />
    default:
      return <DashboardTab screen={currentScreen} />
  }
}

// ==================== DASHBOARD TAB ====================

function DashboardTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'notifications':
      return <DashboardNotifications />
    default:
      return <DashboardHome />
  }
}

function DashboardHome() {
  const { currentUser, setCurrentScreen, setCurrentTab } = useAppStore()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [liveClasses, setLiveClasses] = useState<LiveClassItem[]>([])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const enrollRes = await fetch('/api/enrollments')
        if (enrollRes.ok) {
          const enrollData = await enrollRes.json()
          setEnrollments(enrollData.enrollments || [])
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchData()
  }, [])

  const upcomingClasses = [
    { id: '1', title: 'Physics - Wave Optics', teacher: 'Dr. Sharma', time: 'Today, 4:00 PM', status: 'starting_soon' },
    { id: '2', title: 'Mathematics - Calculus', teacher: 'Prof. Gupta', time: 'Tomorrow, 10:00 AM', status: 'scheduled' },
    { id: '3', title: 'Chemistry - Organic Reactions', teacher: 'Dr. Patel', time: 'Tomorrow, 2:00 PM', status: 'scheduled' },
  ]

  const recentActivity = [
    { id: '1', text: 'Completed Lesson: Introduction to Waves', time: '2 hours ago', icon: <CheckCircle className="h-4 w-4 text-emerald-500" /> },
    { id: '2', text: 'Submitted Assignment: Physics Lab Report', time: '5 hours ago', icon: <FileText className="h-4 w-4 text-amber-500" /> },
    { id: '3', text: 'Enrolled in: Advanced Mathematics', time: '1 day ago', icon: <BookOpen className="h-4 w-4 text-teal-500" /> },
    { id: '4', text: 'Earned certificate: Basic Physics', time: '2 days ago', icon: <Award className="h-4 w-4 text-emerald-500" /> },
  ]

  const completedLessons = enrollments.reduce((acc, e) => acc + Math.round(e.progress * e.course.totalLessons / 100), 0)
  const pendingAssignments = 3

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {currentUser?.firstName || currentUser?.name?.split(' ')[0] || 'Student'}! 👋</h1>
            <p className="text-emerald-100 mt-1">Continue your learning journey today</p>
          </div>
          <Button
            variant="secondary"
            className="bg-white/20 hover:bg-white/30 text-white border-0"
            onClick={() => setCurrentTab('browse-courses')}
          >
            <Search className="h-4 w-4 mr-2" /> Explore Courses
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Enrolled Courses', value: enrollments.length, icon: <BookOpen className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Completed Lessons', value: completedLessons, icon: <CheckCircle className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50' },
          { label: 'Upcoming Classes', value: upcomingClasses.length, icon: <Video className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Pending Assignments', value: pendingAssignments, icon: <FileText className="h-5 w-5" />, color: 'text-rose-600 bg-rose-50' },
        ].map((stat) => (
          <Card key={stat.label} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-lg ${stat.color}`}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming Classes */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Upcoming Classes</CardTitle>
              <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => setCurrentTab('live-classes')}>
                View All <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingClasses.map((cls) => (
              <div key={cls.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                  <Video className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{cls.title}</p>
                  <p className="text-xs text-muted-foreground">{cls.teacher}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-medium">{cls.time}</p>
                  {cls.status === 'starting_soon' && (
                    <Badge className="bg-emerald-100 text-emerald-700 text-[10px] mt-0.5">Starting Soon</Badge>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
              <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => setCurrentScreen('notifications')}>
                <Bell className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-64">
              <div className="space-y-3">
                {recentActivity.map((act) => (
                  <div key={act.id} className="flex items-start gap-3">
                    <div className="mt-0.5">{act.icon}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{act.text}</p>
                      <p className="text-xs text-muted-foreground">{act.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Continue Learning */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Continue Learning</CardTitle>
            <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => setCurrentTab('my-courses')}>
              All Courses <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-24 rounded-lg" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-2 w-full" />
                </div>
              ))}
            </div>
          ) : enrollments.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="h-10 w-10 mx-auto text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground mt-2">No courses enrolled yet</p>
              <Button variant="outline" size="sm" className="mt-3 border-emerald-300 text-emerald-600" onClick={() => setCurrentTab('browse-courses')}>
                Browse Courses
              </Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {enrollments.slice(0, 3).map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="rounded-lg border overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setCurrentScreen('course-modules', { courseId: enrollment.courseId })}
                >
                  <div className={`h-20 bg-gradient-to-r ${getGradient(enrollment.courseId)} flex items-center justify-center`}>
                    <BookOpen className="h-6 w-6 text-white/80" />
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium truncate">{enrollment.course.title}</p>
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                        <span>Progress</span>
                        <span>{Math.round(enrollment.progress)}%</span>
                      </div>
                      <Progress value={enrollment.progress} className="h-1.5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Browse Courses', icon: <Search className="h-5 w-5" />, tab: 'browse-courses' },
          { label: 'My Assessments', icon: <FileText className="h-5 w-5" />, tab: 'assessments' },
          { label: 'Certificates', icon: <Award className="h-5 w-5" />, tab: 'certificates' },
          { label: 'Messages', icon: <MessageSquare className="h-5 w-5" />, tab: 'messages' },
        ].map((action) => (
          <Card
            key={action.label}
            className="cursor-pointer hover:shadow-md hover:border-emerald-300 transition-all"
            onClick={() => setCurrentTab(action.tab)}
          >
            <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">{action.icon}</div>
              <p className="text-xs font-medium">{action.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function DashboardNotifications() {
  const { currentUser } = useAppStore()
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/notifications')
        if (res.ok) {
          const data = await res.json()
          setNotifications(data.notifications || [])
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchNotifications()
  }, [])

  const categories = ['all', 'class', 'assignment', 'exam', 'payment', 'message']
  const filtered = filter === 'all' ? notifications : notifications.filter((n: any) => n.category === filter)

  const markAsRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
    try {
      await fetch('/api/notifications', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isRead: true }) })
    } catch { /* empty */ }
  }

  const categoryIcons: Record<string, React.ReactNode> = {
    class: <Video className="h-4 w-4 text-teal-500" />,
    assignment: <FileText className="h-4 w-4 text-amber-500" />,
    exam: <FileCheck className="h-4 w-4 text-rose-500" />,
    payment: <CreditCard className="h-4 w-4 text-emerald-500" />,
    message: <MessageSquare className="h-4 w-4 text-cyan-500" />,
    general: <Bell className="h-4 w-4 text-muted-foreground" />,
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => useAppStore.getState().setCurrentScreen('')}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <h2 className="text-lg font-semibold">Notifications</h2>
      </div>

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList className="w-full flex overflow-x-auto">
          {categories.map(c => (
            <TabsTrigger key={c} value={c} className="text-xs capitalize flex-1">{c === 'all' ? 'All' : c}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-lg" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground mt-2">No notifications</p>
        </div>
      ) : (
        <ScrollArea className="max-h-[600px]">
          <div className="space-y-2">
            {filtered.map((n: any) => (
              <div
                key={n.id}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${n.isRead ? 'bg-background' : 'bg-emerald-50/50 border-emerald-200'}`}
                onClick={() => markAsRead(n.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{categoryIcons[n.category] || categoryIcons.general}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm ${n.isRead ? '' : 'font-semibold'}`}>{n.title}</p>
                      {!n.isRead && <div className="h-2 w-2 rounded-full bg-emerald-500" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{timeAgo(n.createdAt)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}

// ==================== BROWSE COURSES TAB ====================

function BrowseCoursesTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'course-detail':
      return <CourseDetailScreen />
    default:
      return <BrowseCoursesHome />
  }
}

function BrowseCoursesHome() {
  const { courses, setCourses, setCurrentScreen } = useAppStore()
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [levelFilter, setLevelFilter] = useState('all')
  const [priceFilter, setPriceFilter] = useState('all')
  const [languageFilter, setLanguageFilter] = useState('all')

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/courses')
        if (res.ok) {
          const data = await res.json()
          setCourses(data.courses || [])
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchCourses()
  }, [setCourses])

  const filtered = courses.filter(c => {
    if (searchQuery && !c.title.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (categoryFilter !== 'all' && c.category !== categoryFilter) return false
    if (levelFilter !== 'all' && c.level !== levelFilter) return false
    if (priceFilter === 'free' && !c.isFree) return false
    if (priceFilter === 'paid' && c.isFree) return false
    if (languageFilter !== 'all' && c.language !== languageFilter) return false
    return c.isPublished
  })

  const categories = ['all', ...Array.from(new Set(courses.map(c => c.category).filter(Boolean) as string[]))]
  const languages = ['all', ...Array.from(new Set(courses.map(c => c.language).filter(Boolean) as string[]))]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Browse Courses</h2>
        <p className="text-sm text-muted-foreground">Discover courses from expert teachers</p>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[130px] h-8 text-xs"><Filter className="h-3 w-3 mr-1" /><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              {categories.map(c => <SelectItem key={c} value={c} className="text-xs">{c === 'all' ? 'All Categories' : c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-[120px] h-8 text-xs"><SelectValue placeholder="Level" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">All Levels</SelectItem>
              <SelectItem value="beginner" className="text-xs">Beginner</SelectItem>
              <SelectItem value="intermediate" className="text-xs">Intermediate</SelectItem>
              <SelectItem value="advanced" className="text-xs">Advanced</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priceFilter} onValueChange={setPriceFilter}>
            <SelectTrigger className="w-[110px] h-8 text-xs"><DollarSign className="h-3 w-3 mr-1" /><SelectValue placeholder="Price" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">All Prices</SelectItem>
              <SelectItem value="free" className="text-xs">Free</SelectItem>
              <SelectItem value="paid" className="text-xs">Paid</SelectItem>
            </SelectContent>
          </Select>
          <Select value={languageFilter} onValueChange={setLanguageFilter}>
            <SelectTrigger className="w-[120px] h-8 text-xs"><Globe className="h-3 w-3 mr-1" /><SelectValue placeholder="Language" /></SelectTrigger>
            <SelectContent>
              {languages.map(l => <SelectItem key={l} value={l} className="text-xs">{l === 'all' ? 'All Languages' : l.toUpperCase()}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-36 rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <Search className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground mt-2">No courses found</p>
          <p className="text-xs text-muted-foreground">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((course) => (
            <Card
              key={course.id}
              className="overflow-hidden cursor-pointer hover:shadow-lg transition-all"
              onClick={() => setCurrentScreen('course-detail', { courseId: course.id })}
            >
              <div className={`h-32 bg-gradient-to-r ${getGradient(course.id)} flex items-center justify-center relative`}>
                <GraduationCap className="h-8 w-8 text-white/60" />
                {course.isFree && <Badge className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px]">FREE</Badge>}
                {course.isFeatured && <Badge className="absolute top-2 left-2 bg-amber-500 text-white text-[10px]">Featured</Badge>}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm line-clamp-2">{course.title}</h3>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="secondary" className={`text-[10px] ${levelColors[course.level] || ''}`}>
                    {course.level}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{course.totalLessons} lessons</span>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                    <span className="text-xs font-medium">{course.rating.toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">({course.totalReviews})</span>
                  </div>
                  <span className="text-sm font-bold text-emerald-600">
                    {course.isFree ? 'Free' : `${course.currency === 'INR' ? '₹' : '$'}${course.price}`}
                  </span>
                </div>
                {course.teacher && (
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t">
                    <Avatar className="h-5 w-5">
                      <AvatarFallback className="text-[8px] bg-emerald-100 text-emerald-700">{course.teacher.user.name?.[0]}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">{course.teacher.user.name}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function CourseDetailScreen() {
  const { screenParams, setCurrentScreen, setCurrentTab } = useAppStore()
  const [showPayment, setShowPayment] = useState(false)
  const [paymentCourse, setPaymentCourse] = useState<any>(null)
  const courseId = screenParams.courseId

  const handleEnroll = (course: any) => {
    if (course.isFree) {
      // Free enrollment - redirect to my courses
      setCurrentTab('my-courses')
    } else {
      setPaymentCourse(course)
      setShowPayment(true)
    }
  }

  return (
    <div>
      <CourseDetailModal
        courseId={courseId}
        open={true}
        onClose={() => setCurrentScreen('')}
        onEnroll={handleEnroll}
      />
      <PaymentModal
        course={paymentCourse ? { id: paymentCourse.id, title: paymentCourse.title, price: paymentCourse.price, currency: paymentCourse.currency, isFree: paymentCourse.isFree } : null}
        open={showPayment}
        onClose={() => setShowPayment(false)}
        onSuccess={() => { setShowPayment(false); setCurrentTab('my-courses') }}
      />
    </div>
  )
}

// ==================== MY COURSES TAB ====================

function MyCoursesTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'course-modules':
      return <CourseModulesScreen />
    case 'lesson-player':
      return <LessonPlayerScreen />
    case 'lesson-notes':
      return <LessonNotesScreen />
    case 'download-materials':
      return <DownloadMaterialsScreen />
    case 'course-progress':
      return <CourseProgressScreen />
    default:
      return <MyCoursesHome />
  }
}

function MyCoursesHome() {
  const { currentUser, setCurrentScreen } = useAppStore()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEnrollments = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/enrollments')
        if (res.ok) {
          const data = await res.json()
          setEnrollments(data.enrollments || [])
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchEnrollments()
  }, [])

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">My Courses</h2>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-32 rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      ) : enrollments.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground mt-2">You haven&apos;t enrolled in any courses yet</p>
          <Button variant="outline" size="sm" className="mt-3 border-emerald-300 text-emerald-600" onClick={() => useAppStore.getState().setCurrentTab('browse-courses')}>
            Browse Courses
          </Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrollments.map((enrollment) => (
            <Card
              key={enrollment.id}
              className="overflow-hidden cursor-pointer hover:shadow-lg transition-all"
              onClick={() => setCurrentScreen('course-modules', { courseId: enrollment.courseId })}
            >
              <div className={`h-28 bg-gradient-to-r ${getGradient(enrollment.courseId)} flex items-center justify-center relative`}>
                <BookOpen className="h-7 w-7 text-white/60" />
                {enrollment.status === 'completed' && (
                  <Badge className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px]">
                    <CheckCircle className="h-3 w-3 mr-0.5" /> Completed
                  </Badge>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm line-clamp-2">{enrollment.course.title}</h3>
                {enrollment.course.teacher && (
                  <p className="text-xs text-muted-foreground mt-1">{enrollment.course.teacher.user.name}</p>
                )}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{Math.round(enrollment.progress)}%</span>
                  </div>
                  <Progress value={enrollment.progress} className="h-2" />
                </div>
                <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                  <span>{enrollment.course.totalLessons} lessons</span>
                  <span>{formatDuration(enrollment.course.totalDuration)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function CourseModulesScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const courseId = screenParams.courseId
  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCourse = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/courses/${courseId}`)
        if (res.ok) {
          const data = await res.json()
          setCourse(data.course || data)
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    if (courseId) fetchCourse()
  }, [courseId])

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
    )
  }

  const subjects = course?.subjects || []

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
          <ChevronLeft className="h-4 w-4 mr-1" /> My Courses
        </Button>
      </div>

      <div className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-5 text-white">
        <h2 className="text-lg font-bold">{course?.title || 'Course'}</h2>
        <p className="text-emerald-100 text-sm mt-1">{course?.totalLessons || 0} lessons · {formatDuration(course?.totalDuration || 0)}</p>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600" onClick={() => setCurrentScreen('course-progress', { courseId })}>
          <TrendingUp className="h-3.5 w-3.5 mr-1" /> Progress
        </Button>
        <Button variant="outline" size="sm" onClick={() => setCurrentScreen('download-materials', { courseId })}>
          <Download className="h-3.5 w-3.5 mr-1" /> Materials
        </Button>
      </div>

      {subjects.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground mt-2">No content available yet</p>
        </div>
      ) : (
        <Accordion type="multiple" className="space-y-2">
          {subjects.map((subject: SubjectData) => (
            <AccordionItem key={subject.id} value={subject.id} className="border rounded-lg px-4">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline py-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-emerald-500" />
                  {subject.name}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                {subject.chapters.map((chapter: ChapterData) => (
                  <div key={chapter.id} className="mb-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{chapter.name}</p>
                    <div className="space-y-1">
                      {chapter.lessons.map((lesson: LessonData) => (
                        <div
                          key={lesson.id}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => setCurrentScreen('lesson-player', { lessonId: lesson.id, courseId })}
                        >
                          <div className="p-1.5 rounded bg-muted">
                            {typeIcons[lesson.type] || typeIcons.text}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm truncate">{lesson.title}</p>
                            <p className="text-xs text-muted-foreground capitalize">{lesson.type} · {formatDuration(lesson.duration)}</p>
                          </div>
                          <Play className="h-4 w-4 text-emerald-500 shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  )
}

function LessonPlayerScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const lessonId = screenParams.lessonId
  const courseId = screenParams.courseId
  const [completed, setCompleted] = useState(false)

  // Mock lesson data
  const lesson: LessonData = {
    id: lessonId || '1',
    title: 'Introduction to Wave Optics',
    type: screenParams.lessonType || 'video',
    duration: 45,
    isFree: true,
    isPublished: true,
    description: 'This lesson covers the fundamental concepts of wave optics including interference, diffraction, and polarization. You will learn about Huygens principle and its applications.',
    contentText: 'Wave optics is a branch of optics that studies phenomena like interference, diffraction, and polarization. Unlike ray optics, wave optics considers the wave nature of light...',
  }

  if (!lesson) {
    return <div className="space-y-4"><Skeleton className="h-64" /><Skeleton className="h-8 w-64" /><Skeleton className="h-20" /></div>
  }

  const renderPlayer = () => {
    switch (lesson.type) {
      case 'video':
        return (
          <div className="rounded-xl bg-gray-900 aspect-video flex flex-col items-center justify-center text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 to-teal-900/20" />
            <MonitorPlay className="h-16 w-16 text-white/50 mb-4" />
            <p className="text-sm text-white/70">Video Player</p>
            <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-3">
              <div className="flex items-center gap-3">
                <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 h-8 w-8">
                  <Play className="h-4 w-4" />
                </Button>
                <div className="flex-1 h-1 bg-white/30 rounded-full">
                  <div className="h-1 bg-emerald-500 rounded-full w-1/3" />
                </div>
                <span className="text-xs text-white/70">15:30 / 45:00</span>
                <Button size="icon" variant="ghost" className="text-white hover:bg-white/20 h-8 w-8">
                  <Volume2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )
      case 'pdf':
        return (
          <div className="rounded-xl border-2 border-dashed border-muted bg-muted/20 aspect-video flex flex-col items-center justify-center">
            <FileText className="h-16 w-16 text-muted-foreground/50 mb-4" />
            <p className="text-sm text-muted-foreground">PDF Viewer</p>
            <div className="flex items-center gap-2 mt-3">
              <Button variant="outline" size="sm"><ChevronLeft className="h-3.5 w-3.5" /> Prev</Button>
              <span className="text-xs text-muted-foreground">Page 1 of 12</span>
              <Button variant="outline" size="sm">Next <ChevronRight className="h-3.5 w-3.5" /></Button>
            </div>
          </div>
        )
      case 'audio':
        return (
          <div className="rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 p-8 flex flex-col items-center justify-center">
            <Headphones className="h-16 w-16 text-emerald-500/50 mb-4" />
            <p className="text-sm text-muted-foreground mb-4">Audio Player</p>
            <div className="w-full max-w-md">
              <div className="flex items-center gap-1 mb-3 justify-center">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div key={i} className={`w-1 rounded-full ${i < 15 ? 'bg-emerald-500' : 'bg-emerald-200'}`} style={{ height: `${Math.random() * 24 + 8}px` }} />
                ))}
              </div>
              <div className="flex items-center justify-center gap-4">
                <Button variant="outline" size="icon" className="h-8 w-8"><ChevronLeft className="h-4 w-4" /></Button>
                <Button className="h-10 w-10 rounded-full bg-emerald-600 hover:bg-emerald-700"><Play className="h-4 w-4" /></Button>
                <Button variant="outline" size="icon" className="h-8 w-8"><ChevronRight className="h-4 w-4" /></Button>
                <Select defaultValue="1x">
                  <SelectTrigger className="w-16 h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0.5x" className="text-xs">0.5x</SelectItem>
                    <SelectItem value="1x" className="text-xs">1x</SelectItem>
                    <SelectItem value="1.5x" className="text-xs">1.5x</SelectItem>
                    <SelectItem value="2x" className="text-xs">2x</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )
      default:
        return (
          <div className="rounded-xl border p-6 bg-muted/20">
            <p className="text-sm whitespace-pre-line">{lesson.contentText || lesson.description || 'No content available.'}</p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('course-modules', { courseId })}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back to Modules
        </Button>
      </div>

      {/* Player Area */}
      {renderPlayer()}

      {/* Lesson Info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-[10px] capitalize">{lesson.type}</Badge>
            <h2 className="text-lg font-bold">{lesson.title}</h2>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{formatDuration(lesson.duration)} · {lesson.description?.slice(0, 80)}...</p>
        </div>
        <Button
          className={completed ? 'bg-emerald-600' : 'bg-emerald-600 hover:bg-emerald-700'}
          onClick={() => setCompleted(!completed)}
        >
          {completed ? <CheckCircle className="h-4 w-4 mr-2" /> : <Circle className="h-4 w-4 mr-2" />}
          {completed ? 'Completed' : 'Mark Complete'}
        </Button>
      </div>

      {/* Lesson Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" disabled>
          <ChevronLeft className="h-4 w-4 mr-1" /> Previous
        </Button>
        <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600" onClick={() => setCurrentScreen('lesson-notes', { lessonId, courseId })}>
          <FileText className="h-3.5 w-3.5 mr-1" /> Notes
        </Button>
        <Button variant="outline" size="sm">
          Next <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>

      {/* Description */}
      {lesson.description && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">About this lesson</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{lesson.description}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function LessonNotesScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('lesson-player', { lessonId: screenParams.lessonId, courseId: screenParams.courseId })}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back to Lesson
        </Button>
        <h2 className="text-lg font-semibold">Lesson Notes</h2>
      </div>
      <Card>
        <CardContent className="p-6">
          <div className="prose prose-sm max-w-none">
            <h3 className="text-base font-semibold text-emerald-700">Key Concepts</h3>
            <ul className="space-y-2 mt-2 text-sm text-muted-foreground">
              <li>Wave optics considers the wave nature of light</li>
              <li>Huygens principle: Every point on a wavefront acts as a source of secondary wavelets</li>
              <li>Interference occurs when two coherent waves superimpose</li>
              <li>Diffraction is the bending of light around obstacles</li>
            </ul>
            <Separator className="my-4" />
            <h3 className="text-base font-semibold text-emerald-700">Important Formulas</h3>
            <div className="bg-muted/50 rounded-lg p-4 mt-2 space-y-2 text-sm font-mono">
              <p>Path difference: Δ = d sin θ</p>
              <p>Fringe width: β = λD/d</p>
              <p>Diffraction: a sin θ = nλ</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function DownloadMaterialsScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()

  const materials = [
    { id: '1', name: 'Course Syllabus', type: 'PDF', size: '2.4 MB' },
    { id: '2', name: 'Lecture Slides - Chapter 1', type: 'PDF', size: '5.1 MB' },
    { id: '3', name: 'Practice Problems Set', type: 'PDF', size: '1.8 MB' },
    { id: '4', name: 'Reference Notes', type: 'PDF', size: '3.2 MB' },
    { id: '5', name: 'Audio Summary', type: 'MP3', size: '12.5 MB' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('course-modules', { courseId: screenParams.courseId })}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <h2 className="text-lg font-semibold">Download Materials</h2>
      </div>
      <div className="space-y-2">
        {materials.map((mat) => (
          <Card key={mat.id}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                {mat.type === 'PDF' ? <FileText className="h-5 w-5" /> : <Headphones className="h-5 w-5" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{mat.name}</p>
                <p className="text-xs text-muted-foreground">{mat.type} · {mat.size}</p>
              </div>
              <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600">
                <Download className="h-3.5 w-3.5 mr-1" /> Download
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function CourseProgressScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()

  const mockProgress = {
    completedLessons: 12,
    totalLessons: 24,
    timeSpent: 720,
    completionPct: 50,
    lastAccessed: '2 hours ago',
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('course-modules', { courseId: screenParams.courseId })}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <h2 className="text-lg font-semibold">Course Progress</h2>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-emerald-600">{mockProgress.completionPct}%</p>
            <p className="text-xs text-muted-foreground mt-1">Completion</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-teal-600">{mockProgress.completedLessons}/{mockProgress.totalLessons}</p>
            <p className="text-xs text-muted-foreground mt-1">Lessons Completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-amber-600">{formatDuration(mockProgress.timeSpent)}</p>
            <p className="text-xs text-muted-foreground mt-1">Time Spent</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Overall Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={mockProgress.completionPct} className="h-3" />
          <p className="text-xs text-muted-foreground mt-2">Last accessed {mockProgress.lastAccessed}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Lesson History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {['Introduction to Wave Optics', 'Interference of Light', 'Young\'s Double Slit Experiment', 'Diffraction Patterns'].map((title, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span className="text-sm flex-1">{title}</span>
                <Badge variant="secondary" className="text-[10px] bg-emerald-100 text-emerald-700">Completed</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== LIVE CLASSES TAB ====================

function LiveClassesTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'class-lobby':
      return <ClassLobbyScreen />
    case 'class-session':
      return <ClassSessionScreen />
    case 'class-completed':
      return <ClassCompletedScreen />
    default:
      return <LiveClassesHome />
  }
}

function LiveClassesHome() {
  const { setCurrentScreen } = useAppStore()
  const [liveClasses, setLiveClasses] = useState<LiveClassItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchClasses = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/courses')
        // Mock live classes for now
        setLiveClasses([
          { id: '1', courseId: '1', teacherId: '1', title: 'Physics - Wave Optics Live Session', startTime: new Date(Date.now() + 3600000).toISOString(), status: 'scheduled', teacherName: 'Dr. Sharma', courseName: 'Physics 101' },
          { id: '2', courseId: '2', teacherId: '2', title: 'Mathematics - Calculus Review', startTime: new Date(Date.now() + 86400000).toISOString(), status: 'scheduled', teacherName: 'Prof. Gupta', courseName: 'Advanced Mathematics' },
          { id: '3', courseId: '1', teacherId: '1', title: 'Physics - Thermodynamics', startTime: new Date(Date.now() - 86400000).toISOString(), endTime: new Date(Date.now() - 82800000).toISOString(), status: 'completed', recordingUrl: '#', teacherName: 'Dr. Sharma', courseName: 'Physics 101' },
        ])
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchClasses()
  }, [])

  const upcoming = liveClasses.filter(c => c.status === 'scheduled')
  const past = liveClasses.filter(c => c.status === 'completed')

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Live Classes</h2>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 rounded-lg" />)}
        </div>
      ) : (
        <>
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">UPCOMING CLASSES</h3>
            <div className="space-y-3">
              {upcoming.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No upcoming classes</p>
              ) : (
                upcoming.map((cls) => (
                  <Card key={cls.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                        <Video className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{cls.title}</p>
                        <p className="text-xs text-muted-foreground">{cls.teacherName} · {cls.courseName}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{formatDateTime(cls.startTime)}</span>
                        </div>
                      </div>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentScreen('class-lobby', { classId: cls.id })}>
                        Join Lobby
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">PAST RECORDINGS</h3>
            <div className="space-y-3">
              {past.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No past recordings</p>
              ) : (
                past.map((cls) => (
                  <Card key={cls.id}>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <MonitorPlay className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{cls.title}</p>
                        <p className="text-xs text-muted-foreground">{cls.teacherName} · {formatDate(cls.startTime)}</p>
                      </div>
                      <Button variant="outline" size="sm" disabled={!cls.recordingUrl}>
                        <Play className="h-3.5 w-3.5 mr-1" /> Watch
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function ClassLobbyScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const [countdown, setCountdown] = useState('05:30')

  useEffect(() => {
    const timer = setInterval(() => {
      // Mock countdown
      setCountdown(prev => {
        const [m, s] = prev.split(':').map(Number)
        const total = m * 60 + s - 1
        if (total <= 0) { clearInterval(timer); return '00:00' }
        return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Live Classes
      </Button>

      <div className="max-w-md mx-auto text-center space-y-6">
        <div className="h-20 w-20 rounded-full bg-emerald-100 mx-auto flex items-center justify-center">
          <Video className="h-8 w-8 text-emerald-600" />
        </div>

        <div>
          <h2 className="text-xl font-bold">Physics - Wave Optics</h2>
          <p className="text-sm text-muted-foreground mt-1">with Dr. Sharma</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-2">Class starts in</p>
            <p className="text-4xl font-bold text-emerald-600 font-mono">{countdown}</p>
          </CardContent>
        </Card>

        <div className="space-y-2 text-left">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">Today at 4:00 PM</span>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">Duration: 1 hour</span>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">24 students joining</span>
          </div>
        </div>

        <Button
          className="w-full bg-emerald-600 hover:bg-emerald-700"
          size="lg"
          onClick={() => setCurrentScreen('class-session', { classId: screenParams.classId })}
          disabled={countdown !== '00:00'}
        >
          <Video className="h-4 w-4 mr-2" />
          {countdown === '00:00' ? 'Join Class Now' : 'Waiting to Start...'}
        </Button>
      </div>
    </div>
  )
}

function ClassSessionScreen() {
  const { setCurrentScreen } = useAppStore()
  const [chatMessages, setChatMessages] = useState([
    { id: '1', user: 'Rahul', message: 'Hello everyone!', time: '4:01 PM' },
    { id: '2', user: 'Priya', message: 'Hi! Excited for this session', time: '4:02 PM' },
    { id: '3', user: 'Dr. Sharma', message: 'Welcome! Let\'s start with wave optics basics', time: '4:03 PM' },
  ])
  const [chatInput, setChatInput] = useState('')
  const [handRaised, setHandRaised] = useState(false)
  const [micOn, setMicOn] = useState(false)

  const sendMessage = () => {
    if (!chatInput.trim()) return
    setChatMessages(prev => [...prev, { id: Date.now().toString(), user: 'You', message: chatInput, time: formatTime(new Date().toISOString()) }])
    setChatInput('')
  }

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Video Area */}
        <div className="lg:col-span-2">
          <div className="rounded-xl bg-gray-900 aspect-video flex flex-col items-center justify-center text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/30 to-teal-900/30" />
            <div className="relative z-10 text-center">
              <Avatar className="h-16 w-16 mx-auto mb-3">
                <AvatarFallback className="bg-emerald-600 text-white text-lg">DS</AvatarFallback>
              </Avatar>
              <p className="text-sm text-white/80">Dr. Sharma is presenting</p>
              <Badge className="bg-red-500 text-white mt-2 text-[10px]">
                <Circle className="h-2 w-2 mr-1 fill-current" /> LIVE
              </Badge>
            </div>
            {/* Participant video thumbnails */}
            <div className="absolute bottom-3 right-3 flex gap-2">
              {['R', 'P', 'A'].map((initial, i) => (
                <div key={i} className="h-16 w-20 rounded-lg bg-white/10 flex items-center justify-center text-xs text-white/60">
                  {initial}
                </div>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3 mt-3">
            <Button
              variant="outline"
              size="icon"
              className={`h-10 w-10 rounded-full ${micOn ? 'bg-emerald-100 border-emerald-300' : ''}`}
              onClick={() => setMicOn(!micOn)}
            >
              {micOn ? <Mic className="h-4 w-4 text-emerald-600" /> : <MicOff className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className={`h-10 w-10 rounded-full ${handRaised ? 'bg-amber-100 border-amber-300' : ''}`}
              onClick={() => setHandRaised(!handRaised)}
            >
              <Hand className={`h-4 w-4 ${handRaised ? 'text-amber-600' : ''}`} />
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="rounded-full"
              onClick={() => setCurrentScreen('class-completed')}
            >
              <X className="h-4 w-4 mr-1" /> Leave Class
            </Button>
          </div>
        </div>

        {/* Chat Sidebar */}
        <Card className="flex flex-col h-[500px]">
          <CardHeader className="pb-2 shrink-0">
            <CardTitle className="text-sm font-semibold">Class Chat</CardTitle>
          </CardHeader>
          <ScrollArea className="flex-1 px-4">
            <div className="space-y-3 pb-2">
              {chatMessages.map((msg) => (
                <div key={msg.id}>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-emerald-600">{msg.user}</span>
                    <span className="text-[10px] text-muted-foreground">{msg.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{msg.message}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="p-3 border-t shrink-0">
            <div className="flex gap-2">
              <Input
                placeholder="Type a message..."
                className="h-8 text-xs"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              />
              <Button size="icon" className="h-8 w-8 bg-emerald-600 hover:bg-emerald-700" onClick={sendMessage}>
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Participants */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Participants (25)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {['Dr. Sharma (Teacher)', 'Rahul K.', 'Priya S.', 'Amit M.', 'Sneha R.', '+20 more'].map((name, i) => (
              <Badge key={i} variant="secondary" className="text-xs">{name}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ClassCompletedScreen() {
  const { setCurrentScreen } = useAppStore()

  return (
    <div className="max-w-md mx-auto text-center space-y-6 py-8">
      <div className="h-20 w-20 rounded-full bg-emerald-100 mx-auto flex items-center justify-center">
        <CheckCircle className="h-10 w-10 text-emerald-600" />
      </div>
      <div>
        <h2 className="text-xl font-bold">Class Ended</h2>
        <p className="text-sm text-muted-foreground mt-1">Physics - Wave Optics Live Session</p>
      </div>

      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Duration</span>
            <span className="font-medium">1 hour 5 mins</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Attendance</span>
            <Badge className="bg-emerald-100 text-emerald-700 text-xs">Marked Present</Badge>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Recording</span>
            <Badge variant="secondary" className="text-xs">Available in 2 hours</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button variant="outline" className="flex-1" onClick={() => setCurrentScreen('')}>
          Back to Classes
        </Button>
        <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={() => useAppStore.getState().setCurrentTab('my-courses')}>
          Continue Learning
        </Button>
      </div>
    </div>
  )
}

// ==================== ASSESSMENTS TAB ====================

function AssessmentsTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'assessment-detail':
      return <AssessmentDetailScreen />
    case 'assessment-attempt':
      return <AssessmentAttemptScreen />
    case 'assessment-result':
      return <AssessmentResultScreen />
    default:
      return <AssessmentsHome />
  }
}

function AssessmentsHome() {
  const { setCurrentScreen } = useAppStore()
  const [assignments, setAssignments] = useState<AssignmentData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/assignments')
        if (res.ok) {
          const data = await res.json()
          setAssignments(data.assignments || [])
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchData()
  }, [])

  // Add some mock data if API returns empty
  const displayData = assignments.length > 0 ? assignments : [
    { id: '1', courseId: '1', title: 'Wave Optics Quiz', description: 'Test your understanding of wave optics', dueDate: new Date(Date.now() + 86400000 * 3).toISOString(), type: 'quiz', maxMarks: 50, course: { id: '1', title: 'Physics 101' }, submissions: [] },
    { id: '2', courseId: '2', title: 'Calculus Assignment #3', description: 'Solve integration problems', dueDate: new Date(Date.now() + 86400000 * 5).toISOString(), type: 'assignment', maxMarks: 100, course: { id: '2', title: 'Advanced Mathematics' }, submissions: [] },
    { id: '3', courseId: '1', title: 'Mid-term Exam', description: 'Comprehensive exam covering chapters 1-5', dueDate: new Date(Date.now() + 86400000 * 7).toISOString(), type: 'exam', maxMarks: 200, course: { id: '1', title: 'Physics 101' }, submissions: [{ id: 's1', studentId: '1', status: 'graded', marks: 165, submittedAt: new Date().toISOString() }] },
  ]

  const getStatusBadge = (a: any) => {
    const submitted = a.submissions?.some((s: any) => s.studentId === useAppStore.getState().currentUser?.id)
    if (submitted) return <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">Submitted</Badge>
    const dueDate = new Date(a.dueDate)
    if (dueDate < new Date()) return <Badge className="bg-red-100 text-red-700 text-[10px]">Overdue</Badge>
    return <Badge className="bg-amber-100 text-amber-700 text-[10px]">Pending</Badge>
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Assessments</h2>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
      ) : displayData.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground mt-2">No assessments found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayData.map((a) => (
            <Card key={a.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setCurrentScreen('assessment-detail', { assessmentId: a.id })}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-2.5 rounded-lg bg-muted shrink-0">
                  {a.type === 'quiz' ? <FileCheck className="h-5 w-5 text-cyan-600" /> :
                   a.type === 'exam' ? <AlertCircle className="h-5 w-5 text-rose-600" /> :
                   <FileText className="h-5 w-5 text-amber-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate">{a.title}</p>
                    <Badge className={`text-[10px] ${assessmentTypeColors[a.type] || ''}`}>{a.type}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{a.course?.title || `Course ${a.courseId}`}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> Due: {formatDate(a.dueDate)}</span>
                    <span className="text-xs text-muted-foreground">Max: {a.maxMarks} marks</span>
                  </div>
                </div>
                {getStatusBadge(a)}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function AssessmentDetailScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const assessmentId = screenParams.assessmentId

  // Mock assessment detail
  const assessment = {
    id: assessmentId,
    title: 'Wave Optics Quiz',
    type: 'quiz',
    maxMarks: 50,
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString(),
    timeLimit: 30,
    instructions: [
      'This quiz contains 10 multiple choice questions.',
      'Each question carries 5 marks.',
      'There is no negative marking.',
      'You can navigate between questions.',
      'The quiz will auto-submit when the timer runs out.',
    ],
    totalQuestions: 10,
  }

  return (
    <div className="space-y-4 max-w-lg mx-auto">
      <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Assessments
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge className={`text-xs ${assessmentTypeColors[assessment.type]}`}>{assessment.type}</Badge>
            <CardTitle className="text-lg">{assessment.title}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Max Marks</p>
              <p className="text-lg font-bold">{assessment.maxMarks}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Time Limit</p>
              <p className="text-lg font-bold">{assessment.timeLimit} mins</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Questions</p>
              <p className="text-lg font-bold">{assessment.totalQuestions}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Due Date</p>
              <p className="text-sm font-bold">{formatDate(assessment.dueDate)}</p>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-sm font-semibold mb-2">Instructions</h3>
            <ul className="space-y-2">
              {assessment.instructions.map((inst, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-emerald-500 mt-0.5">•</span>
                  {inst}
                </li>
              ))}
            </ul>
          </div>

          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" size="lg" onClick={() => setCurrentScreen('assessment-attempt', { assessmentId })}>
            <Play className="h-4 w-4 mr-2" /> Start Assessment
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function AssessmentAttemptScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [timeLeft, setTimeLeft] = useState(1800) // 30 mins

  const questions = [
    { id: 1, text: 'What is Huygens principle about?', options: ['Wave propagation', 'Particle motion', 'Electromagnetic induction', 'Quantum tunneling'], correct: 0 },
    { id: 2, text: 'Which phenomenon demonstrates the wave nature of light?', options: ['Photoelectric effect', 'Compton scattering', 'Interference', 'Blackbody radiation'], correct: 2 },
    { id: 3, text: 'In Young\'s double slit experiment, the fringe width depends on:', options: ['Wavelength only', 'Slit separation only', 'Both wavelength and slit separation', 'Neither'], correct: 2 },
    { id: 4, text: 'Diffraction is more pronounced when the obstacle size is:', options: ['Much larger than wavelength', 'Comparable to wavelength', 'Much smaller than wavelength', 'Independent of wavelength'], correct: 1 },
    { id: 5, text: 'Polarization proves that light is:', options: ['A longitudinal wave', 'A transverse wave', 'Not a wave', 'An electromagnetic wave only'], correct: 1 },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) { clearInterval(timer); return 0 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const q = questions[currentQ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur py-2 z-10">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">Q {currentQ + 1}/{questions.length}</Badge>
          <Progress value={(currentQ + 1) / questions.length * 100} className="h-1.5 w-24" />
        </div>
        <div className="flex items-center gap-2">
          <Timer className={`h-4 w-4 ${timeLeft < 300 ? 'text-red-500' : 'text-muted-foreground'}`} />
          <span className={`text-sm font-mono font-semibold ${timeLeft < 300 ? 'text-red-500' : ''}`}>
            {formatTimer(timeLeft)}
          </span>
        </div>
      </div>

      {/* Question */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-base font-semibold mb-4">{q.text}</h3>
          <div className="space-y-2">
            {q.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => setAnswers(prev => ({ ...prev, [currentQ]: String(i) }))}
                className={`w-full text-left p-3 rounded-lg border-2 transition-colors ${
                  answers[currentQ] === String(i)
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                    : 'border-border hover:border-emerald-200'
                }`}
              >
                <span className="text-sm font-medium">{String.fromCharCode(65 + i)}. {opt}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" disabled={currentQ === 0} onClick={() => setCurrentQ(prev => prev - 1)}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Previous
        </Button>
        <div className="flex gap-1">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentQ(i)}
              className={`h-7 w-7 rounded text-xs font-medium transition-colors ${
                i === currentQ ? 'bg-emerald-600 text-white' :
                answers[i] !== undefined ? 'bg-emerald-100 text-emerald-700' :
                'bg-muted text-muted-foreground'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {currentQ < questions.length - 1 ? (
          <Button variant="outline" size="sm" onClick={() => setCurrentQ(prev => prev + 1)}>
            Next <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        ) : (
          <Button className="bg-emerald-600 hover:bg-emerald-700" size="sm" onClick={() => setCurrentScreen('assessment-result', { assessmentId: screenParams.assessmentId })}>
            Submit <Send className="h-4 w-4 ml-1" />
          </Button>
        )}
      </div>
    </div>
  )
}

function AssessmentResultScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()

  return (
    <div className="max-w-md mx-auto text-center space-y-6 py-4">
      <div className="h-20 w-20 rounded-full bg-emerald-100 mx-auto flex items-center justify-center">
        <CheckCircle className="h-10 w-10 text-emerald-600" />
      </div>

      <div>
        <h2 className="text-xl font-bold">Assessment Completed!</h2>
        <p className="text-sm text-muted-foreground mt-1">Wave Optics Quiz</p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="text-center">
            <p className="text-4xl font-bold text-emerald-600">42/50</p>
            <Badge className="bg-emerald-100 text-emerald-700 mt-2">Grade A</Badge>
          </div>
          <Separator />
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Correct Answers</span>
              <span className="font-medium text-emerald-600">8/10</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Incorrect Answers</span>
              <span className="font-medium text-red-500">2/10</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Time Taken</span>
              <span className="font-medium">22 mins</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-left">Feedback</CardTitle>
        </CardHeader>
        <CardContent className="text-left">
          <p className="text-sm text-muted-foreground">
            Great work! You showed strong understanding of wave optics fundamentals. Focus on reviewing diffraction patterns and polarization concepts for improvement.
          </p>
        </CardContent>
      </Card>

      <Button variant="outline" className="w-full" onClick={() => setCurrentScreen('')}>
        Back to Assessments
      </Button>
    </div>
  )
}

// ==================== CERTIFICATES TAB ====================

function CertificatesTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'certificate-preview':
      return <CertificatePreviewScreen />
    case 'certificate-verify':
      return <CertificateVerifyScreen />
    default:
      return <CertificatesHome />
  }
}

function CertificatesHome() {
  const { currentUser, setCurrentScreen } = useAppStore()
  const [certificates, setCertificates] = useState<CertificateData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCerts = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/certificates')
        if (res.ok) {
          const data = await res.json()
          setCertificates(data.certificates || [])
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchCerts()
  }, [])

  // Mock if empty
  const displayCerts = certificates.length > 0 ? certificates : [
    { id: '1', studentId: '1', courseId: '1', certificateNumber: 'CERT-ABCD123', issuedAt: new Date().toISOString(), course: { id: '1', title: 'Basic Physics' } },
  ]

  // Mock eligible courses
  const eligibleCourses = [
    { id: '2', title: 'Advanced Mathematics', progress: 100, eligible: true },
    { id: '3', title: 'Chemistry Fundamentals', progress: 65, eligible: false },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Certificates</h2>
        <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600" onClick={() => setCurrentScreen('certificate-verify')}>
          <Shield className="h-3.5 w-3.5 mr-1" /> Verify Certificate
        </Button>
      </div>

      {/* Earned Certificates */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">EARNED CERTIFICATES</h3>
        {loading ? (
          <div className="space-y-3">{[1, 2].map(i => <Skeleton key={i} className="h-20 rounded-lg" />)}</div>
        ) : displayCerts.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No certificates earned yet</p>
        ) : (
          <div className="space-y-3">
            {displayCerts.map((cert) => (
              <Card key={cert.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                    <Award className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{cert.course?.title || 'Course'}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Issued: {formatDate(cert.issuedAt)}</p>
                    <p className="text-xs text-muted-foreground font-mono">{cert.certificateNumber}</p>
                  </div>
                  <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600 shrink-0" onClick={() => setCurrentScreen('certificate-preview', { certId: cert.id })}>
                    <Eye className="h-3.5 w-3.5 mr-1" /> View
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Separator />

      {/* Certificate Eligibility */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">ELIGIBILITY</h3>
        <div className="space-y-3">
          {eligibleCourses.map((course) => (
            <Card key={course.id}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${course.eligible ? 'bg-emerald-100' : 'bg-muted'}`}>
                  {course.eligible ? <Award className="h-5 w-5 text-emerald-600" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{course.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Progress value={course.progress} className="h-1.5 flex-1" />
                    <span className="text-xs text-muted-foreground">{course.progress}%</span>
                  </div>
                </div>
                {course.eligible ? (
                  <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">Eligible</Badge>
                ) : (
                  <Badge variant="secondary" className="text-[10px]">Not Eligible</Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

function CertificatePreviewScreen() {
  const { currentUser, setCurrentScreen } = useAppStore()

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Certificates
      </Button>

      <CertificateView
        studentName={currentUser?.name || 'Student'}
        courseName="Basic Physics"
        completedAt={new Date().toISOString()}
        teacherName="Dr. Sharma"
        certificateNumber="CERT-ABCD123"
      />
    </div>
  )
}

function CertificateVerifyScreen() {
  const { setCurrentScreen } = useAppStore()
  const [certNumber, setCertNumber] = useState('')
  const [result, setResult] = useState<'valid' | 'invalid' | null>(null)
  const [verifying, setVerifying] = useState(false)

  const handleVerify = async () => {
    setVerifying(true)
    await new Promise(r => setTimeout(r, 1500))
    setResult(certNumber.toUpperCase().startsWith('CERT') ? 'valid' : 'invalid')
    setVerifying(false)
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
        <ChevronLeft className="h-4 w-4 mr-1" /> Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-emerald-600" /> Certificate Verification</CardTitle>
          <CardDescription>Enter a certificate number to verify its authenticity</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Enter certificate number (e.g., CERT-ABCD123)"
              value={certNumber}
              onChange={(e) => { setCertNumber(e.target.value); setResult(null) }}
            />
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleVerify} disabled={!certNumber || verifying}>
              {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify'}
            </Button>
          </div>

          {result === 'valid' && (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle className="h-5 w-5" />
                <span className="font-semibold">Valid Certificate</span>
              </div>
              <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                <p><strong>Student:</strong> John Doe</p>
                <p><strong>Course:</strong> Basic Physics</p>
                <p><strong>Issued:</strong> {formatDate(new Date().toISOString())}</p>
                <p><strong>Cert No:</strong> {certNumber}</p>
              </div>
            </div>
          )}

          {result === 'invalid' && (
            <div className="p-4 rounded-lg bg-red-50 border border-red-200">
              <div className="flex items-center gap-2 text-red-700">
                <AlertCircle className="h-5 w-5" />
                <span className="font-semibold">Invalid Certificate</span>
              </div>
              <p className="text-sm text-red-600 mt-1">This certificate number could not be verified. Please check and try again.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== WALLET TAB ====================

function WalletTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'transaction-history':
      return <TransactionHistoryScreen />
    default:
      return <WalletHome />
  }
}

function WalletHome() {
  const { currentUser, setCurrentScreen } = useAppStore()
  const [walletBalance, setWalletBalance] = useState(1250)
  const [transactions, setTransactions] = useState<TransactionData[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddMoney, setShowAddMoney] = useState(false)
  const [addAmount, setAddAmount] = useState('')

  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/payments')
        if (res.ok) {
          const data = await res.json()
          setTransactions(data.payments || [])
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchPayments()
  }, [])

  const recentTxns = transactions.slice(0, 5)

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Wallet</h2>

      {/* Balance Card */}
      <Card className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <CardContent className="p-6">
          <p className="text-sm text-emerald-100">Available Balance</p>
          <p className="text-3xl font-bold mt-1">₹{walletBalance.toLocaleString()}</p>
          <div className="flex gap-2 mt-4">
            <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" onClick={() => setShowAddMoney(true)}>
              <Plus className="h-4 w-4 mr-1" /> Add Money
            </Button>
            <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" onClick={() => setCurrentScreen('transaction-history')}>
              View History
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Add Money Dialog */}
      <Dialog open={showAddMoney} onOpenChange={setShowAddMoney}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Money to Wallet</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {['500', '1000', '2000'].map(amt => (
                <Button key={amt} variant="outline" className={addAmount === amt ? 'border-emerald-400 bg-emerald-50 text-emerald-700' : ''} onClick={() => setAddAmount(amt)}>
                  ₹{amt}
                </Button>
              ))}
            </div>
            <Input placeholder="Or enter custom amount" value={addAmount} onChange={(e) => setAddAmount(e.target.value)} type="number" />
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { setWalletBalance(prev => prev + (Number(addAmount) || 0)); setShowAddMoney(false); setAddAmount('') }}>
              Add ₹{addAmount || '0'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">Recent Transactions</CardTitle>
            <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => setCurrentScreen('transaction-history')}>
              View All <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>
          ) : recentTxns.length === 0 ? (
            <div className="text-center py-8">
              <Wallet className="h-8 w-8 mx-auto text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground mt-2">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTxns.map((txn) => (
                <div key={txn.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                  <div className={`p-2 rounded-lg ${txn.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{txn.course?.title || 'Course Payment'}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(txn.createdAt)}</p>
                  </div>
                  <span className="text-sm font-semibold text-red-600">-₹{txn.amount}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function TransactionHistoryScreen() {
  const { setCurrentScreen } = useAppStore()
  const [transactions, setTransactions] = useState<TransactionData[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/payments')
        if (res.ok) {
          const data = await res.json()
          setTransactions(data.payments || [])
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchPayments()
  }, [])

  const filtered = filter === 'all' ? transactions : transactions.filter(t => t.status === filter)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back to Wallet
        </Button>
        <h2 className="text-lg font-semibold">Transaction History</h2>
      </div>

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
          <TabsTrigger value="completed" className="text-xs">Completed</TabsTrigger>
          <TabsTrigger value="pending" className="text-xs">Pending</TabsTrigger>
          <TabsTrigger value="failed" className="text-xs">Failed</TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="space-y-2">{[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <CreditCard className="h-8 w-8 mx-auto text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground mt-2">No transactions found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((txn) => (
            <Card key={txn.id}>
              <CardContent className="p-3 flex items-center gap-3">
                <div className={`p-2 rounded-lg shrink-0 ${txn.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : txn.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'}`}>
                  <CreditCard className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{txn.course?.title || 'Course Payment'}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">{formatDate(txn.createdAt)}</span>
                    <Badge variant="secondary" className="text-[10px]">{txn.status}</Badge>
                  </div>
                </div>
                <span className="text-sm font-semibold">₹{txn.amount}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

// ==================== REVIEWS TAB ====================

function ReviewsTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'write-review':
      return <WriteReviewScreen />
    default:
      return <ReviewsHome />
  }
}

function ReviewsHome() {
  const { setCurrentScreen } = useAppStore()

  const coursesToReview = [
    { id: '1', title: 'Basic Physics', teacher: 'Dr. Sharma', completedAt: new Date().toISOString(), reviewed: false },
    { id: '2', title: 'Advanced Mathematics', teacher: 'Prof. Gupta', completedAt: new Date().toISOString(), reviewed: true, rating: 4 },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Reviews</h2>

      <div className="space-y-3">
        {coursesToReview.map((course) => (
          <Card key={course.id}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`h-12 w-12 rounded-lg bg-gradient-to-br ${getGradient(course.id)} flex items-center justify-center shrink-0`}>
                <BookOpen className="h-5 w-5 text-white/80" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{course.title}</p>
                <p className="text-xs text-muted-foreground">{course.teacher}</p>
                {course.reviewed && (
                  <div className="flex items-center gap-0.5 mt-1">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`h-3 w-3 ${s <= (course.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                    ))}
                  </div>
                )}
              </div>
              {course.reviewed ? (
                <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">Reviewed</Badge>
              ) : (
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentScreen('write-review', { courseId: course.id })}>
                  <Star className="h-3.5 w-3.5 mr-1" /> Write Review
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function WriteReviewScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: screenParams.courseId, rating, comment, type: 'review' }),
      })
    } catch { /* empty */ }
    setSubmitting(false)
    setCurrentScreen('')
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
        <ChevronLeft className="h-4 w-4 mr-1" /> Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Write a Review</CardTitle>
          <CardDescription>Share your learning experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Star Rating */}
          <div>
            <Label className="text-sm font-medium">Rating</Label>
            <div className="flex items-center gap-1 mt-2">
              {[1, 2, 3, 4, 5].map(s => (
                <button
                  key={s}
                  onMouseEnter={() => setHoverRating(s)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(s)}
                  className="p-0.5"
                >
                  <Star className={`h-7 w-7 transition-colors ${(hoverRating || rating) >= s ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />
                </button>
              ))}
              {rating > 0 && <span className="text-sm text-muted-foreground ml-2">{rating}/5</span>}
            </div>
          </div>

          {/* Comment */}
          <div>
            <Label className="text-sm font-medium">Your Review</Label>
            <Textarea
              placeholder="What was your experience with this course? What did you like? What could be improved?"
              className="mt-1.5"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleSubmit} disabled={!rating || submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
            Submit Review
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== SAFETY TAB ====================

function SafetyTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'report':
      return <ReportScreen />
    default:
      return <SafetyHome />
  }
}

function SafetyHome() {
  const { setCurrentScreen } = useAppStore()

  const reportOptions = [
    { id: 'harassment', title: 'Harassment or Bullying', icon: <AlertTriangle className="h-5 w-5 text-red-500" />, desc: 'Report harassment, bullying, or intimidating behavior' },
    { id: 'inappropriate', title: 'Inappropriate Content', icon: <Eye className="h-5 w-5 text-amber-500" />, desc: 'Report inappropriate or offensive content' },
    { id: 'cheating', title: 'Academic Dishonesty', icon: <FileText className="h-5 w-5 text-orange-500" />, desc: 'Report cheating or plagiarism' },
    { id: 'other', title: 'Other Concern', icon: <HelpCircle className="h-5 w-5 text-muted-foreground" />, desc: 'Report any other safety concern' },
  ]

  const safetyGuidelines = [
    'Be respectful to all students and teachers',
    'Do not share personal information in public forums',
    'Report any suspicious or inappropriate behavior',
    'Use the platform only for educational purposes',
    'Do not share course materials outside the platform',
    'Maintain academic integrity at all times',
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Safety Center</h2>

      <Card className="border-emerald-200 bg-emerald-50/50">
        <CardContent className="p-4 flex items-center gap-3">
          <Shield className="h-8 w-8 text-emerald-600" />
          <div>
            <p className="font-semibold text-sm text-emerald-700">Your safety matters</p>
            <p className="text-xs text-emerald-600">We take all reports seriously and will investigate promptly</p>
          </div>
        </CardContent>
      </Card>

      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">REPORT A CONCERN</h3>
        <div className="space-y-3">
          {reportOptions.map((opt) => (
            <Card
              key={opt.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setCurrentScreen('report', { category: opt.id })}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted shrink-0">{opt.icon}</div>
                <div className="flex-1">
                  <p className="font-medium text-sm">{opt.title}</p>
                  <p className="text-xs text-muted-foreground">{opt.desc}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">SAFETY GUIDELINES</h3>
        <Card>
          <CardContent className="p-4">
            <ul className="space-y-2">
              {safetyGuidelines.map((g, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ReportScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const [category, setCategory] = useState(screenParams.category || '')
  const [details, setDetails] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async () => {
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 1500))
    setSubmitting(false)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="max-w-md mx-auto text-center space-y-4 py-8">
        <div className="h-16 w-16 rounded-full bg-emerald-100 mx-auto flex items-center justify-center">
          <CheckCircle className="h-8 w-8 text-emerald-600" />
        </div>
        <h2 className="text-xl font-bold">Report Submitted</h2>
        <p className="text-sm text-muted-foreground">Thank you. We will review your report and take appropriate action.</p>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentScreen('')}>
          Back to Safety Center
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
        <ChevronLeft className="h-4 w-4 mr-1" /> Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Report a Concern</CardTitle>
          <CardDescription>All reports are confidential</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm font-medium">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="harassment">Harassment or Bullying</SelectItem>
                <SelectItem value="inappropriate">Inappropriate Content</SelectItem>
                <SelectItem value="cheating">Academic Dishonesty</SelectItem>
                <SelectItem value="other">Other Concern</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium">Details</Label>
            <Textarea
              placeholder="Please describe the incident in detail..."
              className="mt-1.5"
              rows={5}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </div>

          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleSubmit} disabled={!category || !details || submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Shield className="h-4 w-4 mr-2" />}
            Submit Report
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== PROFILE TAB ====================

function ProfileTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'edit':
      return <ProfileEditScreen />
    case 'settings':
      return <ProfileSettingsScreen />
    case 'help':
      return <ProfileHelpScreen />
    case 'documents':
      return <ProfileDocumentsScreen />
    default:
      return <ProfileHome />
  }
}

function ProfileHome() {
  const { currentUser, setCurrentScreen } = useAppStore()
  if (!currentUser) return null

  const profileItems = [
    { id: 'edit', label: 'Edit Profile', icon: <Edit className="h-4 w-4" />, desc: 'Update your personal information' },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" />, desc: 'Notifications, password, preferences' },
    { id: 'documents', label: 'Documents', icon: <FileText className="h-4 w-4" />, desc: 'Uploaded documents & verification' },
    { id: 'help', label: 'Help & Support', icon: <HelpCircle className="h-4 w-4" />, desc: 'FAQ, contact support' },
  ]

  return (
    <div className="space-y-6">
      {/* Profile Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={currentUser.avatar} />
              <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xl font-bold">
                {currentUser.name?.charAt(0)?.toUpperCase() || 'S'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-lg font-bold">{currentUser.name}</h2>
              <p className="text-sm text-muted-foreground">{currentUser.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge className="bg-emerald-100 text-emerald-700">Student</Badge>
                {currentUser.isVerified && <Badge className="bg-teal-100 text-teal-700"><CheckCircle className="h-3 w-3 mr-0.5" /> Verified</Badge>}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-muted-foreground">Profile Completion</span>
              <span className="font-medium">{currentUser.profileCompletion || 60}%</span>
            </div>
            <Progress value={currentUser.profileCompletion || 60} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Quick Info */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Country', value: currentUser.country || 'IN' },
          { label: 'Language', value: (currentUser.languagePreference || 'en').toUpperCase() },
          { label: 'Gender', value: currentUser.gender || 'Not set' },
          { label: 'Education', value: currentUser.educationLevel || 'Not set' },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="text-sm font-medium mt-0.5">{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Menu Items */}
      <div className="space-y-2">
        {profileItems.map((item) => (
          <Card
            key={item.id}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setCurrentScreen(item.id)}
          >
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">{item.icon}</div>
              <div className="flex-1">
                <p className="font-medium text-sm">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function ProfileEditScreen() {
  const { currentUser, setCurrentScreen } = useAppStore()
  const [form, setForm] = useState({
    firstName: currentUser?.firstName || '',
    lastName: currentUser?.lastName || '',
    phone: currentUser?.phone || '',
    gender: currentUser?.gender || '',
    languagePreference: currentUser?.languagePreference || 'en',
    educationLevel: currentUser?.educationLevel || '',
    interests: currentUser?.interests || '',
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
    } catch { /* empty */ }
    setSaving(false)
    setCurrentScreen('')
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Profile
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Edit Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">First Name</Label>
              <Input className="mt-1 h-9 text-sm" value={form.firstName} onChange={(e) => setForm(p => ({ ...p, firstName: e.target.value }))} />
            </div>
            <div>
              <Label className="text-xs">Last Name</Label>
              <Input className="mt-1 h-9 text-sm" value={form.lastName} onChange={(e) => setForm(p => ({ ...p, lastName: e.target.value }))} />
            </div>
          </div>
          <div>
            <Label className="text-xs">Phone</Label>
            <Input className="mt-1 h-9 text-sm" value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} />
          </div>
          <div>
            <Label className="text-xs">Gender</Label>
            <Select value={form.gender} onValueChange={(v) => setForm(p => ({ ...p, gender: v }))}>
              <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Language Preference</Label>
            <Select value={form.languagePreference} onValueChange={(v) => setForm(p => ({ ...p, languagePreference: v }))}>
              <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">Hindi</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="ar">Arabic</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Education Level</Label>
            <Select value={form.educationLevel} onValueChange={(v) => setForm(p => ({ ...p, educationLevel: v }))}>
              <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="high_school">High School</SelectItem>
                <SelectItem value="undergraduate">Undergraduate</SelectItem>
                <SelectItem value="postgraduate">Postgraduate</SelectItem>
                <SelectItem value="doctoral">Doctoral</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Interests (comma separated)</Label>
            <Input className="mt-1 h-9 text-sm" value={form.interests} onChange={(e) => setForm(p => ({ ...p, interests: e.target.value }))} placeholder="e.g., Physics, Mathematics" />
          </div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
            Save Changes
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function ProfileSettingsScreen() {
  const { currentUser, setCurrentScreen } = useAppStore()
  const [notifSettings, setNotifSettings] = useState({
    email: true,
    push: true,
    classReminders: true,
    assignmentAlerts: true,
    marketing: false,
  })
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)

  const handlePasswordChange = async () => {
    setSaving(true)
    await new Promise(r => setTimeout(r, 1000))
    setSaving(false)
    setCurrentPassword('')
    setNewPassword('')
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Profile
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { key: 'email' as const, label: 'Email Notifications', desc: 'Receive email updates' },
            { key: 'push' as const, label: 'Push Notifications', desc: 'Browser push notifications' },
            { key: 'classReminders' as const, label: 'Class Reminders', desc: 'Get reminded before classes' },
            { key: 'assignmentAlerts' as const, label: 'Assignment Alerts', desc: 'Due date reminders' },
            { key: 'marketing' as const, label: 'Marketing Emails', desc: 'Promotional content' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <Switch
                checked={notifSettings[item.key]}
                onCheckedChange={(v) => setNotifSettings(prev => ({ ...prev, [item.key]: v }))}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-xs">Current Password</Label>
            <Input type="password" className="mt-1 h-9 text-sm" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
          <div>
            <Label className="text-xs">New Password</Label>
            <Input type="password" className="mt-1 h-9 text-sm" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <Button variant="outline" className="w-full border-emerald-300 text-emerald-600" onClick={handlePasswordChange} disabled={!currentPassword || !newPassword || saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Update Password
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function ProfileHelpScreen() {
  const { setCurrentScreen } = useAppStore()

  const faqs = [
    { q: 'How do I enroll in a course?', a: 'Browse courses, select one you like, and click the Enroll button. Free courses can be joined instantly. Paid courses require payment.' },
    { q: 'How do I get a certificate?', a: 'Complete all lessons in a course with the required progress percentage. Your certificate will be auto-generated.' },
    { q: 'Can I attend live classes on mobile?', a: 'Yes! Our live class feature works on all modern browsers including mobile devices.' },
    { q: 'How do I contact my teacher?', a: 'Use the Messages tab to send direct messages to your teachers.' },
    { q: 'What if I have a technical issue?', a: 'Contact our support team through the Safety Center or email support@teachusconnect.com' },
  ]

  return (
    <div className="max-w-md mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Profile
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><HelpCircle className="h-5 w-5 text-emerald-600" /> Help & Support</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Accordion type="single" collapsible>
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-sm text-left">{faq.q}</AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">{faq.a}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Contact Support</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button variant="outline" className="w-full justify-start" onClick={() => useAppStore.getState().setCurrentTab('messages')}>
            <MessageSquare className="h-4 w-4 mr-2" /> Chat with Support
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <ExternalLink className="h-4 w-4 mr-2" /> Email: support@teachusconnect.com
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function ProfileDocumentsScreen() {
  const { setCurrentScreen } = useAppStore()

  const documents = [
    { id: '1', name: 'Student ID Card', status: 'verified', uploadedAt: '2024-01-15' },
    { id: '2', name: 'Aadhaar Card', status: 'pending', uploadedAt: '2024-02-20' },
    { id: '3', name: 'School Certificate', status: 'not_submitted', uploadedAt: '' },
  ]

  const statusBadge: Record<string, React.ReactNode> = {
    verified: <Badge className="bg-emerald-100 text-emerald-700 text-[10px]"><CheckCircle className="h-3 w-3 mr-0.5" /> Verified</Badge>,
    pending: <Badge className="bg-amber-100 text-amber-700 text-[10px]"><Clock className="h-3 w-3 mr-0.5" /> Pending</Badge>,
    not_submitted: <Badge variant="secondary" className="text-[10px]">Not Submitted</Badge>,
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}>
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Profile
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Documents & Verification</CardTitle>
          <CardDescription>Upload documents for identity verification</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {documents.map((doc) => (
            <div key={doc.id} className="p-3 rounded-lg border flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{doc.name}</p>
                {doc.uploadedAt && <p className="text-xs text-muted-foreground">Uploaded: {formatDate(doc.uploadedAt)}</p>}
              </div>
              {statusBadge[doc.status]}
              {doc.status === 'not_submitted' && (
                <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600 text-xs">
                  <Plus className="h-3 w-3 mr-1" /> Upload
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
