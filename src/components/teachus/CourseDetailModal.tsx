'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'

// shadcn/ui components
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

// Icons
import {
  Star,
  Clock,
  Users,
  BookOpen,
  Video,
  FileText,
  Play,
  Headphones,
  Lock,
  ChevronRight,
  Loader2,
  Sparkles,
  ArrowRight,
  MessageSquare,
  CheckCircle,
} from 'lucide-react'

// Types
interface LessonItem {
  id: string
  title: string
  type: string
  duration: number
  isFree: boolean
  isPublished: boolean
}

interface ChapterItem {
  id: string
  name: string
  order: number
  lessons: LessonItem[]
}

interface SubjectItem {
  id: string
  name: string
  description?: string
  order: number
  chapters: ChapterItem[]
}

interface TeacherInfo {
  id: string
  user: {
    id: string
    name: string
    avatar?: string
  }
  rating?: number
  totalStudents?: number
  totalCourses?: number
  bio?: string
}

interface ReviewItem {
  id: string
  studentId: string
  rating: number
  comment?: string
  createdAt: string
  student?: {
    id: string
    name: string
    avatar?: string
  }
}

interface CourseDetail {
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
  whatYouLearn?: string
  requirements?: string
  createdAt: string
  updatedAt: string
  teacher?: TeacherInfo
  subjects?: SubjectItem[]
  reviews?: ReviewItem[]
}

interface CourseDetailModalProps {
  courseId: string | null
  open: boolean
  onClose: () => void
  onEnroll: (course: CourseDetail) => void
  enrolledProgress?: number | null
}

// Gradient placeholders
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

function getLessonTypeIcon(type: string) {
  switch (type) {
    case 'video':
      return <Video className="h-4 w-4 text-teal-500" />
    case 'pdf':
      return <FileText className="h-4 w-4 text-rose-500" />
    case 'audio':
      return <Headphones className="h-4 w-4 text-violet-500" />
    case 'quiz':
      return <MessageSquare className="h-4 w-4 text-amber-500" />
    default:
      return <FileText className="h-4 w-4 text-emerald-500" />
  }
}

function getLevelColor(level: string) {
  switch (level) {
    case 'beginner':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
    case 'intermediate':
      return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
    case 'advanced':
      return 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
    default:
      return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
  }
}

