'use client'

import { useState, useCallback, useMemo } from 'react'
import { useAppStore } from '@/store/useAppStore'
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
import { Skeleton } from '@/components/ui/skeleton'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Plus, Edit, Trash2, Video, BookOpen, Users, Wallet, Star,
  TrendingUp, DollarSign, Clock, BarChart3, Upload, ChevronDown,
  ChevronUp, ChevronLeft, ChevronRight, Loader2, CheckCircle,
  AlertCircle, Shield, FileText, XCircle, AlertTriangle,
  CreditCard, Layers, Camera, Mic, MicOff, VideoOff, Monitor,
  MessageSquare, Eye, Lock, Unlock, Play, Pause, Square,
  GripVertical, ArrowUp, ArrowDown, Award, Bell, Settings,
  MapPin, Globe, Phone, Mail, Calendar, GraduationCap,
  Building, Hash, Send, Download, Filter, Search, MoreVertical,
  ExternalLink, RefreshCw, Copy, Check, ImageIcon, File, Headphones,
  ClipboardList, PenTool, Zap, Target, Heart, ThumbsUp,
  ThumbsDown, CircleDot, LayoutGrid, List, Info, Crown, User
} from 'lucide-react'
// recharts removed - using lightweight CSS-based visualizations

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
  type?: string
  createdAt: string
  updatedAt: string
}

interface ModuleItem {
  id: string
  name: string
  description: string
  order: number
  lessons: LessonItem[]
}

interface LessonItem {
  id: string
  title: string
  type: string
  contentUrl: string
  duration: number
  isFree: boolean
  isPublished: boolean
  order: number
}

interface StudentItem {
  id: string
  name: string
  email: string
  avatar?: string
  enrolledCourses: number
  progress: number
  attendance: number
  lastActive: string
}

interface AssessmentItem {
  id: string
  title: string
  type: string
  courseId: string
  courseName: string
  totalQuestions: number
  timeLimit: number
  passingMarks: number
  totalSubmissions: number
  averageScore: number
  status: string
  createdAt: string
}

interface LiveClassItem {
  id: string
  title: string
  courseId: string
  courseName: string
  startTime: string
  endTime?: string
  duration?: number
  status: string
  studentCount: number
  recordingUrl?: string
  attendanceCount?: number
}

interface TransactionItem {
  id: string
  type: string
  amount: number
  currency: string
  status: string
  description: string
  createdAt: string
}

interface NotificationItem {
  id: string
  title: string
  message: string
  type: string
  isRead: boolean
  createdAt: string
}

// ─── Constants & Mock Data ───────────────────────────────────────────────────

// CHART_COLORS removed - was only used by recharts

const generateMonthlyEarnings = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return months.map((m) => ({ month: m, earnings: Math.floor(Math.random() * 30000) + 5000 }))
}

const generateRatingData = () => {
  return [5, 4, 3, 2, 1].map(r => ({ rating: `${r}★`, count: r === 5 ? 45 : r === 4 ? 28 : r === 3 ? 12 : r === 2 ? 5 : 2 }))
}

const mockCourses: TeacherCourse[] = [
  { id: 'c1', title: 'Quran Tajweed Masterclass', description: 'Learn proper Quran recitation', category: 'Islamic Studies', level: 'intermediate', language: 'English', price: 49.99, currency: 'USD', isFree: false, isPublished: true, isFeatured: true, teacherId: 't1', totalLessons: 24, totalDuration: 1440, totalEnrolled: 156, rating: 4.8, totalReviews: 89, type: 'Live', createdAt: '2025-01-15', updatedAt: '2025-03-01' },
  { id: 'c2', title: 'Arabic Language Fundamentals', description: 'Build Arabic language skills', category: 'Languages', level: 'beginner', language: 'English', price: 29.99, currency: 'USD', isFree: false, isPublished: true, isFeatured: false, teacherId: 't1', totalLessons: 36, totalDuration: 2160, totalEnrolled: 234, rating: 4.6, totalReviews: 112, type: 'Recorded', createdAt: '2024-11-20', updatedAt: '2025-02-15' },
  { id: 'c3', title: 'Islamic Finance Principles', description: 'Understanding Islamic banking', category: 'Islamic Studies', level: 'advanced', language: 'English', price: 79.99, currency: 'USD', isFree: false, isPublished: false, isFeatured: false, teacherId: 't1', totalLessons: 18, totalDuration: 1080, totalEnrolled: 0, rating: 0, totalReviews: 0, type: 'Hybrid', createdAt: '2025-03-01', updatedAt: '2025-03-01' },
  { id: 'c4', title: 'Seerah: Life of the Prophet ﷺ', description: 'Comprehensive seerah study', category: 'Islamic Studies', level: 'beginner', language: 'English', price: 0, currency: 'USD', isFree: true, isPublished: true, isFeatured: false, teacherId: 't1', totalLessons: 30, totalDuration: 1800, totalEnrolled: 412, rating: 4.9, totalReviews: 201, type: 'Monthly Tuition', createdAt: '2024-09-10', updatedAt: '2025-02-28' },
]

const mockModules: ModuleItem[] = [
  { id: 'm1', name: 'Introduction to Tajweed', description: 'Basic rules and principles', order: 1, lessons: [
    { id: 'l1', title: 'What is Tajweed?', type: 'video', contentUrl: '', duration: 15, isFree: true, isPublished: true, order: 1 },
    { id: 'l2', title: 'Arabic Alphabet Review', type: 'video', contentUrl: '', duration: 20, isFree: true, isPublished: true, order: 2 },
    { id: 'l3', title: 'Noon Sakinah Rules', type: 'video', contentUrl: '', duration: 25, isFree: false, isPublished: true, order: 3 },
  ]},
  { id: 'm2', name: 'Advanced Tajweed Rules', description: 'Deep dive into rules', order: 2, lessons: [
    { id: 'l4', title: 'Madd Rules', type: 'video', contentUrl: '', duration: 30, isFree: false, isPublished: true, order: 1 },
    { id: 'l5', title: 'Practice Worksheet', type: 'pdf', contentUrl: '', duration: 10, isFree: false, isPublished: true, order: 2 },
    { id: 'l6', title: 'Waqf and Ibtida', type: 'audio', contentUrl: '', duration: 20, isFree: false, isPublished: false, order: 3 },
  ]},
]

const mockStudents: StudentItem[] = [
  { id: 's1', name: 'Ahmed Khan', email: 'ahmed@example.com', avatar: '', enrolledCourses: 3, progress: 78, attendance: 92, lastActive: '2025-03-10' },
  { id: 's2', name: 'Fatima Ali', email: 'fatima@example.com', avatar: '', enrolledCourses: 2, progress: 95, attendance: 98, lastActive: '2025-03-11' },
  { id: 's3', name: 'Omar Hassan', email: 'omar@example.com', avatar: '', enrolledCourses: 1, progress: 45, attendance: 75, lastActive: '2025-03-08' },
  { id: 's4', name: 'Aisha Rahman', email: 'aisha@example.com', avatar: '', enrolledCourses: 4, progress: 88, attendance: 95, lastActive: '2025-03-11' },
  { id: 's5', name: 'Yusuf Malik', email: 'yusuf@example.com', avatar: '', enrolledCourses: 2, progress: 62, attendance: 83, lastActive: '2025-03-09' },
]

const mockAssessments: AssessmentItem[] = [
  { id: 'a1', title: 'Tajweed Quiz 1', type: 'MCQ', courseId: 'c1', courseName: 'Quran Tajweed Masterclass', totalQuestions: 10, timeLimit: 15, passingMarks: 70, totalSubmissions: 45, averageScore: 82, status: 'active', createdAt: '2025-02-20' },
  { id: 'a2', title: 'Arabic Grammar Test', type: 'Subjective', courseId: 'c2', courseName: 'Arabic Language Fundamentals', totalQuestions: 5, timeLimit: 30, passingMarks: 60, totalSubmissions: 38, averageScore: 74, status: 'active', createdAt: '2025-03-01' },
  { id: 'a3', title: 'Final Project', type: 'Assignment', courseId: 'c1', courseName: 'Quran Tajweed Masterclass', totalQuestions: 1, timeLimit: 0, passingMarks: 50, totalSubmissions: 28, averageScore: 68, status: 'grading', createdAt: '2025-03-05' },
]

const mockLiveClasses: LiveClassItem[] = [
  { id: 'lc1', title: 'Live Tajweed Session', courseId: 'c1', courseName: 'Quran Tajweed Masterclass', startTime: '2025-03-15T10:00:00Z', status: 'scheduled', studentCount: 24 },
  { id: 'lc2', title: 'Arabic Conversation Practice', courseId: 'c2', courseName: 'Arabic Language Fundamentals', startTime: '2025-03-14T14:00:00Z', status: 'live', studentCount: 18 },
  { id: 'lc3', title: 'Seerah Discussion', courseId: 'c4', courseName: 'Seerah: Life of the Prophet ﷺ', startTime: '2025-03-13T09:00:00Z', endTime: '2025-03-13T10:30:00Z', duration: 90, status: 'ended', studentCount: 35, recordingUrl: '#', attendanceCount: 30 },
]

const mockTransactions: TransactionItem[] = [
  { id: 'tx1', type: 'earning', amount: 450.00, currency: 'USD', status: 'released', description: 'Course enrollment - Quran Tajweed', createdAt: '2025-03-10' },
  { id: 'tx2', type: 'earning', amount: 280.50, currency: 'USD', status: 'pending', description: 'Course enrollment - Arabic Language', createdAt: '2025-03-08' },
  { id: 'tx3', type: 'withdrawal', amount: 500.00, currency: 'USD', status: 'completed', description: 'Bank withdrawal', createdAt: '2025-03-05' },
  { id: 'tx4', type: 'earning', amount: 180.00, currency: 'USD', status: 'released', description: 'Course enrollment - Seerah', createdAt: '2025-03-01' },
  { id: 'tx5', type: 'commission', amount: -90.00, currency: 'USD', status: 'deducted', description: 'Platform commission (20%)', createdAt: '2025-03-01' },
]

