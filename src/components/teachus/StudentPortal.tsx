'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { ChatPanel } from '@/components/teachus/ChatPanel'
import { CourseDetailModal } from '@/components/teachus/CourseDetailModal'
import { PaymentModal } from '@/components/teachus/PaymentModal'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { ScrollArea } from '@/components/ui/scroll-area'

import {
  BookOpen,
  Video,
  FileText,
  MessageSquare,
  Clock,
  TrendingUp,
  Play,
  ChevronRight,
  ChevronLeft,
  Loader2,
  GraduationCap,
  Award,
  CheckCircle,
  AlertCircle,
  Eye,
  MonitorPlay,
  Search,
  Filter,
  Globe,
  DollarSign,
  ArrowRight,
  CreditCard,
  Wallet,
  Shield,
  Bell,
  Download,
  Plus,
  Settings,
  HelpCircle,
  Edit,
  FileCheck,
  Headphones,
  Star,
  AlertTriangle,
} from 'lucide-react'

// ==================== TYPES ====================

interface Enrollment {
  id: string; studentId: string; courseId: string
  progress: number; status: string
  enrolledAt: string; completedAt: string | null
  course: {
    id: string; title: string; description?: string; thumbnail?: string; category?: string
    level: string; language: string; price: number; currency: string
    isFree: boolean; isPublished: boolean; isFeatured: boolean
    teacherId: string; instituteId?: string
    totalLessons: number; totalDuration: number; totalEnrolled: number
    rating: number; totalReviews: number
    teacher?: { id: string; user: { id: string; name: string; avatar?: string } }
    subjects?: SubjectData[]
  }
}

interface SubjectData { id: string; name: string; description?: string; order: number; chapters: ChapterData[] }

interface ChapterData { id: string; name: string; order: number; lessons: LessonData[] }

interface LessonData {
  id: string; title: string; type: string; duration: number
  isFree: boolean; isPublished: boolean
  description?: string; contentUrl?: string; contentText?: string
}

interface AssignmentData {
  id: string; courseId: string; title: string; description?: string
  dueDate: string; type: string; maxMarks: number
  course?: { id: string; title: string }; submissions: AssignmentSubmissionData[]
}

interface AssignmentSubmissionData {
  id: string; studentId: string; content?: string; fileUrl?: string
  marks?: number; feedback?: string; status: string; submittedAt: string; gradedAt?: string
}

interface LiveClassItem {
  id: string; courseId: string; teacherId: string; title: string
  description?: string; agoraChannel?: string
  startTime: string; endTime?: string; status: string; recordingUrl?: string
  courseName?: string; teacherName?: string; teacherAvatar?: string
}

interface CertificateData {
  id: string; studentId: string; courseId: string; enrollmentId?: string
  certificateNumber: string; issuedAt: string; certificateUrl?: string
  course?: { id: string; title: string }
}

