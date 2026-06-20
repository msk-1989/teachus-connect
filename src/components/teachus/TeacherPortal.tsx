'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Plus, Edit, Trash2, Video, BookOpen, Users, Wallet, Star,
  TrendingUp, DollarSign, Clock, BarChart3, Upload, ChevronDown,
  ChevronUp, GripVertical, Loader2, CheckCircle, AlertCircle,
  Shield, FileText, XCircle, AlertTriangle, CreditCard
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

// ─── Types ───────────────────────────────────────────────────────────────────

interface TeacherCourse {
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
  createdAt: string
  updatedAt: string
  subjects?: SubjectItem[]
}

interface SubjectItem {
  id: string
  name: string
  description?: string
  order: number
  chapters: ChapterItem[]
}

interface ChapterItem {
  id: string
  name: string
  description?: string
  order: number
  lessons: LessonItem[]
}

interface LessonItem {
  id: string
  title: string
  description?: string
  type: string
  contentUrl?: string
  contentText?: string
  duration: number
  order: number
  isFree: boolean
  isPublished: boolean
}

interface EnrollmentItem {
  id: string
  studentId: string
  courseId: string
  progress: number
  status: string
  enrolledAt: string
  student: { id: string; name: string; email: string; avatar?: string }
  course: { id: string; title: string }
}

interface PayoutItem {
  id: string
  teacherId: string
  amount: number
  currency: string
  status: string
  transactionId?: string
  createdAt: string
}

interface LiveClassItem {
  id: string
  courseId: string
  teacherId: string
  title: string
  description?: string
  startTime: string
  endTime?: string
  status: string
  recordingUrl?: string
  course?: { id: string; title: string }
}

// ─── Curriculum form types ───────────────────────────────────────────────────

interface CurriculumSubject {
  tempId: string
  name: string
  description: string
  order: number
  chapters: CurriculumChapter[]
}

interface CurriculumChapter {
  tempId: string
  name: string
  description: string
  order: number
  lessons: CurriculumLesson[]
}

interface CurriculumLesson {
  tempId: string
  title: string
  type: string
  contentUrl: string
  duration: number
  isFree: boolean
  order: number
}

// ─── Monthly earnings data ───────────────────────────────────────────────────

const generateMonthlyEarnings = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return months.map((m) => ({
    month: m,
    earnings: Math.floor(Math.random() * 30000) + 5000,
  }))
}

// ─── Mock live classes ───────────────────────────────────────────────────────

const mockLiveClasses: LiveClassItem[] = [
  { id: 'lc1', courseId: 'c1', teacherId: 't1', title: 'Intro to React Hooks', startTime: '2025-03-15T10:00:00Z', status: 'scheduled', course: { id: 'c1', title: 'React Mastery' } },
  { id: 'lc2', courseId: 'c2', teacherId: 't1', title: 'Python Data Structures', startTime: '2025-03-14T14:00:00Z', status: 'live', course: { id: 'c2', title: 'Python for Beginners' } },
  { id: 'lc3', courseId: 'c1', teacherId: 't1', title: 'Advanced State Management', startTime: '2025-03-13T09:00:00Z', endTime: '2025-03-13T10:30:00Z', status: 'ended', recordingUrl: '#', course: { id: 'c1', title: 'React Mastery' } },
  { id: 'lc4', courseId: 'c3', teacherId: 't1', title: 'Node.js REST API Design', startTime: '2025-03-16T11:00:00Z', status: 'scheduled', course: { id: 'c3', title: 'Backend Development' } },
]

// ─── Colors ──────────────────────────────────────────────────────────────────

const CHART_COLORS = ['#10b981', '#14b8a6', '#059669', '#0d9488', '#34d399', '#2dd4bf', '#6ee7b7', '#5eead4', '#a7f3d0', '#99f6e4', '#d1fae5', '#ccfbf1']

// ═════════════════════════════════════════════════════════════════════════════
// Main Component
// ═════════════════════════════════════════════════════════════════════════════

