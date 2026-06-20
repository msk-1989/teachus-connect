'use client'

import { useEffect, useState, useCallback } from 'react'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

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
} from 'lucide-react'

// Types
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
      user: {
        id: string
        name: string
        avatar?: string
      }
    }
    subjects?: {
      id: string
      name: string
      chapters: {
        id: string
        name: string
        lessons: {
          id: string
          title: string
          type: string
          duration: number
        }[]
      }[]
    }[]
  }
}

interface AssignmentData {
  id: string
  courseId: string
  title: string
  description?: string
  dueDate: string
  type: string
  maxMarks: number
  submissions: {
    id: string
    studentId: string
    content?: string
    fileUrl?: string
    marks?: number
    feedback?: string
    status: string
    submittedAt: string
    gradedAt?: string
  }[]
}

interface FeaturedCourse {
  id: string
  title: string
  description?: string
  thumbnail?: string
  category?: string
  level: string
  price: number
  currency: string
  isFree: boolean
  totalLessons: number
  totalEnrolled: number
  rating: number
  teacher?: {
    id: string
    user: {
      id: string
      name: string
      avatar?: string
    }
  }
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
}

// Gradient placeholders for course thumbnails
const gradients = [
  'from-emerald-500 to-teal-600',
  'from-teal-500 to-cyan-600',
  'from-emerald-600 to-green-700',
  'from-green-500 to-emerald-600',
  'from-cyan-500 to-teal-600',
  'from-emerald-400 to-teal-500',
]

function getGradient(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash)
  }
  return gradients[Math.abs(hash) % gradients.length]
}

// Mock live classes data
const mockLiveClasses: LiveClassItem[] = [
  {
    id: 'lc1',
    courseId: 'course1',
    teacherId: 'teacher1',
    title: 'Advanced Mathematics - Calculus II',
    description: 'Live session on integration techniques and applications',
    agoraChannel: 'math-calc-2',
    startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
    status: 'scheduled',
    courseName: 'Advanced Mathematics',
    teacherName: 'Prof. Sharma',
  },
  {
    id: 'lc2',
    courseId: 'course2',
    teacherId: 'teacher2',
    title: 'Physics Lab - Wave Optics',
    description: 'Hands-on demonstration of interference and diffraction',
    agoraChannel: 'physics-optics',
    startTime: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    status: 'scheduled',
    courseName: 'Physics Fundamentals',
    teacherName: 'Dr. Patel',
  },
  {
    id: 'lc3',
    courseId: 'course3',
    teacherId: 'teacher3',
    title: 'English Literature - Shakespeare',
    description: 'Deep dive into Hamlet - Act III analysis',
    agoraChannel: 'eng-lit-shake',
    startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString(),
    status: 'scheduled',
    courseName: 'English Literature',
    teacherName: 'Ms. Gupta',
  },
  {
    id: 'lc4',
    courseId: 'course1',
    teacherId: 'teacher1',
    title: 'Chemistry - Organic Reactions',
    description: 'Review of substitution and elimination reactions',
    agoraChannel: 'chem-organic',
    startTime: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 49 * 60 * 60 * 1000).toISOString(),
    status: 'scheduled',
    courseName: 'Chemistry Mastery',
    teacherName: 'Prof. Sharma',
  },
]

const mockPastRecordings: LiveClassItem[] = [
  {
    id: 'lc5',
    courseId: 'course1',
    teacherId: 'teacher1',
    title: 'Calculus I - Derivatives Review',
    description: 'Recorded session on derivative rules and chain rule',
    startTime: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 47 * 60 * 60 * 1000).toISOString(),
    status: 'ended',
    recordingUrl: '#',
    courseName: 'Advanced Mathematics',
    teacherName: 'Prof. Sharma',
  },
  {
    id: 'lc6',
    courseId: 'course2',
    teacherId: 'teacher2',
    title: 'Mechanics - Newton\'s Laws',
    description: 'Complete lecture on Newton\'s three laws of motion',
    startTime: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 71 * 60 * 60 * 1000).toISOString(),
    status: 'ended',
    recordingUrl: '#',
    courseName: 'Physics Fundamentals',
    teacherName: 'Dr. Patel',
  },
  {
    id: 'lc7',
    courseId: 'course3',
    teacherId: 'teacher3',
    title: 'Poetry Analysis - Romantic Era',
    description: 'Exploring the works of Wordsworth and Keats',
    startTime: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 95 * 60 * 60 * 1000).toISOString(),
    status: 'ended',
    recordingUrl: '#',
    courseName: 'English Literature',
    teacherName: 'Ms. Gupta',
  },
]

