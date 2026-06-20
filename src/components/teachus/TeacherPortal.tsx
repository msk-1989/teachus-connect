'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/hooks/use-toast'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Plus, Edit, Trash2, Video, BookOpen, Users, Wallet, Star,
  TrendingUp, DollarSign, Clock, BarChart3, Upload, ChevronDown,
  ChevronLeft, ChevronRight, CheckCircle, AlertCircle, Shield,
  FileText, XCircle, AlertTriangle, CreditCard, Layers, Camera,
  MicOff, Monitor, Eye, Lock, Unlock, Play, GripVertical,
  ArrowUp, ArrowDown, Award, Bell, Settings, MapPin, Globe,
  Calendar, GraduationCap, Hash, Send, Search, MoreVertical,
  RefreshCw, File, Headphones, ClipboardList, Target, Crown, User,
  Mic, VideoOff, MessageSquare, PenTool, Hand, PhoneOff, CircleDot,
  CircleStop, UserPlus, BarChart2, Download, Image as ImageIcon, X, Check,
  Cloud, CloudUpload,
} from 'lucide-react'

// ─── Types ───────────────────────────────────────────────────────────────────

interface TeacherCourse {
  id: string; title: string; description: string; category: string;
  level: string; language: string; price: number; isFree: boolean;
  isPublished: boolean; isFeatured: boolean; status: string;
  totalLessons: number; totalDuration: number; totalEnrolled: number;
  rating: number; totalReviews: number; whatYouLearn: string[];
  requirements: string[]; thumbnail?: string; createdAt: string
}

interface ModuleItem {
  id: string; name: string; description: string; order: number;
  lessons: LessonItem[]
}

interface LessonItem {
  id: string; title: string; type: string; duration: number;
  isFree: boolean; isPublished: boolean; order: number
}

interface StudentItem {
  id: string; name: string; email: string; avatar: string;
  enrolledCourses: string[]; progress: number; attendance: number;
  lastActive: string; grades: { courseId: string; grade: number }[]
}

interface AssessmentItem {
  id: string; title: string; type: string; courseId: string;
  courseName: string; totalQuestions: number; timeLimit: number;
  passingMarks: number; totalSubmissions: number; averageScore: number;
  status: string; questions: AssessmentQuestion[]; createdAt: string
}

interface AssessmentQuestion {
  id: string; text: string; type: string; options?: string[];
  correctAnswer?: string; marks: number
}

interface LiveClassItem {
  id: string; title: string; courseId: string; courseName: string;
  startTime: string; endTime?: string; duration?: number;
  status: string; studentCount: number; attendanceCount?: number
}

interface TransactionItem {
  id: string; type: string; amount: number; status: string;
  description: string; createdAt: string
}

// ─── Comprehensive Mock Data ────────────────────────────────────────────────

const mockCourses: TeacherCourse[] = [
  {
    id: 'c1', title: 'Complete Python Programming', description: 'Master Python from scratch to advanced concepts including data structures, OOP, and web development.',
    category: 'Programming', level: 'beginner', language: 'Hindi & English', price: 1499, isFree: false,
    isPublished: true, isFeatured: true, status: 'published', totalLessons: 42, totalDuration: 2520,
    totalEnrolled: 347, rating: 4.8, totalReviews: 156,
    whatYouLearn: ['Python fundamentals & syntax', 'Object-Oriented Programming', 'Data Structures & Algorithms', 'Web development with Django', 'Real-world projects'],
    requirements: ['Basic computer knowledge', 'No prior programming experience needed'],
    createdAt: '2025-01-10'
  },
  {
    id: 'c2', title: 'NEET Biology Masterclass', description: 'Comprehensive NEET Biology preparation covering all chapters with doubt-clearing sessions.',
    category: 'Medical Entrance', level: 'intermediate', language: 'Hindi', price: 2999, isFree: false,
    isPublished: true, isFeatured: false, status: 'published', totalLessons: 65, totalDuration: 3900,
    totalEnrolled: 512, rating: 4.6, totalReviews: 234,
    whatYouLearn: ['Complete Class 11 & 12 Biology', 'NEET pattern practice', 'Previous year question analysis', 'Conceptual clarity sessions'],
    requirements: ['Class 11/12 Biology student', 'Basic understanding of biological concepts'],
    createdAt: '2024-11-20'
  },
  {
    id: 'c3', title: 'UPSC GS Paper I Complete', description: 'Thorough preparation for UPSC Civil Services General Studies Paper I with answer writing practice.',
    category: 'Civil Services', level: 'advanced', language: 'English', price: 4999, isFree: false,
    isPublished: true, isFeatured: true, status: 'published', totalLessons: 80, totalDuration: 4800,
    totalEnrolled: 189, rating: 4.9, totalReviews: 87,
    whatYouLearn: ['Indian Heritage & Culture', 'History & Geography', 'Society & Governance', 'Answer writing techniques', 'Current affairs integration'],
    requirements: ['Graduate in any discipline', 'Dedication for 6+ months study'],
    createdAt: '2024-09-05'
  },
  {
    id: 'c4', title: 'Spoken English for Beginners', description: 'Learn to speak English confidently with daily practice sessions and real-life scenarios.',
    category: 'Languages', level: 'beginner', language: 'Hindi & English', price: 0, isFree: true,
    isPublished: false, isFeatured: false, status: 'draft', totalLessons: 30, totalDuration: 1800,
    totalEnrolled: 0, rating: 0, totalReviews: 0,
    whatYouLearn: ['Basic English conversation', 'Grammar fundamentals', 'Pronunciation improvement', 'Vocabulary building'],
    requirements: ['Willingness to practice daily'],
    createdAt: '2025-03-01'
  },
  {
    id: 'c5', title: 'Data Science with R & Python', description: 'End-to-end data science course covering statistics, machine learning, and data visualization.',
    category: 'Data Science', level: 'intermediate', language: 'English', price: 3499, isFree: false,
    isPublished: false, isFeatured: false, status: 'under-review', totalLessons: 55, totalDuration: 3300,
    totalEnrolled: 0, rating: 0, totalReviews: 0,
    whatYouLearn: ['Statistical analysis', 'Machine learning algorithms', 'Data visualization with R', 'Python for data science', 'Capstone projects'],
    requirements: ['Basic Python knowledge', 'Understanding of mathematics'],
    createdAt: '2025-03-05'
  },
]

const mockModules: Record<string, ModuleItem[]> = {
  c1: [
    { id: 'm1', name: 'Python Basics', description: 'Getting started with Python', order: 1, lessons: [
      { id: 'l1', title: 'Introduction to Python', type: 'video', duration: 25, isFree: true, isPublished: true, order: 1 },
      { id: 'l2', title: 'Variables & Data Types', type: 'video', duration: 30, isFree: true, isPublished: true, order: 2 },
      { id: 'l3', title: 'Operators & Expressions', type: 'video', duration: 20, isFree: false, isPublished: true, order: 3 },
      { id: 'l4', title: 'Practice Problems Set 1', type: 'pdf', duration: 15, isFree: false, isPublished: true, order: 4 },
    ]},
    { id: 'm2', name: 'Control Flow & Functions', description: 'Decision making and reusable code', order: 2, lessons: [
      { id: 'l5', title: 'If-Else Statements', type: 'video', duration: 25, isFree: false, isPublished: true, order: 1 },
      { id: 'l6', title: 'Loops in Python', type: 'video', duration: 35, isFree: false, isPublished: true, order: 2 },
      { id: 'l7', title: 'Functions & Parameters', type: 'video', duration: 30, isFree: false, isPublished: true, order: 3 },
      { id: 'l8', title: 'Lambda & Map-Reduce', type: 'video', duration: 20, isFree: false, isPublished: false, order: 4 },
    ]},
    { id: 'm3', name: 'Object-Oriented Programming', description: 'Classes, objects, and inheritance', order: 3, lessons: [
      { id: 'l9', title: 'Classes & Objects', type: 'video', duration: 35, isFree: false, isPublished: true, order: 1 },
      { id: 'l10', title: 'Inheritance & Polymorphism', type: 'video', duration: 40, isFree: false, isPublished: true, order: 2 },
      { id: 'l11', title: 'OOP Practice Quiz', type: 'quiz', duration: 15, isFree: false, isPublished: true, order: 3 },
    ]},
  ],
  c2: [
    { id: 'm4', name: 'Cell Biology', description: 'The unit of life', order: 1, lessons: [
      { id: 'l12', title: 'Cell Structure & Function', type: 'video', duration: 40, isFree: true, isPublished: true, order: 1 },
      { id: 'l13', title: 'Cell Division - Mitosis', type: 'video', duration: 35, isFree: true, isPublished: true, order: 2 },
      { id: 'l14', title: 'Cell Division - Meiosis', type: 'video', duration: 35, isFree: false, isPublished: true, order: 3 },
    ]},
    { id: 'm5', name: 'Genetics & Evolution', description: 'Heredity and natural selection', order: 2, lessons: [
      { id: 'l15', title: 'Mendelian Genetics', type: 'video', duration: 45, isFree: false, isPublished: true, order: 1 },
      { id: 'l16', title: 'Molecular Basis of Inheritance', type: 'video', duration: 50, isFree: false, isPublished: true, order: 2 },
      { id: 'l17', title: 'Evolution - NEET MCQs', type: 'quiz', duration: 20, isFree: false, isPublished: true, order: 3 },
    ]},
  ],
  c3: [
    { id: 'm6', name: 'Indian Culture', description: 'Art, architecture & literature', order: 1, lessons: [
      { id: 'l18', title: 'Indian Art Forms', type: 'video', duration: 45, isFree: true, isPublished: true, order: 1 },
      { id: 'l19', title: 'Architecture through Ages', type: 'video', duration: 50, isFree: false, isPublished: true, order: 2 },
    ]},
  ],
}