const mockNotifications: NotificationItem[] = [
  { id: 'n1', title: 'New Student Enrolled', message: 'Ahmed Khan enrolled in Quran Tajweed Masterclass', type: 'enrollment', isRead: false, createdAt: '2025-03-11T10:30:00Z' },
  { id: 'n2', title: 'Assessment Submitted', message: 'Fatima Ali submitted Arabic Grammar Test', type: 'assessment', isRead: false, createdAt: '2025-03-11T09:15:00Z' },
  { id: 'n3', title: 'Payout Processed', message: 'Your withdrawal of $500 has been processed', type: 'payment', isRead: true, createdAt: '2025-03-10T16:00:00Z' },
  { id: 'n4', title: 'New Review', message: 'You received a 5-star review on Quran Tajweed', type: 'review', isRead: true, createdAt: '2025-03-09T12:00:00Z' },
]

const onboardingSteps = [
  { id: 'basic-details', label: 'Basic Details', icon: User },
  { id: 'address', label: 'Address', icon: MapPin },
  { id: 'profile-photo', label: 'Profile Photo', icon: Camera },
  { id: 'about-me', label: 'About Me', icon: FileText },
  { id: 'identity-select', label: 'Identity Type', icon: Shield },
  { id: 'identity-upload', label: 'Identity Upload', icon: Upload },
  { id: 'identity-status', label: 'Identity Status', icon: CheckCircle },
  { id: 'qualification', label: 'Qualifications', icon: GraduationCap },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'registration-fee', label: 'Registration Fee', icon: CreditCard },
  { id: 'payout-setup', label: 'Payout Setup', icon: Wallet },
  { id: 'agreement', label: 'Agreement', icon: FileText },
  { id: 'review-status', label: 'Review Status', icon: Eye },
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