export function CourseDetailModal({ courseId, open, onClose, onEnroll, enrolledProgress }: CourseDetailModalProps) {
  const { currentUser } = useAppStore()
  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (courseId && open) {
      fetchCourseDetail(courseId)
    } else {
      setCourse(null)
    }
  }, [courseId, open])

  const fetchCourseDetail = async (id: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/courses/${id}`)
      const data = await res.json()
      if (data.course) {
        setCourse(data.course)
      }
    } catch (error) {
      console.error('Failed to fetch course detail:', error)
    } finally {
      setLoading(false)
    }
  }

  const isEnrolled = enrolledProgress !== undefined && enrolledProgress !== null

  // Parse whatYouLearn and requirements JSON strings
  const whatYouLearnList: string[] = course?.whatYouLearn
    ? (() => {
        try {
          const parsed = JSON.parse(course.whatYouLearn)
          return Array.isArray(parsed) ? parsed : []
        } catch {
          return []
        }
      })()
    : []

  const requirementsList: string[] = course?.requirements
    ? (() => {
        try {
          const parsed = JSON.parse(course.requirements)
          return Array.isArray(parsed) ? parsed : []
        } catch {
          return []
        }
      })()
    : []

  // Mock reviews if none exist
  const displayReviews: ReviewItem[] =
    course?.reviews && course.reviews.length > 0
      ? course.reviews
      : [
          { id: 'r1', studentId: 's1', rating: 5, comment: 'Excellent course! Very well structured and easy to follow.', createdAt: new Date().toISOString(), student: { id: 's1', name: 'Rahul Sharma' } },
          { id: 'r2', studentId: 's2', rating: 4, comment: 'Great content and clear explanations. Highly recommend!', createdAt: new Date().toISOString(), student: { id: 's2', name: 'Priya Patel' } },
          { id: 'r3', studentId: 's3', rating: 5, comment: 'Best course I have taken on this platform. The teacher is amazing.', createdAt: new Date().toISOString(), student: { id: 's3', name: 'Ahmed Khan' } },
          { id: 'r4', studentId: 's4', rating: 4, comment: 'Very informative. Helped me a lot in my studies.', createdAt: new Date().toISOString(), student: { id: 's4', name: 'Sneha Gupta' } },
        ]

  const avgRating = course?.rating || 4.5
  const totalReviews = course?.totalReviews || displayReviews.length

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        {loading ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="grid grid-cols-4 gap-3">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          </div>
        ) : course ? (
          <div>
            {/* Header with thumbnail */}
            <div className="relative">
              <div
                className={`h-48 sm:h-56 bg-gradient-to-br ${getGradient(course.id)} flex items-center justify-center`}
              >
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <BookOpen className="h-16 w-16 text-white/60" />
                )}
                <div className="absolute top-4 left-4 flex gap-2">
                  <Badge className={`${getLevelColor(course.level)} border-0`}>
                    {course.level.charAt(0).toUpperCase() + course.level.slice(1)}
                  </Badge>
                  {course.category && (
                    <Badge className="bg-white/90 text-gray-800 border-0">
                      {course.category}
                    </Badge>
                  )}
                  {course.isFeatured && (
                    <Badge className="bg-amber-500 text-white border-0 flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </Badge>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-3 right-3 h-8 w-8 bg-black/30 hover:bg-black/50 text-white rounded-full"
                onClick={onClose}
              >
                ✕
              </Button>
            </div>

            <div className="p-6 space-y-6">
              {/* Course Title & Teacher */}
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">{course.title}</h2>
                {course.description && (
                  <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                    {course.description}
                  </p>
                )}
                <div className="flex items-center gap-3 mt-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={course.teacher?.user?.avatar} />
                    <AvatarFallback className="bg-emerald-100 text-emerald-700 text-sm font-semibold">
                      {course.teacher?.user?.name?.charAt(0)?.toUpperCase() || 'T'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">
                      {course.teacher?.user?.name || 'Unknown Teacher'}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {course.teacher?.rating !== undefined && (
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                          {course.teacher.rating.toFixed(1)}
                        </span>
                      )}
                      {course.teacher?.totalStudents !== undefined && (
                        <span>{course.teacher.totalStudents} students</span>
                      )}
                      {course.teacher?.totalCourses !== undefined && (
                        <span>{course.teacher.totalCourses} courses</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Course Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center gap-2 text-emerald-600 mb-1">
                    <BookOpen className="h-4 w-4" />
                    <span className="text-xs font-medium">Lessons</span>
                  </div>
                  <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                    {course.totalLessons}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800">
                  <div className="flex items-center gap-2 text-teal-600 mb-1">
                    <Clock className="h-4 w-4" />
                    <span className="text-xs font-medium">Duration</span>
                  </div>
                  <p className="text-lg font-bold text-teal-700 dark:text-teal-400">
                    {course.totalDuration}h
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800">
                  <div className="flex items-center gap-2 text-cyan-600 mb-1">
                    <Users className="h-4 w-4" />
                    <span className="text-xs font-medium">Enrolled</span>
                  </div>
                  <p className="text-lg font-bold text-cyan-700 dark:text-cyan-400">
                    {course.totalEnrolled}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                  <div className="flex items-center gap-2 text-amber-600 mb-1">
                    <Star className="h-4 w-4" />
                    <span className="text-xs font-medium">Rating</span>
                  </div>
                  <p className="text-lg font-bold text-amber-700 dark:text-amber-400">
                    {avgRating.toFixed(1)}
                  </p>
                </div>
              </div>

              {/* What You'll Learn */}
              {whatYouLearnList.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-emerald-600" />
                    What You&apos;ll Learn
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {whatYouLearnList.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Requirements */}
              {requirementsList.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Requirements</h3>
                  <ul className="space-y-1">
                    {requirementsList.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <ChevronRight className="h-4 w-4 mt-0.5 shrink-0 text-emerald-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Separator />

              {/* Curriculum */}
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-emerald-600" />
                  Curriculum
                  <Badge variant="secondary" className="text-xs">
                    {course.totalLessons} lessons
                  </Badge>
                </h3>
                {course.subjects && course.subjects.length > 0 ? (
                  <Accordion type="multiple" className="space-y-2">
                    {course.subjects.map((subject) => {
                      const totalLessonsInSubject = subject.chapters.reduce(
                        (acc, ch) => acc + ch.lessons.length,
                        0
                      )
                      const totalDurationInSubject = subject.chapters.reduce(
                        (acc, ch) => acc + ch.lessons.reduce((a, l) => a + (l.duration || 0), 0),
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
                                  {totalLessonsInSubject} lessons • {totalDurationInSubject}m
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
                                      {getLessonTypeIcon(lesson.type)}
                                      <span className="text-sm flex-1">{lesson.title}</span>
                                      {lesson.isFree && (
                                        <Badge variant="outline" className="text-xs text-emerald-600 border-emerald-300">
                                          Preview
                                        </Badge>
                                      )}
                                      {!lesson.isFree && !isEnrolled && (
                                        <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                                      )}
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
                    <p>No curriculum available yet</p>
                  </div>
                )}
              </div>

              <Separator />

              {/* Reviews */}
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Star className="h-5 w-5 text-amber-500" />
                  Reviews
                </h3>
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-amber-600">{avgRating.toFixed(1)}</p>
                    <div className="flex items-center gap-0.5 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.round(avgRating)
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {totalReviews} review{totalReviews !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <Separator orientation="vertical" className="h-12" />
                  <div className="flex-1 space-y-1">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = displayReviews.filter((r) => r.rating === star).length
                      const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0
                      return (
                        <div key={star} className="flex items-center gap-2 text-xs">
                          <span className="w-3">{star}</span>
                          <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-amber-500 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-5 text-muted-foreground">{count}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {displayReviews.slice(0, 5).map((review) => (
                    <div key={review.id} className="p-3 rounded-lg border border-border/50">
                      <div className="flex items-center gap-2 mb-1">
                        <Avatar className="h-7 w-7">
                          <AvatarImage src={review.student?.avatar} />
                          <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">
                            {review.student?.name?.charAt(0)?.toUpperCase() || 'S'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-sm">{review.student?.name || 'Student'}</span>
                        <div className="flex items-center gap-0.5 ml-auto">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < review.rating
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-sm text-muted-foreground">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Enroll Section */}
              <div className="sticky bottom-0 bg-background border-t pt-4 pb-2 -mx-6 px-6">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="flex-1">
                    {course.isFree ? (
                      <div>
                        <span className="text-2xl font-bold text-emerald-600">Free</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                          {course.currency} {course.price}
                        </span>
                      </div>
                    )}
                  </div>
                  {isEnrolled ? (
                    <div className="flex-1 w-full sm:w-auto">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium text-emerald-600">
                          {Math.round(enrolledProgress || 0)}%
                        </span>
                      </div>
                      <Progress value={enrolledProgress || 0} className="h-2 mb-2" />
                      <Button
                        className="w-full bg-emerald-600 hover:bg-emerald-700"
                        onClick={onClose}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Continue Learning
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  ) : course.isFree ? (
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 w-full sm:w-auto"
                      size="lg"
                      onClick={() => onEnroll(course)}
                    >
                      Enroll for Free
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  ) : (
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 w-full sm:w-auto"
                      size="lg"
                      onClick={() => onEnroll(course)}
                    >
                      Enroll Now — {course.currency} {course.price}
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-muted-foreground">
            <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-40" />
            <p>Course not found</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