export function TeacherPortal() {
  const { currentUser, currentTab, setCurrentTab } = useAppStore()
  const teacherProfileId = currentUser?.teacherProfile?.id

  // ─── Shared state ──────────────────────────────────────────────────────────
  const [courses, setCourses] = useState<TeacherCourse[]>([])
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([])
  const [payouts, setPayouts] = useState<PayoutItem[]>([])
  const [loading, setLoading] = useState(true)
  const [monthlyEarnings] = useState(generateMonthlyEarnings)

  // ─── Fetch courses ─────────────────────────────────────────────────────────
  const fetchCourses = useCallback(async () => {
    if (!teacherProfileId) return
    try {
      const res = await fetch(`/api/courses?teacherId=${teacherProfileId}&limit=50`)
      const data = await res.json()
      if (data.courses) setCourses(data.courses)
    } catch {
      // silently fail
    }
  }, [teacherProfileId])

  // ─── Fetch enrollments across courses ──────────────────────────────────────
  const fetchEnrollments = useCallback(async () => {
    if (!courses.length) return
    try {
      const allEnrollments: EnrollmentItem[] = []
      for (const c of courses.slice(0, 10)) {
        const res = await fetch(`/api/enrollments?courseId=${c.id}&limit=10`)
        const data = await res.json()
        if (data.enrollments) allEnrollments.push(...data.enrollments)
      }
      setEnrollments(allEnrollments)
    } catch {
      // silently fail
    }
  }, [courses])

  // ─── Fetch payouts ─────────────────────────────────────────────────────────
  const fetchPayouts = useCallback(async () => {
    if (!teacherProfileId) return
    try {
      const res = await fetch(`/api/payouts?teacherId=${teacherProfileId}&limit=50`)
      const data = await res.json()
      if (data.payouts) setPayouts(data.payouts)
    } catch {
      // silently fail
    }
  }, [teacherProfileId])

  // ─── Initial load ──────────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      await fetchCourses()
      setLoading(false)
    }
    load()
  }, [fetchCourses])

  useEffect(() => {
    if (courses.length) fetchEnrollments()
  }, [courses, fetchEnrollments])

  useEffect(() => {
    fetchPayouts()
  }, [fetchPayouts])

  // ─── Derived stats ─────────────────────────────────────────────────────────
  const totalStudents = courses.reduce((s, c) => s + c.totalEnrolled, 0)
  const totalEarnings = currentUser?.teacherProfile?.totalEarnings ?? 0
  const avgRating = courses.length
    ? courses.reduce((s, c) => s + c.rating, 0) / courses.length
    : 0

  // ═══════════════════════════════════════════════════════════════════════════
  // Tab Content
  // ═══════════════════════════════════════════════════════════════════════════

  // ─── 1. DASHBOARD ──────────────────────────────────────────────────────────
  const DashboardTab = () => (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Welcome back, {currentUser?.name || 'Teacher'}!</h2>
        <p className="text-muted-foreground mt-1">Here&apos;s an overview of your teaching dashboard.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Courses" value={courses.length} icon={<BookOpen className="h-5 w-5" />} color="emerald" />
        <StatCard title="Total Students" value={totalStudents} icon={<Users className="h-5 w-5" />} color="teal" />
        <StatCard title="Total Earnings" value={`₹${totalEarnings.toLocaleString()}`} icon={<DollarSign className="h-5 w-5" />} color="emerald" />
        <StatCard title="Avg Rating" value={avgRating.toFixed(1)} icon={<Star className="h-5 w-5" />} color="teal" />
      </div>

      {/* Earnings Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-600" />
            Monthly Earnings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyEarnings}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Earnings']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
                />
                <Bar dataKey="earnings" radius={[4, 4, 0, 0]}>
                  {monthlyEarnings.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Recent Enrollments & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Enrollments */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-teal-600" />
              Recent Enrollments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : enrollments.length > 0 ? (
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {enrollments.slice(0, 10).map((en) => (
                  <div key={en.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                        {en.student?.name?.charAt(0) || 'S'}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{en.student?.name || 'Student'}</p>
                        <p className="text-xs text-muted-foreground">{en.course?.title || 'Course'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{Math.round(en.progress)}%</p>
                      <p className="text-xs text-muted-foreground">{new Date(en.enrolledAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-8">No enrollments yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start gap-2 bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentTab('course-builder')}>
              <Plus className="h-4 w-4" /> Create Course
            </Button>
            <Button className="w-full justify-start gap-2" variant="outline" onClick={() => setCurrentTab('live-classes')}>
              <Video className="h-4 w-4" /> Schedule Class
            </Button>
            <Button className="w-full justify-start gap-2" variant="outline" onClick={() => setCurrentTab('students')}>
              <Users className="h-4 w-4" /> View Students
            </Button>
            <Button className="w-full justify-start gap-2" variant="outline" onClick={() => setCurrentTab('earnings')}>
              <Wallet className="h-4 w-4" /> View Earnings
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  // ─── 2. MY COURSES ─────────────────────────────────────────────────────────
  const MyCoursesTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">My Courses</h2>
        <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentTab('course-builder')}>
          <Plus className="h-4 w-4" /> Create New Course
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <Skeleton className="h-40 w-full rounded-t-lg" />
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No courses yet</h3>
            <p className="text-muted-foreground mb-4">Create your first course to start teaching!</p>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentTab('course-builder')}>
              <Plus className="h-4 w-4 mr-2" /> Create Course
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {courses.map((course) => (
            <Card key={course.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <div className="h-40 bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center relative">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <BookOpen className="h-12 w-12 text-white/80" />
                )}
                <Badge className={`absolute top-3 right-3 ${course.isPublished ? 'bg-emerald-600' : 'bg-yellow-500'}`}>
                  {course.isPublished ? 'Published' : 'Draft'}
                </Badge>
              </div>
              <CardContent className="p-4 space-y-3">
                <div>
                  <h3 className="font-semibold text-sm line-clamp-1">{course.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{course.category || 'General'}</p>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{course.totalEnrolled}</span>
                  <span className="flex items-center gap-1"><Star className="h-3 w-3 text-yellow-500" />{course.rating.toFixed(1)}</span>
                  <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" />{course.totalLessons} lessons</span>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => { setEditingCourse(course); setCurrentTab('course-builder') }}>
                    <Edit className="h-3 w-3" /> Edit
                  </Button>
                  <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDeleteCourse(course.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )

  // ─── 3. COURSE BUILDER ─────────────────────────────────────────────────────
  const [builderStep, setBuilderStep] = useState(1)
  const [savingCourse, setSavingCourse] = useState(false)
  const [editingCourse, setEditingCourse] = useState<TeacherCourse | null>(null)

  // Step 1 state
  const [courseTitle, setCourseTitle] = useState('')
  const [courseDesc, setCourseDesc] = useState('')
  const [courseCategory, setCourseCategory] = useState('')
  const [courseLevel, setCourseLevel] = useState('beginner')
  const [courseLanguage, setCourseLanguage] = useState('en')
  const [coursePrice, setCoursePrice] = useState('0')
  const [courseIsFree, setCourseIsFree] = useState(false)

  // Step 2 state
  const [curriculumSubjects, setCurriculumSubjects] = useState<CurriculumSubject[]>([])

  // Step 3 state
  const [courseThumbnail, setCourseThumbnail] = useState('')
  const [coursePublish, setCoursePublish] = useState(false)

  // Reset builder
  const resetBuilder = () => {
    setBuilderStep(1)
    setCourseTitle('')
    setCourseDesc('')
    setCourseCategory('')
    setCourseLevel('beginner')
    setCourseLanguage('en')
    setCoursePrice('0')
    setCourseIsFree(false)
    setCurriculumSubjects([])
    setCourseThumbnail('')
    setCoursePublish(false)
    setEditingCourse(null)
  }

  // Load editing course into builder
  useEffect(() => {
    if (editingCourse) {
      setCourseTitle(editingCourse.title)
      setCourseDesc(editingCourse.description || '')
      setCourseCategory(editingCourse.category || '')
      setCourseLevel(editingCourse.level)
      setCourseLanguage(editingCourse.language)
      setCoursePrice(String(editingCourse.price))
      setCourseIsFree(editingCourse.isFree)
      setCourseThumbnail(editingCourse.thumbnail || '')
      setCoursePublish(editingCourse.isPublished)
      // Map existing subjects
      if (editingCourse.subjects) {
        setCurriculumSubjects(
          editingCourse.subjects.map((s, si) => ({
            tempId: `s-${si}`,
            name: s.name,
            description: s.description || '',
            order: s.order,
            chapters: s.chapters.map((ch, ci) => ({
              tempId: `ch-${si}-${ci}`,
              name: ch.name,
              description: ch.description || '',
              order: ch.order,
              lessons: ch.lessons.map((l, li) => ({
                tempId: `l-${si}-${ci}-${li}`,
                title: l.title,
                type: l.type,
                contentUrl: l.contentUrl || '',
                duration: l.duration,
                isFree: l.isFree,
                order: l.order,
              })),
            })),
          }))
        )
      }
    }
  }, [editingCourse])

  // Curriculum manipulation
  const addSubject = () => {
    setCurriculumSubjects((prev) => [
      ...prev,
      { tempId: `s-${Date.now()}`, name: '', description: '', order: prev.length, chapters: [] },
    ])
  }

  const removeSubject = (idx: number) => {
    setCurriculumSubjects((prev) => prev.filter((_, i) => i !== idx).map((s, i) => ({ ...s, order: i })))
  }

  const moveSubject = (idx: number, dir: -1 | 1) => {
    setCurriculumSubjects((prev) => {
      const newArr = [...prev]
      const target = idx + dir
      if (target < 0 || target >= newArr.length) return prev
      ;[newArr[idx], newArr[target]] = [newArr[target], newArr[idx]]
      return newArr.map((s, i) => ({ ...s, order: i }))
    })
  }

  const addChapter = (sIdx: number) => {
    setCurriculumSubjects((prev) =>
      prev.map((s, i) =>
        i === sIdx
          ? { ...s, chapters: [...s.chapters, { tempId: `ch-${Date.now()}`, name: '', description: '', order: s.chapters.length, lessons: [] }] }
          : s
      )
    )
  }

  const removeChapter = (sIdx: number, cIdx: number) => {
    setCurriculumSubjects((prev) =>
      prev.map((s, i) =>
        i === sIdx
          ? { ...s, chapters: s.chapters.filter((_, j) => j !== cIdx).map((c, k) => ({ ...c, order: k })) }
          : s
      )
    )
  }

  const moveChapter = (sIdx: number, cIdx: number, dir: -1 | 1) => {
    setCurriculumSubjects((prev) =>
      prev.map((s, i) => {
        if (i !== sIdx) return s
        const chapters = [...s.chapters]
        const target = cIdx + dir
        if (target < 0 || target >= chapters.length) return s
        ;[chapters[cIdx], chapters[target]] = [chapters[target], chapters[cIdx]]
        return { ...s, chapters: chapters.map((c, k) => ({ ...c, order: k })) }
      })
    )
  }

  const addLesson = (sIdx: number, cIdx: number) => {
    setCurriculumSubjects((prev) =>
      prev.map((s, i) =>
        i === sIdx
          ? {
              ...s,
              chapters: s.chapters.map((ch, j) =>
                j === cIdx
                  ? { ...ch, lessons: [...ch.lessons, { tempId: `l-${Date.now()}`, title: '', type: 'video', contentUrl: '', duration: 0, isFree: false, order: ch.lessons.length }] }
                  : ch
              ),
            }
          : s
      )
    )
  }

  const removeLesson = (sIdx: number, cIdx: number, lIdx: number) => {
    setCurriculumSubjects((prev) =>
      prev.map((s, i) =>
        i === sIdx
          ? {
              ...s,
              chapters: s.chapters.map((ch, j) =>
                j === cIdx
                  ? { ...ch, lessons: ch.lessons.filter((_, k) => k !== lIdx).map((l, k) => ({ ...l, order: k })) }
                  : ch
              ),
            }
          : s
      )
    )
  }

  const moveLesson = (sIdx: number, cIdx: number, lIdx: number, dir: -1 | 1) => {
    setCurriculumSubjects((prev) =>
      prev.map((s, i) => {
        if (i !== sIdx) return s
        return {
          ...s,
          chapters: s.chapters.map((ch, j) => {
            if (j !== cIdx) return ch
            const lessons = [...ch.lessons]
            const target = lIdx + dir
            if (target < 0 || target >= lessons.length) return ch
            ;[lessons[lIdx], lessons[target]] = [lessons[target], lessons[lIdx]]
            return { ...ch, lessons: lessons.map((l, k) => ({ ...l, order: k })) }
          }),
        }
      })
    )
  }

  const updateSubject = (sIdx: number, field: string, value: string) => {
    setCurriculumSubjects((prev) =>
      prev.map((s, i) => (i === sIdx ? { ...s, [field]: value } : s))
    )
  }

  const updateChapter = (sIdx: number, cIdx: number, field: string, value: string) => {
    setCurriculumSubjects((prev) =>
      prev.map((s, i) =>
        i === sIdx
          ? { ...s, chapters: s.chapters.map((ch, j) => (j === cIdx ? { ...ch, [field]: value } : ch)) }
          : s
      )
    )
  }

  const updateLesson = (sIdx: number, cIdx: number, lIdx: number, field: string, value: string | number | boolean) => {
    setCurriculumSubjects((prev) =>
      prev.map((s, i) =>
        i === sIdx
          ? {
              ...s,
              chapters: s.chapters.map((ch, j) =>
                j === cIdx
                  ? { ...ch, lessons: ch.lessons.map((l, k) => (k === lIdx ? { ...l, [field]: value } : l)) }
                  : ch
              ),
            }
          : s
      )
    )
  }

  // Save course
  const handleSaveCourse = async (publish: boolean) => {
    if (!teacherProfileId) return
    if (!courseTitle.trim()) return
    setSavingCourse(true)
    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: courseTitle,
          description: courseDesc,
          category: courseCategory,
          level: courseLevel,
          language: courseLanguage,
          price: courseIsFree ? 0 : parseFloat(coursePrice) || 0,
          isFree: courseIsFree,
          isPublished: publish,
          thumbnail: courseThumbnail,
          teacherId: teacherProfileId,
        }),
      })
      const data = await res.json()
      if (data.course) {
        resetBuilder()
        fetchCourses()
      }
    } catch {
      // silently fail
    } finally {
      setSavingCourse(false)
    }
  }

  const handleDeleteCourse = async (courseId: string) => {
    try {
      await fetch(`/api/courses/${courseId}`, { method: 'DELETE' })
      fetchCourses()
    } catch {
      // silently fail
    }
  }

  const CourseBuilderTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{editingCourse ? 'Edit Course' : 'Course Builder'}</h2>
        <Button variant="outline" size="sm" onClick={resetBuilder}>Reset</Button>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center gap-2">
            <button
              onClick={() => setBuilderStep(step)}
              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                builderStep === step
                  ? 'bg-emerald-600 text-white'
                  : builderStep > step
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {builderStep > step ? <CheckCircle className="h-4 w-4" /> : step}
            </button>
            <span className={`text-sm hidden sm:inline ${builderStep === step ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
              {step === 1 ? 'Basic Info' : step === 2 ? 'Curriculum' : 'Settings'}
            </span>
            {step < 3 && <div className="w-8 h-0.5 bg-border" />}
          </div>
        ))}
      </div>

      {/* Step 1: Basic Info */}
      {builderStep === 1 && (
        <Card>
          <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="course-title">Course Title *</Label>
              <Input id="course-title" value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} placeholder="e.g. React Mastery: From Zero to Hero" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-desc">Description</Label>
              <Textarea id="course-desc" value={courseDesc} onChange={(e) => setCourseDesc(e.target.value)} placeholder="Describe what students will learn..." rows={4} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={courseCategory} onValueChange={setCourseCategory}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {['Programming', 'Data Science', 'Design', 'Business', 'Marketing', 'Music', 'Photography', 'Language'].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Level</Label>
                <Select value={courseLevel} onValueChange={setCourseLevel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Language</Label>
                <Select value={courseLanguage} onValueChange={setCourseLanguage}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="hi">Hindi</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Price (₹)</Label>
                <Input type="number" value={coursePrice} onChange={(e) => setCoursePrice(e.target.value)} disabled={courseIsFree} placeholder="0" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={courseIsFree} onCheckedChange={setCourseIsFree} />
              <Label>Free Course</Label>
            </div>
            <div className="flex justify-end pt-2">
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setBuilderStep(2)} disabled={!courseTitle.trim()}>
                Next: Curriculum <ChevronDown className="h-4 w-4 ml-1 rotate-[-90deg]" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Curriculum */}
      {builderStep === 2 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Curriculum</CardTitle>
              <Button variant="outline" size="sm" className="gap-1" onClick={addSubject}>
                <Plus className="h-4 w-4" /> Add Subject
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {curriculumSubjects.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-3">No subjects yet. Add your first subject to build the curriculum.</p>
                <Button variant="outline" className="gap-1" onClick={addSubject}>
                  <Plus className="h-4 w-4" /> Add Subject
                </Button>
              </div>
            ) : (
              curriculumSubjects.map((subject, sIdx) => (
                <Card key={subject.tempId} className="border-l-4 border-l-emerald-500">
                  <CardContent className="p-4 space-y-3">
                    {/* Subject Header */}
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col gap-0.5">
                        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => moveSubject(sIdx, -1)} disabled={sIdx === 0}>
                          <ChevronUp className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => moveSubject(sIdx, 1)} disabled={sIdx === curriculumSubjects.length - 1}>
                          <ChevronDown className="h-3 w-3" />
                        </Button>
                      </div>
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                      <Input className="flex-1" value={subject.name} onChange={(e) => updateSubject(sIdx, 'name', e.target.value)} placeholder="Subject name" />
                      <Button variant="ghost" size="icon" className="text-red-500" onClick={() => removeSubject(sIdx)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input value={subject.description} onChange={(e) => updateSubject(sIdx, 'description', e.target.value)} placeholder="Subject description (optional)" className="text-sm" />

                    {/* Chapters */}
                    <div className="ml-6 space-y-3">
                      {subject.chapters.map((chapter, cIdx) => (
                        <Card key={chapter.tempId} className="border-l-4 border-l-teal-400">
                          <CardContent className="p-3 space-y-2">
                            <div className="flex items-center gap-2">
                              <div className="flex flex-col gap-0.5">
                                <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => moveChapter(sIdx, cIdx, -1)} disabled={cIdx === 0}>
                                  <ChevronUp className="h-2.5 w-2.5" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => moveChapter(sIdx, cIdx, 1)} disabled={cIdx === subject.chapters.length - 1}>
                                  <ChevronDown className="h-2.5 w-2.5" />
                                </Button>
                              </div>
                              <Input className="flex-1 text-sm" value={chapter.name} onChange={(e) => updateChapter(sIdx, cIdx, 'name', e.target.value)} placeholder="Chapter name" />
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500" onClick={() => removeChapter(sIdx, cIdx)}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>

                            {/* Lessons */}
                            <div className="ml-6 space-y-2">
                              {chapter.lessons.map((lesson, lIdx) => (
                                <div key={lesson.tempId} className="bg-muted/50 rounded-lg p-3 space-y-2">
                                  <div className="flex items-center gap-2">
                                    <div className="flex flex-col gap-0.5">
                                      <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => moveLesson(sIdx, cIdx, lIdx, -1)} disabled={lIdx === 0}>
                                        <ChevronUp className="h-2.5 w-2.5" />
                                      </Button>
                                      <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => moveLesson(sIdx, cIdx, lIdx, 1)} disabled={lIdx === chapter.lessons.length - 1}>
                                        <ChevronDown className="h-2.5 w-2.5" />
                                      </Button>
                                    </div>
                                    <Input className="flex-1 text-xs" value={lesson.title} onChange={(e) => updateLesson(sIdx, cIdx, lIdx, 'title', e.target.value)} placeholder="Lesson title" />
                                    <Select value={lesson.type} onValueChange={(v) => updateLesson(sIdx, cIdx, lIdx, 'type', v)}>
                                      <SelectTrigger className="w-24 text-xs h-7"><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="video">Video</SelectItem>
                                        <SelectItem value="pdf">PDF</SelectItem>
                                        <SelectItem value="audio">Audio</SelectItem>
                                        <SelectItem value="text">Text</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <div className="flex items-center gap-1 text-xs">
                                      <Switch checked={lesson.isFree} onCheckedChange={(v) => updateLesson(sIdx, cIdx, lIdx, 'isFree', v)} />
                                      <span className="text-muted-foreground">Free</span>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500" onClick={() => removeLesson(sIdx, cIdx, lIdx)}>
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Input className="flex-1 text-xs h-7" value={lesson.contentUrl} onChange={(e) => updateLesson(sIdx, cIdx, lIdx, 'contentUrl', e.target.value)} placeholder="Content URL" />
                                    <Input className="w-20 text-xs h-7" type="number" value={lesson.duration} onChange={(e) => updateLesson(sIdx, cIdx, lIdx, 'duration', parseInt(e.target.value) || 0)} placeholder="Min" />
                                  </div>
                                </div>
                              ))}
                              <Button variant="ghost" size="sm" className="gap-1 text-xs text-teal-600 hover:text-teal-700" onClick={() => addLesson(sIdx, cIdx)}>
                                <Plus className="h-3 w-3" /> Add Lesson
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                      <Button variant="ghost" size="sm" className="gap-1 text-xs text-emerald-600 hover:text-emerald-700" onClick={() => addChapter(sIdx)}>
                        <Plus className="h-3 w-3" /> Add Chapter
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
            <div className="flex justify-between pt-2">
              <Button variant="outline" onClick={() => setBuilderStep(1)}>Back</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setBuilderStep(3)}>
                Next: Settings <ChevronDown className="h-4 w-4 ml-1 rotate-[-90deg]" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Settings */}
      {builderStep === 3 && (
        <Card>
          <CardHeader><CardTitle>Course Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Thumbnail URL</Label>
              <div className="flex gap-2">
                <Input value={courseThumbnail} onChange={(e) => setCourseThumbnail(e.target.value)} placeholder="https://example.com/image.jpg" />
                <Button variant="outline" size="icon"><Upload className="h-4 w-4" /></Button>
              </div>
              {courseThumbnail && (
                <div className="mt-2 h-32 w-48 rounded-lg overflow-hidden bg-muted">
                  <img src={courseThumbnail} alt="Thumbnail preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                </div>
              )}
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Publish Status</Label>
                <p className="text-sm text-muted-foreground">{coursePublish ? 'Course will be visible to students' : 'Course will be saved as draft'}</p>
              </div>
              <Switch checked={coursePublish} onCheckedChange={setCoursePublish} />
            </div>
            <Separator />
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <h4 className="font-semibold text-sm">Course Summary</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Title:</span><span>{courseTitle || '—'}</span>
                <span className="text-muted-foreground">Category:</span><span>{courseCategory || '—'}</span>
                <span className="text-muted-foreground">Level:</span><span className="capitalize">{courseLevel}</span>
                <span className="text-muted-foreground">Price:</span><span>{courseIsFree ? 'Free' : `₹${coursePrice}`}</span>
                <span className="text-muted-foreground">Subjects:</span><span>{curriculumSubjects.length}</span>
                <span className="text-muted-foreground">Chapters:</span><span>{curriculumSubjects.reduce((s, sub) => s + sub.chapters.length, 0)}</span>
                <span className="text-muted-foreground">Lessons:</span><span>{curriculumSubjects.reduce((s, sub) => s + sub.chapters.reduce((cs, ch) => cs + ch.lessons.length, 0), 0)}</span>
              </div>
            </div>
            <div className="flex justify-between pt-2">
              <Button variant="outline" onClick={() => setBuilderStep(2)}>Back</Button>
              <div className="flex gap-2">
                <Button variant="outline" disabled={savingCourse || !courseTitle.trim()} onClick={() => handleSaveCourse(false)}>
                  {savingCourse ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}Save as Draft
                </Button>
                <Button className="bg-emerald-600 hover:bg-emerald-700" disabled={savingCourse || !courseTitle.trim()} onClick={() => handleSaveCourse(true)}>
                  {savingCourse ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}Publish Course
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )

  // ─── 4. LIVE CLASSES ───────────────────────────────────────────────────────
  const [liveClasses, setLiveClasses] = useState<LiveClassItem[]>(mockLiveClasses)
  const [showNewClassDialog, setShowNewClassDialog] = useState(false)
  const [newClassTitle, setNewClassTitle] = useState('')
  const [newClassCourseId, setNewClassCourseId] = useState('')
  const [newClassDate, setNewClassDate] = useState('')
  const [newClassTime, setNewClassTime] = useState('')

  const handleScheduleClass = () => {
    if (!newClassTitle || !newClassDate || !newClassTime) return
    const course = courses.find((c) => c.id === newClassCourseId)
    const newClass: LiveClassItem = {
      id: `lc-${Date.now()}`,
      courseId: newClassCourseId || courses[0]?.id || '',
      teacherId: teacherProfileId || '',
      title: newClassTitle,
      startTime: new Date(`${newClassDate}T${newClassTime}`).toISOString(),
      status: 'scheduled',
      course: course ? { id: course.id, title: course.title } : undefined,
    }
    setLiveClasses((prev) => [newClass, ...prev])
    setNewClassTitle('')
    setNewClassCourseId('')
    setNewClassDate('')
    setNewClassTime('')
    setShowNewClassDialog(false)
  }

  const startClass = (classId: string) => {
    setLiveClasses((prev) =>
      prev.map((lc) => (lc.id === classId ? { ...lc, status: 'live' } : lc))
    )
  }

  const LiveClassesTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Live Classes</h2>
        <Dialog open={showNewClassDialog} onOpenChange={setShowNewClassDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700">
              <Video className="h-4 w-4" /> Schedule Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule New Live Class</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={newClassTitle} onChange={(e) => setNewClassTitle(e.target.value)} placeholder="Class title" />
              </div>
              <div className="space-y-2">
                <Label>Course</Label>
                <Select value={newClassCourseId} onValueChange={setNewClassCourseId}>
                  <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={newClassDate} onChange={(e) => setNewClassDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input type="time" value={newClassTime} onChange={(e) => setNewClassTime(e.target.value)} />
                </div>
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleScheduleClass}>Schedule Class</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Class List */}
      <div className="space-y-3">
        {liveClasses.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No live classes</h3>
              <p className="text-muted-foreground">Schedule your first live class to get started.</p>
            </CardContent>
          </Card>
        ) : (
          liveClasses.map((lc) => (
            <Card key={lc.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                      lc.status === 'live' ? 'bg-red-100 dark:bg-red-900/30' :
                      lc.status === 'scheduled' ? 'bg-emerald-100 dark:bg-emerald-900/30' :
                      'bg-muted'
                    }`}>
                      {lc.status === 'live' ? <Video className="h-5 w-5 text-red-600 dark:text-red-400" /> :
                       lc.status === 'scheduled' ? <Clock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" /> :
                       <CheckCircle className="h-5 w-5 text-muted-foreground" />}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{lc.title}</h4>
                      <p className="text-xs text-muted-foreground">{lc.course?.title || 'Unknown Course'}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(lc.startTime).toLocaleDateString()} at {new Date(lc.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={
                      lc.status === 'live' ? 'bg-red-500' :
                      lc.status === 'scheduled' ? 'bg-emerald-600' :
                      lc.status === 'ended' ? 'bg-gray-500' : 'bg-yellow-500'
                    }>
                      {lc.status === 'live' ? '🔴 Live' : lc.status.charAt(0).toUpperCase() + lc.status.slice(1)}
                    </Badge>
                    {lc.status === 'scheduled' && (
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 gap-1" onClick={() => startClass(lc.id)}>
                        <Video className="h-3 w-3" /> Start
                      </Button>
                    )}
                    {lc.status === 'ended' && lc.recordingUrl && (
                      <Button variant="outline" size="sm" className="gap-1">
                        <Video className="h-3 w-3" /> Recording
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )

  // ─── 5. STUDENTS ───────────────────────────────────────────────────────────
  const [studentsFilter, setStudentsFilter] = useState('')
  const [selectedStudent, setSelectedStudent] = useState<EnrollmentItem | null>(null)

  const filteredEnrollments = enrollments.filter(
    (en) =>
      (!studentsFilter || en.course?.title?.toLowerCase().includes(studentsFilter.toLowerCase())) &&
      en.student?.name
  )

  const StudentsTab = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Students</h2>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input className="sm:max-w-xs" placeholder="Search by course..." value={studentsFilter} onChange={(e) => setStudentsFilter(e.target.value)} />
        <Select value={studentsFilter} onValueChange={setStudentsFilter}>
          <SelectTrigger className="sm:max-w-xs"><SelectValue placeholder="Filter by course" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Courses</SelectItem>
            {courses.map((c) => (
              <SelectItem key={c.id} value={c.title}>{c.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Students Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : filteredEnrollments.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No students found</h3>
              <p className="text-muted-foreground">Students enrolled in your courses will appear here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Enrolled</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnrollments.map((en) => (
                    <TableRow key={en.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedStudent(en)}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-semibold text-xs">
                            {en.student?.name?.charAt(0) || 'S'}
                          </div>
                          {en.student?.name || 'Student'}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{en.student?.email || '—'}</TableCell>
                      <TableCell className="text-sm">{en.course?.title || '—'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={en.progress} className="w-16 h-2" />
                          <span className="text-xs text-muted-foreground">{Math.round(en.progress)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={en.status === 'completed' ? 'default' : 'secondary'} className="text-xs">
                          {en.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{new Date(en.enrolledAt).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Student Detail Dialog */}
      <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Student Progress</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-bold text-lg">
                  {selectedStudent.student?.name?.charAt(0) || 'S'}
                </div>
                <div>
                  <p className="font-semibold">{selectedStudent.student?.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedStudent.student?.email}</p>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground">Course</p>
                <p className="font-medium">{selectedStudent.course?.title}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Progress</p>
                <Progress value={selectedStudent.progress} className="h-3" />
                <p className="text-sm mt-1">{Math.round(selectedStudent.progress)}% complete</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant={selectedStudent.status === 'completed' ? 'default' : 'secondary'}>{selectedStudent.status}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Enrolled</p>
                  <p className="text-sm">{new Date(selectedStudent.enrolledAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )

  // ─── 6. EARNINGS ───────────────────────────────────────────────────────────
  const thisMonthEarnings = monthlyEarnings[new Date().getMonth()]?.earnings || 0
  const pendingPayouts = payouts.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0)
  const completedPayouts = payouts.filter((p) => p.status === 'completed').reduce((s, p) => s + p.amount, 0)
  const availableForWithdrawal = totalEarnings - completedPayouts - pendingPayouts

  const [requestingPayout, setRequestingPayout] = useState(false)
  const [payoutAmount, setPayoutAmount] = useState('')

  const handleRequestPayout = async () => {
    if (!teacherProfileId || !payoutAmount) return
    setRequestingPayout(true)
    try {
      const res = await fetch('/api/payouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacherId: teacherProfileId, amount: parseFloat(payoutAmount) }),
      })
      const data = await res.json()
      if (data.payout) {
        setPayoutAmount('')
        fetchPayouts()
      }
    } catch {
      // silently fail
    } finally {
      setRequestingPayout(false)
    }
  }

  const EarningsTab = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Earnings</h2>

      {/* Earnings Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Earnings" value={`₹${totalEarnings.toLocaleString()}`} icon={<DollarSign className="h-5 w-5" />} color="emerald" />
        <StatCard title="This Month" value={`₹${thisMonthEarnings.toLocaleString()}`} icon={<TrendingUp className="h-5 w-5" />} color="teal" />
        <StatCard title="Pending Payout" value={`₹${pendingPayouts.toLocaleString()}`} icon={<Clock className="h-5 w-5" />} color="emerald" />
        <StatCard title="Available" value={`₹${Math.max(0, availableForWithdrawal).toLocaleString()}`} icon={<Wallet className="h-5 w-5" />} color="teal" />
      </div>

      {/* Earnings Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-600" />
            Monthly Earnings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyEarnings}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Earnings']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
                />
                <Bar dataKey="earnings" radius={[4, 4, 0, 0]} fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Request Payout */}
      <Card>
        <CardHeader><CardTitle>Request Payout</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3">
            <Input type="number" value={payoutAmount} onChange={(e) => setPayoutAmount(e.target.value)} placeholder="Amount (₹)" className="sm:max-w-xs" />
            <Button className="bg-emerald-600 hover:bg-emerald-700 gap-2" onClick={handleRequestPayout} disabled={requestingPayout || !payoutAmount}>
              {requestingPayout ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
              Request Payout
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Payout History */}
      <Card>
        <CardHeader><CardTitle>Payout History</CardTitle></CardHeader>
        <CardContent className="p-0">
          {payouts.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">No payout history yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Transaction ID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payouts.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="text-sm">{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell className="font-medium">₹{p.amount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge className={
                          p.status === 'completed' ? 'bg-emerald-600' :
                          p.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                        }>
                          {p.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{p.transactionId || '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  // ─── 7. PROFILE ────────────────────────────────────────────────────────────
  const [profileName, setProfileName] = useState(currentUser?.name || '')
  const [profileBio, setProfileBio] = useState(currentUser?.teacherProfile?.bio || '')
  const [profileQualification, setProfileQualification] = useState(currentUser?.teacherProfile?.qualification || '')
  const [profileExperience, setProfileExperience] = useState(currentUser?.teacherProfile?.experience || '')
  const [profileSpecialization, setProfileSpecialization] = useState(currentUser?.teacherProfile?.specialization || '')
  const [savingProfile, setSavingProfile] = useState(false)

  // Verification state
  const [verificationDocs, setVerificationDocs] = useState<Record<string, { status: string; file?: string; reason?: string }>>({
    aadhaar: { status: currentUser?.teacherProfile?.aadhaarVerified ? 'verified' : 'not_submitted' },
    pan: { status: currentUser?.teacherProfile?.panVerified ? 'verified' : 'not_submitted' },
    addressProof: { status: 'not_submitted' },
    bankDetails: { status: currentUser?.teacherProfile?.bankVerified ? 'verified' : 'not_submitted' },
  })
  const [bankForm, setBankForm] = useState({
    accountNumber: currentUser?.teacherProfile?.bankAccount || '',
    ifscCode: currentUser?.teacherProfile?.ifscCode || '',
    bankName: currentUser?.teacherProfile?.bankName || '',
  })
  const [submittingVerification, setSubmittingVerification] = useState(false)
  const [savingBank, setSavingBank] = useState(false)

  const currentVerificationStatus = currentUser?.teacherProfile?.verificationStatus || 'pending'

  const handleSaveProfile = async () => {
    setSavingProfile(true)
    await new Promise((r) => setTimeout(r, 1000))
    setSavingProfile(false)
  }

  const handleDocUpload = (docType: string) => {
    // Mock upload
    setVerificationDocs(prev => ({
      ...prev,
      [docType]: { status: 'pending' }
    }))
  }

  const handleSubmitVerification = async () => {
    setSubmittingVerification(true)
    try {
      await fetch('/api/teacher-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId: currentUser?.teacherProfile?.id,
          documents: verificationDocs,
          bankDetails: bankForm,
        }),
      })
    } catch { /* silent */ }
    setSubmittingVerification(false)
  }

  const handleSaveBank = async () => {
    setSavingBank(true)
    await new Promise((r) => setTimeout(r, 1000))
    setVerificationDocs(prev => ({
      ...prev,
      bankDetails: { status: 'pending' }
    }))
    setSavingBank(false)
  }

  const allDocsUploaded = Object.values(verificationDocs).every(d => d.status !== 'not_submitted')

  const docTypeConfig = [
    { key: 'aadhaar', label: 'Aadhaar / National ID', icon: <Shield className="h-5 w-5 text-emerald-600" /> },
    { key: 'pan', label: 'PAN Card', icon: <FileText className="h-5 w-5 text-teal-600" /> },
    { key: 'addressProof', label: 'Address Proof', icon: <CreditCard className="h-5 w-5 text-cyan-600" /> },
    { key: 'bankDetails', label: 'Bank Details', icon: <Wallet className="h-5 w-5 text-amber-600" /> },
  ]

  const getDocStatusBadge = (status: string) => {
    switch (status) {
      case 'verified': return <Badge className="bg-emerald-600">Verified</Badge>
      case 'pending': return <Badge className="bg-amber-500">Pending</Badge>
      case 'rejected': return <Badge className="bg-rose-600">Rejected</Badge>
      default: return <Badge variant="secondary">Not Submitted</Badge>
    }
  }

  const ProfileTab = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Profile</h2>

      {/* Verification Status Banner */}
      {currentVerificationStatus === 'verified' ? (
        <Alert className="border-emerald-300 bg-emerald-50 dark:bg-emerald-950/50">
          <CheckCircle className="h-4 w-4 text-emerald-600" />
          <AlertDescription className="text-emerald-700 dark:text-emerald-300 font-medium">
            Verified Teacher ✓
          </AlertDescription>
        </Alert>
      ) : currentVerificationStatus === 'submitted' ? (
        <Alert className="border-cyan-300 bg-cyan-50 dark:bg-cyan-950/50">
          <Clock className="h-4 w-4 text-cyan-600" />
          <AlertDescription className="text-cyan-700 dark:text-cyan-300 font-medium">
            Documents Submitted — Under Review
          </AlertDescription>
        </Alert>
      ) : currentVerificationStatus === 'rejected' ? (
        <Alert className="border-rose-300 bg-rose-50 dark:bg-rose-950/50">
          <XCircle className="h-4 w-4 text-rose-600" />
          <AlertDescription className="text-rose-700 dark:text-rose-300 font-medium">
            Verification Rejected — {currentUser?.teacherProfile?.rejectionReason || 'Please resubmit your documents'}
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="border-amber-300 bg-amber-50 dark:bg-amber-950/50">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-700 dark:text-amber-300 font-medium">
            Verification Pending — Submit your documents to start teaching
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Form */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Professional Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input value={profileName} onChange={(e) => setProfileName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Specialization</Label>
                <Input value={profileSpecialization} onChange={(e) => setProfileSpecialization(e.target.value)} placeholder="e.g. Web Development" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea value={profileBio} onChange={(e) => setProfileBio(e.target.value)} placeholder="Tell students about yourself..." rows={4} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Qualification</Label>
                <Input value={profileQualification} onChange={(e) => setProfileQualification(e.target.value)} placeholder="e.g. M.Tech Computer Science" />
              </div>
              <div className="space-y-2">
                <Label>Experience</Label>
                <Input value={profileExperience} onChange={(e) => setProfileExperience(e.target.value)} placeholder="e.g. 10 years" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={currentUser?.email || ''} disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={currentUser?.phone || ''} disabled className="bg-muted" />
              </div>
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSaveProfile} disabled={savingProfile}>
              {savingProfile ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}Save Profile
            </Button>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Teacher Stats</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Courses</span>
                <span className="font-semibold">{courses.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Students</span>
                <span className="font-semibold">{totalStudents}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Rating</span>
                <span className="font-semibold flex items-center gap-1"><Star className="h-3 w-3 text-yellow-500" />{avgRating.toFixed(1)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Earnings</span>
                <span className="font-semibold">₹{totalEarnings.toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Document Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-600" />
            Document Verification
          </CardTitle>
          <CardDescription>Upload your documents for verification to start teaching on the platform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {docTypeConfig.map((doc) => (
              <div key={doc.key} className="flex items-start gap-4 p-4 rounded-lg border bg-muted/30">
                <div className="p-2 rounded-lg bg-white dark:bg-gray-800 shadow-sm">
                  {doc.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-sm">{doc.label}</p>
                    {getDocStatusBadge(verificationDocs[doc.key]?.status || 'not_submitted')}
                  </div>
                  {verificationDocs[doc.key]?.status === 'rejected' && verificationDocs[doc.key]?.reason && (
                    <p className="text-xs text-rose-600 mt-1">Reason: {verificationDocs[doc.key].reason}</p>
                  )}
                  {verificationDocs[doc.key]?.status === 'not_submitted' || verificationDocs[doc.key]?.status === 'rejected' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2 gap-1 text-xs"
                      onClick={() => handleDocUpload(doc.key)}
                    >
                      <Upload className="h-3 w-3" />
                      {verificationDocs[doc.key]?.status === 'rejected' ? 'Resubmit' : 'Upload'}
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-3">
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              disabled={!allDocsUploaded || submittingVerification || currentVerificationStatus === 'submitted' || currentVerificationStatus === 'verified'}
              onClick={handleSubmitVerification}
            >
              {submittingVerification ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Shield className="h-4 w-4 mr-1" />}
              Submit for Verification
            </Button>
            {!allDocsUploaded && (
              <span className="text-xs text-muted-foreground">Upload all documents to submit</span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bank Details Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-emerald-600" />
            Bank Details
          </CardTitle>
          <CardDescription>Provide your bank account for receiving payouts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Bank Account Number</Label>
              <Input
                value={bankForm.accountNumber}
                onChange={(e) => setBankForm(p => ({ ...p, accountNumber: e.target.value }))}
                placeholder="Enter account number"
              />
            </div>
            <div className="space-y-2">
              <Label>IFSC Code</Label>
              <Input
                value={bankForm.ifscCode}
                onChange={(e) => setBankForm(p => ({ ...p, ifscCode: e.target.value }))}
                placeholder="Enter IFSC code"
              />
            </div>
            <div className="space-y-2">
              <Label>Bank Name</Label>
              <Input
                value={bankForm.bankName}
                onChange={(e) => setBankForm(p => ({ ...p, bankName: e.target.value }))}
                placeholder="Enter bank name"
              />
            </div>
          </div>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleSaveBank} disabled={savingBank}>
            {savingBank ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}Save Bank Details
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  const renderTab = () => {
    switch (currentTab) {
      case 'dashboard': return <DashboardTab />
      case 'my-courses': return <MyCoursesTab />
      case 'course-builder': return <CourseBuilderTab />
      case 'live-classes': return <LiveClassesTab />
      case 'students': return <StudentsTab />
      case 'earnings': return <EarningsTab />
      case 'profile': return <ProfileTab />
      default: return <DashboardTab />
    }
  }

  return (
    <div className="w-full transition-opacity duration-200 ease-in-out">
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #9ca3af; }
      `}</style>

      {renderTab()}
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Sub-components
// ═════════════════════════════════════════════════════════════════════════════

function StatCard({ title, value, icon, color }: { title: string; value: string | number; icon: React.ReactNode; color: 'emerald' | 'teal' }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-4">
        <div className={`h-11 w-11 rounded-lg flex items-center justify-center ${
          color === 'emerald'
            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
            : 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300'
        }`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}