const mockStudents: StudentItem[] = [
  { id: 's1', name: 'Aarav Sharma', email: 'aarav.sharma@gmail.com', avatar: '', enrolledCourses: ['c1', 'c2'], progress: 78, attendance: 92, lastActive: '2025-03-11', grades: [{ courseId: 'c1', grade: 85 }, { courseId: 'c2', grade: 72 }] },
  { id: 's2', name: 'Priya Patel', email: 'priya.patel@gmail.com', avatar: '', enrolledCourses: ['c1', 'c3'], progress: 95, attendance: 98, lastActive: '2025-03-12', grades: [{ courseId: 'c1', grade: 92 }, { courseId: 'c3', grade: 88 }] },
  { id: 's3', name: 'Rohan Kumar', email: 'rohan.k@gmail.com', avatar: '', enrolledCourses: ['c2'], progress: 45, attendance: 75, lastActive: '2025-03-09', grades: [{ courseId: 'c2', grade: 58 }] },
  { id: 's4', name: 'Ananya Singh', email: 'ananya.s@gmail.com', avatar: '', enrolledCourses: ['c1', 'c2', 'c3'], progress: 88, attendance: 95, lastActive: '2025-03-12', grades: [{ courseId: 'c1', grade: 90 }, { courseId: 'c2', grade: 82 }, { courseId: 'c3', grade: 91 }] },
  { id: 's5', name: 'Vikram Reddy', email: 'vikram.r@gmail.com', avatar: '', enrolledCourses: ['c1'], progress: 62, attendance: 83, lastActive: '2025-03-10', grades: [{ courseId: 'c1', grade: 68 }] },
  { id: 's6', name: 'Sneha Joshi', email: 'sneha.j@gmail.com', avatar: '', enrolledCourses: ['c2', 'c3'], progress: 71, attendance: 88, lastActive: '2025-03-11', grades: [{ courseId: 'c2', grade: 76 }, { courseId: 'c3', grade: 70 }] },
  { id: 's7', name: 'Arjun Nair', email: 'arjun.n@gmail.com', avatar: '', enrolledCourses: ['c1'], progress: 33, attendance: 60, lastActive: '2025-03-05', grades: [{ courseId: 'c1', grade: 42 }] },
  { id: 's8', name: 'Kavya Menon', email: 'kavya.m@gmail.com', avatar: '', enrolledCourses: ['c2'], progress: 90, attendance: 96, lastActive: '2025-03-12', grades: [{ courseId: 'c2', grade: 94 }] },
  { id: 's9', name: 'Aditya Verma', email: 'aditya.v@gmail.com', avatar: '', enrolledCourses: ['c1', 'c3'], progress: 55, attendance: 78, lastActive: '2025-03-08', grades: [{ courseId: 'c1', grade: 61 }, { courseId: 'c3', grade: 55 }] },
  { id: 's10', name: 'Meera Iyer', email: 'meera.i@gmail.com', avatar: '', enrolledCourses: ['c2', 'c3'], progress: 82, attendance: 91, lastActive: '2025-03-11', grades: [{ courseId: 'c2', grade: 85 }, { courseId: 'c3', grade: 79 }] },
  { id: 's11', name: 'Rahul Gupta', email: 'rahul.g@gmail.com', avatar: '', enrolledCourses: ['c1'], progress: 68, attendance: 85, lastActive: '2025-03-10', grades: [{ courseId: 'c1', grade: 73 }] },
  { id: 's12', name: 'Ishita Das', email: 'ishita.d@gmail.com', avatar: '', enrolledCourses: ['c2'], progress: 97, attendance: 99, lastActive: '2025-03-12', grades: [{ courseId: 'c2', grade: 96 }] },
  { id: 's13', name: 'Karthik Rajan', email: 'karthik.r@gmail.com', avatar: '', enrolledCourses: ['c3'], progress: 40, attendance: 65, lastActive: '2025-03-06', grades: [{ courseId: 'c3', grade: 48 }] },
  { id: 's14', name: 'Pooja Mehta', email: 'pooja.m@gmail.com', avatar: '', enrolledCourses: ['c1', 'c2'], progress: 85, attendance: 93, lastActive: '2025-03-11', grades: [{ courseId: 'c1', grade: 87 }, { courseId: 'c2', grade: 80 }] },
  { id: 's15', name: 'Deepak Chauhan', email: 'deepak.c@gmail.com', avatar: '', enrolledCourses: ['c3'], progress: 72, attendance: 86, lastActive: '2025-03-10', grades: [{ courseId: 'c3', grade: 74 }] },
  { id: 's16', name: 'Nisha Agarwal', email: 'nisha.a@gmail.com', avatar: '', enrolledCourses: ['c1', 'c2', 'c3'], progress: 91, attendance: 97, lastActive: '2025-03-12', grades: [{ courseId: 'c1', grade: 93 }, { courseId: 'c2', grade: 89 }, { courseId: 'c3', grade: 90 }] },
]