function EmptyState({ icon: Icon, title, description, action }: {
  icon: React.ElementType; title: string; description: string; action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 text-emerald-600" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{title}</h3>
      {children}
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// ONBOARDING TAB
// ═════════════════════════════════════════════════════════════════════════════

function OnboardingTab({ screen, setScreen }: { screen: string; setScreen: (s: string) => void }) {
  const [completedSteps, setCompletedSteps] = useState<string[]>(['basic-details', 'address'])
  const [currentDocType, setCurrentDocType] = useState('')
  const [agreedTerms, setAgreedTerms] = useState(false)
  const [agreedConduct, setAgreedConduct] = useState(false)

  const toggleComplete = (step: string) => {
    setCompletedSteps(prev =>
      prev.includes(step) ? prev.filter(s => s !== step) : [...prev, step]
    )
  }

  // Default: progress overview
  if (!screen) {
    const progress = Math.round((completedSteps.length / onboardingSteps.length) * 100)
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold">Teacher Onboarding</h2>
          <p className="text-sm text-muted-foreground">Complete all steps to start teaching on TeachUs Connect</p>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm font-bold text-emerald-600">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">{completedSteps.length} of {onboardingSteps.length} steps completed</p>
          </CardContent>
        </Card>
        <div className="grid gap-3">
          {onboardingSteps.map((step, idx) => {
            const isCompleted = completedSteps.includes(step.id)
            const StepIcon = step.icon
            return (
              <Card key={step.id} className={`cursor-pointer transition-all hover:shadow-md ${isCompleted ? 'border-emerald-200 bg-emerald-50/30' : ''}`}
                onClick={() => setScreen(step.id)}>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${isCompleted ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                    {isCompleted ? <CheckCircle className="h-5 w-5 text-emerald-600" /> : <StepIcon className="h-5 w-5 text-gray-500" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{step.label}</p>
                    <p className="text-xs text-muted-foreground">Step {idx + 1}</p>
                  </div>
                  <Badge variant={isCompleted ? 'default' : 'secondary'} className={isCompleted ? 'bg-emerald-600' : ''}>
                    {isCompleted ? 'Completed' : 'Pending'}
                  </Badge>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    )
  }

  const goBack = () => setScreen('')

  // Basic Details
  if (screen === 'basic-details') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Basic Details" description="Your personal information" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toggleComplete('basic-details'); goBack() }}>Save & Continue</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <FormSection title="Personal Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>First Name</Label><Input placeholder="Enter first name" defaultValue="Mohammed" /></div>
              <div><Label>Last Name</Label><Input placeholder="Enter last name" defaultValue="Khan" /></div>
              <div><Label>Email</Label><Input type="email" placeholder="your@email.com" defaultValue="mohammed@example.com" /></div>
              <div><Label>Mobile Number</Label><Input type="tel" placeholder="+1 234 567 890" defaultValue="+1 234 567 8900" /></div>
              <div>
                <Label>Country</Label>
                <Select defaultValue="us"><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="us">United States</SelectItem><SelectItem value="uk">United Kingdom</SelectItem><SelectItem value="in">India</SelectItem><SelectItem value="ae">UAE</SelectItem><SelectItem value="sa">Saudi Arabia</SelectItem></SelectContent>
                </Select>
              </div>
              <div>
                <Label>Gender</Label>
                <Select defaultValue="male"><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
          </FormSection>
        </CardContent></Card>
      </div>
    )
  }

  // Address
  if (screen === 'address') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Address Details" description="Your residential address" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toggleComplete('address'); goBack() }}>Save & Continue</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <FormSection title="Address">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2"><Label>Street Address</Label><Input placeholder="123 Main Street" /></div>
              <div><Label>City</Label><Input placeholder="City" /></div>
              <div><Label>State/Province</Label><Input placeholder="State" /></div>
              <div><Label>ZIP/Postal Code</Label><Input placeholder="12345" /></div>
              <div>
                <Label>Timezone</Label>
                <Select defaultValue="est"><SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="est">Eastern Time (ET)</SelectItem><SelectItem value="cst">Central Time (CT)</SelectItem><SelectItem value="mst">Mountain Time (MT)</SelectItem><SelectItem value="pst">Pacific Time (PT)</SelectItem><SelectItem value="ist">India Standard Time (IST)</SelectItem><SelectItem value="gst">Gulf Standard Time (GST)</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
          </FormSection>
        </CardContent></Card>
      </div>
    )
  }

  // Profile Photo
  if (screen === 'profile-photo') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Profile Photo" description="Upload a professional photo" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toggleComplete('profile-photo'); goBack() }}>Save & Continue</Button>} />
        <Card><CardContent className="p-6">
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <Avatar className="h-32 w-32"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-3xl">MK</AvatarFallback></Avatar>
              <Button size="icon" className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-emerald-600 hover:bg-emerald-700">
                <Camera className="h-4 w-4" />
              </Button>
            </div>
            <div className="w-full max-w-md">
              <Label className="mb-2 block">Upload Photo</Label>
              <div className="border-2 border-dashed border-emerald-200 rounded-lg p-8 text-center hover:border-emerald-400 transition-colors cursor-pointer">
                <Upload className="h-8 w-8 mx-auto text-emerald-500 mb-2" />
                <p className="text-sm font-medium">Click or drag to upload</p>
                <p className="text-xs text-muted-foreground mt-1">JPG, PNG max 5MB</p>
              </div>
            </div>
            <div className="w-full max-w-md bg-emerald-50 p-4 rounded-lg">
              <p className="text-xs text-emerald-700 font-medium">Photo Guidelines:</p>
              <ul className="text-xs text-emerald-600 mt-1 space-y-1">
                <li>• Clear, professional headshot</li>
                <li>• Neutral or plain background</li>
                <li>• Face should be clearly visible</li>
                <li>• Minimum 200x200 pixels</li>
              </ul>
            </div>
          </div>
        </CardContent></Card>
      </div>
    )
  }

  // About Me
  if (screen === 'about-me') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="About Me" description="Tell students about yourself" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toggleComplete('about-me'); goBack() }}>Save & Continue</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div><Label>Bio</Label><Textarea placeholder="Write a brief bio about yourself..." rows={5} defaultValue="I am a certified Quran teacher with over 10 years of experience in Tajweed and Islamic studies." /></div>
          <div><Label>Teaching Philosophy</Label><Textarea placeholder="Describe your teaching philosophy..." rows={5} defaultValue="I believe in a student-centered approach that combines traditional methods with modern technology." /></div>
        </CardContent></Card>
      </div>
    )
  }

  // Identity Select
  if (screen === 'identity-select') {
    const docTypes = [
      { id: 'aadhaar', label: 'Aadhaar Card', desc: 'Indian national ID', icon: Hash },
      { id: 'passport', label: 'Passport', desc: 'International travel document', icon: Globe },
      { id: 'national-id', label: 'National ID', desc: 'Country-issued identification', icon: Shield },
      { id: 'driving-license', label: 'Driving License', desc: 'Government-issued license', icon: CreditCard },
    ]
    return (
      <div className="space-y-6">
        <ScreenHeader title="Identity Verification" description="Choose your document type" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" disabled={!currentDocType} onClick={() => { toggleComplete('identity-select'); goBack() }}>Continue</Button>} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docTypes.map(dt => {
            const DtIcon = dt.icon
            return (
              <Card key={dt.id} className={`cursor-pointer transition-all hover:shadow-md ${currentDocType === dt.id ? 'border-emerald-500 ring-2 ring-emerald-200' : ''}`}
                onClick={() => setCurrentDocType(dt.id)}>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <DtIcon className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-medium">{dt.label}</p>
                    <p className="text-sm text-muted-foreground">{dt.desc}</p>
                  </div>
                  {currentDocType === dt.id && <CheckCircle className="h-5 w-5 text-emerald-600 ml-auto" />}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    )
  }

  // Identity Upload
  if (screen === 'identity-upload') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Upload Identity Documents" description="Upload front and back of your document" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toggleComplete('identity-upload'); goBack() }}>Upload & Continue</Button>} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card><CardContent className="p-6">
            <Label className="mb-3 block">Front Side</Label>
            <div className="border-2 border-dashed border-emerald-200 rounded-lg p-8 text-center hover:border-emerald-400 transition-colors cursor-pointer">
              <Upload className="h-8 w-8 mx-auto text-emerald-500 mb-2" />
              <p className="text-sm font-medium">Upload front side</p>
              <p className="text-xs text-muted-foreground mt-1">JPG, PNG max 5MB</p>
            </div>
          </CardContent></Card>
          <Card><CardContent className="p-6">
            <Label className="mb-3 block">Back Side</Label>
            <div className="border-2 border-dashed border-emerald-200 rounded-lg p-8 text-center hover:border-emerald-400 transition-colors cursor-pointer">
              <Upload className="h-8 w-8 mx-auto text-emerald-500 mb-2" />
              <p className="text-sm font-medium">Upload back side</p>
              <p className="text-xs text-muted-foreground mt-1">JPG, PNG max 5MB</p>
            </div>
          </CardContent></Card>
        </div>
        <Card><CardContent className="p-6">
          <Label className="mb-3 block">Live Selfie</Label>
          <div className="border-2 border-dashed border-emerald-200 rounded-lg p-8 text-center">
            <Camera className="h-8 w-8 mx-auto text-emerald-500 mb-2" />
            <p className="text-sm font-medium">Take a selfie for verification</p>
            <p className="text-xs text-muted-foreground mt-1 mb-3">Ensure good lighting and clear face visibility</p>
            <Button variant="outline" size="sm"><Camera className="h-4 w-4 mr-2" />Capture Selfie</Button>
          </div>
        </CardContent></Card>
      </div>
    )
  }

  // Identity Status
  if (screen === 'identity-status') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Identity Verification Status" onBack={goBack} />
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Your identity documents are being verified. This usually takes 24-48 hours.</AlertDescription>
        </Alert>
        <Card><CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between py-3 border-b">
            <span className="text-sm">Document Type</span>
            <Badge variant="secondary">Passport</Badge>
          </div>
          <div className="flex items-center justify-between py-3 border-b">
            <span className="text-sm">Front Side</span>
            <Badge className="bg-emerald-600">Verified</Badge>
          </div>
          <div className="flex items-center justify-between py-3 border-b">
            <span className="text-sm">Back Side</span>
            <Badge className="bg-yellow-500">In Review</Badge>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-sm">Selfie Match</span>
            <Badge className="bg-emerald-600">Matched</Badge>
          </div>
        </CardContent></Card>
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>No duplicate or mismatch detected. Your verification is on track.</AlertDescription>
        </Alert>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toggleComplete('identity-status'); goBack() }}>Continue</Button>
      </div>
    )
  }

  // Qualification
  if (screen === 'qualification') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Qualifications & Experience" description="Your educational and professional background" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toggleComplete('qualification'); goBack() }}>Save & Continue</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <FormSection title="Education">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>Highest Degree</Label><Input placeholder="e.g., M.A. in Islamic Studies" /></div>
              <div><Label>University/Institution</Label><Input placeholder="e.g., Al-Azhar University" /></div>
              <div><Label>Year of Graduation</Label><Input placeholder="e.g., 2015" /></div>
            </div>
          </FormSection>
          <Separator />
          <FormSection title="Experience">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>Years of Teaching</Label><Input type="number" placeholder="10" /></div>
              <div><Label>Current Institution</Label><Input placeholder="e.g., Islamic Center of NY" /></div>
            </div>
          </FormSection>
          <Separator />
          <FormSection title="Subject Expertise">
            <div className="flex flex-wrap gap-2">
              {['Quran', 'Tajweed', 'Arabic', 'Islamic Studies', 'Fiqh', 'Seerah', 'Hadith', 'Aqeedah'].map(s => (
                <Badge key={s} variant="outline" className="cursor-pointer hover:bg-emerald-50">{s}</Badge>
              ))}
            </div>
          </FormSection>
          <Separator />
          <FormSection title="Languages">
            <div className="flex flex-wrap gap-2">
              {['English', 'Arabic', 'Urdu', 'Hindi', 'French', 'Malay'].map(l => (
                <Badge key={l} variant="outline" className="cursor-pointer hover:bg-emerald-50">{l}</Badge>
              ))}
            </div>
          </FormSection>
        </CardContent></Card>
      </div>
    )
  }

  // Certificates
  if (screen === 'certificates') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Certificates & Credentials" description="Upload your degrees and certifications" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toggleComplete('certificates'); goBack() }}>Save & Continue</Button>} />
        {['Degree Certificate', 'Professional Certification', 'Hafiz/Ijazah Certificate'].map((cert, i) => (
          <Card key={i}><CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">{cert}</h3>
              <Badge variant="secondary">{i < 1 ? 'Uploaded' : 'Required'}</Badge>
            </div>
            <div className="border-2 border-dashed border-emerald-200 rounded-lg p-6 text-center hover:border-emerald-400 transition-colors cursor-pointer">
              <Upload className="h-6 w-6 mx-auto text-emerald-500 mb-2" />
              <p className="text-sm">Click or drag to upload</p>
              <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG max 10MB</p>
            </div>
          </CardContent></Card>
        ))}
      </div>
    )
  }

  // Registration Fee
  if (screen === 'registration-fee') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Registration Fee" description="One-time fee to activate your teacher account" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toggleComplete('registration-fee'); goBack() }}>Pay & Continue</Button>} />
        <Card><CardContent className="p-6">
          <div className="text-center mb-6">
            <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
              <CreditCard className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-3xl font-bold">$9.99</h3>
            <p className="text-sm text-muted-foreground mt-1">One-time registration fee</p>
          </div>
          <Separator className="my-4" />
          <div className="space-y-3">
            <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-600" /><span className="text-sm">Identity verification included</span></div>
            <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-600" /><span className="text-sm">Access to teacher dashboard</span></div>
            <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-600" /><span className="text-sm">Course creation tools</span></div>
            <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-600" /><span className="text-sm">Live class hosting</span></div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-6">
          <Label className="mb-3 block">Payment Method</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {['Credit/Debit Card', 'PayPal'].map((pm, i) => (
              <div key={i} className={`border rounded-lg p-4 cursor-pointer transition-all ${i === 0 ? 'border-emerald-500 bg-emerald-50/30' : 'hover:border-emerald-300'}`}>
                <p className="font-medium text-sm">{pm}</p>
              </div>
            ))}
          </div>
        </CardContent></Card>
      </div>
    )
  }

  // Payout Setup
  if (screen === 'payout-setup') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Payout Setup" description="Configure how you receive payments" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { toggleComplete('payout-setup'); goBack() }}>Save & Continue</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <FormSection title="Bank Details">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label>Account Holder Name</Label><Input placeholder="Full name as per bank" /></div>
              <div><Label>Account Number</Label><Input placeholder="XXXX XXXX XXXX" /></div>
              <div><Label>IFSC/Routing Code</Label><Input placeholder="Bank routing code" /></div>
              <div><Label>Bank Name</Label><Input placeholder="Bank name" /></div>
            </div>
          </FormSection>
          <Separator />
          <FormSection title="Tax Information">
            <div><Label>PAN / Tax ID</Label><Input placeholder="Enter your PAN or Tax ID" /></div>
          </FormSection>
        </CardContent></Card>
        <Card><CardContent className="p-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-emerald-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">Stripe Connect</p>
              <p className="text-xs text-muted-foreground">Connect your Stripe account for seamless payouts</p>
            </div>
            <Button variant="outline" size="sm">Connect</Button>
          </div>
        </CardContent></Card>
      </div>
    )
  }

  // Agreement
  if (screen === 'agreement') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Agreement & Consent" description="Review and accept our terms" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" disabled={!agreedTerms || !agreedConduct} onClick={() => { toggleComplete('agreement'); goBack() }}>Accept & Continue</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <FormSection title="Code of Conduct">
            <div className="bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto text-sm text-muted-foreground">
              <p>As a teacher on TeachUs Connect, you agree to:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Maintain professional standards in all interactions</li>
                <li>Deliver quality educational content</li>
                <li>Respect student privacy and data</li>
                <li>Not share copyrighted materials without permission</li>
                <li>Respond to student queries within 48 hours</li>
                <li>Follow platform guidelines and policies</li>
              </ul>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="conduct" checked={agreedConduct} onCheckedChange={(v) => setAgreedConduct(!!v)} />
              <Label htmlFor="conduct" className="text-sm">I agree to the Code of Conduct</Label>
            </div>
          </FormSection>
          <Separator />
          <FormSection title="Terms of Service">
            <div className="bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto text-sm text-muted-foreground">
              <p>By using TeachUs Connect, you agree to our Terms of Service including:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Platform commission of 20% on course sales</li>
                <li>Content licensing and intellectual property terms</li>
                <li>Dispute resolution procedures</li>
                <li>Account suspension and termination policies</li>
              </ul>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="terms" checked={agreedTerms} onCheckedChange={(v) => setAgreedTerms(!!v)} />
              <Label htmlFor="terms" className="text-sm">I agree to the Terms of Service</Label>
            </div>
          </FormSection>
        </CardContent></Card>
      </div>
    )
  }

  // Review Status
  if (screen === 'review-status') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Review Status" onBack={goBack} />
        <Card><CardContent className="p-6 text-center">
          <div className="h-20 w-20 rounded-full bg-yellow-50 flex items-center justify-center mx-auto mb-4">
            <Clock className="h-10 w-10 text-yellow-500" />
          </div>
          <h3 className="text-xl font-bold">Under Review</h3>
          <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">Your application is being reviewed by our team. We will notify you once the review is complete.</p>
          <p className="text-xs text-muted-foreground mt-4">Estimated time: 2-3 business days</p>
          <div className="mt-6">
            <Progress value={65} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">65% - Documents verified, background check pending</p>
          </div>
        </CardContent></Card>
      </div>
    )
  }

  return null
}

// ═════════════════════════════════════════════════════════════════════════════
// DASHBOARD TAB
// ═════════════════════════════════════════════════════════════════════════════

function DashboardTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const [monthlyEarnings] = useState(generateMonthlyEarnings)

  if (screen === 'notifications') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Notifications" onBack={() => setScreen('')} actions={<Button variant="outline" size="sm">Mark all read</Button>} />
        <div className="space-y-3">
          {mockNotifications.map(n => (
            <Card key={n.id} className={n.isRead ? '' : 'border-emerald-200 bg-emerald-50/30'}>
              <CardContent className="p-4 flex items-start gap-3">
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${n.isRead ? 'bg-gray-100' : 'bg-emerald-100'}`}>
                  <Bell className={`h-4 w-4 ${n.isRead ? 'text-gray-500' : 'text-emerald-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${n.isRead ? '' : 'text-emerald-700'}`}>{n.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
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
      { name: 'Verified Teacher', icon: Shield, desc: 'Identity verified', earned: true, color: 'text-emerald-600' },
      { name: 'Certified Teacher', icon: Award, desc: 'Completed certification', earned: true, color: 'text-teal-600' },
      { name: 'Top Educator', icon: Crown, desc: 'Top 10% rating', earned: false, progress: 72, color: 'text-amber-600' },
      { name: 'Featured Educator', icon: Star, desc: 'Featured on homepage', earned: false, progress: 45, color: 'text-rose-600' },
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
                      <BIcon className={`h-6 w-6 ${b.earned ? b.color : 'text-gray-400'}`} />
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
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Welcome back, Mohammed! 👋</h2>
          <p className="text-sm text-muted-foreground">Here&apos;s what&apos;s happening with your courses</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setScreen('notifications')}>
            <Bell className="h-4 w-4 mr-2" />Notifications
            <Badge className="ml-2 bg-red-500 text-white h-5 w-5 p-0 flex items-center justify-center text-xs">2</Badge>
          </Button>
          <Button variant="outline" size="sm" onClick={() => setScreen('badges')}>
            <Award className="h-4 w-4 mr-2" />Badges
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Courses" value="4" icon={BookOpen} change="+1 this month" changeType="up" />
        <StatCard title="Total Students" value="802" icon={Users} change="+45 this week" changeType="up" />
        <StatCard title="Total Earnings" value="$4,230" icon={DollarSign} change="+12% vs last month" changeType="up" />
        <StatCard title="Avg Rating" value="4.7" icon={Star} change="+0.2 this month" changeType="up" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Monthly Earnings</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-1 h-[250px] pt-2">
              {monthlyEarnings.map((d) => {
                const maxE = Math.max(...monthlyEarnings.map(m => m.earnings))
                return (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-1 group">
                    <span className="text-[10px] font-medium text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity">${(d.earnings / 1000).toFixed(1)}k</span>
                    <div className="w-full bg-emerald-500/80 hover:bg-emerald-600 rounded-t transition-colors" style={{ height: `${(d.earnings / maxE) * 190}px` }} />
                    <span className="text-[10px] text-muted-foreground">{d.month}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Upcoming Classes</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {mockLiveClasses.filter(lc => lc.status === 'scheduled' || lc.status === 'live').map(lc => (
                <div key={lc.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                  <div className={`h-2 w-2 rounded-full ${lc.status === 'live' ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{lc.title}</p>
                    <p className="text-xs text-muted-foreground">{lc.courseName}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-medium">{new Date(lc.startTime).toLocaleDateString()}</p>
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
        <CardHeader className="pb-2"><CardTitle className="text-base">Recent Student Requests</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { name: 'Ahmed Khan', course: 'Quran Tajweed Masterclass', date: '2 hours ago' },
              { name: 'Fatima Ali', course: 'Arabic Language Fundamentals', date: '5 hours ago' },
              { name: 'Yusuf Malik', course: 'Seerah Study', date: '1 day ago' },
            ].map((req, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">{req.name.charAt(0)}</AvatarFallback></Avatar>
                  <div>
                    <p className="text-sm font-medium">{req.name}</p>
                    <p className="text-xs text-muted-foreground">Requested: {req.course}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{req.date}</span>
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 h-7 text-xs">Accept</Button>
                  <Button variant="outline" size="sm" className="h-7 text-xs">Decline</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// COURSES TAB
// ═════════════════════════════════════════════════════════════════════════════

function CoursesTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const [createStep, setCreateStep] = useState(1)

  if (screen === 'create') {
    const steps = ['Category & Pricing', 'Description', 'Curriculum', 'Preview & Publish']
    return (
      <div className="space-y-6">
        <ScreenHeader title="Create New Course" onBack={() => { setScreen(''); setCreateStep(1) }} />
        <div className="flex items-center gap-2 mb-6">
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
            <FormSection title="Course Category & Type">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>Category</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent><SelectItem value="islamic">Islamic Studies</SelectItem><SelectItem value="languages">Languages</SelectItem><SelectItem value="quran">Quran</SelectItem><SelectItem value="tech">Technology</SelectItem></SelectContent>
                  </Select>
                </div>
                <div><Label>Course Type</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent><SelectItem value="live">Live</SelectItem><SelectItem value="recorded">Recorded</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem><SelectItem value="monthly">Monthly Tuition</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
            </FormSection>
            <Separator />
            <FormSection title="Pricing">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>Price (USD)</Label><Input type="number" placeholder="49.99" /></div>
                <div className="flex items-end gap-2"><Switch /><Label>Free Course</Label></div>
              </div>
            </FormSection>
            <Separator />
            <FormSection title="Thumbnail">
              <div className="border-2 border-dashed border-emerald-200 rounded-lg p-8 text-center hover:border-emerald-400 transition-colors cursor-pointer">
                <ImageIcon className="h-8 w-8 mx-auto text-emerald-500 mb-2" />
                <p className="text-sm font-medium">Upload course thumbnail</p>
                <p className="text-xs text-muted-foreground mt-1">Recommended: 1280x720px</p>
              </div>
            </FormSection>
          </CardContent></Card>
        )}

        {createStep === 2 && (
          <Card><CardContent className="p-6 space-y-4">
            <FormSection title="Course Description">
              <div><Label>Course Title</Label><Input placeholder="Enter course title" /></div>
              <div><Label>Description</Label><Textarea placeholder="Describe your course in detail..." rows={6} /></div>
            </FormSection>
            <Separator />
            <FormSection title="What You'll Learn">
              <div><Label>Learning Objectives (one per line)</Label><Textarea placeholder="Students will learn Tajweed rules&#10;Students will improve recitation&#10;Students will master pronunciation" rows={4} /></div>
            </FormSection>
            <Separator />
            <FormSection title="Requirements">
              <div><Label>Prerequisites (one per line)</Label><Textarea placeholder="Basic Arabic reading ability&#10;Commitment to practice daily" rows={3} /></div>
            </FormSection>
          </CardContent></Card>
        )}

        {createStep === 3 && (
          <Card><CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">Curriculum Builder</h3>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4 mr-1" />Add Module</Button>
            </div>
            <div className="space-y-4">
              {mockModules.map(mod => (
                <div key={mod.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-medium">{mod.name}</p>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7"><Edit className="h-3 w-3" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7"><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  </div>
                  <div className="space-y-2 ml-4">
                    {mod.lessons.map(les => (
                      <div key={les.id} className="flex items-center gap-2 p-2 rounded bg-gray-50 text-sm">
                        {les.type === 'video' ? <Play className="h-3 w-3 text-emerald-600" /> : les.type === 'pdf' ? <File className="h-3 w-3 text-teal-600" /> : <Headphones className="h-3 w-3 text-amber-600" />}
                        <span className="flex-1">{les.title}</span>
                        <span className="text-xs text-muted-foreground">{les.duration}min</span>
                        <Badge variant="outline" className="text-xs">{les.isFree ? 'Free' : 'Locked'}</Badge>
                      </div>
                    ))}
                    <Button variant="ghost" size="sm" className="text-xs text-emerald-600"><Plus className="h-3 w-3 mr-1" />Add Lesson</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent></Card>
        )}

        {createStep === 4 && (
          <Card><CardContent className="p-6">
            <div className="text-center mb-6">
              <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                <Eye className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-bold">Preview Your Course</h3>
              <p className="text-sm text-muted-foreground">Review all details before publishing</p>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {['Category: Islamic Studies', 'Type: Live', 'Price: $49.99', '4 Modules, 24 Lessons', 'Estimated Duration: 24 hours'].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <span className="text-sm">{item}</span>
                  <CheckCircle className="h-4 w-4 text-emerald-600" />
                </div>
              ))}
            </div>
          </CardContent></Card>
        )}

        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setCreateStep(Math.max(1, createStep - 1))} disabled={createStep === 1}>
            <ChevronLeft className="h-4 w-4 mr-1" />Previous
          </Button>
          {createStep < 4 ? (
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCreateStep(createStep + 1)}>
              Next<ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('')}>
              <CheckCircle className="h-4 w-4 mr-1" />Publish Course
            </Button>
          )}
        </div>
      </div>
    )
  }

  // Default: courses grid
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">My Courses</h2>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('create')}>
          <Plus className="h-4 w-4 mr-2" />Create Course
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockCourses.map(course => (
          <Card key={course.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <div className="h-32 bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center relative">
              <BookOpen className="h-10 w-10 text-white/80" />
              <div className="absolute top-2 right-2 flex gap-1">
                <Badge className={`${course.isPublished ? 'bg-emerald-600' : 'bg-yellow-500'} text-white text-xs`}>
                  {course.isPublished ? 'Published' : 'Draft'}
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
                  <span className="text-xs font-medium">{course.rating}</span>
                  <span className="text-xs text-muted-foreground">({course.totalReviews})</span>
                </div>
                <span className="text-xs text-muted-foreground">{course.totalEnrolled} students</span>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                <span className="text-sm font-bold text-emerald-600">{course.isFree ? 'Free' : `$${course.price}`}</span>
                <Button variant="outline" size="sm" className="h-7 text-xs">Manage</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// CURRICULUM TAB
// ═════════════════════════════════════════════════════════════════════════════

function CurriculumTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const [modules, setModules] = useState<ModuleItem[]>(mockModules)

  const goBack = () => setScreen('')

  if (screen === 'add-module' || screen === 'edit-module') {
    return (
      <div className="space-y-6">
        <ScreenHeader title={screen === 'add-module' ? 'Add Module' : 'Edit Module'} onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={goBack}>Save Module</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div><Label>Module Name</Label><Input placeholder="Enter module name" /></div>
          <div><Label>Description</Label><Textarea placeholder="Module description..." rows={3} /></div>
          <div><Label>Order</Label><Input type="number" placeholder="1" /></div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'add-lesson' || screen === 'edit-lesson') {
    return (
      <div className="space-y-6">
        <ScreenHeader title={screen === 'add-lesson' ? 'Add Lesson' : 'Edit Lesson'} onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={goBack}>Save Lesson</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div><Label>Lesson Title</Label><Input placeholder="Enter lesson title" /></div>
          <div>
            <Label>Lesson Type</Label>
            <Select defaultValue="video"><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="video">Video</SelectItem><SelectItem value="pdf">PDF Document</SelectItem>
                <SelectItem value="audio">Audio</SelectItem><SelectItem value="assignment">Assignment</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Content Upload</Label>
            <div className="border-2 border-dashed border-emerald-200 rounded-lg p-6 text-center hover:border-emerald-400 transition-colors cursor-pointer">
              <Upload className="h-6 w-6 mx-auto text-emerald-500 mb-2" />
              <p className="text-sm">Upload content file</p>
            </div>
          </div>
          <div><Label>Duration (minutes)</Label><Input type="number" placeholder="15" /></div>
          <div className="flex items-center gap-2"><Switch /><Label>Free preview lesson</Label></div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'reorder') {
    const moveModule = (idx: number, dir: 'up' | 'down') => {
      const newModules = [...modules]
      const target = dir === 'up' ? idx - 1 : idx + 1
      if (target < 0 || target >= newModules.length) return
      ;[newModules[idx], newModules[target]] = [newModules[target], newModules[idx]]
      setModules(newModules)
    }
    return (
      <div className="space-y-6">
        <ScreenHeader title="Reorder Curriculum" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={goBack}>Save Order</Button>} />
        <div className="space-y-3">
          {modules.map((mod, idx) => (
            <Card key={mod.id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <GripVertical className="h-5 w-5 text-gray-400" />
                  <span className="font-medium flex-1">{mod.name}</span>
                  <div className="flex gap-1">
                    <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => moveModule(idx, 'up')} disabled={idx === 0}><ArrowUp className="h-3 w-3" /></Button>
                    <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => moveModule(idx, 'down')} disabled={idx === modules.length - 1}><ArrowDown className="h-3 w-3" /></Button>
                  </div>
                </div>
                <div className="ml-8 space-y-2">
                  {mod.lessons.map(les => (
                    <div key={les.id} className="flex items-center gap-2 p-2 rounded bg-gray-50 text-sm">
                      <GripVertical className="h-4 w-4 text-gray-400" />
                      <span className="flex-1">{les.title}</span>
                      <Badge variant="outline" className="text-xs">{les.type}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  // Default: curriculum overview
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Curriculum</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setScreen('reorder')}><ArrowUp className="h-4 w-4 mr-1" />Reorder</Button>
          <Button className="bg-emerald-600 hover:bg-emerald-700" size="sm" onClick={() => setScreen('add-module')}><Plus className="h-4 w-4 mr-1" />Add Module</Button>
        </div>
      </div>
      {modules.map(mod => (
        <Card key={mod.id}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Module {mod.order}: {mod.name}</CardTitle>
                <CardDescription className="text-xs">{mod.description} • {mod.lessons.length} lessons</CardDescription>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setScreen('edit-module')}><Edit className="h-3 w-3" /></Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setScreen('add-lesson')}><Plus className="h-3 w-3" /></Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8">#</TableHead>
                  <TableHead>Lesson</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Access</TableHead>
                  <TableHead className="w-20">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mod.lessons.map(les => (
                  <TableRow key={les.id}>
                    <TableCell className="text-xs text-muted-foreground">{les.order}</TableCell>
                    <TableCell className="font-medium text-sm">{les.title}</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{les.type}</Badge></TableCell>
                    <TableCell className="text-sm">{les.duration} min</TableCell>
                    <TableCell>{les.isFree ? <Badge className="bg-emerald-600 text-xs">Free</Badge> : <Badge variant="secondary" className="text-xs"><Lock className="h-3 w-3 mr-1" />Locked</Badge>}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setScreen('edit-lesson')}><Edit className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6"><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// LIVE CLASSES TAB
// ═════════════════════════════════════════════════════════════════════════════

function LiveClassesTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [screenSharing, setScreenSharing] = useState(false)

  const goBack = () => setScreen('')

  if (screen === 'schedule') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Schedule Live Class" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={goBack}>Schedule Class</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Course</Label>
              <Select><SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                <SelectContent>{mockCourses.map(c => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Module</Label>
              <Select><SelectTrigger><SelectValue placeholder="Select module" /></SelectTrigger>
                <SelectContent>{mockModules.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Date</Label><Input type="date" /></div>
            <div><Label>Time</Label><Input type="time" /></div>
            <div><Label>Duration (minutes)</Label><Input type="number" placeholder="60" /></div>
          </div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'lobby') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Pre-Class Lobby" description="Live Tajweed Session" onBack={goBack} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card><CardContent className="p-6">
            <h3 className="font-medium mb-4">Camera & Mic Check</h3>
            <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center mb-4">
              <div className="text-center text-white">
                <Video className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm opacity-50">Camera Preview</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-4">
              <Button variant={micOn ? 'default' : 'destructive'} size="icon" className="h-12 w-12 rounded-full" onClick={() => setMicOn(!micOn)}>
                {micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </Button>
              <Button variant={camOn ? 'default' : 'destructive'} size="icon" className="h-12 w-12 rounded-full" onClick={() => setCamOn(!camOn)}>
                {camOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
              </Button>
            </div>
          </CardContent></Card>
          <Card><CardContent className="p-6">
            <h3 className="font-medium mb-4">Class Info</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Course</span><span>Quran Tajweed Masterclass</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Time</span><span>10:00 AM - 11:00 AM</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Students Joined</span><span className="font-medium">18 / 30</span></div>
            </div>
            <Separator className="my-4" />
            <div className="space-y-2">
              <p className="text-sm font-medium">Students Waiting</p>
              {['Ahmed K.', 'Fatima A.', 'Omar H.', '+15 more'].map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-sm"><div className="h-2 w-2 rounded-full bg-emerald-500" />{s}</div>
              ))}
            </div>
            <Button className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('session')}>
              <Video className="h-4 w-4 mr-2" />Start Class
            </Button>
          </CardContent></Card>
        </div>
      </div>
    )
  }

  if (screen === 'session') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse" />
            <span className="text-sm font-medium text-red-600">LIVE</span>
            <span className="text-sm text-muted-foreground">• 00:34:12</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">18 students</Badge>
            <Button variant="destructive" size="sm" onClick={() => setScreen('summary')}><Square className="h-4 w-4 mr-1" />End Class</Button>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-3">
            <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
              <div className="text-center text-white">
                <Video className="h-16 w-16 mx-auto mb-3 opacity-50" />
                <p className="text-sm opacity-50">Live class video area</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 mt-4">
              <Button variant={micOn ? 'default' : 'destructive'} size="icon" className="h-10 w-10 rounded-full" onClick={() => setMicOn(!micOn)}>
                {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </Button>
              <Button variant={camOn ? 'default' : 'destructive'} size="icon" className="h-10 w-10 rounded-full" onClick={() => setCamOn(!camOn)}>
                {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              </Button>
              <Button variant={screenSharing ? 'default' : 'outline'} size="icon" className="h-10 w-10 rounded-full" onClick={() => setScreenSharing(!screenSharing)}>
                <Monitor className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" className="h-10 w-10 rounded-full"><PenTool className="h-4 w-4" /></Button>
            </div>
          </div>
          <Card className="h-fit">
            <CardHeader className="pb-2"><CardTitle className="text-sm">Chat & Attendance</CardTitle></CardHeader>
            <CardContent>
              <Tabs defaultValue="chat">
                <TabsList className="w-full"><TabsTrigger value="chat" className="flex-1">Chat</TabsTrigger><TabsTrigger value="attendance" className="flex-1">Attendance</TabsTrigger></TabsList>
                <TabsContent value="chat">
                  <div className="h-48 overflow-y-auto space-y-2 mb-3">
                    {['Ahmed: Great explanation!', 'Fatima: Can you repeat that?', 'Omar: JazakAllah khair'].map((msg, i) => (
                      <p key={i} className="text-xs bg-gray-50 p-2 rounded">{msg}</p>
                    ))}
                  </div>
                  <div className="flex gap-2"><Input placeholder="Message..." className="h-8 text-xs" /><Button size="icon" className="h-8 w-8 bg-emerald-600 hover:bg-emerald-700"><Send className="h-3 w-3" /></Button></div>
                </TabsContent>
                <TabsContent value="attendance">
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {mockStudents.slice(0, 4).map(s => (
                      <div key={s.id} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-3 w-3 text-emerald-600" />{s.name}
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (screen === 'summary') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Class Summary" onBack={goBack} />
        <Card><CardContent className="p-6">
          <div className="text-center mb-6">
            <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-bold">Class Ended Successfully</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <p className="text-2xl font-bold">90 min</p>
              <p className="text-xs text-muted-foreground">Duration</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <p className="text-2xl font-bold">16</p>
              <p className="text-xs text-muted-foreground">Attendance</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-gray-50">
              <p className="text-2xl font-bold text-emerald-600">89%</p>
              <p className="text-xs text-muted-foreground">Attendance Rate</p>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Recording Available</p>
              <p className="text-xs text-muted-foreground">Class recording is being processed</p>
            </div>
            <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-1" />Download</Button>
          </div>
        </CardContent></Card>
      </div>
    )
  }

  // Default: live classes list
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Live Classes</h2>
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('schedule')}>
          <Plus className="h-4 w-4 mr-2" />Schedule Class
        </Button>
      </div>
      <div className="space-y-4">
        {mockLiveClasses.map(lc => (
          <Card key={lc.id} className={lc.status === 'live' ? 'border-red-200' : ''}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${lc.status === 'live' ? 'bg-red-50' : lc.status === 'scheduled' ? 'bg-emerald-50' : 'bg-gray-100'}`}>
                {lc.status === 'live' ? <Video className="h-6 w-6 text-red-600" /> : lc.status === 'scheduled' ? <Clock className="h-6 w-6 text-emerald-600" /> : <CheckCircle className="h-6 w-6 text-gray-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm">{lc.title}</p>
                  {lc.status === 'live' && <Badge className="bg-red-500 text-xs animate-pulse">LIVE</Badge>}
                  {lc.status === 'scheduled' && <Badge className="bg-emerald-600 text-xs">Scheduled</Badge>}
                  {lc.status === 'ended' && <Badge variant="secondary" className="text-xs">Ended</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">{lc.courseName}</p>
                <p className="text-xs text-muted-foreground">{new Date(lc.startTime).toLocaleString()} • {lc.studentCount} students</p>
              </div>
              <div className="flex gap-2">
                {lc.status === 'live' && <Button size="sm" className="bg-red-500 hover:bg-red-600" onClick={() => setScreen('lobby')}>Join</Button>}
                {lc.status === 'scheduled' && <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('lobby')}>Start</Button>}
                {lc.status === 'ended' && lc.recordingUrl && <Button variant="outline" size="sm"><Play className="h-4 w-4 mr-1" />Recording</Button>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// ASSESSMENTS TAB
// ═════════════════════════════════════════════════════════════════════════════

function AssessmentsTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const goBack = () => setScreen('')

  if (screen === 'create') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Create Assessment" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('add-question')}>Create & Add Questions</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div><Label>Assessment Title</Label><Input placeholder="Enter assessment title" /></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Type</Label>
              <Select><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent><SelectItem value="mcq">MCQ</SelectItem><SelectItem value="subjective">Subjective</SelectItem><SelectItem value="assignment">Assignment</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>Course</Label>
              <Select><SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                <SelectContent>{mockCourses.filter(c => c.isPublished).map(c => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Time Limit (minutes)</Label><Input type="number" placeholder="30" /></div>
            <div><Label>Passing Marks (%)</Label><Input type="number" placeholder="70" /></div>
          </div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'add-question') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Add Question" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={goBack}>Save Question</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div>
            <Label>Question Type</Label>
            <Select defaultValue="mcq"><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="mcq">MCQ</SelectItem><SelectItem value="subjective">Subjective</SelectItem></SelectContent>
            </Select>
          </div>
          <div><Label>Question</Label><Textarea placeholder="Enter your question..." rows={3} /></div>
          <FormSection title="Options (for MCQ)">
            {['Option A', 'Option B', 'Option C', 'Option D'].map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <Checkbox />
                <Input placeholder={opt} className="flex-1" />
              </div>
            ))}
          </FormSection>
          <div><Label>Marks</Label><Input type="number" placeholder="1" /></div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'submissions') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Student Submissions" onBack={goBack} />
        <Table>
          <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Submitted</TableHead><TableHead>Score</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
          <TableBody>
            {mockStudents.map(s => (
              <TableRow key={s.id}>
                <TableCell className="font-medium text-sm">{s.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground">Mar 10, 2025</TableCell>
                <TableCell className="text-sm">--</TableCell>
                <TableCell><Badge variant="secondary" className="text-xs">Pending</Badge></TableCell>
                <TableCell><Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setScreen('grade')}>Grade</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  if (screen === 'grade') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Grade Submission" onBack={() => setScreen('submissions')}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('submissions')}>Submit Grade</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <Avatar><AvatarFallback className="bg-emerald-100 text-emerald-700">AK</AvatarFallback></Avatar>
            <div><p className="font-medium">Ahmed Khan</p><p className="text-xs text-muted-foreground">Submitted: Mar 10, 2025 at 2:30 PM</p></div>
          </div>
          <Separator />
          <div>
            <p className="text-sm font-medium mb-2">Question 1: Explain the rules of Tajweed for Noon Sakinah</p>
            <div className="bg-gray-50 p-4 rounded-lg text-sm">The rules of Tajweed for Noon Sakinah include Izhar, Idgham, Iqlab, and Ikhfa. Each rule applies based on the letter that follows the Noon Sakinah...</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Marks Awarded</Label><Input type="number" placeholder="0" /></div>
            <div><Label>Total Marks</Label><Input type="number" value="10" disabled /></div>
          </div>
          <div><Label>Feedback</Label><Textarea placeholder="Provide feedback to the student..." rows={3} /></div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'analytics') {
    const analyticsData = [
      { name: 'Tajweed Quiz', avg: 82, pass: 78 },
      { name: 'Grammar Test', avg: 74, pass: 68 },
      { name: 'Final Project', avg: 68, pass: 55 },
    ]
    return (
      <div className="space-y-6">
        <ScreenHeader title="Assessment Analytics" onBack={goBack} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Average Score" value="74.7%" icon={Target} change="+3.2%" changeType="up" />
          <StatCard title="Pass Rate" value="67%" icon={CheckCircle} />
          <StatCard title="Total Submissions" value="111" icon={ClipboardList} />
        </div>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Assessment Performance</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-5">
              {analyticsData.map((d) => (
                <div key={d.name} className="space-y-2">
                  <p className="text-sm font-medium">{d.name}</p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground w-16">Avg Score</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${d.avg}%` }} />
                      </div>
                      <span className="text-xs font-semibold w-10 text-right">{d.avg}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground w-16">Pass Rate</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div className="bg-teal-500 h-full rounded-full transition-all" style={{ width: `${d.pass}%` }} />
                      </div>
                      <span className="text-xs font-semibold w-10 text-right">{d.pass}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Default: assessment list
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Assessments</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setScreen('analytics')}><BarChart3 className="h-4 w-4 mr-1" />Analytics</Button>
          <Button className="bg-emerald-600 hover:bg-emerald-700" size="sm" onClick={() => setScreen('create')}><Plus className="h-4 w-4 mr-1" />Create Assessment</Button>
        </div>
      </div>
      <div className="space-y-4">
        {mockAssessments.map(a => (
          <Card key={a.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{a.title}</p>
                    <p className="text-xs text-muted-foreground">{a.courseName} • {a.type} • {a.totalQuestions} questions</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-muted-foreground">Avg Score: {a.averageScore}%</p>
                    <p className="text-xs text-muted-foreground">Submissions: {a.totalSubmissions}</p>
                  </div>
                  <Badge className={a.status === 'active' ? 'bg-emerald-600' : 'bg-yellow-500'}>{a.status}</Badge>
                  <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setScreen('submissions')}>View</Button>
                </div>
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
  const goBack = () => setScreen('')

  if (screen === 'detail') {
    const student = mockStudents[0]
    return (
      <div className="space-y-6">
        <ScreenHeader title={student.name} onBack={goBack} />
        <Card><CardContent className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <Avatar className="h-16 w-16"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-xl">AK</AvatarFallback></Avatar>
            <div>
              <h3 className="font-bold text-lg">{student.name}</h3>
              <p className="text-sm text-muted-foreground">{student.email}</p>
              <div className="flex gap-2 mt-2">
                <Badge variant="secondary">{student.enrolledCourses} Courses</Badge>
                <Badge className="bg-emerald-600">Active</Badge>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-gray-50 text-center">
              <p className="text-2xl font-bold">{student.progress}%</p><p className="text-xs text-muted-foreground">Avg Progress</p>
              <Progress value={student.progress} className="h-1.5 mt-2" />
            </div>
            <div className="p-4 rounded-lg bg-gray-50 text-center">
              <p className="text-2xl font-bold">{student.attendance}%</p><p className="text-xs text-muted-foreground">Attendance</p>
              <Progress value={student.attendance} className="h-1.5 mt-2" />
            </div>
            <div className="p-4 rounded-lg bg-gray-50 text-center">
              <p className="text-2xl font-bold">3</p><p className="text-xs text-muted-foreground">Enrolled Courses</p>
            </div>
          </div>
        </CardContent></Card>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={() => setScreen('progress')}><TrendingUp className="h-4 w-4 mr-2" />View Progress</Button>
          <Button variant="outline" onClick={() => setScreen('attendance')}><Calendar className="h-4 w-4 mr-2" />Attendance</Button>
          <Button variant="outline" onClick={() => setScreen('performance')}><BarChart3 className="h-4 w-4 mr-2" />Performance</Button>
        </div>
      </div>
    )
  }

  if (screen === 'progress') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Student Progress" description="Ahmed Khan - Quran Tajweed Masterclass" onBack={() => setScreen('detail')} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between"><span className="text-sm font-medium">Overall Progress</span><span className="text-sm font-bold text-emerald-600">78%</span></div>
          <Progress value={78} className="h-2" />
        </CardContent></Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Module Progress</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {mockModules.map(mod => {
              const prog = Math.floor(Math.random() * 100)
              return (
                <div key={mod.id}>
                  <div className="flex justify-between text-sm mb-1"><span>{mod.name}</span><span className="text-emerald-600">{prog}%</span></div>
                  <Progress value={prog} className="h-1.5" />
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (screen === 'attendance') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Attendance Records" onBack={() => setScreen('detail')}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Mark Attendance</Button>} />
        <Card><CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div><Label>Student</Label><Input value="Ahmed Khan" disabled /></div>
            <div><Label>Date</Label><Input type="date" /></div>
            <div>
              <Label>Status</Label>
              <Select defaultValue="present"><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="present">Present</SelectItem><SelectItem value="absent">Absent</SelectItem><SelectItem value="late">Late</SelectItem><SelectItem value="excused">Excused</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Class</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {[
                { date: 'Mar 10', cls: 'Tajweed Session', status: 'Present' },
                { date: 'Mar 8', cls: 'Arabic Practice', status: 'Present' },
                { date: 'Mar 6', cls: 'Tajweed Session', status: 'Absent' },
                { date: 'Mar 4', cls: 'Arabic Practice', status: 'Late' },
              ].map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="text-sm">{r.date}</TableCell>
                  <TableCell className="text-sm">{r.cls}</TableCell>
                  <TableCell>
                    <Badge className={r.status === 'Present' ? 'bg-emerald-600' : r.status === 'Absent' ? 'bg-red-500' : 'bg-yellow-500'}>{r.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'performance') {
    const perfData = [
      { month: 'Jan', score: 72 }, { month: 'Feb', score: 78 }, { month: 'Mar', score: 85 },
    ]
    return (
      <div className="space-y-6">
        <ScreenHeader title="Performance Report" description="Ahmed Khan" onBack={() => setScreen('detail')} />
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Score Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {perfData.map((d, i) => {
                const prev = i > 0 ? perfData[i - 1].score : d.score
                const trend = d.score >= prev ? 'up' : 'down'
                return (
                  <Card key={d.month} className="text-center">
                    <CardContent className="p-4">
                      <p className="text-xs text-muted-foreground">{d.month}</p>
                      <p className="text-2xl font-bold text-emerald-600 mt-1">{d.score}</p>
                      <p className={`text-xs mt-1 flex items-center justify-center gap-1 ${trend === 'up' ? 'text-emerald-600' : 'text-red-500'}`}>
                        {trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        {trend === 'up' ? '+' : ''}{d.score - prev} pts
                      </p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Default: students list
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Students</h2>
        <div className="relative"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" /><Input placeholder="Search students..." className="pl-8 w-64 h-9" /></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockStudents.map(s => (
          <Card key={s.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setScreen('detail')}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <Avatar><AvatarFallback className="bg-emerald-100 text-emerald-700">{s.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                <div>
                  <p className="font-medium text-sm">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded bg-gray-50 text-center">
                  <p className="text-sm font-bold">{s.progress}%</p><p className="text-xs text-muted-foreground">Progress</p>
                </div>
                <div className="p-2 rounded bg-gray-50 text-center">
                  <p className="text-sm font-bold">{s.attendance}%</p><p className="text-xs text-muted-foreground">Attendance</p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                <span className="text-xs text-muted-foreground">{s.enrolledCourses} courses</span>
                <Button variant="ghost" size="sm" className="h-7 text-xs">View <ChevronRight className="h-3 w-3 ml-1" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// WALLET TAB
// ═════════════════════════════════════════════════════════════════════════════

function WalletTab({ screen, setScreen }: { screen: string; setScreen: (s: string, p?: Record<string, any>) => void }) {
  const goBack = () => setScreen('')

  if (screen === 'withdraw') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Withdraw Funds" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={goBack}>Submit Request</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="text-center mb-4">
            <p className="text-sm text-muted-foreground">Available Balance</p>
            <p className="text-3xl font-bold text-emerald-600">$820.50</p>
          </div>
          <div><Label>Withdraw Amount (USD)</Label><Input type="number" placeholder="0.00" /></div>
          <div><Label>Bank Account</Label>
            <Select defaultValue="primary"><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="primary">Primary Account - ****4521</SelectItem></SelectContent>
            </Select>
          </div>
          <Alert><Info className="h-4 w-4" /><AlertDescription>Minimum withdrawal: $50. Processing time: 3-5 business days.</AlertDescription></Alert>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'milestones') {
    const milestones = [
      { name: 'First $100', target: 100, current: 100, achieved: true },
      { name: 'First $500', target: 500, current: 500, achieved: true },
      { name: '$1,000 Club', target: 1000, current: 820, achieved: false },
      { name: '$5,000 Earner', target: 5000, current: 820, achieved: false },
      { name: '$10,000 Master', target: 10000, current: 820, achieved: false },
    ]
    return (
      <div className="space-y-6">
        <ScreenHeader title="Earning Milestones" onBack={goBack} />
        <div className="space-y-4">
          {milestones.map(m => (
            <Card key={m.name} className={m.achieved ? 'border-emerald-200' : ''}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${m.achieved ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                    {m.achieved ? <CheckCircle className="h-5 w-5 text-emerald-600" /> : <Target className="h-5 w-5 text-gray-400" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{m.name}</p>
                    <Progress value={Math.min(100, (m.current / m.target) * 100)} className="h-1.5 mt-2" />
                    <p className="text-xs text-muted-foreground mt-1">${m.current} / ${m.target}</p>
                  </div>
                  {m.achieved && <Badge className="bg-emerald-600">Achieved</Badge>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (screen === 'transactions') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Transaction History" onBack={goBack}
          actions={<Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-1" />Filter</Button>} />
        <Table>
          <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Description</TableHead><TableHead>Type</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>
            {mockTransactions.map(tx => (
              <TableRow key={tx.id}>
                <TableCell className="text-sm">{tx.createdAt}</TableCell>
                <TableCell className="text-sm">{tx.description}</TableCell>
                <TableCell><Badge variant="outline" className="text-xs">{tx.type}</Badge></TableCell>
                <TableCell className={`text-sm font-medium ${tx.amount < 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                  {tx.amount < 0 ? '-' : '+'}${Math.abs(tx.amount).toFixed(2)}
                </TableCell>
                <TableCell><Badge className={tx.status === 'released' || tx.status === 'completed' ? 'bg-emerald-600' : tx.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'}>{tx.status}</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  if (screen === 'payout-details') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Payout Details" onBack={goBack} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between py-2 border-b"><span className="text-sm text-muted-foreground">Payout ID</span><span className="text-sm font-mono">#TX-2025-003</span></div>
          <div className="flex items-center justify-between py-2 border-b"><span className="text-sm text-muted-foreground">Amount</span><span className="text-sm font-bold text-emerald-600">$500.00</span></div>
          <div className="flex items-center justify-between py-2 border-b"><span className="text-sm text-muted-foreground">Status</span><Badge className="bg-emerald-600">Completed</Badge></div>
          <div className="flex items-center justify-between py-2 border-b"><span className="text-sm text-muted-foreground">Bank Account</span><span className="text-sm">****4521</span></div>
          <div className="flex items-center justify-between py-2 border-b"><span className="text-sm text-muted-foreground">Processed On</span><span className="text-sm">Mar 5, 2025</span></div>
          <div className="flex items-center justify-between py-2"><span className="text-sm text-muted-foreground">Transaction ID</span><span className="text-sm font-mono">BNK20250305001</span></div>
        </CardContent></Card>
      </div>
    )
  }

  // Default: wallet dashboard
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Wallet</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Available Balance" value="$820.50" icon={Wallet} />
        <StatCard title="Pending Payout" value="$280.50" icon={Clock} />
        <StatCard title="Total Released" value="$3,450" icon={CheckCircle} change="+$450 this month" changeType="up" />
        <StatCard title="Commission (20%)" value="$862.50" icon={CreditCard} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('withdraw')}><DollarSign className="h-4 w-4 mr-2" />Withdraw</Button>
        <Button variant="outline" onClick={() => setScreen('transactions')}><FileText className="h-4 w-4 mr-2" />Transactions</Button>
        <Button variant="outline" onClick={() => setScreen('milestones')}><Target className="h-4 w-4 mr-2" />Milestones</Button>
        <Button variant="outline" onClick={() => setScreen('payout-details')}><CreditCard className="h-4 w-4 mr-2" />Payout Details</Button>
      </div>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Recent Transactions</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockTransactions.slice(0, 3).map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${tx.type === 'earning' ? 'bg-emerald-50' : tx.type === 'withdrawal' ? 'bg-amber-50' : 'bg-red-50'}`}>
                    {tx.type === 'earning' ? <TrendingUp className="h-4 w-4 text-emerald-600" /> : tx.type === 'withdrawal' ? <DollarSign className="h-4 w-4 text-amber-600" /> : <CreditCard className="h-4 w-4 text-red-500" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{tx.description}</p>
                    <p className="text-xs text-muted-foreground">{tx.createdAt}</p>
                  </div>
                </div>
                <span className={`text-sm font-bold ${tx.amount < 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                  {tx.amount < 0 ? '-' : '+'}${Math.abs(tx.amount).toFixed(2)}
                </span>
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
  const [monthlyEarnings] = useState(generateMonthlyEarnings)
  const [ratingData] = useState(generateRatingData)
  const goBack = () => setScreen('')

  const courseAnalyticsData = mockCourses.filter(c => c.isPublished).map(c => ({ name: c.title.substring(0, 20), enrolled: c.totalEnrolled, rating: c.rating }))

  if (screen === 'ratings') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Rating Analytics" onBack={goBack} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Rating Distribution</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {ratingData.map((r) => {
                  const maxCount = Math.max(...ratingData.map(rd => rd.count))
                  return (
                    <div key={r.rating} className="flex items-center gap-3">
                      <span className="text-sm font-medium w-8">{r.rating}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${(r.count / maxCount) * 100}%` }} />
                      </div>
                      <span className="text-xs font-semibold w-8 text-right">{r.count}</span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Rating Summary</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center"><p className="text-4xl font-bold">4.7</p><p className="text-sm text-muted-foreground">Average Rating</p><div className="flex justify-center mt-1">{[1,2,3,4,5].map(s => <Star key={s} className={`h-4 w-4 ${s <= 4 ? 'text-amber-500 fill-amber-500' : s === 5 ? 'text-amber-500 fill-amber-500' : 'text-gray-300'}`} />)}</div></div>
              {ratingData.map(r => (
                <div key={r.rating} className="flex items-center gap-2">
                  <span className="text-xs w-6">{r.rating}</span>
                  <Progress value={(r.count / 45) * 100} className="h-2 flex-1" />
                  <span className="text-xs text-muted-foreground w-8">{r.count}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (screen === 'course-analytics') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Course Analytics" onBack={goBack} />
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Enrollment by Course</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {courseAnalyticsData.map((c) => {
                const maxEnrolled = Math.max(...courseAnalyticsData.map(cd => cd.enrolled))
                return (
                  <div key={c.name} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium truncate max-w-[70%]">{c.name}</span>
                      <span className="text-xs font-semibold text-emerald-600">{c.enrolled} students</span>
                    </div>
                    <div className="bg-gray-100 rounded-full h-3 overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${(c.enrolled / maxEnrolled) * 100}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (screen === 'earnings') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Earnings Analytics" onBack={goBack}
          actions={
            <Select defaultValue="monthly"><SelectTrigger className="w-32 h-8"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="weekly">Weekly</SelectItem><SelectItem value="monthly">Monthly</SelectItem><SelectItem value="yearly">Yearly</SelectItem></SelectContent>
            </Select>
          } />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="This Month" value="$1,230" icon={DollarSign} change="+15%" changeType="up" />
          <StatCard title="Last Month" value="$1,068" icon={DollarSign} />
          <StatCard title="Total Earnings" value="$4,230" icon={TrendingUp} />
        </div>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Earnings Over Time</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-1 h-[300px] pt-2">
              {monthlyEarnings.map((d) => {
                const maxE = Math.max(...monthlyEarnings.map(m => m.earnings))
                return (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-1 group">
                    <span className="text-[10px] font-medium text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity">${(d.earnings / 1000).toFixed(1)}k</span>
                    <div className="w-full bg-emerald-500/80 hover:bg-emerald-600 rounded-t transition-colors" style={{ height: `${(d.earnings / maxE) * 240}px` }} />
                    <span className="text-[10px] text-muted-foreground">{d.month}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Default: analytics dashboard
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Analytics</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Avg Rating" value="4.7" icon={Star} />
        <StatCard title="Total Students" value="802" icon={Users} />
        <StatCard title="Total Earnings" value="$4,230" icon={DollarSign} />
        <StatCard title="Completion Rate" value="68%" icon={Target} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={() => setScreen('ratings')}><Star className="h-4 w-4 mr-2" />Ratings</Button>
        <Button variant="outline" onClick={() => setScreen('course-analytics')}><BookOpen className="h-4 w-4 mr-2" />Course Analytics</Button>
        <Button variant="outline" onClick={() => setScreen('earnings')}><DollarSign className="h-4 w-4 mr-2" />Earnings</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Earnings Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-1 h-[250px] pt-2">
              {monthlyEarnings.map((d) => {
                const maxE = Math.max(...monthlyEarnings.map(m => m.earnings))
                return (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-1 group">
                    <span className="text-[10px] font-medium text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity">${(d.earnings / 1000).toFixed(1)}k</span>
                    <div className="w-full bg-emerald-500/80 hover:bg-emerald-600 rounded-t transition-colors" style={{ height: `${(d.earnings / maxE) * 190}px` }} />
                    <span className="text-[10px] text-muted-foreground">{d.month}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Student Feedback</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {ratingData.map((r) => {
                const maxCount = Math.max(...ratingData.map(rd => rd.count))
                return (
                  <div key={r.rating} className="flex items-center gap-3">
                    <span className="text-sm font-medium w-8">{r.rating}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
                      <div className="bg-teal-500 h-full rounded-full transition-all" style={{ width: `${(r.count / maxCount) * 100}%` }} />
                    </div>
                    <span className="text-xs font-semibold w-8 text-right">{r.count}</span>
                  </div>
                )
              })}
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
  const goBack = () => setScreen('')

  if (screen === 'edit') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Edit Profile" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={goBack}>Save Changes</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <div className="flex flex-col items-center mb-4">
            <Avatar className="h-20 w-20 mb-3"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-2xl">MK</AvatarFallback></Avatar>
            <Button variant="outline" size="sm"><Camera className="h-4 w-4 mr-2" />Change Photo</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>First Name</Label><Input defaultValue="Mohammed" /></div>
            <div><Label>Last Name</Label><Input defaultValue="Khan" /></div>
            <div><Label>Email</Label><Input type="email" defaultValue="mohammed@example.com" /></div>
            <div><Label>Phone</Label><Input defaultValue="+1 234 567 8900" /></div>
            <div className="md:col-span-2"><Label>Bio</Label><Textarea defaultValue="Certified Quran teacher with 10+ years of experience." rows={4} /></div>
          </div>
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'documents') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="My Documents" onBack={goBack} />
        {[
          { name: 'Passport', status: 'Verified', date: 'Jan 15, 2025' },
          { name: 'Degree Certificate', status: 'Verified', date: 'Jan 15, 2025' },
          { name: 'Teaching Certificate', status: 'Pending', date: 'Mar 1, 2025' },
        ].map((doc, i) => (
          <Card key={i}><CardContent className="p-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center"><File className="h-5 w-5 text-emerald-600" /></div>
            <div className="flex-1">
              <p className="font-medium text-sm">{doc.name}</p>
              <p className="text-xs text-muted-foreground">Uploaded: {doc.date}</p>
            </div>
            <Badge className={doc.status === 'Verified' ? 'bg-emerald-600' : 'bg-yellow-500'}>{doc.status}</Badge>
            <Button variant="outline" size="sm" className="h-7 text-xs"><Upload className="h-3 w-3 mr-1" />Re-upload</Button>
          </CardContent></Card>
        ))}
      </div>
    )
  }

  if (screen === 'verification') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Verification Status" onBack={goBack} />
        <Card><CardContent className="p-6 text-center">
          <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
            <Shield className="h-8 w-8 text-emerald-600" />
          </div>
          <h3 className="text-lg font-bold">Verified Teacher</h3>
          <p className="text-sm text-muted-foreground mt-1">Your identity has been verified</p>
          <div className="flex justify-center gap-2 mt-4">
            <Badge className="bg-emerald-600"><Shield className="h-3 w-3 mr-1" />Identity Verified</Badge>
            <Badge className="bg-teal-600"><Award className="h-3 w-3 mr-1" />Certified</Badge>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-6 space-y-3">
          {[
            { label: 'Email Verification', status: 'Verified' },
            { label: 'Phone Verification', status: 'Verified' },
            { label: 'Identity Document', status: 'Verified' },
            { label: 'Teaching Certificate', status: 'In Review' },
          ].map((v, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
              <span className="text-sm">{v.label}</span>
              <Badge className={v.status === 'Verified' ? 'bg-emerald-600' : 'bg-yellow-500'}>{v.status}</Badge>
            </div>
          ))}
        </CardContent></Card>
      </div>
    )
  }

  if (screen === 'settings') {
    return (
      <div className="space-y-6">
        <ScreenHeader title="Settings" onBack={goBack}
          actions={<Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={goBack}>Save Settings</Button>} />
        <Card><CardContent className="p-6 space-y-4">
          <FormSection title="Notification Preferences">
            {['Email notifications', 'Push notifications', 'SMS alerts', 'Course updates', 'Student messages'].map((pref, i) => (
              <div key={i} className="flex items-center justify-between py-2">
                <Label className="text-sm">{pref}</Label>
                <Switch defaultChecked={i < 3} />
              </div>
            ))}
          </FormSection>
          <Separator />
          <FormSection title="Change Password">
            <div><Label>Current Password</Label><Input type="password" /></div>
            <div><Label>New Password</Label><Input type="password" /></div>
            <div><Label>Confirm Password</Label><Input type="password" /></div>
          </FormSection>
        </CardContent></Card>
      </div>
    )
  }

  // Default: profile view
  return (
    <div className="space-y-6">
      <Card><CardContent className="p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <Avatar className="h-24 w-24"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-3xl">MK</AvatarFallback></Avatar>
          <div className="text-center sm:text-left flex-1">
            <h2 className="text-xl font-bold">Mohammed Khan</h2>
            <p className="text-sm text-muted-foreground">mohammed@example.com</p>
            <div className="flex flex-wrap gap-2 mt-2 justify-center sm:justify-start">
              <Badge className="bg-emerald-600"><Shield className="h-3 w-3 mr-1" />Verified</Badge>
              <Badge className="bg-teal-600"><Award className="h-3 w-3 mr-1" />Certified</Badge>
              <Badge variant="secondary"><Globe className="h-3 w-3 mr-1" />United States</Badge>
            </div>
          </div>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setScreen('edit')}><Edit className="h-4 w-4 mr-2" />Edit Profile</Button>
        </div>
      </CardContent></Card>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Courses" value="4" icon={BookOpen} />
        <StatCard title="Students" value="802" icon={Users} />
        <StatCard title="Rating" value="4.7" icon={Star} />
        <StatCard title="Earnings" value="$4,230" icon={DollarSign} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={() => setScreen('documents')}><File className="h-4 w-4 mr-2" />Documents</Button>
        <Button variant="outline" onClick={() => setScreen('verification')}><Shield className="h-4 w-4 mr-2" />Verification</Button>
        <Button variant="outline" onClick={() => setScreen('settings')}><Settings className="h-4 w-4 mr-2" />Settings</Button>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// MAIN TEACHER PORTAL COMPONENT
// ═════════════════════════════════════════════════════════════════════════════

export function TeacherPortal() {
  const { currentTab, currentScreen, setCurrentTab, setCurrentScreen, currentUser } = useAppStore()
  const [loading, setLoading] = useState(false)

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

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    )
  }

  const renderTab = () => {
    switch (effectiveTab) {
      case 'onboarding':
        return <OnboardingTab screen={currentScreen} setScreen={setScreen} />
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
      {/* Breadcrumb for sub-screens */}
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

      {/* Onboarding Alert Banner for unverified teachers */}
      {!isVerified && effectiveTab !== 'onboarding' && (
        <div className="fixed bottom-4 right-4 z-50">
          <Alert className="border-yellow-300 bg-yellow-50 shadow-lg max-w-sm">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              <p className="font-medium text-sm">Complete your onboarding</p>
              <p className="text-xs mt-1">Some features are locked until verification is complete.</p>
              <Button size="sm" className="mt-2 bg-emerald-600 hover:bg-emerald-700 h-7 text-xs" onClick={() => handleTabChange('onboarding')}>
                Continue Onboarding
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      )}
    </div>
  )
}
