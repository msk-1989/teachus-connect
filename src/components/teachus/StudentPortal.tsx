'use client'

import { useState, useRef, useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { ChatPanel } from '@/components/teachus/ChatPanel'
import { CourseDetailModal } from '@/components/teachus/CourseDetailModal'
import { PaymentModal } from '@/components/teachus/PaymentModal'
import { CertificateView } from '@/components/teachus/CertificateView'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/use-toast'

import {
  BookOpen, Video, FileText, MessageSquare, Clock, TrendingUp, Play,
  ChevronRight, ChevronLeft, GraduationCap, Award, CheckCircle,
  AlertCircle, Eye, MonitorPlay, Search, Filter, Globe, DollarSign,
  ArrowRight, CreditCard, Wallet, Shield, Bell, Download, Plus,
  Settings, HelpCircle, Edit, FileCheck, Headphones, Star,
  AlertTriangle, Phone, Heart, Calendar, X, Send, Lock, User,
  MapPin, Mail, Building, ArrowUpRight, ArrowDownRight, IndianRupee,
  Mic, MicOff, VideoOff, Monitor, Users, PenTool, Hand, PhoneOff,
  CircleDot,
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
  status: string; createdAt: string; course?: { id: string; title: string }; type?: string; description?: string
}

// ==================== MOCK DATA ====================

const MOCK_ENROLLMENTS: Enrollment[] = [
  {
    id: 'enr-1', studentId: 'stu-1', courseId: 'course-1', progress: 72, status: 'active',
    enrolledAt: '2025-01-15T10:00:00Z', completedAt: null,
    course: {
      id: 'course-1', title: 'CBSE Class 10 Mathematics Complete Course', description: 'Master CBSE Class 10 Maths with chapter-wise video lessons, practice problems, and mock tests.',
      category: 'Mathematics', level: 'intermediate', language: 'en', price: 2499, currency: 'INR',
      isFree: false, isPublished: true, isFeatured: true, teacherId: 't-1',
      totalLessons: 48, totalDuration: 2880, totalEnrolled: 1245, rating: 4.7, totalReviews: 342,
      teacher: { id: 't-1', user: { id: 'u-t1', name: 'Dr. Vikram Singh', avatar: undefined } },
      subjects: [
        { id: 's1', name: 'Algebra', order: 1, description: 'Polynomials, quadratics, and arithmetic progressions', chapters: [
          { id: 'ch1', name: 'Polynomials', order: 1, lessons: [
            { id: 'l1', title: 'Introduction to Polynomials', type: 'video', duration: 25, isFree: true, isPublished: true, description: 'Understanding polynomial basics' },
            { id: 'l2', title: 'Zeros of Polynomials', type: 'video', duration: 30, isFree: false, isPublished: true },
            { id: 'l3', title: 'Polynomial Practice Set', type: 'quiz', duration: 20, isFree: false, isPublished: true },
            { id: 'l4', title: 'Polynomial Notes', type: 'pdf', duration: 15, isFree: true, isPublished: true },
          ]},
          { id: 'ch2', name: 'Quadratic Equations', order: 2, lessons: [
            { id: 'l5', title: 'Introduction to Quadratic Equations', type: 'video', duration: 28, isFree: false, isPublished: true },
            { id: 'l6', title: 'Solving by Factorisation', type: 'video', duration: 22, isFree: false, isPublished: true },
            { id: 'l7', title: 'Quadratic Formula', type: 'video', duration: 35, isFree: false, isPublished: true },
            { id: 'l8', title: 'Quadratic Practice Quiz', type: 'quiz', duration: 25, isFree: false, isPublished: true },
          ]},
        ]},
        { id: 's2', name: 'Geometry', order: 2, description: 'Triangles, circles, and constructions', chapters: [
          { id: 'ch3', name: 'Triangles', order: 1, lessons: [
            { id: 'l9', title: 'Similarity of Triangles', type: 'video', duration: 32, isFree: false, isPublished: true },
            { id: 'l10', title: 'Pythagoras Theorem', type: 'video', duration: 28, isFree: false, isPublished: true },
            { id: 'l11', title: 'Triangle Practice', type: 'quiz', duration: 20, isFree: false, isPublished: true },
          ]},
        ]},
      ],
    },
  },
  {
    id: 'enr-2', studentId: 'stu-1', courseId: 'course-2', progress: 35, status: 'active',
    enrolledAt: '2025-02-01T10:00:00Z', completedAt: null,
    course: {
      id: 'course-2', title: 'ICSE Class 10 Physics - Light & Sound', description: 'Comprehensive ICSE Physics course covering light, sound, and electromagnetic spectrum.',
      category: 'Physics', level: 'intermediate', language: 'en', price: 1999, currency: 'INR',
      isFree: false, isPublished: true, isFeatured: false, teacherId: 't-2',
      totalLessons: 32, totalDuration: 1920, totalEnrolled: 876, rating: 4.5, totalReviews: 198,
      teacher: { id: 't-2', user: { id: 'u-t2', name: 'Prof. Ananya Sharma', avatar: undefined } },
      subjects: [
        { id: 's3', name: 'Light', order: 1, description: 'Reflection, refraction, and optical instruments', chapters: [
          { id: 'ch4', name: 'Reflection of Light', order: 1, lessons: [
            { id: 'l12', title: 'Laws of Reflection', type: 'video', duration: 20, isFree: true, isPublished: true },
            { id: 'l13', title: 'Mirror Formula & Magnification', type: 'video', duration: 25, isFree: false, isPublished: true },
            { id: 'l14', title: 'Reflection Practice Problems', type: 'quiz', duration: 15, isFree: false, isPublished: true },
          ]},
        ]},
      ],
    },
  },
  {
    id: 'enr-3', studentId: 'stu-1', courseId: 'course-3', progress: 100, status: 'completed',
    enrolledAt: '2024-11-01T10:00:00Z', completedAt: '2025-01-20T10:00:00Z',
    course: {
      id: 'course-3', title: 'Introduction to Python Programming', description: 'Learn Python from scratch with hands-on projects and real-world applications.',
      category: 'Programming', level: 'beginner', language: 'en', price: 0, currency: 'INR',
      isFree: true, isPublished: true, isFeatured: true, teacherId: 't-3',
      totalLessons: 24, totalDuration: 1440, totalEnrolled: 3420, rating: 4.8, totalReviews: 891,
      teacher: { id: 't-3', user: { id: 'u-t3', name: 'Rahul Mehra', avatar: undefined } },
      subjects: [
        { id: 's4', name: 'Python Basics', order: 1, description: 'Variables, data types, and control flow', chapters: [
          { id: 'ch5', name: 'Getting Started', order: 1, lessons: [
            { id: 'l15', title: 'Installing Python', type: 'video', duration: 15, isFree: true, isPublished: true },
            { id: 'l16', title: 'Your First Python Program', type: 'video', duration: 20, isFree: true, isPublished: true },
            { id: 'l17', title: 'Variables & Data Types', type: 'video', duration: 25, isFree: true, isPublished: true },
          ]},
        ]},
      ],
    },
  },
]

const MOCK_LIVE_CLASSES: LiveClassItem[] = [
  { id: 'lc1', courseId: 'course-1', teacherId: 't-1', title: 'Quadratic Equations - Live Doubt Session', description: 'Get your doubts cleared on Quadratic Equations', startTime: '2025-03-06T17:00:00Z', endTime: '2025-03-06T18:00:00Z', status: 'scheduled', courseName: 'CBSE Class 10 Maths', teacherName: 'Dr. Vikram Singh' },
  { id: 'lc2', courseId: 'course-1', teacherId: 't-1', title: 'Triangles - Problem Solving Workshop', description: 'Solve board-style problems on similar triangles', startTime: '2025-03-07T10:00:00Z', endTime: '2025-03-07T11:30:00Z', status: 'scheduled', courseName: 'CBSE Class 10 Maths', teacherName: 'Dr. Vikram Singh' },
  { id: 'lc3', courseId: 'course-2', teacherId: 't-2', title: 'Refraction of Light - Interactive Lab', description: 'Virtual experiment on light refraction through glass slab', startTime: '2025-03-08T14:00:00Z', endTime: '2025-03-08T15:00:00Z', status: 'scheduled', courseName: 'ICSE Class 10 Physics', teacherName: 'Prof. Ananya Sharma' },
  { id: 'lc4', courseId: 'course-2', teacherId: 't-2', title: 'Sound Waves - Concept Building', description: 'Understand sound wave properties and applications', startTime: '2025-03-09T11:00:00Z', endTime: '2025-03-09T12:00:00Z', status: 'scheduled', courseName: 'ICSE Class 10 Physics', teacherName: 'Prof. Ananya Sharma' },
  { id: 'lc5', courseId: 'course-1', teacherId: 't-1', title: 'Arithmetic Progressions - Revision', description: 'Complete revision before board exams', startTime: '2025-03-10T16:00:00Z', endTime: '2025-03-10T17:30:00Z', status: 'scheduled', courseName: 'CBSE Class 10 Maths', teacherName: 'Dr. Vikram Singh' },
  { id: 'lc6', courseId: 'course-2', teacherId: 't-2', title: 'Electromagnetic Spectrum - Overview', description: 'Quick overview of EM spectrum for board prep', startTime: '2025-03-11T09:00:00Z', endTime: '2025-03-11T10:00:00Z', status: 'scheduled', courseName: 'ICSE Class 10 Physics', teacherName: 'Prof. Ananya Sharma' },
  { id: 'lc7', courseId: 'course-1', teacherId: 't-1', title: 'Polynomials - Recorded Session', description: 'Previous recorded session on polynomials', startTime: '2025-02-28T17:00:00Z', endTime: '2025-02-28T18:00:00Z', status: 'completed', recordingUrl: '#', courseName: 'CBSE Class 10 Maths', teacherName: 'Dr. Vikram Singh' },
  { id: 'lc8', courseId: 'course-2', teacherId: 't-2', title: 'Reflection - Recorded Session', description: 'Recorded class on reflection of light', startTime: '2025-02-27T14:00:00Z', endTime: '2025-02-27T15:00:00Z', status: 'completed', recordingUrl: '#', courseName: 'ICSE Class 10 Physics', teacherName: 'Prof. Ananya Sharma' },
]

const MOCK_ASSESSMENTS: AssignmentData[] = [
  { id: 'a1', courseId: 'course-1', title: 'Polynomials Chapter Test', description: 'Test your understanding of polynomials - zeros, relationships, and division algorithm. 15 MCQs + 5 descriptive questions.', dueDate: '2025-03-10T23:59:00Z', type: 'quiz', maxMarks: 40, course: { id: 'course-1', title: 'CBSE Class 10 Mathematics' }, submissions: [] },
  { id: 'a2', courseId: 'course-2', title: 'Light - Unit Assessment', description: 'Comprehensive test on reflection and refraction of light. Includes numerical problems and diagram-based questions.', dueDate: '2025-03-12T23:59:00Z', type: 'exam', maxMarks: 80, course: { id: 'course-2', title: 'ICSE Class 10 Physics' }, submissions: [] },
  { id: 'a3', courseId: 'course-1', title: 'Quadratic Equations Assignment', description: 'Solve quadratic equations by factorisation, completing the square, and quadratic formula.', dueDate: '2025-03-01T23:59:00Z', type: 'assignment', maxMarks: 25, course: { id: 'course-1', title: 'CBSE Class 10 Mathematics' }, submissions: [{ id: 'sub1', studentId: 'stu-1', content: 'Completed all problems', marks: 22, feedback: 'Excellent work! Review problem 4b for sign errors.', status: 'graded', submittedAt: '2025-02-28T20:00:00Z', gradedAt: '2025-03-02T10:00:00Z' }] },
  { id: 'a4', courseId: 'course-3', title: 'Python Basics - Final Quiz', description: 'Final assessment covering variables, loops, functions, and data structures in Python.', dueDate: '2025-01-18T23:59:00Z', type: 'quiz', maxMarks: 50, course: { id: 'course-3', title: 'Introduction to Python Programming' }, submissions: [{ id: 'sub2', studentId: 'stu-1', marks: 45, feedback: 'Great understanding of Python fundamentals!', status: 'graded', submittedAt: '2025-01-17T15:00:00Z', gradedAt: '2025-01-19T10:00:00Z' }] },
]

const MOCK_CERTIFICATES: CertificateData[] = [
  { id: 'cert-1', studentId: 'stu-1', courseId: 'course-3', certificateNumber: 'TUC-2025-PY-0347', issuedAt: '2025-01-20T10:00:00Z', course: { id: 'course-3', title: 'Introduction to Python Programming' } },
  { id: 'cert-2', studentId: 'stu-1', courseId: 'course-x1', certificateNumber: 'TUC-2024-EN-0122', issuedAt: '2024-12-15T10:00:00Z', course: { id: 'course-x1', title: 'English Grammar & Composition' } },
  { id: 'cert-3', studentId: 'stu-1', courseId: 'course-x2', certificateNumber: 'TUC-2024-SC-0891', issuedAt: '2024-11-01T10:00:00Z', course: { id: 'course-x2', title: 'Science Experiments for Class 9-10' } },
]

const MOCK_TRANSACTIONS: TransactionData[] = [
  { id: 'txn-1', studentId: 'stu-1', courseId: 'course-1', amount: 2499, currency: 'INR', paymentMethod: 'UPI', transactionId: 'UPI2025011512', status: 'completed', createdAt: '2025-01-15T12:30:00Z', type: 'debit', description: 'CBSE Class 10 Mathematics', course: { id: 'course-1', title: 'CBSE Class 10 Mathematics' } },
  { id: 'txn-2', studentId: 'stu-1', courseId: 'course-2', amount: 1999, currency: 'INR', paymentMethod: 'Card', transactionId: 'CARD2025020108', status: 'completed', createdAt: '2025-02-01T08:15:00Z', type: 'debit', description: 'ICSE Class 10 Physics', course: { id: 'course-2', title: 'ICSE Class 10 Physics' } },
  { id: 'txn-3', studentId: 'stu-1', amount: 500, currency: 'INR', paymentMethod: 'UPI', transactionId: 'UPI2025021014', status: 'completed', createdAt: '2025-02-10T14:00:00Z', type: 'credit', description: 'Wallet Top-up via UPI' },
  { id: 'txn-4', studentId: 'stu-1', amount: 200, currency: 'INR', paymentMethod: 'Referral', transactionId: 'REF2025021509', status: 'completed', createdAt: '2025-02-15T09:30:00Z', type: 'credit', description: 'Referral Bonus - Priya joined' },
  { id: 'txn-5', studentId: 'stu-1', courseId: 'course-x1', amount: 1499, currency: 'INR', paymentMethod: 'Wallet', transactionId: 'WAL2024121007', status: 'completed', createdAt: '2024-12-10T07:45:00Z', type: 'debit', description: 'English Grammar & Composition', course: { id: 'course-x1', title: 'English Grammar & Composition' } },
  { id: 'txn-6', studentId: 'stu-1', amount: 1000, currency: 'INR', paymentMethod: 'UPI', transactionId: 'UPI2024120111', status: 'completed', createdAt: '2024-12-01T11:00:00Z', type: 'credit', description: 'Wallet Top-up via UPI' },
  { id: 'txn-7', studentId: 'stu-1', courseId: 'course-x2', amount: 999, currency: 'INR', paymentMethod: 'Card', transactionId: 'CARD2024101516', status: 'completed', createdAt: '2024-10-15T16:20:00Z', type: 'debit', description: 'Science Experiments', course: { id: 'course-x2', title: 'Science Experiments for Class 9-10' } },
  { id: 'txn-8', studentId: 'stu-1', amount: 300, currency: 'INR', paymentMethod: 'Promo', transactionId: 'PROMO20250220', status: 'completed', createdAt: '2025-02-20T10:00:00Z', type: 'credit', description: 'New Year Promo Cashback' },
]

const MOCK_NOTIFICATIONS = [
  { id: 'n1', title: 'Live Class Starting Soon', message: 'Quadratic Equations doubt session with Dr. Vikram Singh starts in 30 minutes', type: 'live_class', isRead: false, createdAt: '2025-03-06T16:30:00Z' },
  { id: 'n2', title: 'Assignment Graded', message: 'Your Quadratic Equations Assignment scored 22/25. Great work!', type: 'assessment', isRead: false, createdAt: '2025-03-02T10:00:00Z' },
  { id: 'n3', title: 'New Course Available', message: 'CBSE Class 10 Chemistry is now available. Enroll at early bird price!', type: 'course', isRead: true, createdAt: '2025-03-01T08:00:00Z' },
  { id: 'n4', title: 'Certificate Earned! 🎉', message: 'Congratulations! You earned a certificate for Introduction to Python Programming', type: 'certificate', isRead: true, createdAt: '2025-01-20T10:00:00Z' },
  { id: 'n5', title: 'Referral Bonus Credited', message: '₹200 referral bonus credited to your wallet for Priya\'s enrollment', type: 'wallet', isRead: true, createdAt: '2025-02-15T09:30:00Z' },
]

const MOCK_SCHEDULE = [
  { id: 'sch1', title: 'Quadratic Equations - Live Doubt Session', time: '5:00 PM - 6:00 PM', date: 'Mar 6', type: 'live', color: 'bg-emerald-500' },
  { id: 'sch2', title: 'Polynomials Chapter Test Due', time: '11:59 PM', date: 'Mar 10', type: 'assessment', color: 'bg-amber-500' },
  { id: 'sch3', title: 'Triangles - Problem Solving Workshop', time: '10:00 AM - 11:30 AM', date: 'Mar 7', type: 'live', color: 'bg-emerald-500' },
  { id: 'sch4', title: 'Refraction of Light - Interactive Lab', time: '2:00 PM - 3:00 PM', date: 'Mar 8', type: 'live', color: 'bg-emerald-500' },
  { id: 'sch5', title: 'Light - Unit Assessment Due', time: '11:59 PM', date: 'Mar 12', type: 'assessment', color: 'bg-amber-500' },
  { id: 'sch6', title: 'Sound Waves - Concept Building', time: '11:00 AM - 12:00 PM', date: 'Mar 9', type: 'live', color: 'bg-emerald-500' },
  { id: 'sch7', title: 'Arithmetic Progressions - Revision', time: '4:00 PM - 5:30 PM', date: 'Mar 10', type: 'live', color: 'bg-emerald-500' },
  { id: 'sch8', title: 'EM Spectrum - Overview', time: '9:00 AM - 10:00 AM', date: 'Mar 11', type: 'live', color: 'bg-emerald-500' },
  { id: 'sch9', title: 'Math Practice Set #4', time: 'Self-paced', date: 'Mar 12', type: 'study', color: 'bg-teal-500' },
  { id: 'sch10', title: 'Physics Lab Report Submission', time: '11:59 PM', date: 'Mar 14', type: 'assessment', color: 'bg-amber-500' },
  { id: 'sch11', title: 'Python Project Review', time: '3:00 PM - 4:00 PM', date: 'Mar 13', type: 'live', color: 'bg-emerald-500' },
  { id: 'sch12', title: 'Math Weekly Quiz', time: '10:00 AM', date: 'Mar 14', type: 'assessment', color: 'bg-amber-500' },
  { id: 'sch13', title: 'Algebra Revision Session', time: '5:00 PM - 6:30 PM', date: 'Mar 15', type: 'live', color: 'bg-emerald-500' },
  { id: 'sch14', title: 'Physics Numerical Practice', time: 'Self-paced', date: 'Mar 16', type: 'study', color: 'bg-teal-500' },
  { id: 'sch15', title: 'Board Exam Mock Test - Maths', time: '9:00 AM - 12:00 PM', date: 'Mar 18', type: 'assessment', color: 'bg-rose-500' },
]

const MOCK_REVIEWS_AVAILABLE = [
  { id: 'rev-1', courseId: 'course-3', courseName: 'Introduction to Python Programming', teacherName: 'Rahul Mehra', completedAt: '2025-01-20' },
  { id: 'rev-2', courseId: 'course-x1', courseName: 'English Grammar & Composition', teacherName: 'Meera Krishnan', completedAt: '2024-12-15' },
  { id: 'rev-3', courseId: 'course-x2', courseName: 'Science Experiments for Class 9-10', teacherName: 'Dr. Sunita Reddy', completedAt: '2024-11-01' },
]

const MOCK_MY_REVIEWS = [
  { id: 'mr1', courseId: 'course-x3', courseName: 'Hindi Vyakaran - Class 10', rating: 4, comment: 'Very well structured course. The grammar rules were explained with great examples.', createdAt: '2024-10-15' },
]

const SAFETY_RESOURCES = [
  { title: 'Child Helpline (1098)', desc: '24/7 toll-free helpline for children in need of care and protection', icon: <Phone className="h-5 w-5 text-emerald-600" />, contact: '1098' },
  { title: 'Cyber Crime Portal', desc: 'Report cyber bullying, online harassment, and digital safety concerns', icon: <Shield className="h-5 w-5 text-blue-600" />, contact: '1930' },
  { title: 'POCSO e-Box', desc: 'Online complaint box for reporting child sexual abuse', icon: <AlertTriangle className="h-5 w-5 text-amber-600" />, contact: 'pocsoebox.gov.in' },
  { title: 'Student Counselling', desc: 'Free counselling support for academic stress and mental health', icon: <Heart className="h-5 w-5 text-rose-600" />, contact: '1800-11-6655' },
  { title: 'Anti-Ragging Helpline', desc: 'Report ragging incidents in educational institutions', icon: <AlertCircle className="h-5 w-5 text-purple-600" />, contact: '1800-180-5522' },
  { title: 'TeachUs Safety Team', desc: 'Internal safety team - all reports are confidential and investigated within 24 hours', icon: <Shield className="h-5 w-5 text-emerald-600" />, contact: 'safety@teachus.com' },
]

// ==================== HELPERS ====================

const gradients = ['from-emerald-500 to-teal-600','from-teal-500 to-cyan-600','from-emerald-600 to-green-700','from-green-500 to-emerald-600','from-cyan-500 to-teal-600','from-emerald-400 to-teal-500']
function getGradient(id: string) { return gradients[id ? id.charCodeAt(id.length - 1) % gradients.length : 0] }
function formatDuration(mins: number) { if (mins < 60) return `${mins}m`; const h = Math.floor(mins / 60); const m = mins % 60; return m > 0 ? `${h}h ${m}m` : `${h}h` }
function formatDate(d: string) { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) }
function formatDateTime(d: string) { return new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }
function timeAgo(d: string) { const diff = Date.now() - new Date(d).getTime(); const m = Math.floor(diff / 60000); if (m < 1) return 'Just now'; if (m < 60) return `${m}m ago`; const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`; return `${Math.floor(h / 24)}d ago` }
const levelColors: Record<string, string> = { beginner: 'bg-green-100 text-green-700', intermediate: 'bg-amber-100 text-amber-700', advanced: 'bg-rose-100 text-rose-700' }
const typeIcons: Record<string, React.ReactNode> = { video: <Video className="h-3.5 w-3.5" />, pdf: <FileText className="h-3.5 w-3.5" />, audio: <Headphones className="h-3.5 w-3.5" />, text: <FileText className="h-3.5 w-3.5" />, quiz: <FileCheck className="h-3.5 w-3.5" /> }
const assessmentTypeColors: Record<string, string> = { quiz: 'bg-cyan-100 text-cyan-700', assignment: 'bg-amber-100 text-amber-700', exam: 'bg-rose-100 text-rose-700' }

// ==================== MAIN COMPONENT ====================

export function StudentPortal() {
  const { currentUser, currentTab, currentScreen, setCurrentTab, setCurrentScreen } = useAppStore()
  if (!currentUser) return null
  switch (currentTab) {
    case 'dashboard': return <DashboardTab screen={currentScreen} />
    case 'browse-courses': return <BrowseCoursesTab screen={currentScreen} />
    case 'my-courses': return <MyCoursesTab screen={currentScreen} />
    case 'live-classes': return <LiveClassesTab screen={currentScreen} />
    case 'assessments': return <AssessmentsTab screen={currentScreen} />
    case 'certificates': return <CertificatesTab screen={currentScreen} />
    case 'wallet': return <WalletTab screen={currentScreen} />
    case 'reviews': return <ReviewsTab screen={currentScreen} />
    case 'safety': return <SafetyTab screen={currentScreen} />
    case 'messages': return <ChatPanel userId={currentUser.id} />
    case 'profile': return <ProfileTab screen={currentScreen} />
    default: return <DashboardTab screen={currentScreen} />
  }
}

// ==================== DASHBOARD TAB ====================

function DashboardTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'notifications': return <DashboardNotifications />
    default: return <DashboardHome />
  }
}

function DashboardHome() {
  const { currentUser, setCurrentScreen, setCurrentTab } = useAppStore()
  const firstName = currentUser?.firstName || currentUser?.name?.split(' ')[0] || 'Student'
  const upcomingClasses = MOCK_LIVE_CLASSES.filter(c => c.status === 'scheduled')
  const completedLessons = MOCK_ENROLLMENTS.reduce((a, e) => a + Math.round(e.progress * e.course.totalLessons / 100), 0)
  const pendingAssessments = MOCK_ASSESSMENTS.filter(a => a.submissions.length === 0).length

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {firstName}! 👋</h1>
            <p className="text-emerald-100 mt-1">Continue your learning journey today</p>
          </div>
          <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" onClick={() => setCurrentTab('browse-courses')}>
            <Search className="h-4 w-4 mr-2" /> Explore Courses
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Enrolled Courses', value: MOCK_ENROLLMENTS.length, icon: <BookOpen className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Completed Lessons', value: completedLessons, icon: <CheckCircle className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50' },
          { label: 'Upcoming Classes', value: upcomingClasses.length, icon: <Video className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Pending Assessments', value: pendingAssessments, icon: <FileText className="h-5 w-5" />, color: 'text-rose-600 bg-rose-50' },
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
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Upcoming Schedule</CardTitle>
              <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => setCurrentTab('live-classes')}>View All <ArrowRight className="h-3.5 w-3.5 ml-1" /></Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-64">
              <div className="space-y-2">
                {MOCK_SCHEDULE.slice(0, 8).map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                    <div className={`h-2 w-2 rounded-full ${item.color} shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.time}</p>
                    </div>
                    <Badge variant="secondary" className="text-[10px] shrink-0">{item.date}</Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
              <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => setCurrentScreen('notifications')}><Bell className="h-3.5 w-3.5" /></Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {MOCK_NOTIFICATIONS.slice(0, 4).map((n) => (
                <div key={n.id} className={`p-2.5 rounded-lg border ${n.isRead ? 'bg-background' : 'bg-emerald-50/50 border-emerald-200'}`}>
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs ${n.isRead ? '' : 'font-semibold'}`}>{n.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">{timeAgo(n.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Continue Learning</CardTitle>
            <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => setCurrentTab('my-courses')}>All Courses <ArrowRight className="h-3.5 w-3.5 ml-1" /></Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MOCK_ENROLLMENTS.map((enrollment) => (
              <div key={enrollment.id} className="rounded-lg border overflow-hidden hover:shadow-md transition-shadow cursor-pointer" onClick={() => setCurrentScreen('course-modules', { courseId: enrollment.courseId })}>
                <div className={`h-20 bg-gradient-to-r ${getGradient(enrollment.courseId)} flex items-center justify-center`}>
                  <BookOpen className="h-6 w-6 text-white/80" />
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium truncate">{enrollment.course.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{enrollment.course.teacher?.user.name}</p>
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                      <span>Progress</span><span>{Math.round(enrollment.progress)}%</span>
                    </div>
                    <Progress value={enrollment.progress} className="h-1.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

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
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS)
  const { setCurrentScreen } = useAppStore()

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Notifications</h2>
      </div>
      <ScrollArea className="max-h-[600px]">
        <div className="space-y-2">
          {notifications.map((n) => (
            <div key={n.id} className={`p-3 rounded-lg border cursor-pointer transition-colors ${n.isRead ? 'bg-background' : 'bg-emerald-50/50 border-emerald-200'}`} onClick={() => markAsRead(n.id)}>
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
    </div>
  )
}

// ==================== BROWSE COURSES TAB ====================

function BrowseCoursesTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'course-detail': return <CourseDetailScreen />
    default: return <BrowseCoursesHome />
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

  useState(() => {
    const fetchCourses = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/courses')
        if (res.ok) { const data = await res.json(); setCourses(data.courses || []) }
      } catch { /* empty */ }
      setLoading(false)
    }
    fetchCourses()
  })

  const allCourses = courses.length > 0 ? courses : []
  const filtered = allCourses.filter(c => {
    if (searchQuery && !c.title.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (categoryFilter !== 'all' && c.category !== categoryFilter) return false
    if (levelFilter !== 'all' && c.level !== levelFilter) return false
    if (priceFilter === 'free' && !c.isFree) return false
    if (priceFilter === 'paid' && c.isFree) return false
    if (languageFilter !== 'all' && c.language !== languageFilter) return false
    return c.isPublished
  })

  const categories = ['all', ...Array.from(new Set(allCourses.map(c => c.category).filter(Boolean) as string[]))]
  const languages = ['all', ...Array.from(new Set(allCourses.map(c => c.language).filter(Boolean) as string[]))]

  return (
    <div className="space-y-6">
      <div><h2 className="text-xl font-bold">Browse Courses</h2><p className="text-sm text-muted-foreground">Discover courses from expert teachers</p></div>
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search courses..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[130px] h-8 text-xs"><Filter className="h-3 w-3 mr-1" /><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>{categories.map(c => <SelectItem key={c} value={c} className="text-xs">{c === 'all' ? 'All Categories' : c}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-[120px] h-8 text-xs"><SelectValue placeholder="Level" /></SelectTrigger>
            <SelectContent><SelectItem value="all" className="text-xs">All Levels</SelectItem><SelectItem value="beginner" className="text-xs">Beginner</SelectItem><SelectItem value="intermediate" className="text-xs">Intermediate</SelectItem><SelectItem value="advanced" className="text-xs">Advanced</SelectItem></SelectContent>
          </Select>
          <Select value={priceFilter} onValueChange={setPriceFilter}>
            <SelectTrigger className="w-[110px] h-8 text-xs"><DollarSign className="h-3 w-3 mr-1" /><SelectValue placeholder="Price" /></SelectTrigger>
            <SelectContent><SelectItem value="all" className="text-xs">All Prices</SelectItem><SelectItem value="free" className="text-xs">Free</SelectItem><SelectItem value="paid" className="text-xs">Paid</SelectItem></SelectContent>
          </Select>
          <Select value={languageFilter} onValueChange={setLanguageFilter}>
            <SelectTrigger className="w-[120px] h-8 text-xs"><Globe className="h-3 w-3 mr-1" /><SelectValue placeholder="Language" /></SelectTrigger>
            <SelectContent>{languages.map(l => <SelectItem key={l} value={l} className="text-xs">{l === 'all' ? 'All Languages' : l.toUpperCase()}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[1, 2, 3, 4, 5, 6].map(i => (<div key={i} className="space-y-2"><Skeleton className="h-36 rounded-lg" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>))}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12"><Search className="h-10 w-10 mx-auto text-muted-foreground/50" /><p className="text-sm text-muted-foreground mt-2">No courses found</p><p className="text-xs text-muted-foreground">Try adjusting your filters</p></div>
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
                  <div className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" /><span className="text-xs font-medium">{course.rating.toFixed(1)}</span><span className="text-xs text-muted-foreground">({course.totalReviews})</span></div>
                  <span className="text-sm font-bold text-emerald-600">{course.isFree ? 'Free' : `${course.currency === 'INR' ? '₹' : '$'}${course.price}`}</span>
                </div>
                {course.teacher && (
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t">
                    <Avatar className="h-5 w-5"><AvatarFallback className="text-[8px] bg-emerald-100 text-emerald-700">{course.teacher.user.name?.[0]}</AvatarFallback></Avatar>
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
    if (course.isFree) { setCurrentTab('my-courses') }
    else { setPaymentCourse(course); setShowPayment(true) }
  }

  return (
    <div>
      <CourseDetailModal courseId={courseId} open={true} onClose={() => setCurrentScreen('')} onEnroll={handleEnroll} />
      <PaymentModal course={paymentCourse ? { id: paymentCourse.id, title: paymentCourse.title, price: paymentCourse.price, currency: paymentCourse.currency, isFree: paymentCourse.isFree } : null} open={showPayment} onClose={() => setShowPayment(false)} onSuccess={() => { setShowPayment(false); setCurrentTab('my-courses') }} />
    </div>
  )
}

// ==================== MY COURSES TAB ====================

function MyCoursesTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'course-modules': return <CourseModulesScreen />
    case 'lesson-player': return <LessonPlayerScreen />
    case 'download-materials': return <DownloadMaterialsScreen />
    case 'course-progress': return <CourseProgressScreen />
    default: return <MyCoursesHome />
  }
}

function MyCoursesHome() {
  const { setCurrentScreen } = useAppStore()

  return (
    <div className="space-y-6">
      <div><h2 className="text-xl font-bold">My Courses</h2><p className="text-sm text-muted-foreground">Track your enrolled courses and progress</p></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {MOCK_ENROLLMENTS.map((enrollment) => (
          <Card key={enrollment.id} className="overflow-hidden cursor-pointer hover:shadow-lg transition-all" onClick={() => setCurrentScreen('course-modules', { courseId: enrollment.courseId })}>
            <div className={`h-28 bg-gradient-to-r ${getGradient(enrollment.courseId)} flex items-center justify-center relative`}>
              <BookOpen className="h-7 w-7 text-white/60" />
              {enrollment.status === 'completed' && <Badge className="absolute top-2 right-2 bg-emerald-600 text-white text-[10px]"><CheckCircle className="h-3 w-3 mr-0.5" /> Completed</Badge>}
              {enrollment.status === 'active' && enrollment.progress < 50 && <Badge className="absolute top-2 right-2 bg-amber-500 text-white text-[10px]">In Progress</Badge>}
              {enrollment.status === 'active' && enrollment.progress >= 50 && <Badge className="absolute top-2 right-2 bg-teal-500 text-white text-[10px]">Almost There</Badge>}
            </div>
            <CardContent className="p-4">
              <h3 className="font-semibold text-sm line-clamp-2">{enrollment.course.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{enrollment.course.teacher?.user.name}</p>
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Progress</span><span className="font-medium">{Math.round(enrollment.progress)}%</span>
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
    </div>
  )
}

function CourseModulesScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const courseId = screenParams.courseId
  const enrollment = MOCK_ENROLLMENTS.find(e => e.courseId === courseId)
  const course = enrollment?.course

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> My Courses</Button>
      </div>
      <div className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-5 text-white">
        <h2 className="text-lg font-bold">{course?.title || 'Course'}</h2>
        <p className="text-emerald-100 text-sm mt-1">{course?.totalLessons || 0} lessons · {formatDuration(course?.totalDuration || 0)} · {course?.teacher?.user.name}</p>
        {enrollment && (
          <div className="mt-3"><div className="flex items-center justify-between text-xs text-emerald-100 mb-1"><span>Progress</span><span>{Math.round(enrollment.progress)}%</span></div>
          <div className="h-2 bg-white/20 rounded-full"><div className="h-2 bg-white rounded-full" style={{ width: `${enrollment.progress}%` }} /></div></div>
        )}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600" onClick={() => setCurrentScreen('course-progress', { courseId })}><TrendingUp className="h-3.5 w-3.5 mr-1" /> Progress</Button>
        <Button variant="outline" size="sm" onClick={() => setCurrentScreen('download-materials', { courseId })}><Download className="h-3.5 w-3.5 mr-1" /> Materials</Button>
      </div>
      {course?.subjects && course.subjects.length > 0 ? (
        <Accordion type="multiple" className="space-y-2">
          {course.subjects.map((subject: SubjectData) => (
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
      ) : (
        <div className="text-center py-12"><BookOpen className="h-10 w-10 mx-auto text-muted-foreground/50" /><p className="text-sm text-muted-foreground mt-2">No content available yet</p></div>
      )}
    </div>
  )
}

function LessonPlayerScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const [isPlaying, setIsPlaying] = useState(false)
  const [notes, setNotes] = useState('')
  const courseId = screenParams.courseId
  const lessonId = screenParams.lessonId

  const lesson = MOCK_ENROLLMENTS.flatMap(e => e.course.subjects || []).flatMap(s => s.chapters).flatMap(c => c.lessons).find((l: LessonData) => l.id === lessonId)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('course-modules', { courseId })}><ChevronLeft className="h-4 w-4 mr-1" /> Back to Modules</Button>
      </div>
      <div className="rounded-xl bg-gradient-to-br from-gray-900 to-gray-800 aspect-video flex items-center justify-center relative">
        {isPlaying ? (
          <div className="text-center text-white">
            <div className="animate-pulse"><Video className="h-16 w-16 mx-auto text-emerald-400 mb-3" /></div>
            <p className="text-sm text-gray-300">Playing: {lesson?.title || 'Lesson'}</p>
            <div className="mt-4 w-64 mx-auto h-1 bg-gray-700 rounded-full"><div className="h-1 bg-emerald-400 rounded-full" style={{ width: '35%' }} /></div>
          </div>
        ) : (
          <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 rounded-full h-16 w-16" onClick={() => setIsPlaying(true)}><Play className="h-8 w-8 ml-1" /></Button>
        )}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white/60 text-xs">
          <span>0:00</span><span>{formatDuration(lesson?.duration || 0)}</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => setIsPlaying(!isPlaying)}>{isPlaying ? 'Pause' : 'Play'}</Button>
        <Button variant="outline" size="sm" onClick={() => { toast({ title: 'Marked as complete!', description: 'Lesson progress saved' }) }}><CheckCircle className="h-3.5 w-3.5 mr-1" /> Mark Complete</Button>
      </div>
      {lesson && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">{lesson.title}</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="secondary" className="capitalize text-[10px]">{lesson.type}</Badge>
              <span className="text-xs text-muted-foreground">{formatDuration(lesson.duration)}</span>
              {lesson.isFree && <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">Free Preview</Badge>}
            </div>
            {lesson.description && <p className="text-sm text-muted-foreground">{lesson.description}</p>}
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Your Notes</CardTitle></CardHeader>
        <CardContent>
          <Textarea placeholder="Take notes while watching..." value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-[100px]" />
          <Button size="sm" className="mt-2 bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Notes saved!' })}><SaveIcon className="h-3.5 w-3.5 mr-1" /> Save Notes</Button>
        </CardContent>
      </Card>
    </div>
  )
}

function SaveIcon({ className }: { className?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
}

function DownloadMaterialsScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const courseId = screenParams.courseId
  const enrollment = MOCK_ENROLLMENTS.find(e => e.courseId === courseId)
  const lessons = enrollment?.course?.subjects?.flatMap(s => s.chapters).flatMap(c => c.lessons) || []

  const materials = lessons.filter(l => l.type === 'pdf' || l.type === 'text')

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('course-modules', { courseId })}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Course Materials</h2>
      </div>
      {materials.length === 0 ? (
        <Card><CardContent className="p-8 text-center"><FileText className="h-8 w-8 mx-auto text-muted-foreground/50" /><p className="text-sm text-muted-foreground mt-2">No downloadable materials available</p></CardContent></Card>
      ) : (
        <div className="space-y-2">
          {materials.map((m) => (
            <Card key={m.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600"><FileText className="h-5 w-5" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{m.title}</p>
                  <p className="text-xs text-muted-foreground capitalize">{m.type} · {formatDuration(m.duration)}</p>
                </div>
                <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600" onClick={() => toast({ title: 'Download started', description: m.title })}>
                  <Download className="h-3.5 w-3.5 mr-1" /> Download
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

function CourseProgressScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const courseId = screenParams.courseId
  const enrollment = MOCK_ENROLLMENTS.find(e => e.courseId === courseId)
  const course = enrollment?.course
  const completedLessons = course ? Math.round((enrollment?.progress || 0) * course.totalLessons / 100) : 0
  const totalDuration = course?.totalDuration || 0
  const watchedDuration = Math.round(totalDuration * (enrollment?.progress || 0) / 100)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('course-modules', { courseId })}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Course Progress</h2>
      </div>
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold text-sm">{course?.title}</h3>
          <div className="mt-4"><div className="flex items-center justify-between text-sm mb-2"><span className="text-muted-foreground">Overall Progress</span><span className="font-bold text-emerald-600">{Math.round(enrollment?.progress || 0)}%</span></div>
          <Progress value={enrollment?.progress || 0} className="h-3" /></div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{completedLessons}</p><p className="text-xs text-muted-foreground">Lessons Completed</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-teal-600">{(course?.totalLessons || 0) - completedLessons}</p><p className="text-xs text-muted-foreground">Lessons Remaining</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">{formatDuration(watchedDuration)}</p><p className="text-xs text-muted-foreground">Time Watched</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-rose-600">{formatDuration(totalDuration - watchedDuration)}</p><p className="text-xs text-muted-foreground">Time Remaining</p></CardContent></Card>
      </div>
      {course?.subjects?.map((subject: SubjectData) => (
        <Card key={subject.id}>
          <CardHeader className="pb-2"><CardTitle className="text-sm">{subject.name}</CardTitle></CardHeader>
          <CardContent>
            {subject.chapters.map((chapter: ChapterData) => {
              const chLessons = chapter.lessons.length
              const chCompleted = Math.min(chLessons, Math.round(chLessons * (enrollment?.progress || 0) / 100))
              return (
                <div key={chapter.id} className="mb-2 last:mb-0">
                  <div className="flex items-center justify-between text-xs mb-1"><span>{chapter.name}</span><span className="text-muted-foreground">{chCompleted}/{chLessons}</span></div>
                  <div className="h-1.5 bg-muted rounded-full"><div className="h-1.5 bg-emerald-500 rounded-full" style={{ width: `${chLessons > 0 ? (chCompleted / chLessons) * 100 : 0}%` }} /></div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ==================== LIVE CLASSES TAB ====================

function LiveClassesTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'class-lobby': return <ClassLobbyScreen />
    case 'class-session': return <ClassSessionScreen />
    case 'class-completed': return <ClassCompletedScreen />
    default: return <LiveClassesHome />
  }
}

function LiveClassesHome() {
  const { setCurrentScreen } = useAppStore()
  const upcoming = MOCK_LIVE_CLASSES.filter(c => c.status === 'scheduled')
  const past = MOCK_LIVE_CLASSES.filter(c => c.status === 'completed')

  return (
    <div className="space-y-6">
      <div><h2 className="text-xl font-bold">Live Classes</h2><p className="text-sm text-muted-foreground">Join live sessions and watch recordings</p></div>
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Upcoming Classes</h3>
        <div className="space-y-3">
          {upcoming.map((cls) => (
            <Card key={cls.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
                  <Video className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{cls.title}</p>
                  <p className="text-xs text-muted-foreground">{cls.teacherName} · {cls.courseName}</p>
                  <div className="flex items-center gap-1 mt-1"><Clock className="h-3 w-3 text-muted-foreground" /><span className="text-xs text-muted-foreground">{formatDateTime(cls.startTime)}</span></div>
                </div>
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 shrink-0" onClick={() => setCurrentScreen('class-lobby', { classId: cls.id })}>Join Lobby</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <Separator />
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Past Recordings</h3>
        <div className="space-y-3">
          {past.map((cls) => (
            <Card key={cls.id}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center shrink-0"><MonitorPlay className="h-5 w-5 text-muted-foreground" /></div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{cls.title}</p>
                  <p className="text-xs text-muted-foreground">{cls.teacherName} · {formatDate(cls.startTime)}</p>
                </div>
                <Button variant="outline" size="sm" className="shrink-0"><Play className="h-3.5 w-3.5 mr-1" /> Watch</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

function ClassLobbyScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const cls = MOCK_LIVE_CLASSES.find(c => c.id === screenParams.classId)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
      </div>
      <Card className="border-emerald-200">
        <CardContent className="p-6 text-center">
          <div className="h-16 w-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-4"><Video className="h-8 w-8 text-white" /></div>
          <h2 className="text-lg font-bold">{cls?.title || 'Live Class'}</h2>
          <p className="text-sm text-muted-foreground mt-1">{cls?.teacherName} · {cls?.courseName}</p>
          <div className="flex items-center justify-center gap-2 mt-2"><Clock className="h-4 w-4 text-muted-foreground" /><span className="text-sm text-muted-foreground">{cls?.startTime ? formatDateTime(cls.startTime) : 'Not scheduled'}</span></div>
          <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200"><p className="text-sm text-emerald-700 font-medium">Class starts soon! Get ready to join.</p></div>
          <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700 w-full" onClick={() => { setCurrentScreen('class-session', { classId: screenParams.classId }); toast({ title: 'Joining class...' }) }}>
            <Video className="h-4 w-4 mr-2" /> Join Now
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Class Details</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-1">
          <p>{cls?.description}</p>
          <p className="text-xs">Duration: {cls?.startTime && cls?.endTime ? formatDuration(Math.round((new Date(cls.endTime).getTime() - new Date(cls.startTime).getTime()) / 60000)) : '1 hour'}</p>
        </CardContent>
      </Card>
    </div>
  )
}

function ClassSessionScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const cls = MOCK_LIVE_CLASSES.find(c => c.id === screenParams.classId)
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [screenShare, setScreenShare] = useState(false)
  const [activePanel, setActivePanel] = useState<'chat' | 'participants' | 'whiteboard' | null>(null)
  const [handRaised, setHandRaised] = useState(false)
  const [chatMsg, setChatMsg] = useState('')
  const [messages, setMessages] = useState([
    { id: '1', user: 'Dr. Vikram Singh', text: 'Welcome everyone! Let\'s start with quadratic equations.', time: '5:01 PM' },
    { id: '2', user: 'Priya Patel', text: 'Good evening sir! 👋', time: '5:02 PM' },
    { id: '3', user: 'Arjun Kumar', text: 'Sir, can we discuss the discriminant today?', time: '5:03 PM' },
    { id: '4', user: 'Dr. Vikram Singh', text: 'Sure Arjun! Let me cover that after the basics.', time: '5:03 PM' },
    { id: '5', user: 'Sneha Joshi', text: 'My notes are ready 📝', time: '5:04 PM' },
  ])
  const [elapsed, setElapsed] = useState(1847)
  const [wbColor, setWbColor] = useState('#10b981')
  const wbRef = useRef<HTMLCanvasElement | null>(null)

  const participants = [
    { name: 'Dr. Vikram Singh', initials: 'VS', color: 'from-emerald-500 to-teal-600', mic: true, cam: true, isTeacher: true, hand: false },
    { name: 'Aarav Sharma', initials: 'AS', color: 'from-blue-400 to-indigo-500', mic: true, cam: false, isTeacher: false, hand: false },
    { name: 'Priya Patel', initials: 'PP', color: 'from-pink-400 to-rose-500', mic: false, cam: true, isTeacher: false, hand: false },
    { name: 'Rohan Kumar', initials: 'RK', color: 'from-amber-400 to-orange-500', mic: true, cam: true, isTeacher: false, hand: true },
    { name: 'Ananya Singh', initials: 'AS', color: 'from-purple-400 to-violet-500', mic: false, cam: false, isTeacher: false, hand: false },
    { name: 'Sneha Joshi', initials: 'SJ', color: 'from-cyan-400 to-teal-500', mic: true, cam: true, isTeacher: false, hand: false },
    { name: 'Meera Iyer', initials: 'MI', color: 'from-red-400 to-pink-500', mic: true, cam: false, isTeacher: false, hand: false },
    { name: 'Ishita Das', initials: 'ID', color: 'from-lime-400 to-green-500', mic: false, cam: true, isTeacher: false, hand: false },
    { name: 'Kavya Menon', initials: 'KM', color: 'from-fuchsia-400 to-purple-500', mic: true, cam: true, isTeacher: false, hand: true },
  ]
  const teacher = participants[0]
  const students = participants.slice(1)

  useEffect(() => { const t = setInterval(() => setElapsed(e => e + 1), 1000); return () => clearInterval(t) }, [])
  const mm = Math.floor(elapsed / 60), ss = elapsed % 60
  const timerStr = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = wbRef.current; if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const ctx = canvas.getContext('2d')!
    ctx.beginPath()
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)
    const move = (ev: MouseEvent) => { ctx.lineTo(ev.clientX - rect.left, ev.clientY - rect.top); ctx.strokeStyle = wbColor; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke() }
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }

  const sendMsg = () => {
    if (!chatMsg.trim()) return
    setMessages(prev => [...prev, { id: String(Date.now()), user: 'You', text: chatMsg, time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }])
    setChatMsg('')
  }

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] gap-0">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5"><div className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" /><span className="text-white text-xs font-medium">LIVE</span></div>
          <span className="text-gray-300 text-sm font-medium truncate max-w-[200px]">{cls?.title || 'Live Class'}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-gray-400 text-xs font-mono">{timerStr}</span>
          <div className="flex items-center gap-1"><CircleDot className="h-3 w-3 text-red-500" /><span className="text-red-400 text-xs font-medium">REC</span></div>
          <span className="text-gray-400 text-xs"><Users className="h-3 w-3 inline mr-1" />{participants.length}</span>
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex min-h-0">
        {/* Video grid */}
        <div className="flex-1 bg-gray-950 p-2 flex flex-col gap-2 min-w-0">
          {/* Teacher video - main */}
          <div className="flex-1 relative rounded-lg overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center min-h-0">
            {screenShare ? (
              <div className="flex flex-col items-center justify-center text-gray-300"><Monitor className="h-12 w-12 mb-2 text-emerald-400" /><p className="text-sm font-medium">Shared Screen</p><p className="text-xs text-gray-500">Dr. Vikram Singh is sharing their screen</p></div>
            ) : (
              <div className="flex flex-col items-center justify-center">
                <div className={`h-20 w-20 rounded-full bg-gradient-to-br ${teacher.color} flex items-center justify-center text-white text-2xl font-bold`}>{teacher.initials}</div>
                <p className="text-white text-sm mt-2 font-medium">{teacher.name}</p>
                <div className="flex items-center gap-1 mt-1"><div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /><span className="text-emerald-400 text-xs">Speaking...</span></div>
              </div>
            )}
            <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/60 rounded px-2 py-0.5"><Mic className="h-3 w-3 text-emerald-400" /><span className="text-white text-xs">{teacher.name}</span></div>
          </div>
          {/* Student thumbnails */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {students.map((p, i) => (
              <div key={i} className="shrink-0 w-20 h-16 rounded-md bg-gradient-to-br from-gray-800 to-gray-850 flex flex-col items-center justify-center relative">
                <div className={`h-8 w-8 rounded-full bg-gradient-to-br ${p.color} flex items-center justify-center text-white text-[10px] font-bold`}>{p.initials}</div>
                {p.hand && <Hand className="h-3 w-3 text-yellow-400 absolute top-0.5 right-0.5 animate-bounce" />}
                <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5">
                  {!p.mic && <MicOff className="h-2.5 w-2.5 text-red-400" />}
                  {!p.cam && <VideoOff className="h-2.5 w-2.5 text-red-400" />}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side panel */}
        {activePanel && (
          <div className="w-72 bg-white border-l flex flex-col shrink-0">
            <div className="flex items-center justify-between px-3 py-2 border-b">
              <span className="text-sm font-semibold">{activePanel === 'chat' ? 'Chat' : activePanel === 'participants' ? 'Participants' : 'Whiteboard'}</span>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setActivePanel(null)}><X className="h-3 w-3" /></Button>
            </div>
            {activePanel === 'chat' && (
              <>
                <ScrollArea className="flex-1 p-3"><div className="space-y-2">{messages.map(m => (
                  <div key={m.id} className={`text-sm ${m.user === 'You' ? 'text-right' : ''}`}>
                    <span className={`font-medium text-xs ${m.user === 'Dr. Vikram Singh' ? 'text-emerald-600' : m.user === 'You' ? 'text-teal-600' : 'text-gray-600'}`}>{m.user}</span>
                    <p className="bg-gray-100 rounded-lg px-2.5 py-1.5 inline-block text-xs max-w-[90%] mt-0.5">{m.text}</p>
                    <span className="text-[9px] text-muted-foreground ml-1">{m.time}</span>
                  </div>
                ))}</div></ScrollArea>
                <div className="p-2 border-t flex gap-1.5"><Input placeholder="Message..." value={chatMsg} onChange={e => setChatMsg(e.target.value)} className="text-xs h-8" onKeyDown={e => e.key === 'Enter' && sendMsg()} /><Button size="icon" className="h-8 w-8 bg-emerald-600 hover:bg-emerald-700 shrink-0" onClick={sendMsg}><Send className="h-3.5 w-3.5" /></Button></div>
              </>
            )}
            {activePanel === 'participants' && (
              <ScrollArea className="flex-1 p-2"><div className="space-y-1">{participants.map((p, i) => (
                <div key={i} className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50">
                  <div className={`h-7 w-7 rounded-full bg-gradient-to-br ${p.color} flex items-center justify-center text-white text-[9px] font-bold`}>{p.initials}</div>
                  <div className="flex-1 min-w-0"><p className="text-xs font-medium truncate">{p.name}{p.isTeacher && <span className="text-emerald-600 ml-1">(Host)</span>}</p></div>
                  <div className="flex items-center gap-1">{!p.mic ? <MicOff className="h-3 w-3 text-red-400" /> : <Mic className="h-3 w-3 text-gray-400" />}{!p.cam ? <VideoOff className="h-3 w-3 text-red-400" /> : <Video className="h-3 w-3 text-gray-400" />}{p.hand && <Hand className="h-3 w-3 text-yellow-500" />}</div>
                </div>
              ))}</div></ScrollArea>
            )}
            {activePanel === 'whiteboard' && (
              <div className="flex-1 flex flex-col">
                <div className="flex items-center gap-1.5 px-2 py-1 border-b">
                  {['#10b981','#ef4444','#3b82f6','#f59e0b','#000000'].map(c => <button key={c} className={`h-5 w-5 rounded-full border-2 ${wbColor === c ? 'border-gray-800' : 'border-transparent'}`} style={{background:c}} onClick={() => setWbColor(c)} />)}
                  <Button variant="ghost" size="sm" className="h-6 text-[10px] ml-auto" onClick={() => { const ctx = wbRef.current?.getContext('2d'); if(ctx) ctx.clearRect(0,0,wbRef.current!.width,wbRef.current!.height) }}>Clear</Button>
                </div>
                <canvas ref={el => { if (el) { wbRef.current = el; el.width = 270; el.height = 400; } }} className="flex-1 bg-white cursor-crosshair border" onMouseDown={startDraw} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Control bar */}
      <div className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 rounded-b-xl">
        <Button variant="ghost" size="icon" className={`h-9 w-9 rounded-full ${micOn ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'}`} onClick={() => setMicOn(!micOn)}>{micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}</Button>
        <Button variant="ghost" size="icon" className={`h-9 w-9 rounded-full ${camOn ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'}`} onClick={() => setCamOn(!camOn)}>{camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}</Button>
        <Button variant="ghost" size="icon" className={`h-9 w-9 rounded-full ${screenShare ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-gray-700 text-white hover:bg-gray-600'}`} onClick={() => setScreenShare(!screenShare)}><Monitor className="h-4 w-4" /></Button>
        <div className="w-px h-6 bg-gray-700 mx-1" />
        <Button variant="ghost" size="icon" className={`h-9 w-9 rounded-full ${activePanel === 'chat' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`} onClick={() => setActivePanel(activePanel === 'chat' ? null : 'chat')}><MessageSquare className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" className={`h-9 w-9 rounded-full ${activePanel === 'participants' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`} onClick={() => setActivePanel(activePanel === 'participants' ? null : 'participants')}><Users className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" className={`h-9 w-9 rounded-full ${activePanel === 'whiteboard' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`} onClick={() => setActivePanel(activePanel === 'whiteboard' ? null : 'whiteboard')}><PenTool className="h-4 w-4" /></Button>
        <div className="w-px h-6 bg-gray-700 mx-1" />
        <Button variant="ghost" size="icon" className={`h-9 w-9 rounded-full ${handRaised ? 'bg-yellow-500 text-white animate-bounce' : 'bg-gray-700 text-white hover:bg-gray-600'}`} onClick={() => setHandRaised(!handRaised)}><Hand className="h-4 w-4" /></Button>
        <Button variant="destructive" size="sm" className="rounded-full px-4 ml-2" onClick={() => setCurrentScreen('class-completed', { classId: screenParams.classId })}><PhoneOff className="h-4 w-4 mr-1.5" />Leave</Button>
      </div>
    </div>
  )
}

function ClassCompletedScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const cls = MOCK_LIVE_CLASSES.find(c => c.id === screenParams.classId)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back to Live Classes</Button>
      </div>
      <Card>
        <CardContent className="p-6 text-center">
          <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold">Class Ended</h2>
          <p className="text-sm text-muted-foreground mt-1">{cls?.title}</p>
          <p className="text-xs text-muted-foreground">{cls?.teacherName} · {cls?.startTime ? formatDate(cls.startTime) : ''}</p>
          <div className="flex gap-3 justify-center mt-4">
            <Button variant="outline" onClick={() => toast({ title: 'Recording will be available soon' })}><MonitorPlay className="h-4 w-4 mr-2" /> Watch Recording</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentScreen('')}>Back to Classes</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== ASSESSMENTS TAB ====================

function AssessmentsTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'assessment-detail': return <AssessmentDetailScreen />
    case 'assessment-attempt': return <AssessmentAttemptScreen />
    case 'assessment-result': return <AssessmentResultScreen />
    default: return <AssessmentsHome />
  }
}