// Helper: format date
function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatTime(dateStr: string) {
  const date = new Date(dateStr)
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

function formatDateTime(dateStr: string) {
  return `${formatDate(dateStr)} at ${formatTime(dateStr)}`
}

function timeUntil(dateStr: string) {
  const diff = new Date(dateStr).getTime() - Date.now()
  if (diff < 0) return 'Started'
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  if (hours > 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`
  if (hours > 0) return `${hours}h ${mins}m`
  return `${mins}m`
}

// ==================== DASHBOARD TAB ====================
function DashboardTab({
  enrollments,
  assignments,
  featuredCourses,
  loading,
}: {
  enrollments: Enrollment[]
  assignments: AssignmentData[]
  featuredCourses: FeaturedCourse[]
  loading: boolean
}) {
  const { currentUser, setCurrentTab } = useAppStore()

  const completedLessons = enrollments.reduce(
    (acc, e) => acc + Math.round((e.progress / 100) * (e.course.totalLessons || 0)),
    0
  )
  const pendingAssignments = assignments.filter(
    (a) => a.submissions.length === 0 && new Date(a.dueDate) > new Date()
  )
  const upcomingClassesCount = mockLiveClasses.filter(
    (lc) => lc.status === 'scheduled' && new Date(lc.startTime) > new Date()
  ).length

  const recentActivity = [
    ...(enrollments.slice(0, 2).map((e) => ({
      id: `enroll-${e.id}`,
      icon: BookOpen,
      text: `Enrolled in ${e.course.title}`,
      time: formatDate(e.enrolledAt),
      color: 'text-emerald-600',
    }))),
    ...(assignments.slice(0, 2).map((a) => ({
      id: `assign-${a.id}`,
      icon: FileText,
      text: `Assignment: ${a.title}`,
      time: formatDate(a.dueDate),
      color: 'text-amber-600',
    }))),
    {
      id: 'live-1',
      icon: Video,
      text: 'Live class scheduled: Calculus II',
      time: 'Today',
      color: 'text-teal-600',
    },
    {
      id: 'achieve-1',
      icon: Award,
      text: 'Completed 10 lessons milestone!',
      time: '2 days ago',
      color: 'text-emerald-600',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          Welcome back, {currentUser?.name?.split(' ')[0] || 'Student'}! 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          Here&apos;s what&apos;s happening with your learning journey today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4 sm:p-6">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-8 w-12" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/30 dark:to-background">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">Enrolled Courses</p>
                    <p className="text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400">{enrollments.length}</p>
                  </div>
                  <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                    <BookOpen className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-teal-200 bg-gradient-to-br from-teal-50 to-white dark:from-teal-950/30 dark:to-background">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">Completed Lessons</p>
                    <p className="text-2xl sm:text-3xl font-bold text-teal-700 dark:text-teal-400">{completedLessons}</p>
                  </div>
                  <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center">
                    <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6 text-teal-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-cyan-200 bg-gradient-to-br from-cyan-50 to-white dark:from-cyan-950/30 dark:to-background">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">Upcoming Classes</p>
                    <p className="text-2xl sm:text-3xl font-bold text-cyan-700 dark:text-cyan-400">{upcomingClassesCount}</p>
                  </div>
                  <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-cyan-100 dark:bg-cyan-900/50 flex items-center justify-center">
                    <Video className="h-5 w-5 sm:h-6 sm:w-6 text-cyan-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/30 dark:to-background">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">Pending Assignments</p>
                    <p className="text-2xl sm:text-3xl font-bold text-amber-700 dark:text-amber-400">{pendingAssignments.length}</p>
                  </div>
                  <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
                    <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Classes */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Calendar className="h-5 w-5 text-emerald-600" />
                Upcoming Classes
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="text-emerald-600 hover:text-emerald-700"
                onClick={() => setCurrentTab('live-classes')}
              >
                View All <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-lg" />
                ))}
              </div>
            ) : mockLiveClasses.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Video className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p>No upcoming classes scheduled</p>
              </div>
            ) : (
              <div className="space-y-3">
                {mockLiveClasses.slice(0, 4).map((lc) => (
                  <div
                    key={lc.id}
                    className="flex items-center gap-3 sm:gap-4 p-3 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors"
                  >
                    <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                      <MonitorPlay className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{lc.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {lc.courseName} • {lc.teacherName}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3" />
                        {formatDateTime(lc.startTime)} • {timeUntil(lc.startTime)}
                      </p>
                    </div>
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 shrink-0">
                      <Play className="h-3 w-3 mr-1" />
                      Join
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-teal-600" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={`mt-0.5 ${activity.color}`}>
                    <activity.icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{activity.text}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Button
              variant="outline"
              className="h-auto py-4 justify-start gap-3 hover:border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
              onClick={() => setCurrentTab('browse-courses')}
            >
              <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center shrink-0">
                <Search className="h-5 w-5 text-emerald-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-sm">Browse Courses</p>
                <p className="text-xs text-muted-foreground">Explore new topics</p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 justify-start gap-3 hover:border-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/30 transition-colors"
              onClick={() => setCurrentTab('my-courses')}
            >
              <div className="h-10 w-10 rounded-lg bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center shrink-0">
                <BookOpen className="h-5 w-5 text-teal-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-sm">My Courses</p>
                <p className="text-xs text-muted-foreground">Continue learning</p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 justify-start gap-3 hover:border-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-950/30 transition-colors"
              onClick={() => setCurrentTab('live-classes')}
            >
              <div className="h-10 w-10 rounded-lg bg-cyan-100 dark:bg-cyan-900/50 flex items-center justify-center shrink-0">
                <Video className="h-5 w-5 text-cyan-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-sm">Join Live Class</p>
                <p className="text-xs text-muted-foreground">Attend real-time sessions</p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 justify-start gap-3 hover:border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors"
              onClick={() => setCurrentTab('assignments')}
            >
              <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5 text-amber-600" />
              </div>
              <div className="text-left">
                <p className="font-medium text-sm">View Assignments</p>
                <p className="text-xs text-muted-foreground">Check pending work</p>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== MY COURSES TAB ====================
function MyCoursesTab({
  enrollments,
  featuredCourses,
  loading,
}: {
  enrollments: Enrollment[]
  featuredCourses: FeaturedCourse[]
  loading: boolean
}) {
  const [selectedCourse, setSelectedCourse] = useState<Enrollment | null>(null)
  const [detailModalCourseId, setDetailModalCourseId] = useState<string | null>(null)
  const [paymentCourse, setPaymentCourse] = useState<{
    id: string
    title: string
    price: number
    currency: string
    isFree: boolean
  } | null>(null)
  const [certificateEnrollment, setCertificateEnrollment] = useState<Enrollment | null>(null)
  const { currentUser } = useAppStore()

  const handleEnroll = async (courseId: string) => {
    if (!currentUser) return
    try {
      await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: currentUser.id, courseId }),
      })
    } catch {
      // silently fail
    }
  }

  const handleEnrollFromDetail = (course: { id: string; title: string; price: number; currency: string; isFree: boolean }) => {
    if (course.isFree) {
      handleEnroll(course.id)
    } else {
      setPaymentCourse(course)
    }
    setDetailModalCourseId(null)
  }

  // Find enrollment progress for a given course
  const getEnrolledProgress = (courseId: string): number | null => {
    const enrollment = enrollments.find((e) => e.courseId === courseId)
    return enrollment ? enrollment.progress : null
  }

  if (selectedCourse) {
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={() => setSelectedCourse(null)}
          className="text-emerald-600 hover:text-emerald-700 -ml-2"
        >
          ← Back to My Courses
        </Button>

        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
          <div
            className={`h-32 sm:h-40 w-full sm:w-60 rounded-xl bg-gradient-to-br ${getGradient(selectedCourse.courseId)} flex items-center justify-center shrink-0`}
          >
            <BookOpen className="h-12 w-12 text-white/80" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-bold">{selectedCourse.course.title}</h2>
            <p className="text-muted-foreground mt-1">
              by {selectedCourse.course.teacher?.user?.name || 'Unknown Teacher'}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <Badge variant="secondary">{selectedCourse.course.level}</Badge>
              <Badge variant="outline">{selectedCourse.course.category || 'General'}</Badge>
              <Badge variant="outline" className="flex items-center gap-1">
                <Star className="h-3 w-3 text-amber-500" />
                {selectedCourse.course.rating.toFixed(1)}
              </Badge>
            </div>
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium text-emerald-600">{Math.round(selectedCourse.progress)}%</span>
              </div>
              <Progress value={selectedCourse.progress} className="h-2" />
            </div>
          </div>
        </div>

        <Separator />

        {/* Course Content Tree */}
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-emerald-600" />
            Course Content
          </h3>
          {selectedCourse.course.subjects && selectedCourse.course.subjects.length > 0 ? (
            <Accordion type="multiple" className="space-y-2">
              {selectedCourse.course.subjects.map((subject) => {
                const totalLessons = subject.chapters.reduce(
                  (acc, ch) => acc + ch.lessons.length,
                  0
                )
                return (
                  <AccordionItem
                    key={subject.id}
                    value={subject.id}
                    className="border rounded-lg px-4"
                  >
                    <AccordionTrigger className="hover:no-underline py-3">
                      <div className="flex items-center gap-3 text-left">
                        <div className="h-8 w-8 rounded-md bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                          <BookOpen className="h-4 w-4 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{subject.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {totalLessons} lessons
                          </p>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      {subject.chapters.map((chapter) => (
                        <div key={chapter.id} className="mb-3">
                          <p className="font-medium text-sm text-muted-foreground mb-2 flex items-center gap-2">
                            <ChevronRight className="h-3 w-3" />
                            {chapter.name}
                          </p>
                          <div className="space-y-1 ml-5">
                            {chapter.lessons.map((lesson) => (
                              <div
                                key={lesson.id}
                                className="flex items-center gap-3 py-1.5 px-2 rounded-md hover:bg-muted/50 transition-colors"
                              >
                                {lesson.type === 'video' ? (
                                  <Play className="h-3.5 w-3.5 text-teal-500" />
                                ) : lesson.type === 'quiz' ? (
                                  <FileText className="h-3.5 w-3.5 text-amber-500" />
                                ) : (
                                  <FileText className="h-3.5 w-3.5 text-emerald-500" />
                                )}
                                <span className="text-sm flex-1">{lesson.title}</span>
                                {lesson.duration > 0 && (
                                  <span className="text-xs text-muted-foreground">
                                    {lesson.duration}m
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </Accordion>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p>No content available yet</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">My Courses</h2>
        <p className="text-muted-foreground mt-1">Track your progress and continue learning</p>
      </div>

      {/* Enrolled Courses Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-36 w-full rounded-t-lg" />
              <CardContent className="p-4">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-4" />
                <Skeleton className="h-2 w-full mb-2" />
                <Skeleton className="h-9 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : enrollments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="h-16 w-16 mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold mb-2">No courses yet</h3>
            <p className="text-muted-foreground mb-4">
              Start your learning journey by enrolling in a course
            </p>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => {
                const { setCurrentTab } = useAppStore.getState()
                setCurrentTab('browse-courses')
              }}
            >
              Browse Courses
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrollments.map((enrollment) => (
            <Card
              key={enrollment.id}
              className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
              onClick={() => setDetailModalCourseId(enrollment.courseId)}
            >
              <div
                className={`h-36 bg-gradient-to-br ${getGradient(enrollment.courseId)} flex items-center justify-center relative`}
              >
                <BookOpen className="h-10 w-10 text-white/60" />
                {enrollment.status === 'completed' && (
                  <Badge className="absolute top-3 right-3 bg-emerald-600">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Completed
                  </Badge>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm group-hover:text-emerald-600 transition-colors line-clamp-2">
                  {enrollment.course.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {enrollment.course.teacher?.user?.name || 'Unknown Teacher'}
                </p>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium text-emerald-600">
                      {Math.round(enrollment.progress)}%
                    </span>
                  </div>
                  <Progress value={enrollment.progress} className="h-1.5" />
                </div>
                <div className="flex gap-2 mt-3">
                  <Button
                    size="sm"
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedCourse(enrollment)
                    }}
                  >
                    Continue Learning
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                  {enrollment.progress >= 100 && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-amber-300 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                      onClick={(e) => {
                        e.stopPropagation()
                        setCertificateEnrollment(enrollment)
                      }}
                    >
                      <Award className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Browse More Courses */}
      {!loading && featuredCourses.length > 0 && (
        <div>
          <Separator className="mb-6" />
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500" />
              Browse More Courses
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="text-emerald-600 hover:text-emerald-700"
              onClick={() => {
                const { setCurrentTab } = useAppStore.getState()
                setCurrentTab('browse-courses')
              }}
            >
              View All <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredCourses.map((course) => (
              <Card
                key={course.id}
                className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
                onClick={() => setDetailModalCourseId(course.id)}
              >
                <div
                  className={`h-28 bg-gradient-to-br ${getGradient(course.id)} flex items-center justify-center`}
                >
                  <BookOpen className="h-8 w-8 text-white/60" />
                </div>
                <CardContent className="p-4">
                  <h4 className="font-semibold text-sm line-clamp-2 group-hover:text-emerald-600 transition-colors">{course.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {course.teacher?.user?.name || 'Unknown Teacher'}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      {course.level}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs">
                      <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                      <span>{course.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {course.totalEnrolled} students
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-semibold text-sm text-emerald-700 dark:text-emerald-400">
                      {course.isFree ? 'Free' : `${course.currency} ${course.price}`}
                    </span>
                    {getEnrolledProgress(course.id) !== null ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-emerald-300 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                      >
                        Continue
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-emerald-300 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleEnroll(course.id)
                        }}
                      >
                        Enroll
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Course Detail Modal */}
      <CourseDetailModal
        courseId={detailModalCourseId}
        open={!!detailModalCourseId}
        onClose={() => setDetailModalCourseId(null)}
        onEnroll={handleEnrollFromDetail}
        enrolledProgress={detailModalCourseId ? getEnrolledProgress(detailModalCourseId) : null}
      />

      {/* Payment Modal */}
      <PaymentModal
        course={paymentCourse}
        open={!!paymentCourse}
        onClose={() => setPaymentCourse(null)}
        onSuccess={() => setPaymentCourse(null)}
      />

      {/* Certificate Dialog */}
      <Dialog
        open={!!certificateEnrollment}
        onOpenChange={(open) => !open && setCertificateEnrollment(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              Certificate of Completion
            </DialogTitle>
          </DialogHeader>
          {certificateEnrollment && (
            <CertificateView
              studentName={currentUser?.name || 'Student'}
              courseName={certificateEnrollment.course.title}
              completedAt={certificateEnrollment.completedAt || new Date().toISOString()}
              teacherName={certificateEnrollment.course.teacher?.user?.name || 'Instructor'}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ==================== BROWSE COURSES TAB ====================
function BrowseCoursesTab({ enrollments }: { enrollments: Enrollment[] }) {
  const { currentUser } = useAppStore()
  const [courses, setCourses] = useState<FeaturedCourse[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [level, setLevel] = useState<string>('all')
  const [priceFilter, setPriceFilter] = useState<string>('all')
  const [language, setLanguage] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [detailModalCourseId, setDetailModalCourseId] = useState<string | null>(null)
  const [paymentCourse, setPaymentCourse] = useState<{
    id: string
    title: string
    price: number
    currency: string
    isFree: boolean
  } | null>(null)

  const categories = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 'History', 'Economics']
  const levels = ['beginner', 'intermediate', 'advanced']
  const languages = ['en', 'hi', 'ar', 'fr', 'es']

  const fetchCourses = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      params.set('limit', '9')
      if (search) params.set('search', search)
      if (category !== 'all') params.set('category', category)
      if (level !== 'all') params.set('level', level)
      if (priceFilter === 'free') params.set('isFree', 'true')

      const res = await fetch(`/api/courses?${params.toString()}`)
      const data = await res.json()
      if (data.courses) {
        setCourses(data.courses)
        setTotalPages(data.pagination?.totalPages || 1)
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    } finally {
      setLoading(false)
    }
  }, [page, search, category, level, priceFilter])

  useEffect(() => {
    fetchCourses()
  }, [fetchCourses])

  const handleEnrollFromDetail = (course: { id: string; title: string; price: number; currency: string; isFree: boolean }) => {
    if (course.isFree) {
      handleFreeEnroll(course.id)
    } else {
      setPaymentCourse(course)
    }
    setDetailModalCourseId(null)
  }

  const handleFreeEnroll = async (courseId: string) => {
    if (!currentUser) return
    try {
      await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: currentUser.id, courseId }),
      })
      fetchCourses()
    } catch {
      // silently fail
    }
  }

  const getEnrolledProgress = (courseId: string): number | null => {
    const enrollment = enrollments.find((e) => e.courseId === courseId)
    return enrollment ? enrollment.progress : null
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Browse Courses</h2>
        <p className="text-muted-foreground mt-1">Discover new courses and start learning</p>
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="pl-9"
              />
            </div>
            {/* Category Filter */}
            <Select value={category} onValueChange={(val) => { setCategory(val); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* Level Filter */}
            <Select value={level} onValueChange={(val) => { setLevel(val); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                {levels.map((l) => (
                  <SelectItem key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* Price Filter */}
            <Select value={priceFilter} onValueChange={(val) => { setPriceFilter(val); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="Price" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Prices</SelectItem>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {loading ? 'Searching...' : `${courses.length} course${courses.length !== 1 ? 's' : ''} found`}
        </p>
        {(search || category !== 'all' || level !== 'all' || priceFilter !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch('')
              setCategory('all')
              setLevel('all')
              setPriceFilter('all')
              setPage(1)
            }}
            className="text-emerald-600 hover:text-emerald-700"
          >
            <Filter className="h-3.5 w-3.5 mr-1" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-36 w-full rounded-t-lg" />
              <CardContent className="p-4">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-3" />
                <Skeleton className="h-4 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Search className="h-16 w-16 mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-semibold mb-2">No courses found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search or filters
            </p>
            <Button
              variant="outline"
              className="border-emerald-300 text-emerald-600"
              onClick={() => {
                setSearch('')
                setCategory('all')
                setLevel('all')
                setPriceFilter('all')
                setPage(1)
              }}
            >
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => {
            const isEnrolled = getEnrolledProgress(course.id) !== null
            return (
              <Card
                key={course.id}
                className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
                onClick={() => setDetailModalCourseId(course.id)}
              >
                <div
                  className={`h-36 bg-gradient-to-br ${getGradient(course.id)} flex items-center justify-center relative`}
                >
                  <BookOpen className="h-10 w-10 text-white/60" />
                  {course.isFeatured && (
                    <Badge className="absolute top-3 right-3 bg-amber-500 text-white border-0 flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </Badge>
                  )}
                  {course.isFree && (
                    <Badge className="absolute top-3 left-3 bg-emerald-600 text-white border-0">
                      Free
                    </Badge>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-sm group-hover:text-emerald-600 transition-colors line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {course.teacher?.user?.name || 'Unknown Teacher'}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      {course.level}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs">
                      <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                      <span>{course.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      <Users className="h-3 w-3 inline mr-0.5" />
                      {course.totalEnrolled}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-semibold text-sm text-emerald-700 dark:text-emerald-400">
                      {course.isFree ? 'Free' : `${course.currency} ${course.price}`}
                    </span>
                    {isEnrolled ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-emerald-300 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                      >
                        Continue
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700"
                        onClick={(e) => {
                          e.stopPropagation()
                          setDetailModalCourseId(course.id)
                        }}
                      >
                        View Details
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Course Detail Modal */}
      <CourseDetailModal
        courseId={detailModalCourseId}
        open={!!detailModalCourseId}
        onClose={() => setDetailModalCourseId(null)}
        onEnroll={handleEnrollFromDetail}
        enrolledProgress={detailModalCourseId ? getEnrolledProgress(detailModalCourseId) : null}
      />

      {/* Payment Modal */}
      <PaymentModal
        course={paymentCourse}
        open={!!paymentCourse}
        onClose={() => setPaymentCourse(null)}
        onSuccess={() => {
          setPaymentCourse(null)
          fetchCourses()
        }}
      />
    </div>
  )
}

// ==================== LIVE CLASSES TAB ====================
function LiveClassesTab() {
  const [selectedClass, setSelectedClass] = useState<LiveClassItem | null>(null)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Live Classes</h2>
        <p className="text-muted-foreground mt-1">
          Join real-time sessions with your teachers
        </p>
      </div>

      {/* Upcoming Classes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Video className="h-5 w-5 text-emerald-600" />
            Upcoming Classes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {mockLiveClasses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Video className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p>No upcoming classes</p>
            </div>
          ) : (
            <div className="space-y-3">
              {mockLiveClasses.map((lc) => (
                <div
                  key={lc.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-4 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                      <MonitorPlay className="h-6 w-6 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{lc.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {lc.courseName} • {lc.teacherName}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(lc.startTime)}
                        </Badge>
                        <Badge variant="outline" className="text-xs flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatTime(lc.startTime)} - {lc.endTime ? formatTime(lc.endTime) : ''}
                        </Badge>
                        <Badge
                          className={`text-xs ${
                            timeUntil(lc.startTime) === 'Started'
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          } border-0`}
                        >
                          {timeUntil(lc.startTime) === 'Started' ? '🔴 Live Now' : `Starts in ${timeUntil(lc.startTime)}`}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 shrink-0 w-full sm:w-auto"
                        onClick={() => setSelectedClass(lc)}
                      >
                        <Play className="h-4 w-4 mr-1" />
                        Join Class
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Video className="h-5 w-5 text-emerald-600" />
                          Join Live Class
                        </DialogTitle>
                      </DialogHeader>
                      {selectedClass && (
                        <div className="space-y-4">
                          <div className="p-4 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 border">
                            <h3 className="font-semibold text-lg">{selectedClass.title}</h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              {selectedClass.description}
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-muted-foreground">Course</p>
                              <p className="font-medium">{selectedClass.courseName}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Teacher</p>
                              <p className="font-medium">{selectedClass.teacherName}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Date</p>
                              <p className="font-medium">{formatDate(selectedClass.startTime)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Time</p>
                              <p className="font-medium">
                                {formatTime(selectedClass.startTime)}
                                {selectedClass.endTime ? ` - ${formatTime(selectedClass.endTime)}` : ''}
                              </p>
                            </div>
                          </div>
                          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" size="lg">
                            <Play className="h-5 w-5 mr-2" />
                            Join Now
                          </Button>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Past Recordings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Play className="h-5 w-5 text-teal-600" />
            Past Recordings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {mockPastRecordings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Play className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p>No recordings available</p>
            </div>
          ) : (
            <div className="space-y-3">
              {mockPastRecordings.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-4 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center shrink-0">
                      <Play className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{rec.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {rec.courseName} • {rec.teacherName}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatDate(rec.startTime)}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-teal-300 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/30 shrink-0 w-full sm:w-auto"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Watch Recording
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== ASSIGNMENTS TAB ====================
function AssignmentsTab({
  assignments,
  loading,
}: {
  assignments: AssignmentData[]
  loading: boolean
}) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all')
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentData | null>(null)

  const getAssignmentStatus = (assignment: AssignmentData) => {
    if (assignment.submissions.length === 0) return 'pending'
    const sub = assignment.submissions[0]
    if (sub.marks !== null && sub.marks !== undefined) return 'graded'
    return 'submitted'
  }

  const filteredAssignments = assignments.filter((a) => {
    if (filter === 'all') return true
    return getAssignmentStatus(a) === filter
  })

  const statusBadge = (status: string) => {
    switch (status) {
      case 'graded':
        return (
          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-0">
            <CheckCircle className="h-3 w-3 mr-1" />
            Graded
          </Badge>
        )
      case 'submitted':
        return (
          <Badge className="bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400 border-0">
            <Send className="h-3 w-3 mr-1" />
            Submitted
          </Badge>
        )
      case 'pending':
      default:
        return (
          <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        )
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Assignments</h2>
        <p className="text-muted-foreground mt-1">Track and manage your assignments</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'pending', 'submitted', 'graded'] as const).map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? 'default' : 'outline'}
            className={filter === f ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            <Badge variant="secondary" className="ml-1.5 text-xs">
              {f === 'all'
                ? assignments.length
                : assignments.filter((a) => getAssignmentStatus(a) === f).length}
            </Badge>
          </Button>
        ))}
      </div>

      {/* Assignments Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredAssignments.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-3 opacity-40" />
              <p>No assignments found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden sm:table-cell">Type</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">Marks</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssignments.map((assignment) => {
                    const status = getAssignmentStatus(assignment)
                    const isOverdue = new Date(assignment.dueDate) < new Date() && status === 'pending'
                    return (
                      <TableRow
                        key={assignment.id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => setSelectedAssignment(assignment)}
                      >
                        <TableCell>
                          <div>
                            <p className="font-medium text-sm">{assignment.title}</p>
                            {isOverdue && (
                              <p className="text-xs text-red-500 flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" />
                                Overdue
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge variant="outline" className="text-xs capitalize">
                            {assignment.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{formatDate(assignment.dueDate)}</TableCell>
                        <TableCell>{statusBadge(status)}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm">
                          {status === 'graded' && assignment.submissions[0]?.marks !== undefined
                            ? `${assignment.submissions[0].marks}/${assignment.maxMarks}`
                            : '-'}
                        </TableCell>
                        <TableCell>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assignment Detail Dialog */}
      <Dialog
        open={!!selectedAssignment}
        onOpenChange={(open) => !open && setSelectedAssignment(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-600" />
              Assignment Details
            </DialogTitle>
          </DialogHeader>
          {selectedAssignment && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{selectedAssignment.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedAssignment.description || 'No description provided'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Type</p>
                  <p className="font-medium capitalize">{selectedAssignment.type}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Max Marks</p>
                  <p className="font-medium">{selectedAssignment.maxMarks}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Due Date</p>
                  <p className="font-medium">{formatDate(selectedAssignment.dueDate)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <div className="mt-0.5">{statusBadge(getAssignmentStatus(selectedAssignment))}</div>
                </div>
              </div>
              {selectedAssignment.submissions.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2">Your Submission</h4>
                    <div className="text-sm space-y-1">
                      <p>
                        <span className="text-muted-foreground">Submitted:</span>{' '}
                        {formatDate(selectedAssignment.submissions[0].submittedAt)}
                      </p>
                      {selectedAssignment.submissions[0].marks !== null &&
                        selectedAssignment.submissions[0].marks !== undefined && (
                          <p>
                            <span className="text-muted-foreground">Marks:</span>{' '}
                            <span className="font-medium text-emerald-600">
                              {selectedAssignment.submissions[0].marks}/{selectedAssignment.maxMarks}
                            </span>
                          </p>
                        )}
                      {selectedAssignment.submissions[0].feedback && (
                        <p>
                          <span className="text-muted-foreground">Feedback:</span>{' '}
                          {selectedAssignment.submissions[0].feedback}
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}
              {getAssignmentStatus(selectedAssignment) === 'pending' && (
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                  <Send className="h-4 w-4 mr-2" />
                  Submit Assignment
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ==================== MESSAGES TAB ====================
function MessagesTab() {
  return (
    <div className="h-[calc(100vh-12rem)]">
      <ChatPanel />
    </div>
  )
}

// ==================== PROFILE TAB ====================
function ProfileTab() {
  const { currentUser } = useAppStore()
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    grade: currentUser?.studentProfile?.grade || '',
    schoolName: currentUser?.studentProfile?.schoolName || '',
    address: currentUser?.studentProfile?.address || '',
  })
  const [passwords, setPasswords] = useState({
    current: '',
    newPassword: '',
    confirm: '',
  })
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    classReminders: true,
    assignmentAlerts: true,
    messageNotifications: true,
    weeklyReport: false,
  })

  const handleSaveProfile = async () => {
    setSaving(true)
    // Simulate save
    await new Promise((r) => setTimeout(r, 1000))
    setSaving(false)
  }

  const handleChangePassword = async () => {
    if (passwords.newPassword !== passwords.confirm) return
    setSaving(true)
    await new Promise((r) => setTimeout(r, 1000))
    setSaving(false)
    setPasswords({ current: '', newPassword: '', confirm: '' })
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold">Profile</h2>
        <p className="text-muted-foreground mt-1">Manage your account settings</p>
      </div>

      {/* Profile Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-600" />
            Personal Information
          </CardTitle>
          <CardDescription>Update your personal details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={currentUser?.avatar} />
              <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xl">
                {currentUser?.name?.charAt(0)?.toUpperCase() || 'S'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-lg">{currentUser?.name}</p>
              <p className="text-sm text-muted-foreground capitalize">{currentUser?.role}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="+91 XXXXX XXXXX"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade">Grade / Class</Label>
              <Input
                id="grade"
                value={profile.grade}
                onChange={(e) => setProfile({ ...profile, grade: e.target.value })}
                placeholder="e.g., 10th Grade"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="school">School Name</Label>
              <Input
                id="school"
                value={profile.schoolName}
                onChange={(e) => setProfile({ ...profile, schoolName: e.target.value })}
                placeholder="Your school name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                placeholder="Your address"
              />
            </div>
          </div>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700"
            onClick={handleSaveProfile}
            disabled={saving}
          >
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
            Save Changes
          </Button>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LockIcon className="h-5 w-5 text-teal-600" />
            Change Password
          </CardTitle>
          <CardDescription>Update your account password</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password">Current Password</Label>
            <Input
              id="current-password"
              type="password"
              value={passwords.current}
              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={passwords.confirm}
                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
              />
            </div>
          </div>
          {passwords.confirm && passwords.newPassword !== passwords.confirm && (
            <p className="text-sm text-red-500">Passwords do not match</p>
          )}
          <Button
            variant="outline"
            className="border-teal-300 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/30"
            onClick={handleChangePassword}
            disabled={saving || !passwords.current || !passwords.newPassword || passwords.newPassword !== passwords.confirm}
          >
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
            Update Password
          </Button>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-emerald-600" />
            Notification Preferences
          </CardTitle>
          <CardDescription>Choose what notifications you receive</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            {
              key: 'emailNotifications' as const,
              label: 'Email Notifications',
              description: 'Receive email notifications for important updates',
            },
            {
              key: 'classReminders' as const,
              label: 'Class Reminders',
              description: 'Get reminded before scheduled live classes',
            },
            {
              key: 'assignmentAlerts' as const,
              label: 'Assignment Alerts',
              description: 'Notifications for new and due assignments',
            },
            {
              key: 'messageNotifications' as const,
              label: 'Message Notifications',
              description: 'Get notified when you receive new messages',
            },
            {
              key: 'weeklyReport' as const,
              label: 'Weekly Progress Report',
              description: 'Receive a weekly summary of your learning progress',
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between py-2"
            >
              <div>
                <p className="font-medium text-sm">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.description}</p>
              </div>
              <Switch
                checked={notifications[item.key]}
                onCheckedChange={(checked) =>
                  setNotifications({ ...notifications, [item.key]: checked })
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Account Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-emerald-600" />
            Account Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-sm">Account Status</p>
              <p className="text-xs text-muted-foreground">Your account is active</p>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-0">
              Active
            </Badge>
          </div>
          <Separator />
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-sm">Verification</p>
              <p className="text-xs text-muted-foreground">Email verification status</p>
            </div>
            <Badge
              className={
                currentUser?.isVerified
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-0'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0'
              }
            >
              {currentUser?.isVerified ? 'Verified' : 'Unverified'}
            </Badge>
          </div>
          <Separator />
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-sm">Member Since</p>
              <p className="text-xs text-muted-foreground">When you joined the platform</p>
            </div>
            <span className="text-sm text-muted-foreground">
              {currentUser ? formatDate(new Date().toISOString()) : 'N/A'}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Simple lock icon component
function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}

// ==================== MAIN STUDENT PORTAL ====================
export function StudentPortal() {
  const { currentTab, currentUser } = useAppStore()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [assignments, setAssignments] = useState<AssignmentData[]>([])
  const [featuredCourses, setFeaturedCourses] = useState<FeaturedCourse[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    if (!currentUser) return
    setLoading(true)
    try {
      const [enrollRes, assignRes, featuredRes] = await Promise.all([
        fetch(`/api/enrollments?studentId=${currentUser.id}`),
        fetch(`/api/assignments?studentId=${currentUser.id}`),
        fetch(`/api/courses?isFeatured=true&limit=3`),
      ])

      const enrollData = await enrollRes.json()
      const assignData = await assignRes.json()
      const featuredData = await featuredRes.json()

      if (enrollData.enrollments) setEnrollments(enrollData.enrollments)
      if (assignData.assignments) setAssignments(assignData.assignments)
      if (featuredData.courses) setFeaturedCourses(featuredData.courses)
    } catch (error) {
      console.error('Failed to fetch student data:', error)
    } finally {
      setLoading(false)
    }
  }, [currentUser])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const renderTab = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardTab
            enrollments={enrollments}
            assignments={assignments}
            featuredCourses={featuredCourses}
            loading={loading}
          />
        )
      case 'my-courses':
        return (
          <MyCoursesTab
            enrollments={enrollments}
            featuredCourses={featuredCourses}
            loading={loading}
          />
        )
      case 'browse-courses':
        return <BrowseCoursesTab enrollments={enrollments} />
      case 'live-classes':
        return <LiveClassesTab />
      case 'assignments':
        return <AssignmentsTab assignments={assignments} loading={loading} />
      case 'messages':
        return <MessagesTab />
      case 'profile':
        return <ProfileTab />
      default:
        return (
          <DashboardTab
            enrollments={enrollments}
            assignments={assignments}
            featuredCourses={featuredCourses}
            loading={loading}
          />
        )
    }
  }

  return (
    <div className="transition-opacity duration-200 ease-in-out">
      {renderTab()}
    </div>
  )
}