const mockAssessments: AssessmentItem[] = [
  {
    id: 'a1', title: 'Python Fundamentals Quiz', type: 'quiz', courseId: 'c1', courseName: 'Complete Python Programming',
    totalQuestions: 10, timeLimit: 15, passingMarks: 70, totalSubmissions: 89, averageScore: 78, status: 'active',
    createdAt: '2025-02-20',
    questions: [
      { id: 'q1', text: 'What is the output of print(type(5))?', type: 'mcq', options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'num'>"], correctAnswer: "<class 'int'>", marks: 2 },
      { id: 'q2', text: 'Which keyword is used to define a function in Python?', type: 'mcq', options: ['function', 'def', 'func', 'define'], correctAnswer: 'def', marks: 2 },
      { id: 'q3', text: 'Explain the difference between list and tuple in Python.', type: 'descriptive', marks: 5 },
    ]
  },
  {
    id: 'a2', title: 'NEET Biology Unit Test 1', type: 'test', courseId: 'c2', courseName: 'NEET Biology Masterclass',
    totalQuestions: 25, timeLimit: 30, passingMarks: 60, totalSubmissions: 156, averageScore: 72, status: 'active',
    createdAt: '2025-03-01',
    questions: [
      { id: 'q4', text: 'Which organelle is known as the powerhouse of the cell?', type: 'mcq', options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi body'], correctAnswer: 'Mitochondria', marks: 2 },
      { id: 'q5', text: 'Describe the process of mitosis with its phases.', type: 'descriptive', marks: 8 },
    ]
  },
  {
    id: 'a3', title: 'UPSC GS Paper I Mid-Term', type: 'exam', courseId: 'c3', courseName: 'UPSC GS Paper I Complete',
    totalQuestions: 8, timeLimit: 120, passingMarks: 50, totalSubmissions: 67, averageScore: 64, status: 'active',
    createdAt: '2025-02-15',
    questions: [
      { id: 'q6', text: 'Discuss the main features of Indus Valley Civilization.', type: 'descriptive', marks: 15 },
      { id: 'q7', text: 'Analyze the impact of British rule on Indian economy.', type: 'descriptive', marks: 15 },
    ]
  },
  {
    id: 'a4', title: 'Python OOP Assessment', type: 'test', courseId: 'c1', courseName: 'Complete Python Programming',
    totalQuestions: 15, timeLimit: 45, passingMarks: 60, totalSubmissions: 45, averageScore: 68, status: 'grading',
    createdAt: '2025-03-08',
    questions: [
      { id: 'q8', text: 'What is inheritance in OOP?', type: 'mcq', options: ['Copying code', 'Acquiring properties from parent class', 'Deleting methods', 'Looping structures'], correctAnswer: 'Acquiring properties from parent class', marks: 2 },
      { id: 'q9', text: 'Write a Python class for a BankAccount with deposit and withdraw methods.', type: 'descriptive', marks: 10 },
    ]
  },
]

const mockLiveClasses: LiveClassItem[] = [
  { id: 'lc1', title: 'Python Live Coding Session', courseId: 'c1', courseName: 'Complete Python Programming', startTime: '2025-03-16T10:00:00', status: 'scheduled', studentCount: 45 },
  { id: 'lc2', title: 'NEET Biology Doubt Clearing', courseId: 'c2', courseName: 'NEET Biology Masterclass', startTime: '2025-03-15T14:00:00', status: 'scheduled', studentCount: 78 },
  { id: 'lc3', title: 'UPSC Answer Writing Practice', courseId: 'c3', courseName: 'UPSC GS Paper I Complete', startTime: '2025-03-14T09:00:00', status: 'live', studentCount: 32 },
  { id: 'lc4', title: 'Python Project Walkthrough', courseId: 'c1', courseName: 'Complete Python Programming', startTime: '2025-03-17T11:00:00', status: 'scheduled', studentCount: 38 },
  { id: 'lc5', title: 'NEET Previous Year Paper Discussion', courseId: 'c2', courseName: 'NEET Biology Masterclass', startTime: '2025-03-18T16:00:00', status: 'scheduled', studentCount: 92 },
]

const mockTransactions: TransactionItem[] = [
  { id: 'tx1', type: 'earning', amount: 4497, status: 'released', description: 'Python Programming - 3 enrollments', createdAt: '2025-03-10' },
  { id: 'tx2', type: 'earning', amount: 8997, status: 'pending', description: 'NEET Biology - 3 enrollments', createdAt: '2025-03-08' },
  { id: 'tx3', type: 'payout', amount: -10000, status: 'completed', description: 'Bank transfer to HDFC ****4523', createdAt: '2025-03-05' },
  { id: 'tx4', type: 'earning', amount: 9498, status: 'released', description: 'UPSC GS Paper I - 2 enrollments', createdAt: '2025-03-01' },
  { id: 'tx5', type: 'commission', amount: -6373, status: 'deducted', description: 'Platform commission (20%)', createdAt: '2025-03-01' },
  { id: 'tx6', type: 'earning', amount: 5997, status: 'released', description: 'NEET Biology - 2 enrollments', createdAt: '2025-02-25' },
  { id: 'tx7', type: 'payout', amount: -15000, status: 'completed', description: 'Bank transfer to HDFC ****4523', createdAt: '2025-02-20' },
  { id: 'tx8', type: 'earning', amount: 2998, status: 'released', description: 'Python Programming - 2 enrollments', createdAt: '2025-02-15' },
]

const monthlyEarningsData = [
  { month: 'Oct', earnings: 18500 },
  { month: 'Nov', earnings: 24200 },
  { month: 'Dec', earnings: 21800 },
  { month: 'Jan', earnings: 32400 },
  { month: 'Feb', earnings: 28900 },
  { month: 'Mar', earnings: 35600 },
]

const ratingBreakdown = [
  { stars: 5, count: 245, percentage: 52 },
  { stars: 4, count: 156, percentage: 33 },
  { stars: 3, count: 48, percentage: 10 },
  { stars: 2, count: 18, percentage: 4 },
  { stars: 1, count: 5, percentage: 1 },
]

const enrollmentTrend = [
  { month: 'Oct', count: 42 },
  { month: 'Nov', count: 65 },
  { month: 'Dec', count: 53 },
  { month: 'Jan', count: 89 },
  { month: 'Feb', count: 76 },
  { month: 'Mar', count: 112 },
]

const verificationDocs = [
  { type: 'Aadhaar Card', status: 'verified', uploadedAt: '2025-01-15', docNumber: 'XXXX XXXX 4523' },
  { type: 'PAN Card', status: 'verified', uploadedAt: '2025-01-15', docNumber: 'XXXXX4523P' },
  { type: 'Bank Account (HDFC)', status: 'verified', uploadedAt: '2025-01-16', docNumber: '****4523' },
  { type: 'Teaching Certificate', status: 'pending', uploadedAt: '2025-03-01', docNumber: '' },
]

// ─── Helper Components ──────────────────────────────────────────────────────

function StatCard({ title, value, icon: Icon, change, changeType }: {
  title: string; value: string; icon: React.ElementType; change?: string; changeType?: 'up' | 'down'
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {change && (
              <p className={`text-xs mt-1 flex items-center gap-1 ${changeType === 'up' ? 'text-emerald-600' : 'text-red-500'}`}>
                {changeType === 'up' ? <TrendingUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                {change}
              </p>
            )}
          </div>
          <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center">
            <Icon className="h-5 w-5 text-emerald-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ScreenHeader({ title, description, onBack, actions }: {
  title: string; description?: string; onBack?: () => void; actions?: React.ReactNode
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8">
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
          <div>
            <h2 className="text-xl font-bold">{title}</h2>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}

function CSSBarChart({ data, height = 200, valuePrefix = '₹', valueSuffix = '' }: {
  data: { label: string; value: number }[]; height?: number; valuePrefix?: string; valueSuffix?: string
}) {
  const maxVal = Math.max(...data.map(d => d.value))
  return (
    <div className="flex items-end gap-1" style={{ height }}>
      {data.map((d) => (
        <div key={d.label} className="flex-1 flex flex-col items-center gap-1 group">
          <span className="text-[10px] font-medium text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            {valuePrefix}{d.value.toLocaleString('en-IN')}{valueSuffix}
          </span>
          <div className="w-full bg-emerald-500/80 hover:bg-emerald-600 rounded-t transition-colors" style={{ height: `${(d.value / maxVal) * (height - 40)}px` }} />
          <span className="text-[10px] text-muted-foreground">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// DASHBOARD TAB
// ═════════════════════════════════════════════════════════════════════════════

function DashboardTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const totalStudents = mockStudents.length
  const totalEarnings = monthlyEarningsData.reduce((s, m) => s + m.earnings, 0)
  const avgRating = (mockCourses.filter(c => c.rating > 0).reduce((s, c) => s + c.rating, 0) / mockCourses.filter(c => c.rating > 0).length).toFixed(1)

  if (screen === 'notifications') {
    const notifications = [
      { id: 'n1', title: 'New Enrollment', message: 'Aarav Sharma enrolled in Complete Python Programming', type: 'enrollment', isRead: false, time: '2 hours ago' },
      { id: 'n2', title: 'Assessment Submitted', message: 'Priya Patel submitted Python OOP Assessment', type: 'assessment', isRead: false, time: '3 hours ago' },
      { id: 'n3', title: 'Payout Processed', message: '₹10,000 transferred to your HDFC account', type: 'payment', isRead: true, time: '1 day ago' },
      { id: 'n4', title: 'New Review', message: '5-star review on UPSC GS Paper I Complete', type: 'review', isRead: true, time: '2 days ago' },
      { id: 'n5', title: 'Course Under Review', message: 'Data Science with R & Python is being reviewed', type: 'system', isRead: true, time: '3 days ago' },
      { id: 'n6', title: 'Live Class Reminder', message: 'NEET Biology Doubt Clearing starts in 2 hours', type: 'reminder', isRead: true, time: '4 days ago' },
    ]
    return (
      <div className="space-y-6">
        <ScreenHeader title="Notifications" onBack={() => setScreen('')} actions={<Button variant="outline" size="sm">Mark all read</Button>} />
        <div className="space-y-3">
          {notifications.map(n => (
            <Card key={n.id} className={n.isRead ? '' : 'border-emerald-200 bg-emerald-50/30'}>
              <CardContent className="p-4 flex items-start gap-3">
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${n.isRead ? 'bg-gray-100' : 'bg-emerald-100'}`}>
                  <Bell className={`h-4 w-4 ${n.isRead ? 'text-gray-500' : 'text-emerald-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${n.isRead ? '' : 'text-emerald-700'}`}>{n.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                </div>
                {!n.isRead && <div className="h-2 w-2 rounded-full bg-emerald-500 shrink-0 mt-2" />}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (screen === 'badges') {
    const badges = [
      { name: 'Verified Teacher', icon: Shield, desc: 'Identity verified', earned: true },
      { name: 'Certified Educator', icon: Award, desc: 'Completed certification', earned: true },
      { name: '100+ Students', icon: Users, desc: '100+ total enrollments', earned: true },
      { name: 'Top Educator', icon: Crown, desc: 'Top 10% rating', earned: false, progress: 72 },
      { name: 'Featured Educator', icon: Star, desc: 'Featured on homepage', earned: false, progress: 45 },
    ]
    return (
      <div className="space-y-6">
        <ScreenHeader title="Badges & Achievements" onBack={() => setScreen('')} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {badges.map(b => {
            const BIcon = b.icon
            return (
              <Card key={b.name} className={b.earned ? 'border-emerald-200' : ''}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`h-12 w-12 rounded-full ${b.earned ? 'bg-emerald-50' : 'bg-gray-100'} flex items-center justify-center`}>
                      <BIcon className={`h-6 w-6 ${b.earned ? 'text-emerald-600' : 'text-gray-400'}`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{b.name}</p>
                      <p className="text-xs text-muted-foreground">{b.desc}</p>
                      {b.earned ? (
                        <Badge className="bg-emerald-600 mt-1">Earned</Badge>
                      ) : b.progress ? (
                        <div className="mt-2"><Progress value={b.progress} className="h-1.5" /><p className="text-xs text-muted-foreground mt-1">{b.progress}% progress</p></div>
                      ) : null}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    )
  }

  // Default dashboard
  const recentEnrollments = [
    { name: 'Aarav Sharma', course: 'Complete Python Programming', time: '2 hours ago' },
    { name: 'Kavya Menon', course: 'NEET Biology Masterclass', time: '5 hours ago' },
    { name: 'Deepak Chauhan', course: 'UPSC GS Paper I Complete', time: '1 day ago' },
    { name: 'Nisha Agarwal', course: 'NEET Biology Masterclass', time: '1 day ago' },
    { name: 'Rahul Gupta', course: 'Complete Python Programming', time: '2 days ago' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold">Welcome back, Dr. Vikram! 👋</h2>
          <p className="text-sm text-muted-foreground">Here&apos;s what&apos;s happening with your courses</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setScreen('notifications')}>
            <Bell className="h-4 w-4 mr-1" />Notifications
            <Badge className="ml-1 bg-red-500 text-white h-5 w-5 p-0 flex items-center justify-center text-xs">2</Badge>
          </Button>
          <Button variant="outline" size="sm" onClick={() => setScreen('badges')}>
            <Award className="h-4 w-4 mr-1" />Badges
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Courses" value="5" icon={BookOpen} change="+2 this month" changeType="up" />
        <StatCard title="Total Students" value={totalStudents.toString()} icon={Users} change={`+${mockStudents.filter(s => s.lastActive > '2025-03-09').length} this week`} changeType="up" />
        <StatCard title="Total Earnings" value={`₹${totalEarnings.toLocaleString('en-IN')}`} icon={DollarSign} change="+12% vs last month" changeType="up" />
        <StatCard title="Avg Rating" value={avgRating} icon={Star} change="+0.2 this month" changeType="up" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Monthly Earnings</CardTitle></CardHeader>
          <CardContent>
            <CSSBarChart data={monthlyEarningsData.map(m => ({ label: m.month, value: m.earnings }))} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Upcoming Classes</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {mockLiveClasses.map(lc => (
                <div key={lc.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                  <div className={`h-2 w-2 rounded-full shrink-0 ${lc.status === 'live' ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{lc.title}</p>
                    <p className="text-xs text-muted-foreground">{lc.courseName}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-medium">{new Date(lc.startTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                    <p className="text-xs text-muted-foreground">{lc.studentCount} students</p>
                  </div>
                  {lc.status === 'live' && <Button size="sm" className="bg-red-500 hover:bg-red-600 h-7 text-xs">Join</Button>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Recent Enrollments</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentEnrollments.map((req, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">{req.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                  <div>
                    <p className="text-sm font-medium">{req.name}</p>
                    <p className="text-xs text-muted-foreground">Enrolled: {req.course}</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{req.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pending verification badges */}
      <Card className="border-amber-200 bg-amber-50/30">
        <CardContent className="p-4 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-800">1 document pending verification</p>
            <p className="text-xs text-amber-700">Teaching Certificate uploaded on Mar 1, 2025</p>
          </div>
          <Button variant="outline" size="sm" className="border-amber-300 text-amber-700 hover:bg-amber-100" onClick={() => setScreen('badges')}>View Status</Button>
        </CardContent>
      </Card>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// COURSES TAB
// ═════════════════════════════════════════════════════════════════════════════

function CoursesTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const { toast } = useToast()
  const [createStep, setCreateStep] = useState(1)
  const [courseForm, setCourseForm] = useState({ title: '', description: '', category: '', level: '', language: '', price: '', isFree: false, whatYouLearn: '', requirements: '', thumbnailUrl: '' })

  if (screen === 'create') {
    const steps = ['Category & Pricing', 'Description', 'Preview & Publish']
    return (
      <div className="space-y-6">
        <ScreenHeader title="Create New Course" onBack={() => { setScreen(''); setCreateStep(1) }} />
        <div className="flex items-center gap-2 mb-4">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${createStep > i + 1 ? 'bg-emerald-600 text-white' : createStep === i + 1 ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500' : 'bg-gray-100 text-gray-400'}`}>
                {createStep > i + 1 ? <CheckCircle className="h-4 w-4" /> : i + 1}
              </div>
              <span className={`text-xs hidden sm:block ${createStep === i + 1 ? 'text-emerald-700 font-medium' : 'text-muted-foreground'}`}>{s}</span>
              {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${createStep > i + 1 ? 'bg-emerald-500' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        {createStep === 1 && (
          <Card><CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>Category</Label>
                <Select value={courseForm.category} onValueChange={v => setCourseForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="programming">Programming</SelectItem><SelectItem value="medical">Medical Entrance</SelectItem>
                    <SelectItem value="civil-services">Civil Services</SelectItem><SelectItem value="languages">Languages</SelectItem>
                    <SelectItem value="data-science">Data Science</SelectItem><SelectItem value="commerce">Commerce</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Level</Label>
                <Select value={courseForm.level} onValueChange={v => setCourseForm(f => ({ ...f, level: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem><SelectItem value="intermediate">Intermediate</SelectItem><SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Language</Label>
                <Select value={courseForm.language} onValueChange={v => setCourseForm(f => ({ ...f, language: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select language" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hindi">Hindi</SelectItem><SelectItem value="english">English</SelectItem><SelectItem value="hindi-english">Hindi & English</SelectItem><SelectItem value="tamil">Tamil</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end gap-3">
                <div className="flex-1"><Label>Price (₹)</Label><Input type="number" placeholder="1499" value={courseForm.price} onChange={e => setCourseForm(f => ({ ...f, price: e.target.value }))} disabled={courseForm.isFree} /></div>
                <div className="flex items-center gap-2 pb-2"><Switch checked={courseForm.isFree} onCheckedChange={v => setCourseForm(f => ({ ...f, isFree: v, price: v ? '' : f.price }))} /><Label className="text-sm">Free</Label></div>
              </div>
            </div>
            <Separator />
            <div><Label>Thumbnail URL</Label><Input placeholder="https://example.com/thumbnail.jpg" value={courseForm.thumbnailUrl} onChange={e => setCourseForm(f => ({ ...f, thumbnailUrl: e.target.value }))} /></div>
          </CardContent></Card>
        )}

        {createStep === 2 && (
          <Card><CardContent className="p-6 space-y-4">
            <div><Label>Course Title</Label><Input placeholder="Enter course title" value={courseForm.title} onChange={e => setCourseForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div><Label>Description</Label><Textarea placeholder="Describe your course in detail..." rows={5} value={courseForm.description} onChange={e => setCourseForm(f => ({ ...f, description: e.target.value }))} /></div>
            <Separator />
            <div><Label>What You&apos;ll Learn (one per line)</Label><Textarea placeholder="Students will learn Python fundamentals&#10;Students will build real projects&#10;Students will master OOP concepts" rows={4} value={courseForm.whatYouLearn} onChange={e => setCourseForm(f => ({ ...f, whatYouLearn: e.target.value }))} /></div>
            <Separator />
            <div><Label>Requirements (one per line)</Label><Textarea placeholder="Basic computer knowledge&#10;No prior programming experience" rows={3} value={courseForm.requirements} onChange={e => setCourseForm(f => ({ ...f, requirements: e.target.value }))} /></div>
          </CardContent></Card>
        )}

        {createStep === 3 && (
          <Card><CardContent className="p-6">
            <div className="text-center mb-6">
              <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3"><Eye className="h-8 w-8 text-emerald-600" /></div>
              <h3 className="text-lg font-bold">Preview Your Course</h3>
              <p className="text-sm text-muted-foreground">Review all details before publishing</p>
            </div>
            <div className="space-y-3 max-h-72 overflow-y-auto">
              {[
                { label: 'Title', value: courseForm.title || 'Not set' },
                { label: 'Category', value: courseForm.category || 'Not set' },
                { label: 'Level', value: courseForm.level || 'Not set' },
                { label: 'Language', value: courseForm.language || 'Not set' },
                { label: 'Price', value: courseForm.isFree ? 'Free' : `₹${courseForm.price || '0'}` },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <span className="text-sm font-medium">{item.label}</span>
                  <span className="text-sm text-muted-foreground">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent></Card>
        )}

        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setCreateStep(Math.max(1, createStep - 1))} disabled={createStep === 1}>
            <ChevronLeft className="h-4 w-4 mr-1" />Previous
          </Button>
          {createStep < 3 ? (
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCreateStep(createStep + 1)}>Next<ChevronRight className="h-4 w-4 ml-1" /></Button>
          ) : (
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Course Created!', description: 'Your course has been submitted for review.' }); setScreen('') }}>
              <CheckCircle className="h-4 w-4 mr-1" />Publish Course
            </Button>
          )}
        </div>
      </div>
    )
  }

  if (screen === 'edit') {
    const courseId = useAppStore.getState().screenParams?.courseId
    const course = mockCourses.find(c => c.id === courseId) || mockCourses[0]
    return (
      <div className="space-y-6">
        <ScreenHeader title="Edit Course" description={course.title} onBack={() => setScreen('')}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Course Updated', description: 'Changes saved successfully' }); setScreen('') }}>Save Changes</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div><Label>Course Title</Label><Input defaultValue={course.title} /></div>
          <div><Label>Description</Label><Textarea defaultValue={course.description} rows={4} /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><Label>Category</Label><Input defaultValue={course.category} /></div>
            <div><Label>Level</Label><Select defaultValue={course.level}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="beginner">Beginner</SelectItem><SelectItem value="intermediate">Intermediate</SelectItem><SelectItem value="advanced">Advanced</SelectItem></SelectContent></Select></div>
            <div><Label>Price (₹)</Label><Input type="number" defaultValue={course.price} disabled={course.isFree} /></div>
          </div>
          <div><Label>What You&apos;ll Learn (one per line)</Label><Textarea defaultValue={course.whatYouLearn.join('\n')} rows={4} /></div>
          <div><Label>Requirements (one per line)</Label><Textarea defaultValue={course.requirements.join('\n')} rows={3} /></div>
        </CardContent></Card>
      </div>
    )
  }

  // Default: courses grid
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">My Courses</h2>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('create')}><Plus className="h-4 w-4 mr-2" />Create Course</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockCourses.map(course => (
          <Card key={course.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <div className="h-32 bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center relative">
              <BookOpen className="h-10 w-10 text-white/80" />
              <div className="absolute top-2 right-2 flex gap-1">
                <Badge className={`${course.status === 'published' ? 'bg-emerald-600' : course.status === 'draft' ? 'bg-yellow-500' : 'bg-orange-500'} text-white text-xs`}>
                  {course.status === 'published' ? 'Published' : course.status === 'draft' ? 'Draft' : 'Under Review'}
                </Badge>
                {course.isFeatured && <Badge className="bg-amber-500 text-white text-xs">Featured</Badge>}
              </div>
              {course.isFree && <Badge className="absolute top-2 left-2 bg-teal-600 text-white text-xs">Free</Badge>}
            </div>
            <CardContent className="p-4">
              <h3 className="font-semibold text-sm line-clamp-1">{course.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{course.category} • {course.level}</p>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                  <span className="text-xs font-medium">{course.rating || 'N/A'}</span>
                  <span className="text-xs text-muted-foreground">({course.totalReviews})</span>
                </div>
                <span className="text-xs font-semibold text-emerald-600">{course.isFree ? 'Free' : `₹${course.price.toLocaleString('en-IN')}`}</span>
              </div>
              <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                <span>{course.totalLessons} lessons</span>
                <span>{course.totalEnrolled} students</span>
              </div>
              <div className="flex gap-2 mt-3">
                <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => setScreen('edit', { courseId: course.id })}><Edit className="h-3 w-3 mr-1" />Edit</Button>
                {course.isPublished ? (
                  <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => toast({ title: 'Course Unpublished', description: `${course.title} is now in draft` })}><Unlock className="h-3 w-3 mr-1" />Unpublish</Button>
                ) : course.status === 'draft' ? (
                  <Button size="sm" className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Course Published', description: `${course.title} is now live` })}><Lock className="h-3 w-3 mr-1" />Publish</Button>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// ADD LESSON SCREEN (with S3 File Upload)
// ═════════════════════════════════════════════════════════════════════════════

interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  url: string
  progress: number
  status: 'uploading' | 'completed' | 'error'
}

const FILE_CATEGORIES = [
  { type: 'video', label: 'Video', formats: 'MP4, MOV', maxSize: '500 MB', icon: Video, color: 'text-red-500', bg: 'bg-red-50' },
  { type: 'document', label: 'Document', formats: 'PDF, DOCX', maxSize: '50 MB', icon: FileText, color: 'text-blue-500', bg: 'bg-blue-50' },
  { type: 'image', label: 'Image', formats: 'JPG, PNG', maxSize: '10 MB', icon: ImageIcon, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { type: 'presentation', label: 'Presentation', formats: 'PPTX', maxSize: '100 MB', icon: ClipboardList, color: 'text-amber-500', bg: 'bg-amber-50' },
]

function AddLessonScreen({ onBack, newLessonTitle, setNewLessonTitle, toast, setScreen }: {
  onBack: () => void
  newLessonTitle: string
  setNewLessonTitle: (v: string) => void
  toast: (opts: any) => void
  setScreen: (s: string, p?: Record<string, any>) => void
}) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isDragOver, setIsDragOver] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const simulateUpload = (fileName: string, fileSize: number, fileType: string) => {
    const fileId = `f_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`
    const newFile: UploadedFile = {
      id: fileId,
      name: fileName,
      size: fileSize,
      type: fileType,
      url: `https://teachus.s3.amazonaws.com/uploads/${Date.now()}_${fileName}`,
      progress: 0,
      status: 'uploading',
    }
    setUploadedFiles(prev => [...prev, newFile])
    setIsUploading(true)

    // Simulate progress
    let progress = 0
    const interval = setInterval(() => {
      progress += Math.random() * 20 + 5
      if (progress >= 100) {
        progress = 100
        clearInterval(interval)
        setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, progress: 100, status: 'completed' } : f))
        setIsUploading(false)
        toast({ title: 'Upload Complete', description: `${fileName} uploaded to S3` })
      } else {
        setUploadedFiles(prev => prev.map(f => f.id === fileId ? { ...f, progress: Math.min(progress, 99) } : f))
      }
    }, 300)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    Array.from(files).forEach(file => {
      simulateUpload(file.name, file.size, file.type)
    })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = e.dataTransfer.files
    Array.from(files).forEach(file => {
      simulateUpload(file.name, file.size, file.type)
    })
  }

  const handleDeleteFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId))
    toast({ title: 'File Removed', description: 'File has been removed' })
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
  }

  const getFileIcon = (name: string) => {
    const ext = name.split('.').pop()?.toLowerCase()
    if (['mp4', 'mov', 'avi', 'mkv'].includes(ext || '')) return <Video className="h-4 w-4 text-red-500" />
    if (['pdf'].includes(ext || '')) return <FileText className="h-4 w-4 text-blue-500" />
    if (['doc', 'docx'].includes(ext || '')) return <FileText className="h-4 w-4 text-blue-600" />
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) return <ImageIcon className="h-4 w-4 text-emerald-500" />
    if (['pptx', 'ppt'].includes(ext || '')) return <ClipboardList className="h-4 w-4 text-amber-500" />
    return <File className="h-4 w-4 text-gray-500" />
  }

  return (
    <div className="space-y-6">
      <ScreenHeader title="Add Lesson" onBack={onBack} />
      <Card><CardContent className="p-6 space-y-5">
        <div><Label>Lesson Title</Label><Input placeholder="e.g., Introduction to Decorators" value={newLessonTitle} onChange={e => setNewLessonTitle(e.target.value)} /></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><Label>Content Type</Label>
            <Select><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
              <SelectContent><SelectItem value="video">Video</SelectItem><SelectItem value="pdf">PDF Document</SelectItem><SelectItem value="audio">Audio</SelectItem><SelectItem value="quiz">Quiz</SelectItem></SelectContent>
            </Select>
          </div>
          <div><Label>Duration (minutes)</Label><Input type="number" placeholder="30" /></div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2"><Switch /><Label className="text-sm">Free Preview</Label></div>
          <div className="flex items-center gap-2"><Switch defaultChecked /><Label className="text-sm">Published</Label></div>
        </div>

        <Separator />

        {/* S3 File Upload Area */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <CloudUpload className="h-4 w-4 text-emerald-600" />
              Upload Course Materials
            </Label>
            <span className="text-xs text-muted-foreground">AWS S3 Storage</span>
          </div>

          {/* Supported formats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {FILE_CATEGORIES.map(cat => (
              <div key={cat.type} className={`p-2 rounded-lg ${cat.bg} text-center`}>
                <cat.icon className={`h-4 w-4 ${cat.color} mx-auto mb-1`} />
                <p className="text-xs font-medium">{cat.label}</p>
                <p className="text-[10px] text-muted-foreground">{cat.formats} • {cat.maxSize}</p>
              </div>
            ))}
          </div>

          {/* Drag & Drop Zone */}
          <div
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
              isDragOver
                ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/20'
                : 'border-muted-foreground/25 hover:border-emerald-300 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/10'
            }`}
            onDragOver={e => { e.preventDefault(); setIsDragOver(true) }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-upload-input')?.click()}
          >
            <input
              id="file-upload-input"
              type="file"
              multiple
              accept=".mp4,.mov,.pdf,.docx,.jpg,.jpeg,.png,.pptx"
              className="hidden"
              onChange={handleFileSelect}
            />
            <CloudUpload className="h-8 w-8 text-emerald-500 mx-auto mb-3" />
            <p className="text-sm font-medium">Drag & drop files here</p>
            <p className="text-xs text-muted-foreground mt-1">or click to browse • Max 500 MB per file</p>
          </div>

          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <div className="space-y-2">
              {uploadedFiles.map(file => (
                <div key={file.id} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
                  <div className="shrink-0">{getFileIcon(file.name)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        {file.status === 'completed' && (
                          <>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => window.open(file.url, '_blank')}>
                              <Download className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-700" onClick={() => handleDeleteFile(file.id)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                      {file.status === 'completed' && (
                        <span className="text-xs text-emerald-600 flex items-center gap-0.5">
                          <Check className="h-3 w-3" /> Uploaded
                        </span>
                      )}
                      {file.status === 'uploading' && (
                        <span className="text-xs text-amber-600 flex items-center gap-0.5">
                          <Cloud className="h-3 w-3" /> Uploading...
                        </span>
                      )}
                    </div>
                    {file.status === 'uploading' && (
                      <Progress value={file.progress} className="h-1.5 mt-1.5" />
                    )}
                    {file.status === 'completed' && (
                      <p className="text-[10px] text-muted-foreground font-mono mt-0.5 truncate">{file.url}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Button
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={() => {
            toast({ title: 'Lesson Added', description: `"${newLessonTitle}" has been added with ${uploadedFiles.length} file(s)` })
            setNewLessonTitle('')
            setScreen('')
          }}
        >
          Add Lesson
        </Button>
      </CardContent></Card>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// CURRICULUM TAB
// ═════════════════════════════════════════════════════════════════════════════

function CurriculumTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const { toast } = useToast()
  const [selectedCourse, setSelectedCourse] = useState('')
  const [addModuleOpen, setAddModuleOpen] = useState(false)
  const [newModuleName, setNewModuleName] = useState('')
  const [newLessonTitle, setNewLessonTitle] = useState('')
  const [addLessonModuleId, setAddLessonModuleId] = useState('')

  const modules = selectedCourse ? (mockModules[selectedCourse] || []) : []

  if (screen === 'add-module') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Add Module" onBack={() => setScreen('')} />
        <Card><CardContent className="p-6 space-y-4">
          <div><Label>Module Name</Label><Input placeholder="e.g., Advanced Python Concepts" value={newModuleName} onChange={e => setNewModuleName(e.target.value)} /></div>
          <div><Label>Description</Label><Textarea placeholder="Brief description of this module..." rows={3} /></div>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Module Added', description: `"${newModuleName}" has been added` }); setNewModuleName(''); setScreen('') }}>Add Module</Button>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'add-lesson') {
    return <AddLessonScreen onBack={() => setScreen('')} newLessonTitle={newLessonTitle} setNewLessonTitle={setNewLessonTitle} toast={toast} setScreen={setScreen} />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Curriculum</h2>
      </div>

      <div className="max-w-sm">
        <Label>Select Course</Label>
        <Select value={selectedCourse} onValueChange={setSelectedCourse}>
          <SelectTrigger><SelectValue placeholder="Choose a course" /></SelectTrigger>
          <SelectContent>
            {mockCourses.map(c => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {!selectedCourse ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4"><Layers className="h-8 w-8 text-emerald-600" /></div>
          <h3 className="text-lg font-semibold">Select a Course</h3>
          <p className="text-sm text-muted-foreground mt-1">Choose a course to view and edit its curriculum</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('add-module')}><Plus className="h-4 w-4 mr-1" />Add Module</Button>
            <Button variant="outline" size="sm"><GripVertical className="h-4 w-4 mr-1" />Reorder</Button>
          </div>

          {modules.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-sm text-muted-foreground">No modules yet. Add your first module!</p>
            </div>
          ) : (
            modules.map(mod => (
              <Card key={mod.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                      <p className="font-medium">{mod.name}</p>
                      <Badge variant="secondary" className="text-xs">{mod.lessons.length} lessons</Badge>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7"><Edit className="h-3 w-3" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7"><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{mod.description}</p>
                  <div className="space-y-2 ml-6">
                    {mod.lessons.map(les => (
                      <div key={les.id} className="flex items-center gap-2 p-2 rounded bg-gray-50 text-sm">
                        {les.type === 'video' ? <Play className="h-3 w-3 text-emerald-600" /> : les.type === 'pdf' ? <File className="h-3 w-3 text-teal-600" /> : les.type === 'quiz' ? <ClipboardList className="h-3 w-3 text-purple-600" /> : <Headphones className="h-3 w-3 text-amber-600" />}
                        <span className="flex-1">{les.title}</span>
                        <span className="text-xs text-muted-foreground">{les.duration}m</span>
                        <Badge variant="outline" className="text-xs">{les.isFree ? 'Free' : 'Locked'}</Badge>
                        <Badge variant="outline" className="text-xs">{les.isPublished ? 'Live' : 'Draft'}</Badge>
                      </div>
                    ))}
                    <Button variant="ghost" size="sm" className="text-xs text-emerald-600" onClick={() => { setAddLessonModuleId(mod.id); setScreen('add-lesson') }}>
                      <Plus className="h-3 w-3 mr-1" />Add Lesson
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// LIVE CLASSES TAB
// ═════════════════════════════════════════════════════════════════════════════

function LiveClassesTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const { toast } = useToast()

  if (screen === 'create-class') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Schedule Live Class" onBack={() => setScreen('')}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Class Scheduled', description: 'Live class has been scheduled' }); setScreen('') }}>Schedule Class</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div><Label>Class Title</Label><Input placeholder="e.g., Python Doubt Clearing Session" /></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Course</Label>
              <Select><SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                <SelectContent>{mockCourses.filter(c => c.isPublished).map(c => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Duration (minutes)</Label><Input type="number" placeholder="60" /></div>
            <div><Label>Date</Label><Input type="date" /></div>
            <div><Label>Time</Label><Input type="time" /></div>
          </div>
          <div><Label>Description</Label><Textarea placeholder="What will be covered in this session..." rows={3} /></div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'class-session') {
    return <TeacherSessionScreen setScreen={setScreen} />
  }

  if (screen === 'attendance') {
    const attendees = mockStudents.slice(0, 8).map(s => ({ ...s, attended: Math.random() > 0.3 }))
    return (
      <div className="space-y-6">
        <ScreenHeader title="Attendance" description="UPSC Answer Writing Practice" onBack={() => setScreen('')} />
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {attendees.map(s => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">{s.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                        <span className="text-sm">{s.name}</span>
                      </div>
                    </TableCell>
                    <TableCell><Badge className={s.attended ? 'bg-emerald-600' : 'bg-red-500'}>{s.attended ? 'Present' : 'Absent'}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Live Classes</h2>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('create-class')}><Plus className="h-4 w-4 mr-2" />Schedule Class</Button>
      </div>

      <div className="grid gap-4">
        {mockLiveClasses.map(lc => (
          <Card key={lc.id} className={lc.status === 'live' ? 'border-red-200 bg-red-50/20' : ''}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${lc.status === 'live' ? 'bg-red-100' : 'bg-emerald-50'}`}>
                    {lc.status === 'live' ? <Video className="h-5 w-5 text-red-600" /> : <Monitor className="h-5 w-5 text-emerald-600" />}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{lc.title}</p>
                    <p className="text-xs text-muted-foreground">{lc.courseName}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(lc.startTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(lc.startTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Users className="h-3 w-3" />{lc.studentCount} enrolled</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {lc.status === 'live' && <Badge className="bg-red-500 animate-pulse">🔴 LIVE</Badge>}
                  {lc.status === 'scheduled' && <Badge variant="secondary">Scheduled</Badge>}
                  {lc.status === 'live' ? (
                    <Button size="sm" className="bg-red-500 hover:bg-red-600" onClick={() => setScreen('class-session', { classId: lc.id })}><Video className="h-4 w-4 mr-1" />Start</Button>
                  ) : (
                    <>
                      <Button variant="outline" size="sm" onClick={() => setScreen('attendance')}><Users className="h-4 w-4 mr-1" />Attendance</Button>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('class-session', { classId: lc.id })}><Play className="h-4 w-4 mr-1" />Start</Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function TeacherSessionScreen({ setScreen }: { setScreen: (s: string, p?: Record<string, any>) => void }) {
  const { toast } = useToast()
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [screenShare, setScreenShare] = useState(false)
  const [recording, setRecording] = useState(true)
  const [activePanel, setActivePanel] = useState<'chat' | 'participants' | 'whiteboard' | null>(null)
  const [chatMsg, setChatMsg] = useState('')
  const [pollQ, setPollQ] = useState('')
  const [showPoll, setShowPoll] = useState(false)
  const [messages, setMessages] = useState([
    { id: '1', user: 'Dr. Vikram Singh', text: 'Welcome everyone! Let\'s begin today\'s session.', time: '5:01 PM' },
    { id: '2', user: 'Aarav Sharma', text: 'Good evening sir! 🙏', time: '5:02 PM' },
    { id: '3', user: 'Priya Patel', text: 'Ready for the class!', time: '5:02 PM' },
    { id: '4', user: 'Rohan Kumar', text: 'Sir, will you cover discriminants?', time: '5:03 PM' },
    { id: '5', user: 'Dr. Vikram Singh', text: 'Yes Rohan, we\'ll cover that after basics.', time: '5:03 PM' },
  ])
  const [elapsed, setElapsed] = useState(1847)
  const [wbColor, setWbColor] = useState('#10b981')
  const wbRef = useRef<HTMLCanvasElement | null>(null)
  const [lobbyCount] = useState(3)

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
    { name: 'Aditya Verma', initials: 'AV', color: 'from-sky-400 to-blue-500', mic: false, cam: false, isTeacher: false, hand: false },
    { name: 'Pooja Mehta', initials: 'PM', color: 'from-orange-400 to-red-500', mic: true, cam: true, isTeacher: false, hand: false },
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
    ctx.beginPath(); ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)
    const move = (ev: MouseEvent) => { ctx.lineTo(ev.clientX - rect.left, ev.clientY - rect.top); ctx.strokeStyle = wbColor; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke() }
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', up)
  }

  const sendMsg = () => {
    if (!chatMsg.trim()) return
    setMessages(prev => [...prev, { id: String(Date.now()), user: 'Dr. Vikram Singh', text: chatMsg, time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }])
    setChatMsg('')
  }

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] gap-0">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5"><div className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" /><span className="text-white text-xs font-medium">LIVE</span></div>
          <span className="text-gray-300 text-sm font-medium">Python Live Coding Session</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-gray-400 text-xs font-mono">{timerStr}</span>
          {recording && <div className="flex items-center gap-1"><CircleDot className="h-3 w-3 text-red-500 animate-pulse" /><span className="text-red-400 text-xs font-medium">REC</span></div>}
          <span className="text-gray-400 text-xs"><Users className="h-3 w-3 inline mr-1" />{participants.length}</span>
          {lobbyCount > 0 && <Button variant="outline" size="sm" className="h-6 text-[10px] bg-yellow-500/20 border-yellow-500/40 text-yellow-300 hover:bg-yellow-500/30" onClick={() => { toast({ title: `${lobbyCount} students admitted from lobby` }) }}><UserPlus className="h-3 w-3 mr-1" />Admit ({lobbyCount})</Button>}
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex min-h-0">
        {/* Video grid */}
        <div className="flex-1 bg-gray-950 p-2 flex flex-col gap-2 min-w-0">
          {/* Teacher video - main */}
          <div className="flex-1 relative rounded-lg overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center min-h-0">
            {screenShare ? (
              <div className="flex flex-col items-center justify-center text-gray-300"><Monitor className="h-12 w-12 mb-2 text-emerald-400" /><p className="text-sm font-medium">Your Screen</p><p className="text-xs text-gray-500">You are sharing your screen</p></div>
            ) : (
              <div className="flex flex-col items-center justify-center">
                <div className={`h-20 w-20 rounded-full bg-gradient-to-br ${teacher.color} flex items-center justify-center text-white text-2xl font-bold`}>{teacher.initials}</div>
                <p className="text-white text-sm mt-2 font-medium">{teacher.name} (You)</p>
                <div className="flex items-center gap-1 mt-1"><div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /><span className="text-emerald-400 text-xs">Speaking...</span></div>
              </div>
            )}
            <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/60 rounded px-2 py-0.5"><Mic className="h-3 w-3 text-emerald-400" /><span className="text-white text-xs">Dr. Vikram Singh (Host)</span></div>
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
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setActivePanel(null)}><XCircle className="h-3 w-3" /></Button>
            </div>
            {activePanel === 'chat' && (
              <>
                <ScrollArea className="flex-1 p-3"><div className="space-y-2">{messages.map(m => (
                  <div key={m.id} className={`text-sm ${m.user === 'Dr. Vikram Singh' ? 'text-right' : ''}`}>
                    <span className={`font-medium text-xs ${m.user === 'Dr. Vikram Singh' ? 'text-emerald-600' : 'text-gray-600'}`}>{m.user}</span>
                    <p className="bg-gray-100 rounded-lg px-2.5 py-1.5 inline-block text-xs max-w-[90%] mt-0.5">{m.text}</p>
                    <span className="text-[9px] text-muted-foreground ml-1">{m.time}</span>
                  </div>
                ))}</div></ScrollArea>
                {!showPoll ? (
                  <div className="p-2 border-t flex gap-1.5"><Input placeholder="Message..." value={chatMsg} onChange={e => setChatMsg(e.target.value)} className="text-xs h-8" onKeyDown={e => e.key === 'Enter' && sendMsg()} /><Button size="icon" className="h-8 w-8 bg-emerald-600 hover:bg-emerald-700 shrink-0" onClick={sendMsg}><Send className="h-3.5 w-3.5" /></Button><Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => setShowPoll(true)} title="Quick Poll"><BarChart2 className="h-3.5 w-3.5" /></Button></div>
                ) : (
                  <div className="p-2 border-t space-y-1.5">
                    <Input placeholder="Poll question..." value={pollQ} onChange={e => setPollQ(e.target.value)} className="text-xs h-8" />
                    <div className="flex gap-1.5"><Button size="sm" className="h-7 text-[10px] bg-emerald-600 hover:bg-emerald-700 flex-1" onClick={() => { toast({ title: 'Poll launched!', description: pollQ }); setShowPoll(false); setPollQ('') }}>Launch Poll</Button><Button variant="ghost" size="sm" className="h-7 text-[10px]" onClick={() => setShowPoll(false)}>Cancel</Button></div>
                  </div>
                )}
              </>
            )}
            {activePanel === 'participants' && (
              <ScrollArea className="flex-1 p-2"><div className="space-y-1">{participants.map((p, i) => (
                <div key={i} className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50">
                  <div className={`h-7 w-7 rounded-full bg-gradient-to-br ${p.color} flex items-center justify-center text-white text-[9px] font-bold`}>{p.initials}</div>
                  <div className="flex-1 min-w-0"><p className="text-xs font-medium truncate">{p.name}{p.isTeacher && <span className="text-emerald-600 ml-1">(Host)</span>}</p></div>
                  <div className="flex items-center gap-1">
                    {!p.isTeacher && <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => toast({ title: `${p.name} muted` })}><MicOff className="h-2.5 w-2.5 text-gray-400" /></Button>}
                    {!p.mic ? <MicOff className="h-3 w-3 text-red-400" /> : <Mic className="h-3 w-3 text-gray-400" />}
                    {!p.cam ? <VideoOff className="h-3 w-3 text-red-400" /> : <Video className="h-3 w-3 text-gray-400" />}
                    {p.hand && <Hand className="h-3 w-3 text-yellow-500" />}
                  </div>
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
        <Button variant="ghost" size="icon" className={`h-9 w-9 rounded-full ${recording ? 'bg-red-500 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`} onClick={() => { setRecording(!recording); toast({ title: recording ? 'Recording stopped' : 'Recording started' }) }}>{recording ? <CircleDot className="h-4 w-4" /> : <CircleStop className="h-4 w-4" />}</Button>
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full bg-gray-700 text-white hover:bg-gray-600" onClick={() => toast({ title: 'All participants muted' })}><MicOff className="h-4 w-4" /></Button>
        <div className="w-px h-6 bg-gray-700 mx-1" />
        <Button variant="destructive" size="sm" className="rounded-full px-4 ml-2" onClick={() => { toast({ title: 'Class ended for all participants' }); setScreen('') }}><PhoneOff className="h-4 w-4 mr-1.5" />End for All</Button>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// ASSESSMENTS TAB
// ═════════════════════════════════════════════════════════════════════════════

function AssessmentsTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const { toast } = useToast()
  const [questions, setQuestions] = useState<{ text: string; type: string; marks: number }[]>([{ text: '', type: 'mcq', marks: 2 }])

  if (screen === 'create') {
    const addQuestion = () => setQuestions([...questions, { text: '', type: 'mcq', marks: 2 }])
    const removeQuestion = (i: number) => setQuestions(questions.filter((_, idx) => idx !== i))
    return (
      <div className="space-y-6">
        <ScreenHeader title="Create Assessment" onBack={() => setScreen('')}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Assessment Created', description: 'Your assessment is now active' }); setScreen('') }}>Create Assessment</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div><Label>Assessment Title</Label><Input placeholder="e.g., Chapter 5 Quiz" /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><Label>Type</Label>
              <Select><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent><SelectItem value="quiz">Quiz</SelectItem><SelectItem value="test">Test</SelectItem><SelectItem value="exam">Exam</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>Course</Label>
              <Select><SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                <SelectContent>{mockCourses.filter(c => c.isPublished).map(c => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Time Limit (minutes)</Label><Input type="number" placeholder="30" /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Passing Marks (%)</Label><Input type="number" placeholder="60" /></div>
          </div>
        </CardContent></Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Questions</h3>
            <Button variant="outline" size="sm" onClick={addQuestion}><Plus className="h-4 w-4 mr-1" />Add Question</Button>
          </div>
          {questions.map((q, i) => (
            <Card key={i}><CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Question {i + 1}</span>
                {questions.length > 1 && <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeQuestion(i)}><Trash2 className="h-3 w-3" /></Button>}
              </div>
              <div><Label>Question Text</Label><Textarea placeholder="Enter your question..." rows={2} /></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div><Label>Type</Label>
                  <Select value={q.type} onValueChange={v => { const nq = [...questions]; nq[i] = { ...nq[i], type: v }; setQuestions(nq) }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="mcq">Multiple Choice</SelectItem><SelectItem value="true-false">True/False</SelectItem><SelectItem value="descriptive">Descriptive</SelectItem></SelectContent>
                  </Select>
                </div>
                <div><Label>Marks</Label><Input type="number" value={q.marks} onChange={e => { const nq = [...questions]; nq[i] = { ...nq[i], marks: parseInt(e.target.value) || 0 }; setQuestions(nq) }} /></div>
              </div>
              {q.type === 'mcq' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {['Option A', 'Option B', 'Option C', 'Option D'].map((opt, oi) => (
                    <Input key={oi} placeholder={opt} />
                  ))}
                </div>
              )}
            </CardContent></Card>
          ))}
        </div>
      </div>
    )
  }

  if (screen === 'submissions') {
    const submissions = [
      { id: 'sub1', student: 'Aarav Sharma', score: 85, submittedAt: 'Mar 10, 2025', status: 'graded' },
      { id: 'sub2', student: 'Priya Patel', score: 92, submittedAt: 'Mar 10, 2025', status: 'graded' },
      { id: 'sub3', student: 'Rohan Kumar', score: null, submittedAt: 'Mar 9, 2025', status: 'pending' },
      { id: 'sub4', student: 'Ananya Singh', score: null, submittedAt: 'Mar 9, 2025', status: 'pending' },
      { id: 'sub5', student: 'Vikram Reddy', score: 68, submittedAt: 'Mar 8, 2025', status: 'graded' },
    ]
    return (
      <div className="space-y-6">
        <ScreenHeader title="Submissions" description="Python OOP Assessment" onBack={() => setScreen('')} />
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Submitted</TableHead><TableHead>Score</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {submissions.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="text-sm font-medium">{s.student}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{s.submittedAt}</TableCell>
                    <TableCell className="text-sm">{s.score ?? '--'}</TableCell>
                    <TableCell><Badge className={s.status === 'graded' ? 'bg-emerald-600' : 'bg-yellow-500'}>{s.status === 'graded' ? 'Graded' : 'Pending'}</Badge></TableCell>
                    <TableCell><Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setScreen('grade')}>{s.status === 'graded' ? 'View' : 'Grade'}</Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (screen === 'grade') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Grade Submission" onBack={() => setScreen('submissions')}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Grade Submitted', description: 'Score has been saved' }); setScreen('submissions') }}>Submit Grade</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <Avatar><AvatarFallback className="bg-emerald-100 text-emerald-700">RK</AvatarFallback></Avatar>
            <div><p className="font-medium">Rohan Kumar</p><p className="text-xs text-muted-foreground">Submitted: Mar 9, 2025 at 3:45 PM</p></div>
          </div>
          <Separator />
          <div>
            <p className="text-sm font-medium mb-2">Q1: What is inheritance in OOP?</p>
            <div className="bg-gray-50 p-4 rounded-lg text-sm">Inheritance is a mechanism where a new class derives properties and methods from an existing class, enabling code reuse and establishing a parent-child relationship.</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Marks Awarded</Label><Input type="number" placeholder="0" /></div>
            <div><Label>Out of</Label><Input type="number" defaultValue="2" disabled /></div>
          </div>
          <div><Label>Feedback</Label><Textarea placeholder="Write feedback for the student..." rows={3} /></div>
          <Separator />
          <div>
            <p className="text-sm font-medium mb-2">Q2: Write a Python class for a BankAccount with deposit and withdraw methods.</p>
            <div className="bg-gray-50 p-4 rounded-lg text-sm font-mono whitespace-pre">{"class BankAccount:\n  def __init__(self, balance=0):\n    self.balance = balance\n  def deposit(self, amount):\n    self.balance += amount\n  def withdraw(self, amount):\n    if amount <= self.balance:\n      self.balance -= amount"}</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Marks Awarded</Label><Input type="number" placeholder="0" /></div>
            <div><Label>Out of</Label><Input type="number" defaultValue="10" disabled /></div>
          </div>
          <div><Label>Feedback</Label><Textarea placeholder="Write feedback for the student..." rows={3} /></div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'question-bank') {
    const allQuestions = mockAssessments.flatMap(a => a.questions)
    return (
      <div className="space-y-6">
        <ScreenHeader title="Question Bank" onBack={() => setScreen('')} />
        <div className="space-y-3">
          {allQuestions.map((q, i) => (
            <Card key={q.id}><CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium">Q{i + 1}: {q.text}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-xs">{q.type === 'mcq' ? 'MCQ' : q.type === 'descriptive' ? 'Descriptive' : q.type}</Badge>
                    <Badge variant="secondary" className="text-xs">{q.marks} marks</Badge>
                  </div>
                  {q.options && (
                    <div className="mt-2 grid grid-cols-2 gap-1">
                      {q.options.map((opt, oi) => (
                        <div key={oi} className={`text-xs p-1.5 rounded ${opt === q.correctAnswer ? 'bg-emerald-50 text-emerald-700 font-medium' : 'bg-gray-50'}`}>{String.fromCharCode(65 + oi)}. {opt}</div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent></Card>
          ))}
        </div>
      </div>
    )
  }

  // Default: assessments list
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Assessments</h2>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('create')}><Plus className="h-4 w-4 mr-2" />Create Assessment</Button>
      </div>
      <div className="grid gap-4">
        {mockAssessments.map(a => (
          <Card key={a.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{a.courseName}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <Badge variant="outline" className="text-xs">{a.type.toUpperCase()}</Badge>
                    <span className="text-xs text-muted-foreground">{a.totalQuestions} questions</span>
                    <span className="text-xs text-muted-foreground">{a.timeLimit} min</span>
                    <span className="text-xs text-muted-foreground">Pass: {a.passingMarks}%</span>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className={a.status === 'active' ? 'bg-emerald-600' : 'bg-yellow-500'}>{a.status === 'active' ? 'Active' : 'Grading'}</Badge>
                  <p className="text-xs text-muted-foreground mt-2">{a.totalSubmissions} submissions</p>
                  <p className="text-xs text-muted-foreground">Avg: {a.averageScore}%</p>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setScreen('submissions')}><ClipboardList className="h-3 w-3 mr-1" />Submissions</Button>
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setScreen('question-bank')}><FileText className="h-3 w-3 mr-1" />Questions</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// STUDENTS TAB
// ═════════════════════════════════════════════════════════════════════════════

function StudentsTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState('')
  const [messageText, setMessageText] = useState('')

  const filtered = mockStudents.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.email.toLowerCase().includes(searchQuery.toLowerCase()))

  if (screen === 'detail') {
    const studentId = useAppStore.getState().screenParams?.studentId
    const student = mockStudents.find(s => s.id === studentId) || mockStudents[0]
    return (
      <div className="space-y-6">
        <ScreenHeader title={student.name} description={student.email} onBack={() => setScreen('')} />
        <Card><CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-xl">{student.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
            <div className="flex-1">
              <h3 className="text-lg font-bold">{student.name}</h3>
              <p className="text-sm text-muted-foreground">{student.email}</p>
              <div className="flex items-center gap-3 mt-2">
                <Badge variant="secondary">{student.enrolledCourses.length} courses</Badge>
                <span className="text-xs text-muted-foreground">Last active: {new Date(student.lastActive).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
            </div>
          </div>
        </CardContent></Card>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">Progress</p><p className="text-2xl font-bold text-emerald-600">{student.progress}%</p><Progress value={student.progress} className="h-2 mt-2" /></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">Attendance</p><p className="text-2xl font-bold text-teal-600">{student.attendance}%</p><Progress value={student.attendance} className="h-2 mt-2" /></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">Avg Grade</p><p className="text-2xl font-bold text-amber-600">{student.grades.length > 0 ? Math.round(student.grades.reduce((s, g) => s + g.grade, 0) / student.grades.length) : 0}%</p></CardContent></Card>
        </div>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Course Grades</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Grade</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {student.grades.map(g => {
                  const course = mockCourses.find(c => c.id === g.courseId)
                  return (
                    <TableRow key={g.courseId}>
                      <TableCell className="text-sm">{course?.title || g.courseId}</TableCell>
                      <TableCell className="text-sm font-medium">{g.grade}%</TableCell>
                      <TableCell><Badge className={g.grade >= 60 ? 'bg-emerald-600' : 'bg-red-500'}>{g.grade >= 60 ? 'Pass' : 'Needs Improvement'}</Badge></TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (screen === 'message') {
    const studentId = useAppStore.getState().screenParams?.studentId
    const student = mockStudents.find(s => s.id === studentId) || mockStudents[0]
    return (
      <div className="space-y-6">
        <ScreenHeader title={`Message ${student.name}`} onBack={() => setScreen('')} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <Avatar><AvatarFallback className="bg-emerald-100 text-emerald-700">{student.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
            <div><p className="font-medium">{student.name}</p><p className="text-xs text-muted-foreground">{student.email}</p></div>
          </div>
          <Separator />
          <div><Label>Message</Label><Textarea placeholder="Type your message..." rows={5} value={messageText} onChange={e => setMessageText(e.target.value)} /></div>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Message Sent', description: `Message sent to ${student.name}` }); setMessageText(''); setScreen('') }}><Send className="h-4 w-4 mr-2" />Send Message</Button>
        </CardContent></Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Students</h2>
        <span className="text-sm text-muted-foreground">{mockStudents.length} total students</span>
      </div>
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search students..." className="pl-9" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Courses</TableHead><TableHead>Progress</TableHead><TableHead>Attendance</TableHead><TableHead>Last Active</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {filtered.map(s => (
                <TableRow key={s.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-7 w-7"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">{s.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                      <div><p className="text-sm font-medium">{s.name}</p><p className="text-xs text-muted-foreground">{s.email}</p></div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{s.enrolledCourses.length}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2"><Progress value={s.progress} className="h-1.5 w-16" /><span className="text-xs">{s.progress}%</span></div>
                  </TableCell>
                  <TableCell><Badge variant={s.attendance >= 80 ? 'default' : 'secondary'} className={s.attendance >= 80 ? 'bg-emerald-600' : ''}>{s.attendance}%</Badge></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{new Date(s.lastActive).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setScreen('detail', { studentId: s.id })}><Eye className="h-3 w-3 mr-1" />View</Button>
                      <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setScreen('message', { studentId: s.id })}><Send className="h-3 w-3" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// WALLET TAB
// ═════════════════════════════════════════════════════════════════════════════

function WalletTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const { toast } = useToast()
  const totalEarnings = monthlyEarningsData.reduce((s, m) => s + m.earnings, 0)
  const availableBalance = 28900
  const pendingAmount = 8997

  if (screen === 'request-payout') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Request Payout" onBack={() => setScreen('')}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Payout Requested', description: '₹28,900 will be transferred in 2-3 business days' }); setScreen('') }}>Request Payout</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="text-center mb-4">
            <p className="text-sm text-muted-foreground">Available Balance</p>
            <p className="text-3xl font-bold text-emerald-600">₹{availableBalance.toLocaleString('en-IN')}</p>
          </div>
          <div><Label>Amount to Withdraw (₹)</Label><Input type="number" defaultValue={availableBalance} /></div>
          <div><Label>Bank Account</Label>
            <Select defaultValue="hdfc"><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="hdfc">HDFC Bank ****4523</SelectItem></SelectContent>
            </Select>
          </div>
          <Alert><AlertCircle className="h-4 w-4" /><AlertDescription>Payouts are processed within 2-3 business days. A 2% processing fee applies.</AlertDescription></Alert>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'payout-history') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Payout History" onBack={() => setScreen('')} />
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Description</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {mockTransactions.map(tx => (
                  <TableRow key={tx.id}>
                    <TableCell className="text-sm">{new Date(tx.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</TableCell>
                    <TableCell className="text-sm">{tx.description}</TableCell>
                    <TableCell className={`text-sm font-medium ${tx.amount > 0 ? 'text-emerald-600' : 'text-red-500'}`}>{tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString('en-IN')}</TableCell>
                    <TableCell><Badge variant="secondary" className="text-xs">{tx.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Wallet</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Available Balance</p>
            <p className="text-2xl font-bold text-emerald-600">₹{availableBalance.toLocaleString('en-IN')}</p>
            <Button size="sm" className="mt-3 bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('request-payout')}><DollarSign className="h-4 w-4 mr-1" />Withdraw</Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-yellow-600">₹{pendingAmount.toLocaleString('en-IN')}</p>
            <p className="text-xs text-muted-foreground mt-2">Will be available in 7 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Earned</p>
            <p className="text-2xl font-bold">₹{totalEarnings.toLocaleString('en-IN')}</p>
            <p className="text-xs text-muted-foreground mt-2">Lifetime earnings</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Monthly Earnings</CardTitle></CardHeader>
        <CardContent>
          <CSSBarChart data={monthlyEarningsData.map(m => ({ label: m.month, value: m.earnings }))} height={240} />
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setScreen('payout-history')}><CreditCard className="h-4 w-4 mr-2" />Payout History</Button>
        <Button variant="outline" onClick={() => setScreen('request-payout')}><DollarSign className="h-4 w-4 mr-2" />Request Payout</Button>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Recent Transactions</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {mockTransactions.slice(0, 5).map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${tx.amount > 0 ? 'bg-emerald-100' : 'bg-red-100'}`}>
                    {tx.amount > 0 ? <ArrowUp className="h-4 w-4 text-emerald-600" /> : <ArrowDown className="h-4 w-4 text-red-500" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{tx.description}</p>
                    <p className="text-xs text-muted-foreground">{new Date(tx.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                  </div>
                </div>
                <span className={`text-sm font-semibold ${tx.amount > 0 ? 'text-emerald-600' : 'text-red-500'}`}>{tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// ANALYTICS TAB
// ═════════════════════════════════════════════════════════════════════════════

function AnalyticsTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const goBack = () => setScreen('')

  if (screen === 'course-performance') {
    const coursePerf = mockCourses.filter(c => c.isPublished).map(c => ({ name: c.title.length > 25 ? c.title.slice(0, 25) + '...' : c.title, enrolled: c.totalEnrolled, rating: c.rating, revenue: c.totalEnrolled * c.price * 0.8 }))
    const maxEnrolled = Math.max(...coursePerf.map(c => c.enrolled))
    return (
      <div className="space-y-6">
        <ScreenHeader title="Course Performance" onBack={goBack} />
        <div className="space-y-4">
          {coursePerf.map(c => (
            <Card key={c.name}><CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">{c.name}</p>
                <div className="flex items-center gap-3">
                  <span className="text-xs flex items-center gap-1"><Star className="h-3 w-3 text-amber-500 fill-amber-500" />{c.rating}</span>
                  <span className="text-xs text-emerald-600 font-semibold">₹{c.revenue.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground w-20">{c.enrolled} students</span>
                <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${(c.enrolled / maxEnrolled) * 100}%` }} />
                </div>
              </div>
            </CardContent></Card>
          ))}
        </div>
      </div>
    )
  }

  if (screen === 'student-analytics') {
    const avgProgress = Math.round(mockStudents.reduce((s, st) => s + st.progress, 0) / mockStudents.length)
    const avgAttendance = Math.round(mockStudents.reduce((s, st) => s + st.attendance, 0) / mockStudents.length)
    const avgGrade = Math.round(mockStudents.reduce((s, st) => s + st.grades.reduce((gs, g) => gs + g.grade, 0) / st.grades.length, 0) / mockStudents.length)
    const atRisk = mockStudents.filter(s => s.progress < 50).length
    return (
      <div className="space-y-6">
        <ScreenHeader title="Student Analytics" onBack={goBack} />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard title="Avg Progress" value={`${avgProgress}%`} icon={Target} />
          <StatCard title="Avg Attendance" value={`${avgAttendance}%`} icon={Users} />
          <StatCard title="Avg Grade" value={`${avgGrade}%`} icon={Star} />
          <StatCard title="At Risk" value={atRisk.toString()} icon={AlertTriangle} change="Needs attention" changeType="down" />
        </div>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Student Progress Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { label: '90-100% (Excellent)', count: mockStudents.filter(s => s.progress >= 90).length, color: 'bg-emerald-500' },
                { label: '70-89% (Good)', count: mockStudents.filter(s => s.progress >= 70 && s.progress < 90).length, color: 'bg-teal-500' },
                { label: '50-69% (Average)', count: mockStudents.filter(s => s.progress >= 50 && s.progress < 70).length, color: 'bg-amber-500' },
                { label: 'Below 50% (At Risk)', count: mockStudents.filter(s => s.progress < 50).length, color: 'bg-red-500' },
              ].map(d => (
                <div key={d.label} className="flex items-center gap-3">
                  <span className="text-xs w-36 shrink-0">{d.label}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
                    <div className={`${d.color} h-full rounded-full transition-all`} style={{ width: `${(d.count / mockStudents.length) * 100}%` }} />
                  </div>
                  <span className="text-xs font-semibold w-8 text-right">{d.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (screen === 'ratings') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Rating Breakdown" onBack={goBack} />
        <Card><CardContent className="p-6">
          <div className="flex items-center gap-6 mb-6">
            <div className="text-center">
              <p className="text-4xl font-bold text-emerald-600">4.7</p>
              <div className="flex items-center gap-0.5 mt-1 justify-center">
                {[1, 2, 3, 4, 5].map(s => <Star key={s} className={`h-4 w-4 ${s <= 5 ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">472 total reviews</p>
            </div>
          </div>
          <div className="space-y-3">
            {ratingBreakdown.map(r => (
              <div key={r.stars} className="flex items-center gap-3">
                <span className="text-sm font-medium w-6">{r.stars}</span>
                <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: `${r.percentage}%` }} />
                </div>
                <span className="text-xs font-semibold w-12 text-right">{r.count} ({r.percentage}%)</span>
              </div>
            ))}
          </div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'enrollment-trends') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Enrollment Trends" onBack={goBack} />
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Monthly Enrollments</CardTitle></CardHeader>
          <CardContent>
            <CSSBarChart data={enrollmentTrend.map(e => ({ label: e.month, value: e.count }))} height={280} valuePrefix="" valueSuffix=" students" />
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">This Month</p><p className="text-2xl font-bold text-emerald-600">112</p><p className="text-xs text-emerald-600 flex items-center justify-center gap-1 mt-1"><TrendingUp className="h-3 w-3" />+47% vs last month</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">Total Enrolled</p><p className="text-2xl font-bold">1,048</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">Avg Monthly</p><p className="text-2xl font-bold">73</p></CardContent></Card>
        </div>
      </div>
    )
  }

  // Default: analytics dashboard
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Analytics</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Avg Rating" value="4.7" icon={Star} change="+0.2 this month" changeType="up" />
        <StatCard title="Total Students" value={mockStudents.length.toString()} icon={Users} change="+8 this week" changeType="up" />
        <StatCard title="Total Earnings" value={`₹${monthlyEarningsData.reduce((s, m) => s + m.earnings, 0).toLocaleString('en-IN')}`} icon={DollarSign} />
        <StatCard title="Completion Rate" value="68%" icon={Target} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={() => setScreen('ratings')}><Star className="h-4 w-4 mr-2" />Ratings</Button>
        <Button variant="outline" onClick={() => setScreen('course-performance')}><BookOpen className="h-4 w-4 mr-2" />Course Performance</Button>
        <Button variant="outline" onClick={() => setScreen('student-analytics')}><Users className="h-4 w-4 mr-2" />Student Analytics</Button>
        <Button variant="outline" onClick={() => setScreen('enrollment-trends')}><TrendingUp className="h-4 w-4 mr-2" />Enrollment Trends</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Earnings Trend</CardTitle></CardHeader>
          <CardContent>
            <CSSBarChart data={monthlyEarningsData.map(m => ({ label: m.month, value: m.earnings }))} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Rating Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {ratingBreakdown.map(r => (
                <div key={r.stars} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-8">{r.stars}★</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
                    <div className="bg-teal-500 h-full rounded-full transition-all" style={{ width: `${r.percentage}%` }} />
                  </div>
                  <span className="text-xs font-semibold w-8 text-right">{r.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// PROFILE TAB
// ═════════════════════════════════════════════════════════════════════════════

function ProfileTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const { toast } = useToast()
  const goBack = () => setScreen('')

  if (screen === 'edit') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Edit Profile" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Profile Updated', description: 'Your changes have been saved' }); goBack() }}>Save Changes</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="flex flex-col items-center mb-4">
            <Avatar className="h-20 w-20 mb-3"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-2xl">VS</AvatarFallback></Avatar>
            <Button variant="outline" size="sm"><Camera className="h-4 w-4 mr-2" />Change Photo</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>First Name</Label><Input defaultValue="Vikram" /></div>
            <div><Label>Last Name</Label><Input defaultValue="Singh" /></div>
            <div><Label>Email</Label><Input type="email" defaultValue="vikram.singh@teachus.com" /></div>
            <div><Label>Phone</Label><Input defaultValue="+91 98765 43210" /></div>
            <div><Label>City</Label><Input defaultValue="New Delhi" /></div>
            <div><Label>State</Label><Input defaultValue="Delhi" /></div>
            <div className="md:col-span-2"><Label>Bio</Label><Textarea defaultValue="Ph.D. in Computer Science from IIT Delhi. 12+ years of teaching experience in programming and data science. Passionate about making quality education accessible to every student in India." rows={4} /></div>
          </div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'verification') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Verification Status" onBack={goBack} />
        <Card className="border-emerald-200"><CardContent className="p-6 text-center">
          <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3"><Shield className="h-8 w-8 text-emerald-600" /></div>
          <h3 className="text-lg font-bold">Verified Teacher</h3>
          <p className="text-sm text-muted-foreground mt-1">Your identity has been verified</p>
          <div className="flex justify-center gap-2 mt-4">
            <Badge className="bg-emerald-600"><Shield className="h-3 w-3 mr-1" />Identity Verified</Badge>
            <Badge className="bg-teal-600"><Award className="h-3 w-3 mr-1" />Certified</Badge>
          </div>
        </CardContent></Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Document Status</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {verificationDocs.map(doc => (
              <div key={doc.type} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-medium">{doc.type}</p>
                  {doc.docNumber && <p className="text-xs text-muted-foreground">{doc.docNumber}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-muted-foreground">Uploaded: {new Date(doc.uploadedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                  <Badge className={doc.status === 'verified' ? 'bg-emerald-600' : 'bg-yellow-500'}>{doc.status === 'verified' ? 'Verified' : 'Pending'}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (screen === 'documents') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="My Documents" onBack={goBack} />
        {verificationDocs.map((doc, i) => (
          <Card key={i}><CardContent className="p-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center"><File className="h-5 w-5 text-emerald-600" /></div>
            <div className="flex-1">
              <p className="font-medium text-sm">{doc.type}</p>
              <p className="text-xs text-muted-foreground">Uploaded: {new Date(doc.uploadedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>
            <Badge className={doc.status === 'verified' ? 'bg-emerald-600' : 'bg-yellow-500'}>{doc.status === 'verified' ? 'Verified' : 'Pending'}</Badge>
            <Button variant="outline" size="sm" className="h-7 text-xs"><Upload className="h-3 w-3 mr-1" />Re-upload</Button>
          </CardContent></Card>
        ))}
        <Card className="border-dashed"><CardContent className="p-6 text-center">
          <Upload className="h-8 w-8 mx-auto text-emerald-500 mb-2" />
          <p className="text-sm font-medium">Upload New Document</p>
          <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG max 10MB</p>
          <Button variant="outline" size="sm" className="mt-3">Choose File</Button>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'settings') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Settings" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Settings Saved', description: 'Your preferences have been updated' }); goBack() }}>Save Settings</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Notification Preferences</h3>
            {[
              { label: 'Push Notifications', desc: 'Master toggle for all push notifications', defaultChecked: true, isMaster: true },
              { label: 'Academic Updates', desc: 'Assignments, grades, results', color: 'bg-emerald-500', defaultChecked: true },
              { label: 'Payment Alerts', desc: 'Fee reminders, payment confirmations', color: 'bg-amber-500', defaultChecked: true },
              { label: 'Class Reminders', desc: 'Live class starting, schedule changes', color: 'bg-cyan-500', defaultChecked: true },
              { label: 'Social', desc: 'Messages, follows, mentions', color: 'bg-purple-500', defaultChecked: true },
              { label: 'System', desc: 'Maintenance, updates, security', color: 'bg-gray-400', defaultChecked: true },
              { label: 'Email Notifications', desc: 'Receive updates via email', defaultChecked: true },
              { label: 'SMS Alerts', desc: 'Important alerts via SMS', defaultChecked: true },
            ].map((pref, i) => (
              <div key={i} className={`flex items-center justify-between py-2 ${!pref.isMaster && i < 6 ? 'pl-4' : ''}`}>
                <div className="flex items-center gap-2">
                  {pref.color && <div className={`h-2 w-2 rounded-full ${pref.color}`} />}
                  <div>
                    <Label className={`text-sm ${pref.isMaster ? 'font-medium' : ''}`}>{pref.label}</Label>
                    {pref.desc && <p className="text-xs text-muted-foreground">{pref.desc}</p>}
                  </div>
                </div>
                <Switch defaultChecked={pref.defaultChecked} />
              </div>
            ))}
          </div>
          <Separator />
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Change Password</h3>
            <div><Label>Current Password</Label><Input type="password" /></div>
            <div><Label>New Password</Label><Input type="password" /></div>
            <div><Label>Confirm Password</Label><Input type="password" /></div>
          </div>
          <Separator />
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Language</h3>
            <Select defaultValue="en"><SelectTrigger className="max-w-xs"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="hi">Hindi</SelectItem><SelectItem value="ta">Tamil</SelectItem></SelectContent>
            </Select>
          </div>
        </CardContent></Card>
      </div>
    )
  }

  // Default: profile view
  return (
    <div className="space-y-6">
      <Card><CardContent className="p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <Avatar className="h-24 w-24"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-3xl">VS</AvatarFallback></Avatar>
          <div className="text-center sm:text-left flex-1">
            <h2 className="text-xl font-bold">Dr. Vikram Singh</h2>
            <p className="text-sm text-muted-foreground">vikram.singh@teachus.com</p>
            <p className="text-xs text-muted-foreground mt-1">New Delhi, India</p>
            <div className="flex flex-wrap gap-2 mt-2 justify-center sm:justify-start">
              <Badge className="bg-emerald-600"><Shield className="h-3 w-3 mr-1" />Verified</Badge>
              <Badge className="bg-teal-600"><Award className="h-3 w-3 mr-1" />Certified</Badge>
              <Badge variant="secondary"><Globe className="h-3 w-3 mr-1" />India</Badge>
            </div>
          </div>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('edit')}><Edit className="h-4 w-4 mr-2" />Edit Profile</Button>
        </div>
      </CardContent></Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Courses" value="5" icon={BookOpen} />
        <StatCard title="Students" value={mockStudents.length.toString()} icon={Users} />
        <StatCard title="Rating" value="4.7" icon={Star} />
        <StatCard title="Earnings" value={`₹${monthlyEarningsData.reduce((s, m) => s + m.earnings, 0).toLocaleString('en-IN')}`} icon={DollarSign} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Button variant="outline" onClick={() => setScreen('documents')}><File className="h-4 w-4 mr-2" />Documents</Button>
        <Button variant="outline" onClick={() => setScreen('verification')}><Shield className="h-4 w-4 mr-2" />Verification</Button>
        <Button variant="outline" onClick={() => setScreen('settings')}><Settings className="h-4 w-4 mr-2" />Settings</Button>
        <Button variant="outline" onClick={() => setScreen('edit')}><Edit className="h-4 w-4 mr-2" />Edit Profile</Button>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// MAIN TEACHER PORTAL COMPONENT
// ═════════════════════════════════════════════════════════════════════════════

export function TeacherPortal() {
  const { currentTab, currentScreen, setCurrentTab, setCurrentScreen, currentUser } = useAppStore()

  const verificationStatus = currentUser?.teacherProfile?.verificationStatus || 'pending'
  const isVerified = verificationStatus === 'verified'

  const setScreen = useCallback((screen: string, params?: Record<string, any>) => {
    setCurrentScreen(screen, params)
  }, [setCurrentScreen])

  const handleTabChange = useCallback((tab: string) => {
    setCurrentTab(tab)
  }, [setCurrentTab])

  // Show onboarding if not verified
  const effectiveTab = !isVerified && currentTab !== 'onboarding' && currentTab !== 'dashboard' && currentTab !== 'profile'
    ? 'onboarding'
    : currentTab

  const renderTab = () => {
    switch (effectiveTab) {
      case 'onboarding':
        return <OnboardingPlaceholder />
      case 'dashboard':
        return <DashboardTab screen={currentScreen} setScreen={setScreen} />
      case 'courses':
        return <CoursesTab screen={currentScreen} setScreen={setScreen} />
      case 'curriculum':
        return <CurriculumTab screen={currentScreen} setScreen={setScreen} />
      case 'live-classes':
        return <LiveClassesTab screen={currentScreen} setScreen={setScreen} />
      case 'assessments':
        return <AssessmentsTab screen={currentScreen} setScreen={setScreen} />
      case 'students':
        return <StudentsTab screen={currentScreen} setScreen={setScreen} />
      case 'wallet':
        return <WalletTab screen={currentScreen} setScreen={setScreen} />
      case 'analytics':
        return <AnalyticsTab screen={currentScreen} setScreen={setScreen} />
      case 'profile':
        return <ProfileTab screen={currentScreen} setScreen={setScreen} />
      default:
        return <DashboardTab screen={currentScreen} setScreen={setScreen} />
    }
  }

  return (
    <div>
      {currentScreen && (
        <div className="flex items-center gap-1 mb-4 text-sm text-muted-foreground">
          <button onClick={() => setCurrentScreen('')} className="hover:text-foreground transition-colors">
            {effectiveTab.charAt(0).toUpperCase() + effectiveTab.slice(1).replace(/-/g, ' ')}
          </button>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">{currentScreen.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
        </div>
      )}

      {renderTab()}

      {!isVerified && effectiveTab !== 'onboarding' && (
        <div className="fixed bottom-4 right-4 z-50">
          <Alert className="border-yellow-300 bg-yellow-50 shadow-lg max-w-sm">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              <p className="font-medium text-sm">Complete your onboarding</p>
              <p className="text-xs mt-1">Some features are locked until verification is complete.</p>
              <Button size="sm" className="mt-2 bg-emerald-600 hover:bg-emerald-700 h-7 text-xs" onClick={() => handleTabChange('onboarding')}>Continue Onboarding</Button>
            </AlertDescription>
          </Alert>
        </div>
      )}
    </div>
  )
}

// Placeholder for onboarding (not a main tab per task requirements)
function OnboardingPlaceholder() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Teacher Onboarding</h2>
      <Card><CardContent className="p-6 text-center">
        <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4"><Shield className="h-8 w-8 text-emerald-600" /></div>
        <h3 className="text-lg font-bold">Complete Your Verification</h3>
        <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">Complete all verification steps to unlock full teaching features on TeachUs Connect.</p>
        <Progress value={65} className="h-2 mt-4 max-w-xs mx-auto" />
        <p className="text-xs text-muted-foreground mt-2">3 of 4 steps completed</p>
      </CardContent></Card>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {verificationDocs.map(doc => (
          <Card key={doc.type} className={doc.status === 'verified' ? 'border-emerald-200' : 'border-yellow-200'}>
            <CardContent className="p-4 flex items-center gap-3">
              {doc.status === 'verified' ? <CheckCircle className="h-5 w-5 text-emerald-600" /> : <Clock className="h-5 w-5 text-yellow-500" />}
              <div className="flex-1">
                <p className="text-sm font-medium">{doc.type}</p>
                <p className="text-xs text-muted-foreground">{doc.status === 'verified' ? 'Verified' : 'Pending verification'}</p>
              </div>
              <Badge className={doc.status === 'verified' ? 'bg-emerald-600' : 'bg-yellow-500'}>{doc.status === 'verified' ? 'Done' : 'Pending'}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