interface TransactionData {
  id: string; studentId: string; courseId?: string; amount: number
  currency: string; paymentMethod: string; transactionId?: string
  status: string; createdAt: string; course?: { id: string; title: string }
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

// ==================== PLACEHOLDER SCREEN ====================

function PlaceholderScreen({ title, description, onBack, backLabel }: { title: string; description: string; onBack: () => void; backLabel: string }) {
  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ChevronLeft className="h-4 w-4 mr-1" /> {backLabel}
      </Button>
      <Card>
        <CardContent className="p-8 text-center">
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== MAIN COMPONENT ====================

export function StudentPortal() {
  const { currentUser, currentTab, currentScreen, screenParams, setCurrentTab, setCurrentScreen } = useAppStore()

  if (!currentUser) return null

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

  const completedLessons = enrollments.reduce((acc, e) => acc + Math.round(e.progress * e.course.totalLessons / 100), 0)

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {currentUser?.firstName || currentUser?.name?.split(' ')[0] || 'Student'}! 👋</h1>
            <p className="text-emerald-100 mt-1">Continue your learning journey today</p>
          </div>
          <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" onClick={() => setCurrentTab('browse-courses')}>
            <Search className="h-4 w-4 mr-2" /> Explore Courses
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Enrolled Courses', value: enrollments.length, icon: <BookOpen className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Completed Lessons', value: completedLessons, icon: <CheckCircle className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50' },
          { label: 'Upcoming Classes', value: 0, icon: <Video className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Pending Assignments', value: 0, icon: <FileText className="h-5 w-5" />, color: 'text-rose-600 bg-rose-50' },
        ].map((stat) => (
          <Card key={stat.label} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-lg ${stat.color}`}>{stat.icon}</div>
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
          <CardContent>
            <div className="text-center py-6">
              <Video className="h-8 w-8 mx-auto text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground mt-2">No upcoming classes</p>
            </div>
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
            <div className="text-center py-4">
              <Bell className="h-6 w-6 mx-auto text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground mt-1">No recent activity</p>
            </div>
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
          <Card key={action.label} className="cursor-pointer hover:shadow-md hover:border-emerald-300 transition-all" onClick={() => setCurrentTab(action.tab)}>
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
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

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

  const markAsRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
    try {
      await fetch('/api/notifications', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isRead: true }) })
    } catch { /* empty */ }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => useAppStore.getState().setCurrentScreen('')}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <h2 className="text-lg font-semibold">Notifications</h2>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground mt-2">No notifications</p>
        </div>
      ) : (
        <ScrollArea className="max-h-[600px]">
          <div className="space-y-2">
            {notifications.map((n: any) => (
              <div
                key={n.id}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${n.isRead ? 'bg-background' : 'bg-emerald-50/50 border-emerald-200'}`}
                onClick={() => markAsRead(n.id)}
              >
                <div className="flex items-start gap-3">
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

      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search courses..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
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

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="space-y-2"><Skeleton className="h-36 rounded-lg" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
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
            <Card key={course.id} className="overflow-hidden cursor-pointer hover:shadow-lg transition-all" onClick={() => setCurrentScreen('course-detail', { courseId: course.id })}>
              <div className={`h-32 bg-gradient-to-r ${getGradient(course.id)} flex items-center justify-center relative`}>
                <GraduationCap className="h-8 w-8 text-white/60" />
                {course.isFree && <Badge className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px]">FREE</Badge>}
                {course.isFeatured && <Badge className="absolute top-2 left-2 bg-amber-500 text-white text-[10px]">Featured</Badge>}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm line-clamp-2">{course.title}</h3>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="secondary" className={`text-[10px] ${levelColors[course.level] || ''}`}>{course.level}</Badge>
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
      setCurrentTab('my-courses')
    } else {
      setPaymentCourse(course)
      setShowPayment(true)
    }
  }

  return (
    <div>
      <CourseDetailModal courseId={courseId} open={true} onClose={() => setCurrentScreen('')} onEnroll={handleEnroll} />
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
            <div key={i} className="space-y-2"><Skeleton className="h-32 rounded-lg" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-2 w-full" /></div>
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
            <Card key={enrollment.id} className="overflow-hidden cursor-pointer hover:shadow-lg transition-all" onClick={() => setCurrentScreen('course-modules', { courseId: enrollment.courseId })}>
              <div className={`h-28 bg-gradient-to-r ${getGradient(enrollment.courseId)} flex items-center justify-center relative`}>
                <BookOpen className="h-7 w-7 text-white/60" />
                {enrollment.status === 'completed' && (
                  <Badge className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px]"><CheckCircle className="h-3 w-3 mr-0.5" /> Completed</Badge>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm line-clamp-2">{enrollment.course.title}</h3>
                {enrollment.course.teacher && <p className="text-xs text-muted-foreground mt-1">{enrollment.course.teacher.user.name}</p>}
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
    return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-32" /><Skeleton className="h-32" /></div>
  }

  const subjects = course?.subjects || []

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> My Courses</Button>
      </div>

      <div className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-5 text-white">
        <h2 className="text-lg font-bold">{course?.title || 'Course'}</h2>
        <p className="text-emerald-100 text-sm mt-1">{course?.totalLessons || 0} lessons · {formatDuration(course?.totalDuration || 0)}</p>
      </div>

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
                <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-emerald-500" />{subject.name}</div>
              </AccordionTrigger>
              <AccordionContent>
                {subject.chapters.map((chapter: ChapterData) => (
                  <div key={chapter.id} className="mb-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{chapter.name}</p>
                    <div className="space-y-1">
                      {chapter.lessons.map((lesson: LessonData) => (
                        <div key={lesson.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors" onClick={() => setCurrentScreen('lesson-player', { lessonId: lesson.id, courseId })}>
                          <div className="p-1.5 rounded bg-muted">{typeIcons[lesson.type] || typeIcons.text}</div>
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

// Secondary screens simplified to placeholders
function LessonPlayerScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  return <PlaceholderScreen title="Lesson Player" description="Lesson playback will be available here" onBack={() => setCurrentScreen('course-modules', { courseId: screenParams.courseId })} backLabel="Back to Modules" />
}

function LessonNotesScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  return <PlaceholderScreen title="Lesson Notes" description="Lesson notes will be available here" onBack={() => setCurrentScreen('lesson-player', { lessonId: screenParams.lessonId, courseId: screenParams.courseId })} backLabel="Back to Lesson" />
}

function DownloadMaterialsScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  return <PlaceholderScreen title="Download Materials" description="Course materials will be available for download here" onBack={() => setCurrentScreen('course-modules', { courseId: screenParams.courseId })} backLabel="Back" />
}

function CourseProgressScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  return <PlaceholderScreen title="Course Progress" description="Detailed progress tracking will be available here" onBack={() => setCurrentScreen('course-modules', { courseId: screenParams.courseId })} backLabel="Back" />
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
        if (res.ok) {
          // Live classes would come from a dedicated endpoint
          setLiveClasses([])
        }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchClasses()
  }, [])

  const upcoming = liveClasses.filter(c => c.status === 'scheduled' || c.status === 'starting_soon')
  const past = liveClasses.filter(c => c.status === 'completed')

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Live Classes</h2>
      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-20 rounded-lg" />)}</div>
      ) : liveClasses.length === 0 ? (
        <div className="text-center py-12">
          <Video className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground mt-2">No live classes scheduled</p>
          <p className="text-xs text-muted-foreground">Check back later for upcoming sessions</p>
        </div>
      ) : (
        <>
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">UPCOMING CLASSES</h3>
            <div className="space-y-3">
              {upcoming.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No upcoming classes</p>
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
  return <PlaceholderScreen title="Class Lobby" description="Join your live class from here" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Live Classes" />
}

function ClassSessionScreen() {
  return <PlaceholderScreen title="Live Class Session" description="Live class session will be available here" onBack={() => useAppStore.getState().setCurrentScreen('class-completed')} backLabel="Leave Class" />
}

function ClassCompletedScreen() {
  return <PlaceholderScreen title="Class Ended" description="Class summary will be shown here" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Live Classes" />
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

  const getStatusBadge = (a: AssignmentData) => {
    const submitted = a.submissions?.some((s) => s.studentId === useAppStore.getState().currentUser?.id)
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
      ) : assignments.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground mt-2">No assessments found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => (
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
  return <PlaceholderScreen title="Assessment Details" description="Assessment details and instructions will appear here" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Assessments" />
}

function AssessmentAttemptScreen() {
  return <PlaceholderScreen title="Assessment Attempt" description="You can take your assessment here" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Assessments" />
}

function AssessmentResultScreen() {
  return <PlaceholderScreen title="Assessment Result" description="Your assessment results will be shown here" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Assessments" />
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Certificates</h2>
        <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600" onClick={() => setCurrentScreen('certificate-verify')}>
          <Shield className="h-3.5 w-3.5 mr-1" /> Verify Certificate
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2].map(i => <Skeleton key={i} className="h-20 rounded-lg" />)}</div>
      ) : certificates.length === 0 ? (
        <div className="text-center py-12">
          <Award className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground mt-2">No certificates earned yet</p>
          <p className="text-xs text-muted-foreground">Complete courses to earn certificates</p>
        </div>
      ) : (
        <div className="space-y-3">
          {certificates.map((cert) => (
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
  )
}

function CertificatePreviewScreen() {
  return <PlaceholderScreen title="Certificate Preview" description="Your certificate will be displayed here" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Certificates" />
}

function CertificateVerifyScreen() {
  return <PlaceholderScreen title="Certificate Verification" description="Verify a certificate by entering its number" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back" />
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
  const [transactions, setTransactions] = useState<TransactionData[]>([])
  const [loading, setLoading] = useState(true)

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

      <Card className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <CardContent className="p-6">
          <p className="text-sm text-emerald-100">Available Balance</p>
          <p className="text-3xl font-bold mt-1">₹0</p>
          <div className="flex gap-2 mt-4">
            <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" onClick={() => setCurrentScreen('transaction-history')}>
              View History
            </Button>
          </div>
        </CardContent>
      </Card>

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
  return <PlaceholderScreen title="Transaction History" description="Your full transaction history will appear here" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Wallet" />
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

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Reviews</h2>
      <div className="text-center py-12">
        <Star className="h-10 w-10 mx-auto text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground mt-2">No courses to review yet</p>
        <p className="text-xs text-muted-foreground">Complete a course to leave a review</p>
      </div>
    </div>
  )
}

function WriteReviewScreen() {
  return <PlaceholderScreen title="Write a Review" description="Share your learning experience" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back" />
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
            <Card key={opt.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setCurrentScreen('report', { category: opt.id })}>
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
    </div>
  )
}

function ReportScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  return <PlaceholderScreen title="Report a Concern" description="Submit a safety report - all reports are confidential" onBack={() => setCurrentScreen('')} backLabel="Back to Safety Center" />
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

      <div className="space-y-2">
        {profileItems.map((item) => (
          <Card key={item.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setCurrentScreen(item.id)}>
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
  return <PlaceholderScreen title="Edit Profile" description="Update your personal information" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Profile" />
}

function ProfileSettingsScreen() {
  return <PlaceholderScreen title="Settings" description="Manage notifications, password, and preferences" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Profile" />
}

function ProfileHelpScreen() {
  return <PlaceholderScreen title="Help & Support" description="FAQ and contact support" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Profile" />
}

function ProfileDocumentsScreen() {
  return <PlaceholderScreen title="Documents & Verification" description="Upload documents for identity verification" onBack={() => useAppStore.getState().setCurrentScreen('')} backLabel="Back to Profile" />
}