function AssessmentsHome() {
  const { setCurrentScreen } = useAppStore()
  const upcoming = MOCK_ASSESSMENTS.filter(a => a.submissions.length === 0)
  const completed = MOCK_ASSESSMENTS.filter(a => a.submissions.length > 0)

  return (
    <div className="space-y-6">
      <div><h2 className="text-xl font-bold">Assessments</h2><p className="text-sm text-muted-foreground">Track your quizzes, assignments, and exams</p></div>
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Upcoming</h3>
        <div className="space-y-3">
          {upcoming.map((a) => (
            <Card key={a.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setCurrentScreen('assessment-detail', { assessmentId: a.id })}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-2.5 rounded-lg bg-muted shrink-0">
                  {a.type === 'quiz' ? <FileCheck className="h-5 w-5 text-cyan-600" /> : a.type === 'exam' ? <AlertCircle className="h-5 w-5 text-rose-600" /> : <FileText className="h-5 w-5 text-amber-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2"><p className="font-medium text-sm truncate">{a.title}</p><Badge className={`text-[10px] ${assessmentTypeColors[a.type] || ''}`}>{a.type}</Badge></div>
                  <p className="text-xs text-muted-foreground mt-0.5">{a.course?.title}</p>
                  <div className="flex items-center gap-3 mt-1"><span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> Due: {formatDate(a.dueDate)}</span><span className="text-xs text-muted-foreground">Max: {a.maxMarks} marks</span></div>
                </div>
                <Badge className="bg-amber-100 text-amber-700 text-[10px]">Pending</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <Separator />
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Completed</h3>
        <div className="space-y-3">
          {completed.map((a) => {
            const sub = a.submissions[0]
            return (
              <Card key={a.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setCurrentScreen('assessment-result', { assessmentId: a.id })}>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-emerald-50 shrink-0"><CheckCircle className="h-5 w-5 text-emerald-600" /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2"><p className="font-medium text-sm truncate">{a.title}</p><Badge className={`text-[10px] ${assessmentTypeColors[a.type] || ''}`}>{a.type}</Badge></div>
                    <p className="text-xs text-muted-foreground mt-0.5">{a.course?.title}</p>
                    <div className="flex items-center gap-3 mt-1"><span className="text-xs text-muted-foreground">Submitted: {formatDate(sub.submittedAt)}</span></div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-emerald-600">{sub.marks}/{a.maxMarks}</p>
                    <p className="text-[10px] text-muted-foreground">{Math.round(((sub.marks || 0) / a.maxMarks) * 100)}%</p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function AssessmentDetailScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const assessment = MOCK_ASSESSMENTS.find(a => a.id === screenParams.assessmentId)
  const isSubmitted = assessment?.submissions && assessment.submissions.length > 0

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
      </div>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-3"><h2 className="text-lg font-bold">{assessment?.title}</h2><Badge className={`text-xs ${assessmentTypeColors[assessment?.type || ''] || ''}`}>{assessment?.type}</Badge></div>
          <p className="text-sm text-muted-foreground">{assessment?.description}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
            <div><p className="text-xs text-muted-foreground">Max Marks</p><p className="text-lg font-bold">{assessment?.maxMarks}</p></div>
            <div><p className="text-xs text-muted-foreground">Due Date</p><p className="text-sm font-medium">{assessment?.dueDate ? formatDate(assessment.dueDate) : '-'}</p></div>
            <div><p className="text-xs text-muted-foreground">Course</p><p className="text-sm font-medium">{assessment?.course?.title}</p></div>
            <div><p className="text-xs text-muted-foreground">Status</p><Badge className={isSubmitted ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>{isSubmitted ? 'Submitted' : 'Pending'}</Badge></div>
          </div>
          {!isSubmitted && (
            <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700 w-full" onClick={() => setCurrentScreen('assessment-attempt', { assessmentId: screenParams.assessmentId })}>
              <Play className="h-4 w-4 mr-2" /> Start Assessment
            </Button>
          )}
          {isSubmitted && (
            <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700 w-full" onClick={() => setCurrentScreen('assessment-result', { assessmentId: screenParams.assessmentId })}>
              <Eye className="h-4 w-4 mr-2" /> View Results
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function AssessmentAttemptScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const assessment = MOCK_ASSESSMENTS.find(a => a.id === screenParams.assessmentId)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [currentQ, setCurrentQ] = useState(0)

  const questions = [
    { id: 1, text: 'What is the degree of the polynomial 3x² + 5x + 2?', options: ['1', '2', '3', '0'], correct: '2' },
    { id: 2, text: 'If α and β are zeros of x² - 5x + 6, then α + β is:', options: ['5', '6', '-5', '-6'], correct: '5' },
    { id: 3, text: 'The quadratic formula gives roots of ax² + bx + c = 0 as:', options: ['(-b ± √(b²-4ac))/2a', '(b ± √(b²-4ac))/2a', '(-b ± √(b²+4ac))/2a', '(-b ± √(4ac-b²))/2a'], correct: '(-b ± √(b²-4ac))/2a' },
    { id: 4, text: 'If discriminant D > 0, the quadratic equation has:', options: ['No real roots', 'One real root', 'Two distinct real roots', 'Two equal roots'], correct: 'Two distinct real roots' },
    { id: 5, text: 'The sum of zeros of polynomial 2x² - 8x + 6 is:', options: ['4', '3', '-4', '6'], correct: '4' },
  ]

  const q = questions[currentQ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('assessment-detail', { assessmentId: screenParams.assessmentId })}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-amber-500" /><span className="text-sm font-medium">45:00</span></div>
      </div>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">{assessment?.title}</h3>
            <Badge variant="secondary">Q{currentQ + 1}/{questions.length}</Badge>
          </div>
          <div className="flex gap-1 mb-6">
            {questions.map((_, i) => (
              <button key={i} className={`h-8 w-8 rounded text-xs font-medium transition-colors ${i === currentQ ? 'bg-emerald-600 text-white' : answers[i] !== undefined ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'}`} onClick={() => setCurrentQ(i)}>{i + 1}</button>
            ))}
          </div>
          <p className="text-sm font-medium mb-4">{q.text}</p>
          <div className="space-y-2">
            {q.options.map((opt) => (
              <div key={opt} className={`p-3 rounded-lg border cursor-pointer transition-colors ${answers[currentQ] === opt ? 'border-emerald-500 bg-emerald-50' : 'hover:border-emerald-300'}`} onClick={() => setAnswers({ ...answers, [currentQ]: opt })}>
                <p className="text-sm">{opt}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-6">
            <Button variant="outline" size="sm" disabled={currentQ === 0} onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}>Previous</Button>
            {currentQ < questions.length - 1 ? (
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentQ(currentQ + 1)}>Next</Button>
            ) : (
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Assessment submitted!', description: 'Your answers have been recorded' }); setCurrentScreen('assessment-result', { assessmentId: screenParams.assessmentId }) }}>Submit</Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function AssessmentResultScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const assessment = MOCK_ASSESSMENTS.find(a => a.id === screenParams.assessmentId)
  const sub = assessment?.submissions?.[0]
  const percentage = assessment && sub ? Math.round(((sub.marks || 0) / assessment.maxMarks) * 100) : 0

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back to Assessments</Button>
      </div>
      <Card>
        <CardContent className="p-6 text-center">
          <div className={`h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-4 ${percentage >= 80 ? 'bg-emerald-100' : percentage >= 60 ? 'bg-amber-100' : 'bg-rose-100'}`}>
            <span className={`text-2xl font-bold ${percentage >= 80 ? 'text-emerald-600' : percentage >= 60 ? 'text-amber-600' : 'text-rose-600'}`}>{percentage}%</span>
          </div>
          <h2 className="text-lg font-bold">{assessment?.title}</h2>
          <p className="text-sm text-muted-foreground mt-1">{assessment?.course?.title}</p>
          <div className="flex justify-center gap-6 mt-4">
            <div><p className="text-2xl font-bold text-emerald-600">{sub?.marks || 0}</p><p className="text-xs text-muted-foreground">Score</p></div>
            <div><p className="text-2xl font-bold">{assessment?.maxMarks}</p><p className="text-xs text-muted-foreground">Max Marks</p></div>
          </div>
        </CardContent>
      </Card>
      {sub?.feedback && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Teacher Feedback</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-muted-foreground">{sub.feedback}</p></CardContent>
        </Card>
      )}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Submission Details</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Submitted</span><span>{sub?.submittedAt ? formatDate(sub.submittedAt) : '-'}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Graded</span><span>{sub?.gradedAt ? formatDate(sub.gradedAt) : '-'}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge className="bg-emerald-100 text-emerald-700 text-[10px]">Graded</Badge></div>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== CERTIFICATES TAB ====================

function CertificatesTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'certificate-preview': return <CertificatePreviewScreen />
    case 'certificate-verify': return <CertificateVerifyScreen />
    default: return <CertificatesHome />
  }
}

function CertificatesHome() {
  const { setCurrentScreen } = useAppStore()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold">Certificates</h2><p className="text-sm text-muted-foreground">Your earned certificates and achievements</p></div>
        <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600" onClick={() => setCurrentScreen('certificate-verify')}><Shield className="h-3.5 w-3.5 mr-1" /> Verify</Button>
      </div>
      <div className="space-y-3">
        {MOCK_CERTIFICATES.map((cert) => (
          <Card key={cert.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0"><Award className="h-6 w-6 text-white" /></div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{cert.course?.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Issued: {formatDate(cert.issuedAt)}</p>
                <p className="text-xs text-muted-foreground font-mono">{cert.certificateNumber}</p>
              </div>
              <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-600 shrink-0" onClick={() => setCurrentScreen('certificate-preview', { certId: cert.id })}><Eye className="h-3.5 w-3.5 mr-1" /> View</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function CertificatePreviewScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const cert = MOCK_CERTIFICATES.find(c => c.id === screenParams.certId)
  const enrollment = cert ? MOCK_ENROLLMENTS.find(e => e.courseId === cert.courseId) : null

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
      </div>
      <CertificateView
        studentName="Aarav Sharma"
        courseName={cert?.course?.title || 'Course'}
        completedAt={cert?.issuedAt || new Date().toISOString()}
        teacherName={enrollment?.course?.teacher?.user.name || 'TeachUs Faculty'}
        certificateNumber={cert?.certificateNumber}
      />
      <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Certificate downloaded!', description: 'PDF saved to your device' })}>
        <Download className="h-4 w-4 mr-2" /> Download Certificate
      </Button>
    </div>
  )
}

function CertificateVerifyScreen() {
  const { setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const [certNumber, setCertNumber] = useState('')
  const [verified, setVerified] = useState<'none' | 'valid' | 'invalid'>('none')

  const handleVerify = () => {
    if (MOCK_CERTIFICATES.some(c => c.certificateNumber === certNumber)) {
      setVerified('valid')
    } else if (certNumber.trim()) {
      setVerified('invalid')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Verify a Certificate</CardTitle><CardDescription>Enter a certificate number to verify its authenticity</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input placeholder="e.g., TUC-2025-PY-0347" value={certNumber} onChange={(e) => { setCertNumber(e.target.value); setVerified('none') }} />
            <Button className="bg-emerald-600 hover:bg-emerald-700 shrink-0" onClick={handleVerify}>Verify</Button>
          </div>
          {verified === 'valid' && (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
              <div className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-emerald-600" /><span className="font-semibold text-emerald-700">Certificate Verified!</span></div>
              <p className="text-sm text-emerald-600 mt-1">This is a valid TeachUs Connect certificate issued to Aarav Sharma.</p>
            </div>
          )}
          {verified === 'invalid' && (
            <div className="p-4 rounded-lg bg-rose-50 border border-rose-200">
              <div className="flex items-center gap-2"><AlertCircle className="h-5 w-5 text-rose-600" /><span className="font-semibold text-rose-700">Certificate Not Found</span></div>
              <p className="text-sm text-rose-600 mt-1">No certificate matches this number. Please check and try again.</p>
            </div>
          )}
          <div className="text-xs text-muted-foreground">
            <p>Try: TUC-2025-PY-0347, TUC-2024-EN-0122, or TUC-2024-SC-0891</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== WALLET TAB ====================

function WalletTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'transaction-history': return <TransactionHistoryScreen />
    case 'add-money': return <AddMoneyScreen />
    case 'withdraw': return <WithdrawScreen />
    default: return <WalletHome />
  }
}

function WalletHome() {
  const { setCurrentScreen } = useAppStore()
  const balance = MOCK_TRANSACTIONS.reduce((acc, t) => t.type === 'credit' ? acc + t.amount : acc - t.amount, 0)

  return (
    <div className="space-y-6">
      <div><h2 className="text-xl font-bold">Wallet</h2><p className="text-sm text-muted-foreground">Manage your balance and transactions</p></div>
      <Card className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <CardContent className="p-6">
          <p className="text-sm text-emerald-100">Available Balance</p>
          <p className="text-3xl font-bold mt-1">₹{balance.toLocaleString('en-IN')}</p>
          <div className="flex gap-2 mt-4">
            <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" onClick={() => setCurrentScreen('add-money')}><Plus className="h-4 w-4 mr-1" /> Add Money</Button>
            <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" onClick={() => setCurrentScreen('withdraw')}><ArrowDownRight className="h-4 w-4 mr-1" /> Withdraw</Button>
          </div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-2 gap-4">
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><ArrowUpRight className="h-4 w-4 text-emerald-600" /><span className="text-xs text-muted-foreground">Total Spent</span></div><p className="text-lg font-bold mt-1">₹{MOCK_TRANSACTIONS.filter(t => t.type === 'debit').reduce((a, t) => a + t.amount, 0).toLocaleString('en-IN')}</p></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center gap-2"><ArrowDownRight className="h-4 w-4 text-teal-600" /><span className="text-xs text-muted-foreground">Total Received</span></div><p className="text-lg font-bold mt-1">₹{MOCK_TRANSACTIONS.filter(t => t.type === 'credit').reduce((a, t) => a + t.amount, 0).toLocaleString('en-IN')}</p></CardContent></Card>
      </div>
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between"><CardTitle className="text-sm font-semibold">Recent Transactions</CardTitle>
            <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => setCurrentScreen('transaction-history')}>View All <ArrowRight className="h-3.5 w-3.5 ml-1" /></Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {MOCK_TRANSACTIONS.slice(0, 5).map((txn) => (
              <div key={txn.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                <div className={`p-2 rounded-lg ${txn.type === 'credit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {txn.type === 'credit' ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{txn.description || txn.course?.title || 'Transaction'}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(txn.createdAt)} · {txn.paymentMethod}</p>
                </div>
                <span className={`text-sm font-semibold ${txn.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'}`}>{txn.type === 'credit' ? '+' : '-'}₹{txn.amount.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function TransactionHistoryScreen() {
  const { setCurrentScreen } = useAppStore()
  const [filter, setFilter] = useState('all')

  const filtered = filter === 'all' ? MOCK_TRANSACTIONS : MOCK_TRANSACTIONS.filter(t => t.type === filter)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Transaction History</h2>
      </div>
      <div className="flex gap-2">
        {['all', 'credit', 'debit'].map(f => (
          <Button key={f} variant={filter === f ? 'default' : 'outline'} size="sm" className={filter === f ? 'bg-emerald-600 hover:bg-emerald-700' : ''} onClick={() => setFilter(f)}>{f === 'all' ? 'All' : f === 'credit' ? 'Received' : 'Spent'}</Button>
        ))}
      </div>
      <div className="space-y-2">
        {filtered.map((txn) => (
          <Card key={txn.id}>
            <CardContent className="p-3 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${txn.type === 'credit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {txn.type === 'credit' ? <ArrowDownRight className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{txn.description || txn.course?.title}</p>
                <p className="text-xs text-muted-foreground">{formatDate(txn.createdAt)} · {txn.paymentMethod} · {txn.transactionId}</p>
              </div>
              <span className={`text-sm font-semibold ${txn.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'}`}>{txn.type === 'credit' ? '+' : '-'}₹{txn.amount.toLocaleString('en-IN')}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function AddMoneyScreen() {
  const { setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('upi')

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Add Money</h2>
      </div>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div><Label>Amount (₹)</Label><Input type="number" placeholder="Enter amount" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1" /></div>
          <div className="flex gap-2">{[500, 1000, 2000, 5000].map(a => (<Button key={a} variant="outline" size="sm" className="flex-1" onClick={() => setAmount(String(a))}>₹{a.toLocaleString('en-IN')}</Button>))}</div>
          <div><Label>Payment Method</Label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="upi">UPI</SelectItem><SelectItem value="card">Debit/Credit Card</SelectItem><SelectItem value="netbanking">Net Banking</SelectItem></SelectContent>
            </Select>
          </div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={!amount || Number(amount) <= 0} onClick={() => { toast({ title: '₹' + Number(amount).toLocaleString('en-IN') + ' added!', description: 'Payment via ' + method.toUpperCase() }); setCurrentScreen('') }}>
            <Plus className="h-4 w-4 mr-2" /> Add ₹{amount ? Number(amount).toLocaleString('en-IN') : '0'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function WithdrawScreen() {
  const { setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const [amount, setAmount] = useState('')
  const [bankAccount, setBankAccount] = useState('')

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Withdraw</h2>
      </div>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div><Label>Amount (₹)</Label><Input type="number" placeholder="Enter amount" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1" /></div>
          <div><Label>Bank Account</Label><Input placeholder="Enter bank account number" value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} className="mt-1" /></div>
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700">Withdrawals are processed within 2-3 business days. Minimum withdrawal: ₹500.</div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={!amount || Number(amount) < 500 || !bankAccount} onClick={() => { toast({ title: 'Withdrawal initiated!', description: '₹' + amount + ' will be transferred in 2-3 days' }); setCurrentScreen('') }}>
            <ArrowDownRight className="h-4 w-4 mr-2" /> Withdraw ₹{amount || '0'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== REVIEWS TAB ====================

function ReviewsTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'write-review': return <WriteReviewScreen />
    default: return <ReviewsHome />
  }
}

function ReviewsHome() {
  const { setCurrentScreen } = useAppStore()

  return (
    <div className="space-y-6">
      <div><h2 className="text-xl font-bold">Reviews</h2><p className="text-sm text-muted-foreground">Rate and review your completed courses</p></div>
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Courses to Review</h3>
        <div className="space-y-3">
          {MOCK_REVIEWS_AVAILABLE.map((rev) => (
            <Card key={rev.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0"><Star className="h-5 w-5 text-white" /></div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{rev.courseName}</p>
                  <p className="text-xs text-muted-foreground">{rev.teacherName} · Completed {formatDate(rev.completedAt)}</p>
                </div>
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 shrink-0" onClick={() => setCurrentScreen('write-review', { reviewId: rev.id, courseName: rev.courseName, teacherName: rev.teacherName })}>
                  <Edit className="h-3.5 w-3.5 mr-1" /> Review
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <Separator />
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">My Reviews</h3>
        <div className="space-y-3">
          {MOCK_MY_REVIEWS.map((rev) => (
            <Card key={rev.id}>
              <CardContent className="p-4">
                <p className="font-medium text-sm">{rev.courseName}</p>
                <div className="flex items-center gap-1 mt-1">{[1, 2, 3, 4, 5].map(i => (<Star key={i} className={`h-4 w-4 ${i <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />))}</div>
                <p className="text-sm text-muted-foreground mt-2">{rev.comment}</p>
                <p className="text-xs text-muted-foreground mt-1">Reviewed on {formatDate(rev.createdAt)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

function WriteReviewScreen() {
  const { screenParams, setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const courseName = screenParams.courseName || 'Course'

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Write a Review</h2>
      </div>
      <Card>
        <CardContent className="p-6 space-y-4">
          <h3 className="font-semibold">{courseName}</h3>
          <div>
            <Label>Your Rating</Label>
            <div className="flex items-center gap-1 mt-1">
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} className={`h-7 w-7 cursor-pointer transition-colors ${i <= (hoverRating || rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} onClick={() => setRating(i)} onMouseEnter={() => setHoverRating(i)} onMouseLeave={() => setHoverRating(0)} />
              ))}
              <span className="text-sm text-muted-foreground ml-2">{rating > 0 ? `${rating}/5` : 'Select rating'}</span>
            </div>
          </div>
          <div>
            <Label>Your Review</Label>
            <Textarea placeholder="Share your experience with this course..." value={comment} onChange={(e) => setComment(e.target.value)} className="mt-1 min-h-[120px]" />
          </div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={rating === 0 || !comment.trim()} onClick={() => { toast({ title: 'Review submitted!', description: 'Thank you for sharing your feedback' }); setCurrentScreen('') }}>
            <Send className="h-4 w-4 mr-2" /> Submit Review
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== SAFETY TAB ====================

function SafetyTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'report': return <ReportScreen />
    default: return <SafetyHome />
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
      <div><h2 className="text-xl font-bold">Safety Center</h2><p className="text-sm text-muted-foreground">Your safety and wellbeing are our priority</p></div>
      <Card className="border-emerald-200 bg-emerald-50/50">
        <CardContent className="p-4 flex items-center gap-3">
          <Shield className="h-8 w-8 text-emerald-600 shrink-0" />
          <div><p className="font-semibold text-sm text-emerald-700">Your safety matters</p><p className="text-xs text-emerald-600">We take all reports seriously and will investigate promptly</p></div>
        </CardContent>
      </Card>
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Report a Concern</h3>
        <div className="space-y-3">
          {reportOptions.map((opt) => (
            <Card key={opt.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setCurrentScreen('report', { category: opt.id })}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted shrink-0">{opt.icon}</div>
                <div className="flex-1"><p className="font-medium text-sm">{opt.title}</p><p className="text-xs text-muted-foreground">{opt.desc}</p></div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Safety Resources & Helplines</h3>
        <div className="space-y-2">
          {SAFETY_RESOURCES.map((res, i) => (
            <Card key={i}>
              <CardContent className="p-3 flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted shrink-0">{res.icon}</div>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium">{res.title}</p><p className="text-xs text-muted-foreground">{res.desc}</p></div>
                <Badge variant="secondary" className="text-[10px] shrink-0">{res.contact}</Badge>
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
  const { toast } = useToast()
  const [description, setDescription] = useState('')
  const [anonymous, setAnonymous] = useState(false)

  const categoryLabels: Record<string, string> = { harassment: 'Harassment or Bullying', inappropriate: 'Inappropriate Content', cheating: 'Academic Dishonesty', other: 'Other Concern' }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Report: {categoryLabels[screenParams.category] || 'Concern'}</h2>
      </div>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 flex items-center gap-2"><Shield className="h-4 w-4 shrink-0" />All reports are confidential and investigated within 24 hours.</div>
          <div><Label>Describe the incident</Label><Textarea placeholder="Please provide details about the incident including when and where it occurred..." value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 min-h-[120px]" /></div>
          <div className="flex items-center gap-2"><Switch checked={anonymous} onCheckedChange={setAnonymous} /><Label className="text-sm">Submit anonymously</Label></div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={!description.trim()} onClick={() => { toast({ title: 'Report submitted', description: 'Your concern has been recorded. We will investigate promptly.' }); setCurrentScreen('') }}>
            <Shield className="h-4 w-4 mr-2" /> Submit Report
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== PROFILE TAB ====================

function ProfileTab({ screen }: { screen: string }) {
  switch (screen) {
    case 'edit': return <ProfileEditScreen />
    case 'settings': return <ProfileSettingsScreen />
    case 'help': return <ProfileHelpScreen />
    case 'documents': return <ProfileDocumentsScreen />
    default: return <ProfileHome />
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
              <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xl font-bold">{currentUser.name?.charAt(0)?.toUpperCase() || 'S'}</AvatarFallback>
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
            <div className="flex items-center justify-between text-sm mb-1"><span className="text-muted-foreground">Profile Completion</span><span className="font-medium">{currentUser.profileCompletion || 60}%</span></div>
            <Progress value={currentUser.profileCompletion || 60} className="h-2" />
          </div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Country', value: currentUser.country || 'IN', icon: <MapPin className="h-4 w-4 text-muted-foreground" /> },
          { label: 'Language', value: (currentUser.languagePreference || 'en').toUpperCase(), icon: <Globe className="h-4 w-4 text-muted-foreground" /> },
          { label: 'Gender', value: currentUser.gender || 'Not set', icon: <User className="h-4 w-4 text-muted-foreground" /> },
          { label: 'Education', value: currentUser.educationLevel || 'Class 10', icon: <GraduationCap className="h-4 w-4 text-muted-foreground" /> },
        ].map((item) => (
          <Card key={item.label}><CardContent className="p-3 text-center"><div className="flex justify-center mb-1">{item.icon}</div><p className="text-xs text-muted-foreground">{item.label}</p><p className="text-sm font-medium mt-0.5">{item.value}</p></CardContent></Card>
        ))}
      </div>
      <div className="space-y-2">
        {profileItems.map((item) => (
          <Card key={item.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setCurrentScreen(item.id)}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">{item.icon}</div>
              <div className="flex-1"><p className="font-medium text-sm">{item.label}</p><p className="text-xs text-muted-foreground">{item.desc}</p></div>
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
  const { toast } = useToast()
  const [name, setName] = useState(currentUser?.name || '')
  const [phone, setPhone] = useState(currentUser?.phone || '')
  const [gender, setGender] = useState(currentUser?.gender || '')
  const [language, setLanguage] = useState(currentUser?.languagePreference || 'en')
  const [education, setEducation] = useState(currentUser?.educationLevel || '')

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Edit Profile</h2>
      </div>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div><Label>Full Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" /></div>
          <div><Label>Email</Label><Input value={currentUser?.email || ''} disabled className="mt-1 bg-muted" /><p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p></div>
          <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXX XXXXX" className="mt-1" /></div>
          <div><Label>Gender</Label><Select value={gender} onValueChange={setGender}><SelectTrigger className="mt-1"><SelectValue placeholder="Select gender" /></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem><SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem></SelectContent></Select></div>
          <div><Label>Language Preference</Label><Select value={language} onValueChange={setLanguage}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="hi">Hindi</SelectItem><SelectItem value="ta">Tamil</SelectItem><SelectItem value="te">Telugu</SelectItem></SelectContent></Select></div>
          <div><Label>Education Level</Label><Select value={education} onValueChange={setEducation}><SelectTrigger className="mt-1"><SelectValue placeholder="Select education level" /></SelectTrigger><SelectContent><SelectItem value="class-9">Class 9</SelectItem><SelectItem value="class-10">Class 10</SelectItem><SelectItem value="class-11">Class 11</SelectItem><SelectItem value="class-12">Class 12</SelectItem><SelectItem value="undergraduate">Undergraduate</SelectItem></SelectContent></Select></div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Profile updated!', description: 'Your changes have been saved' }); setCurrentScreen('') }}><CheckCircle className="h-4 w-4 mr-2" /> Save Changes</Button>
        </CardContent>
      </Card>
    </div>
  )
}

function ProfileSettingsScreen() {
  const { setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const [emailNotif, setEmailNotif] = useState(true)
  const [pushNotif, setPushNotif] = useState(true)
  const [smsNotif, setSmsNotif] = useState(false)
  const [academicNotif, setAcademicNotif] = useState(true)
  const [paymentNotif, setPaymentNotif] = useState(true)
  const [classReminderNotif, setClassReminderNotif] = useState(true)
  const [socialNotif, setSocialNotif] = useState(true)
  const [systemNotif, setSystemNotif] = useState(true)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Settings</h2>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-sm">Notification Preferences</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between"><div><p className="text-sm font-medium">Push Notifications</p><p className="text-xs text-muted-foreground">Master toggle for all push notifications</p></div><Switch checked={pushNotif} onCheckedChange={(v) => { setPushNotif(v); if (!v) { setAcademicNotif(false); setPaymentNotif(false); setClassReminderNotif(false); setSocialNotif(false); setSystemNotif(false) } else { setAcademicNotif(true); setPaymentNotif(true); setClassReminderNotif(true); setSocialNotif(true); setSystemNotif(true) } }} /></div>
          <Separator />
          <div className="pl-2 space-y-3">
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-emerald-500" /><div><p className="text-sm">Academic Updates</p><p className="text-xs text-muted-foreground">Assignments, grades, results</p></div></div><Switch checked={academicNotif} onCheckedChange={setAcademicNotif} disabled={!pushNotif} /></div>
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-amber-500" /><div><p className="text-sm">Payment Alerts</p><p className="text-xs text-muted-foreground">Fee reminders, payment confirmations</p></div></div><Switch checked={paymentNotif} onCheckedChange={setPaymentNotif} disabled={!pushNotif} /></div>
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-cyan-500" /><div><p className="text-sm">Class Reminders</p><p className="text-xs text-muted-foreground">Live class starting, schedule changes</p></div></div><Switch checked={classReminderNotif} onCheckedChange={setClassReminderNotif} disabled={!pushNotif} /></div>
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-purple-500" /><div><p className="text-sm">Social</p><p className="text-xs text-muted-foreground">Messages, follows, mentions</p></div></div><Switch checked={socialNotif} onCheckedChange={setSocialNotif} disabled={!pushNotif} /></div>
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-gray-400" /><div><p className="text-sm">System</p><p className="text-xs text-muted-foreground">Maintenance, updates, security</p></div></div><Switch checked={systemNotif} onCheckedChange={setSystemNotif} disabled={!pushNotif} /></div>
          </div>
          <Separator />
          <div className="flex items-center justify-between"><div><p className="text-sm">Email Notifications</p><p className="text-xs text-muted-foreground">Receive updates via email</p></div><Switch checked={emailNotif} onCheckedChange={setEmailNotif} /></div>
          <Separator />
          <div className="flex items-center justify-between"><div><p className="text-sm">SMS Notifications</p><p className="text-xs text-muted-foreground">Important alerts via SMS</p></div><Switch checked={smsNotif} onCheckedChange={setSmsNotif} /></div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-sm">Change Password</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div><Label>Current Password</Label><Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-1" /></div>
          <div><Label>New Password</Label><Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1" /></div>
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" disabled={!currentPassword || !newPassword} onClick={() => { toast({ title: 'Password changed!', description: 'Your password has been updated' }); setCurrentPassword(''); setNewPassword('') }}><Lock className="h-3.5 w-3.5 mr-1" /> Update Password</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-sm">Account</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Account Type</span><Badge className="bg-emerald-100 text-emerald-700">Student</Badge></div>
          <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Member Since</span><span>Jan 2025</span></div>
          <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">Two-Factor Auth</span><Badge variant="secondary">Disabled</Badge></div>
        </CardContent>
      </Card>
    </div>
  )
}

function ProfileHelpScreen() {
  const { setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const [message, setMessage] = useState('')

  const faqs = [
    { q: 'How do I enroll in a course?', a: 'Go to Browse Courses, select a course, and click Enroll. Free courses can be joined instantly; paid courses require payment.' },
    { q: 'How do I get a certificate?', a: 'Complete all lessons in a course with at least 80% progress. Your certificate will be automatically generated.' },
    { q: 'Can I get a refund?', a: 'Yes, you can request a refund within 7 days of enrollment if you\'ve completed less than 25% of the course.' },
    { q: 'How do I join a live class?', a: 'Navigate to Live Classes, find your upcoming class, and click "Join Lobby" 5 minutes before the start time.' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Help & Support</h2>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-sm">Frequently Asked Questions</CardTitle></CardHeader>
        <CardContent>
          <Accordion type="single" collapsible>
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`}><AccordionTrigger className="text-sm text-left">{faq.q}</AccordionTrigger><AccordionContent><p className="text-sm text-muted-foreground">{faq.a}</p></AccordionContent></AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-sm">Contact Support</CardTitle><CardDescription>We typically respond within 24 hours</CardDescription></CardHeader>
        <CardContent className="space-y-3">
          <Textarea placeholder="Describe your issue or question..." value={message} onChange={(e) => setMessage(e.target.value)} className="min-h-[100px]" />
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={!message.trim()} onClick={() => { toast({ title: 'Message sent!', description: 'We\'ll get back to you within 24 hours' }); setMessage('') }}><Send className="h-4 w-4 mr-2" /> Send Message</Button>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3"><Phone className="h-5 w-5 text-emerald-600" /><div><p className="text-sm font-medium">Call Support</p><p className="text-xs text-muted-foreground">1800-123-4567 (Toll-free, 9 AM - 9 PM IST)</p></div></div>
        </CardContent>
      </Card>
    </div>
  )
}

function ProfileDocumentsScreen() {
  const { setCurrentScreen } = useAppStore()
  const { toast } = useToast()
  const [documents] = useState([
    { id: 'd1', name: 'Aadhaar Card', status: 'verified', uploadedAt: '2025-01-10T10:00:00Z' },
    { id: 'd2', name: 'School ID Card', status: 'verified', uploadedAt: '2025-01-10T10:05:00Z' },
    { id: 'd3', name: 'Class 9 Marksheet', status: 'pending', uploadedAt: '2025-02-20T14:00:00Z' },
  ])

  const statusColors: Record<string, string> = { verified: 'bg-emerald-100 text-emerald-700', pending: 'bg-amber-100 text-amber-700', rejected: 'bg-rose-100 text-rose-700' }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('')}><ChevronLeft className="h-4 w-4 mr-1" /> Back</Button>
        <h2 className="text-lg font-semibold">Documents & Verification</h2>
      </div>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-medium">Upload New Document</p><p className="text-xs text-muted-foreground">PDF, JPG, or PNG (max 5MB)</p></div>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Upload dialog opened', description: 'Select a file to upload' })}><Plus className="h-3.5 w-3.5 mr-1" /> Upload</Button>
          </div>
        </CardContent>
      </Card>
      <div className="space-y-2">
        {documents.map((doc) => (
          <Card key={doc.id}>
            <CardContent className="p-3 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted"><FileText className="h-4 w-4 text-muted-foreground" /></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{doc.name}</p>
                <p className="text-xs text-muted-foreground">Uploaded {formatDate(doc.uploadedAt)}</p>
              </div>
              <Badge className={`text-[10px] ${statusColors[doc.status]}`}>{doc.status}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
