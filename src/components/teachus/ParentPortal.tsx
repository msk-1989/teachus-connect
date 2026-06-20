'use client'

import { useAppStore } from '@/store/useAppStore'
import { ChatPanel } from '@/components/teachus/ChatPanel'
import { useToast } from '@/hooks/use-toast'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Switch } from '@/components/ui/switch'
import {
  GraduationCap, Users, Wallet, TrendingUp, BookOpen, Calendar, CreditCard,
  Plus, Clock, CheckCircle, AlertCircle, ChevronRight, MessageSquare,
  Bell, Eye, Link2, AlertTriangle, Loader2, ArrowLeft,
  Shield, FileText, Settings, HelpCircle, Edit, Phone,
  Mail, MapPin, Lock, BellRing, RotateCcw, Receipt,
  Activity, Star, ClipboardCheck, Download, Send, Timer,
  Filter, PhoneCall, UserPlus, X, Save
} from 'lucide-react'
import { useState, useMemo } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Child {
  id: string; name: string; grade: string; section: string; rollNo: string;
  school: string; board: string; avatar: string; progress: number; attendance: number;
  subjects: SubjectProgress[]; teacherComments: TeacherComment[]; reportCards: ReportCard[];
}

interface SubjectProgress {
  id: string; name: string; progress: number; grade: string; marks: number; totalMarks: number;
  teacher: string; lastUpdated: string;
}

interface TeacherComment {
  id: string; teacher: string; subject: string; comment: string; date: string;
}

interface ReportCard {
  id: string; term: string; grade: string; percentage: number; rank: string;
  totalStudents: number; issuedDate: string; subjects: { name: string; marks: number; total: number; grade: string }[];
}

interface AttendanceDay { date: string; status: 'present' | 'absent' | 'late' | 'holiday' | 'noclass' }

interface FeeItem {
  id: string; childId: string; title: string; amount: number; dueDate: string;
  status: 'paid' | 'pending' | 'overdue'; paidAmount: number; paidDate?: string;
}

interface PaymentRecord {
  id: string; feeTitle: string; childName: string; amount: number; date: string;
  method: string; txnId: string; receiptNo: string;
}

interface SafetySettings {
  screenTimeLimit: number; contentFilter: string; appRestrictions: boolean;
  locationTracking: boolean; cyberBullyingAlert: boolean;
}

interface EmergencyContact {
  id: string; name: string; relation: string; phone: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const aaravSubjects: SubjectProgress[] = [
  { id: 's1', name: 'Mathematics', progress: 85, grade: 'A', marks: 92, totalMarks: 100, teacher: 'Dr. Vikram Singh', lastUpdated: '2025-03-10' },
  { id: 's2', name: 'Science', progress: 72, grade: 'B+', marks: 78, totalMarks: 100, teacher: 'Mrs. Anita Desai', lastUpdated: '2025-03-09' },
  { id: 's3', name: 'English', progress: 90, grade: 'A+', marks: 95, totalMarks: 100, teacher: 'Ms. Priya Nair', lastUpdated: '2025-03-08' },
  { id: 's4', name: 'Hindi', progress: 68, grade: 'B', marks: 72, totalMarks: 100, teacher: 'Mr. Ramesh Kumar', lastUpdated: '2025-03-07' },
  { id: 's5', name: 'Social Science', progress: 78, grade: 'B+', marks: 81, totalMarks: 100, teacher: 'Mrs. Kavitha Reddy', lastUpdated: '2025-03-06' },
  { id: 's6', name: 'Computer Science', progress: 88, grade: 'A', marks: 90, totalMarks: 100, teacher: 'Mr. Arjun Mehta', lastUpdated: '2025-03-05' },
]

const priyaSubjects: SubjectProgress[] = [
  { id: 's7', name: 'Mathematics', progress: 82, grade: 'A', marks: 88, totalMarks: 100, teacher: 'Mrs. Sunita Sharma', lastUpdated: '2025-03-10' },
  { id: 's8', name: 'EVS', progress: 91, grade: 'A+', marks: 94, totalMarks: 100, teacher: 'Ms. Ritu Verma', lastUpdated: '2025-03-09' },
  { id: 's9', name: 'English', progress: 87, grade: 'A', marks: 89, totalMarks: 100, teacher: 'Ms. Priya Nair', lastUpdated: '2025-03-08' },
  { id: 's10', name: 'Hindi', progress: 75, grade: 'B+', marks: 79, totalMarks: 100, teacher: 'Mr. Ramesh Kumar', lastUpdated: '2025-03-07' },
  { id: 's11', name: 'General Knowledge', progress: 93, grade: 'A+', marks: 96, totalMarks: 100, teacher: 'Mrs. Meena Iyer', lastUpdated: '2025-03-06' },
  { id: 's12', name: 'Art & Craft', progress: 95, grade: 'A+', marks: 98, totalMarks: 100, teacher: 'Ms. Deepa Patel', lastUpdated: '2025-03-05' },
]

const mockChildren: Child[] = [
  {
    id: 'c1', name: 'Aarav Sharma', grade: 'Grade 8', section: 'A', rollNo: '08A012',
    school: 'Delhi Public School', board: 'CBSE', avatar: '', progress: 80, attendance: 92,
    subjects: aaravSubjects,
    teacherComments: [
      { id: 'tc1', teacher: 'Dr. Vikram Singh', subject: 'Mathematics', comment: 'Aarav shows excellent problem-solving skills. Should practice more geometry problems.', date: '2025-03-10' },
      { id: 'tc2', teacher: 'Mrs. Anita Desai', subject: 'Science', comment: 'Good understanding of concepts. Needs to improve lab report writing.', date: '2025-03-08' },
      { id: 'tc3', teacher: 'Ms. Priya Nair', subject: 'English', comment: 'Outstanding essay writing! Encourage more reading at home.', date: '2025-03-05' },
    ],
    reportCards: [
      {
        id: 'rc1', term: 'Term 1 (Apr-Sep 2024)', grade: 'Grade 8', percentage: 84.7, rank: '5th', totalStudents: 42,
        issuedDate: '2024-10-15',
        subjects: [
          { name: 'Mathematics', marks: 88, total: 100, grade: 'A' }, { name: 'Science', marks: 78, total: 100, grade: 'B+' },
          { name: 'English', marks: 95, total: 100, grade: 'A+' }, { name: 'Hindi', marks: 72, total: 100, grade: 'B' },
          { name: 'Social Science', marks: 81, total: 100, grade: 'B+' }, { name: 'Computer Science', marks: 94, total: 100, grade: 'A' },
        ]
      }
    ],
  },
  {
    id: 'c2', name: 'Priya Sharma', grade: 'Grade 5', section: 'B', rollNo: '05B008',
    school: 'Delhi Public School', board: 'CBSE', avatar: '', progress: 87, attendance: 96,
    subjects: priyaSubjects,
    teacherComments: [
      { id: 'tc4', teacher: 'Mrs. Sunita Sharma', subject: 'Mathematics', comment: 'Priya is very diligent with her calculations. Needs to work on word problems.', date: '2025-03-10' },
      { id: 'tc5', teacher: 'Ms. Ritu Verma', subject: 'EVS', comment: 'Excellent awareness of environmental issues! Very creative project submissions.', date: '2025-03-07' },
      { id: 'tc6', teacher: 'Ms. Deepa Patel', subject: 'Art & Craft', comment: 'Priya has exceptional artistic talent. Encourage her to participate in competitions.', date: '2025-03-05' },
    ],
    reportCards: [
      {
        id: 'rc2', term: 'Term 1 (Apr-Sep 2024)', grade: 'Grade 5', percentage: 90.7, rank: '3rd', totalStudents: 38,
        issuedDate: '2024-10-15',
        subjects: [
          { name: 'Mathematics', marks: 86, total: 100, grade: 'A' }, { name: 'EVS', marks: 94, total: 100, grade: 'A+' },
          { name: 'English', marks: 89, total: 100, grade: 'A' }, { name: 'Hindi', marks: 79, total: 100, grade: 'B+' },
          { name: 'General Knowledge', marks: 96, total: 100, grade: 'A+' }, { name: 'Art & Craft', marks: 100, total: 100, grade: 'A+' },
        ]
      }
    ],
  },
]

const mockNotifications = [
  { id: 'n1', title: 'Fee Payment Due', message: 'Term 2 fee payment of ₹12,000 is due by March 15, 2025', type: 'warning', category: 'fee', isRead: false, createdAt: '2025-03-10' },
  { id: 'n2', title: 'Parent-Teacher Meeting', message: 'PTM scheduled for March 20 at 10:00 AM in the school auditorium', type: 'info', category: 'event', isRead: false, createdAt: '2025-03-09' },
  { id: 'n3', title: 'Excellent Progress!', message: 'Aarav scored 95% in Mathematics unit test — top in his class!', type: 'success', category: 'academic', isRead: true, createdAt: '2025-03-08' },
  { id: 'n4', title: 'Attendance Alert', message: 'Priya was marked absent on March 7. Please inform the school if this is an error.', type: 'warning', category: 'attendance', isRead: true, createdAt: '2025-03-07' },
  { id: 'n5', title: 'Annual Sports Day', message: 'Annual sports day on March 25. All parents are invited to attend.', type: 'info', category: 'event', isRead: true, createdAt: '2025-03-06' },
]

const mockUpcomingEvents = [
  { id: 'e1', title: 'Parent-Teacher Meeting', date: '2025-03-20', time: '10:00 AM', location: 'School Auditorium' },
  { id: 'e2', title: 'Annual Sports Day', date: '2025-03-25', time: '8:30 AM', location: 'Sports Ground' },
  { id: 'e3', title: 'Science Exhibition', date: '2025-04-02', time: '9:00 AM', location: 'Science Lab Complex' },
]

// Deterministic attendance for March 2025
function generateAttendance(childId: string): AttendanceDay[] {
  const seed = childId === 'c1' ? [1,1,1,0,1,1,2,1,1,1,1,1,0,1,1,1,2,1,1,0,1,1,1,1,3,1,1,4,4,4,4] : [1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,2,1,1,1,1,1,1,1,3,1,1,1,4,4,4,4]
  return seed.map((s, i) => {
    const day = i + 1
    const dateStr = `2025-03-${String(day).padStart(2, '0')}`
    const status = s === 0 ? 'absent' : s === 1 ? 'present' : s === 2 ? 'late' : s === 3 ? 'holiday' : 'noclass'
    return { date: dateStr, status: status as AttendanceDay['status'] }
  })
}

const mockFees: FeeItem[] = [
  { id: 'f1', childId: 'c1', title: 'Tuition Fee - Term 2', amount: 12000, dueDate: '2025-03-15', status: 'pending', paidAmount: 0 },
  { id: 'f2', childId: 'c1', title: 'Lab Fee', amount: 2500, dueDate: '2025-03-20', status: 'pending', paidAmount: 0 },
  { id: 'f3', childId: 'c1', title: 'Tuition Fee - Term 1', amount: 12000, dueDate: '2025-01-15', status: 'paid', paidAmount: 12000, paidDate: '2025-01-12' },
  { id: 'f4', childId: 'c1', title: 'Sports Fee', amount: 1500, dueDate: '2025-01-10', status: 'paid', paidAmount: 1500, paidDate: '2025-01-10' },
  { id: 'f5', childId: 'c2', title: 'Tuition Fee - Term 2', amount: 10000, dueDate: '2025-03-15', status: 'pending', paidAmount: 0 },
  { id: 'f6', childId: 'c2', title: 'Activity Fee', amount: 1800, dueDate: '2025-03-20', status: 'pending', paidAmount: 0 },
  { id: 'f7', childId: 'c2', title: 'Tuition Fee - Term 1', amount: 10000, dueDate: '2025-01-15', status: 'paid', paidAmount: 10000, paidDate: '2025-01-13' },
  { id: 'f8', childId: 'c2', title: 'Library Fee', amount: 800, dueDate: '2025-02-28', status: 'overdue', paidAmount: 0 },
]

const mockPaymentHistory: PaymentRecord[] = [
  { id: 'ph1', feeTitle: 'Tuition Fee - Term 1', childName: 'Aarav Sharma', amount: 12000, date: '2025-01-12', method: 'UPI', txnId: 'TXN2025011201', receiptNo: 'RCP-2025-001' },
  { id: 'ph2', feeTitle: 'Sports Fee', childName: 'Aarav Sharma', amount: 1500, date: '2025-01-10', method: 'Credit Card', txnId: 'TXN2025011002', receiptNo: 'RCP-2025-002' },
  { id: 'ph3', feeTitle: 'Tuition Fee - Term 1', childName: 'Priya Sharma', amount: 10000, date: '2025-01-13', method: 'UPI', txnId: 'TXN2025011303', receiptNo: 'RCP-2025-003' },
  { id: 'ph4', feeTitle: 'Lab Fee (Term 1)', childName: 'Aarav Sharma', amount: 2500, date: '2024-12-05', method: 'Net Banking', txnId: 'TXN2024120504', receiptNo: 'RCP-2024-015' },
  { id: 'ph5', feeTitle: 'Activity Fee (Term 1)', childName: 'Priya Sharma', amount: 1800, date: '2024-12-06', method: 'UPI', txnId: 'TXN2024120605', receiptNo: 'RCP-2024-016' },
  { id: 'ph6', feeTitle: 'Library Fee', childName: 'Priya Sharma', amount: 800, date: '2024-11-20', method: 'Wallet', txnId: 'TXN2024112006', receiptNo: 'RCP-2024-010' },
]

const mockSafetySettings: Record<string, SafetySettings> = {
  c1: { screenTimeLimit: 120, contentFilter: 'moderate', appRestrictions: true, locationTracking: true, cyberBullyingAlert: true },
  c2: { screenTimeLimit: 90, contentFilter: 'strict', appRestrictions: true, locationTracking: true, cyberBullyingAlert: true },
}

const mockEmergencyContacts: EmergencyContact[] = [
  { id: 'ec1', name: 'Suresh Sharma', relation: 'Father', phone: '+91 9876543210' },
  { id: 'ec2', name: 'Meera Sharma', relation: 'Mother', phone: '+91 9876543211' },
  { id: 'ec3', name: 'Rajesh Sharma', relation: 'Uncle', phone: '+91 9876543212' },
]

const mockAttendanceRecords = [
  { id: 'a1', date: '2025-03-10', status: 'present', checkIn: '08:02 AM', checkOut: '03:15 PM', child: 'Aarav' },
  { id: 'a2', date: '2025-03-10', status: 'present', checkIn: '08:05 AM', checkOut: '03:10 PM', child: 'Priya' },
  { id: 'a3', date: '2025-03-09', status: 'present', checkIn: '08:00 AM', checkOut: '03:20 PM', child: 'Aarav' },
  { id: 'a4', date: '2025-03-09', status: 'late', checkIn: '08:40 AM', checkOut: '03:15 PM', child: 'Priya' },
  { id: 'a5', date: '2025-03-07', status: 'absent', checkIn: '-', checkOut: '-', child: 'Priya' },
  { id: 'a6', date: '2025-03-07', status: 'present', checkIn: '07:58 AM', checkOut: '03:20 PM', child: 'Aarav' },
  { id: 'a7', date: '2025-03-06', status: 'late', checkIn: '08:45 AM', checkOut: '03:15 PM', child: 'Aarav' },
  { id: 'a8', date: '2025-03-06', status: 'present', checkIn: '08:00 AM', checkOut: '03:10 PM', child: 'Priya' },
  { id: 'a9', date: '2025-03-05', status: 'present', checkIn: '07:58 AM', checkOut: '03:20 PM', child: 'Aarav' },
  { id: 'a10', date: '2025-03-05', status: 'present', checkIn: '08:03 AM', checkOut: '03:12 PM', child: 'Priya' },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatCurrency(n: number) {
  return `₹${n.toLocaleString('en-IN')}`
}

const statusColor: Record<string, string> = {
  paid: 'bg-emerald-100 text-emerald-700', pending: 'bg-amber-100 text-amber-700',
  overdue: 'bg-red-100 text-red-700', approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700', processing: 'bg-amber-100 text-amber-700',
}

const attColor: Record<string, string> = {
  present: 'bg-emerald-500 text-white', absent: 'bg-red-500 text-white',
  late: 'bg-amber-500 text-white', holiday: 'bg-purple-400 text-white',
  noclass: 'bg-gray-200 text-gray-400',
}

const attDotColor: Record<string, string> = {
  present: 'bg-emerald-500', absent: 'bg-red-500', late: 'bg-amber-500',
  holiday: 'bg-purple-400', noclass: 'bg-gray-200',
}

const gradeColor = (g: string) => {
  if (g.startsWith('A')) return 'bg-emerald-100 text-emerald-700'
  if (g.startsWith('B')) return 'bg-teal-100 text-teal-700'
  return 'bg-amber-100 text-amber-700'
}

// ─── Parent Portal ────────────────────────────────────────────────────────────

export function ParentPortal() {
  const { currentTab, currentScreen, screenParams, setCurrentScreen, setCurrentTab, currentUser } = useAppStore()
  const { toast } = useToast()

  const [selectedChild, setSelectedChild] = useState(mockChildren[0])
  const [payingFee, setPayingFee] = useState<string | null>(null)
  const [refundReason, setRefundReason] = useState('')
  const [refundFeeId, setRefundFeeId] = useState<string | null>(null)
  const [reportCategory, setReportCategory] = useState('')
  const [reportChildId, setReportChildId] = useState('c1')
  const [reportDetails, setReportDetails] = useState('')
  const [reportSubmitted, setReportSubmitted] = useState(false)
  const [linkInviteCode, setLinkInviteCode] = useState('')
  const [linkLoading, setLinkLoading] = useState(false)
  const [consentStates, setConsentStates] = useState<Record<string, boolean>>({ cs1: true, cs2: false, cs3: true, cs4: true })
  const [notifPrefs, setNotifPrefs] = useState({ email: true, sms: false, push: true, fee: true, attendance: true, academic: true, social: true, system: true })
  const [safetySettings, setSafetySettings] = useState(mockSafetySettings)
  const [absenceChildId, setAbsenceChildId] = useState('c1')
  const [absenceDate, setAbsenceDate] = useState('')
  const [absenceReason, setAbsenceReason] = useState('')
  const [showAddChildDialog, setShowAddChildDialog] = useState(false)
  const [showReportCard, setShowReportCard] = useState<string | null>(null)
  const [addEmergencyOpen, setAddEmergencyOpen] = useState(false)
  const [newContact, setNewContact] = useState({ name: '', relation: '', phone: '' })
  const [emergencyContacts, setEmergencyContacts] = useState(mockEmergencyContacts)
  const [feeFilterChild, setFeeFilterChild] = useState<string>('all')

  const navigate = (screen: string, params?: Record<string, string>) => setCurrentScreen(screen, params)

  const aaravAttendance = useMemo(() => generateAttendance('c1'), [])
  const priyaAttendance = useMemo(() => generateAttendance('c2'), [])
  const currentAttendance = selectedChild.id === 'c1' ? aaravAttendance : priyaAttendance

  // ─── Tab: Dashboard ─────────────────────────────────────────────────────────
  if (currentTab === 'dashboard') {
    if (currentScreen === 'notifications') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Notifications</h2>
          </div>
          <div className="space-y-3">
            {mockNotifications.map(n => (
              <Card key={n.id} className={`transition-all ${!n.isRead ? 'border-emerald-200 bg-emerald-50/30' : ''}`}>
                <CardContent className="p-4 flex items-start gap-3">
                  <div className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${n.type === 'success' ? 'bg-emerald-500' : n.type === 'warning' ? 'bg-amber-500' : 'bg-teal-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{n.title}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(n.createdAt)}</p>
                  </div>
                  <Badge variant="secondary" className="text-xs capitalize flex-shrink-0">{n.category}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )
    }

    if (currentScreen === 'events') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Upcoming Events</h2>
          </div>
          <div className="space-y-3">
            {mockUpcomingEvents.map(e => (
              <Card key={e.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-lg bg-teal-50 flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-xs text-teal-600 font-medium">{new Date(e.date).toLocaleDateString('en-IN', { month: 'short' })}</span>
                      <span className="text-lg font-bold text-teal-700">{new Date(e.date).getDate()}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{e.title}</p>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{e.time}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{e.location}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )
    }

    // Dashboard main
    const unreadNotifs = mockNotifications.filter(n => !n.isRead).length
    const totalPending = mockFees.filter(f => f.status === 'pending' || f.status === 'overdue').reduce((s, f) => s + (f.amount - f.paidAmount), 0)
    const avgAttendance = Math.round((mockChildren[0].attendance + mockChildren[1].attendance) / 2)

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Welcome, {currentUser?.name || 'Parent'} 👋</h2>
          <p className="text-muted-foreground mt-1">Here&apos;s an overview of your children&apos;s progress</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Children', value: mockChildren.length, icon: <Users className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Avg Attendance', value: `${avgAttendance}%`, icon: <CheckCircle className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50' },
            { label: 'Pending Fees', value: formatCurrency(totalPending), icon: <Wallet className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50' },
            { label: 'Events', value: mockUpcomingEvents.length, icon: <Calendar className="h-5 w-5" />, color: 'text-purple-600 bg-purple-50' },
          ].map(s => (
            <Card key={s.label} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${s.color}`}>{s.icon}</div>
                <div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Children Cards */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Your Children</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {mockChildren.map(c => (
              <Card key={c.id} className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-emerald-500"
                onClick={() => { setSelectedChild(c); setCurrentTab('progress') }}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="h-11 w-11"><AvatarFallback className="bg-emerald-100 text-emerald-700 font-semibold">{c.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                    <div>
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.grade} • {c.section} • Roll #{c.rollNo}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Progress</p>
                      <Progress value={c.progress} className="h-2 mt-1" />
                      <p className="text-xs font-medium mt-0.5">{c.progress}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Attendance</p>
                      <div className="flex items-center gap-1 mt-1"><CheckCircle className="h-3 w-3 text-emerald-500" /><span className="text-sm font-medium">{c.attendance}%</span></div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">School</p>
                      <p className="text-xs font-medium mt-1">{c.board}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="mt-2 text-emerald-600 p-0 h-auto" onClick={e => { e.stopPropagation(); setSelectedChild(c); setCurrentTab('progress') }}>
                    View Progress <ChevronRight className="h-3 w-3 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Notifications + Events */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Notifications</h3>
              <Button variant="ghost" size="sm" onClick={() => navigate('notifications')} className="text-emerald-600">
                View All <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
            <div className="space-y-2">
              {mockNotifications.slice(0, 3).map(n => (
                <Card key={n.id} className={`${!n.isRead ? 'border-emerald-200 bg-emerald-50/20' : ''}`}>
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className={`h-2 w-2 rounded-full flex-shrink-0 ${attDotColor[n.type === 'success' ? 'present' : n.type === 'warning' ? 'absent' : 'late']}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{n.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{n.message}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {unreadNotifs > 0 && <Badge variant="secondary" className="mt-2 bg-emerald-100 text-emerald-700">{unreadNotifs} unread</Badge>}
          </div>
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Upcoming Events</h3>
              <Button variant="ghost" size="sm" onClick={() => navigate('events')} className="text-emerald-600">
                View All <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
            <div className="space-y-2">
              {mockUpcomingEvents.map(e => (
                <Card key={e.id}>
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-teal-50 flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-[10px] text-teal-600 font-medium">{new Date(e.date).toLocaleDateString('en-IN', { month: 'short' })}</span>
                      <span className="text-sm font-bold text-teal-700">{new Date(e.date).getDate()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{e.title}</p>
                      <p className="text-xs text-muted-foreground">{e.time} • {e.location}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Pay Fees', icon: <CreditCard className="h-5 w-5" />, action: () => setCurrentTab('fees'), color: 'text-amber-600 bg-amber-50' },
                { label: 'Check Attendance', icon: <Calendar className="h-5 w-5" />, action: () => setCurrentTab('attendance'), color: 'text-emerald-600 bg-emerald-50' },
                { label: 'Messages', icon: <MessageSquare className="h-5 w-5" />, action: () => setCurrentTab('messages'), color: 'text-teal-600 bg-teal-50' },
                { label: 'Safety', icon: <Shield className="h-5 w-5" />, action: () => setCurrentTab('safety'), color: 'text-purple-600 bg-purple-50' },
              ].map(a => (
                <Button key={a.label} variant="outline" className="h-auto py-3 flex-col gap-2" onClick={a.action}>
                  <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${a.color}`}>{a.icon}</div>
                  <span className="text-xs">{a.label}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Tab: Progress ──────────────────────────────────────────────────────────
  if (currentTab === 'progress') {
    if (currentScreen === 'detail') {
      const childId = screenParams?.childId || selectedChild.id
      const child = mockChildren.find(c => c.id === childId) || selectedChild
      const totalMarks = child.subjects.reduce((s, sub) => s + sub.totalMarks, 0)
      const obtainedMarks = child.subjects.reduce((s, sub) => s + sub.marks, 0)
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <Avatar className="h-8 w-8"><AvatarFallback className="bg-emerald-100 text-emerald-700">{child.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
            <div>
              <h2 className="text-2xl font-bold">{child.name}</h2>
              <p className="text-sm text-muted-foreground">{child.grade} • {child.section} • {child.school}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{child.progress}%</p><p className="text-xs text-muted-foreground">Overall Progress</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-teal-600">{Math.round(obtainedMarks / totalMarks * 100)}%</p><p className="text-xs text-muted-foreground">Average Marks</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">{child.attendance}%</p><p className="text-xs text-muted-foreground">Attendance</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-purple-600">{child.subjects.length}</p><p className="text-xs text-muted-foreground">Subjects</p></CardContent></Card>
          </div>

          {/* Subject-wise Progress with CSS Bar Charts */}
          <Card>
            <CardHeader><CardTitle className="text-base">Subject Performance</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {child.subjects.map(sub => (
                <div key={sub.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium">{sub.name}</span>
                      <span className="text-xs text-muted-foreground ml-2">{sub.marks}/{sub.totalMarks}</span>
                    </div>
                    <Badge className={`${gradeColor(sub.grade)} text-xs`}>{sub.grade}</Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden relative">
                      <div className="h-full rounded-full bg-emerald-500 transition-all flex items-center justify-end pr-2" style={{ width: `${sub.progress}%` }}>
                        <span className="text-[10px] font-bold text-white">{sub.progress}%</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">Teacher: {sub.teacher} • Updated: {formatDate(sub.lastUpdated)}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Marks Bar Chart */}
          <Card>
            <CardHeader><CardTitle className="text-base">Marks Distribution</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-end gap-2 h-48">
                {child.subjects.map(sub => (
                  <div key={sub.id} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs font-bold">{sub.marks}</span>
                    <div className="w-full bg-gray-100 rounded-t-md relative" style={{ height: '100%' }}>
                      <div className="absolute bottom-0 w-full rounded-t-md bg-emerald-500 transition-all" style={{ height: `${(sub.marks / sub.totalMarks) * 100}%` }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground text-center leading-tight">{sub.name.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Teacher Comments */}
          <Card>
            <CardHeader><CardTitle className="text-base">Teacher Comments</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {child.teacherComments.map(tc => (
                <div key={tc.id} className="p-3 rounded-lg bg-muted/50 border-l-4 border-l-teal-500">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium">{tc.teacher}</p>
                    <span className="text-xs text-muted-foreground">{formatDate(tc.date)}</span>
                  </div>
                  <Badge variant="secondary" className="mb-1 text-xs bg-teal-50 text-teal-700">{tc.subject}</Badge>
                  <p className="text-sm text-muted-foreground">{tc.comment}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Report Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Report Cards</CardTitle>
            </CardHeader>
            <CardContent>
              {child.reportCards.map(rc => (
                <div key={rc.id} className="p-4 rounded-lg border mb-3 last:mb-0">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-semibold">{rc.term}</p>
                      <p className="text-sm text-muted-foreground">{rc.grade} • Issued: {formatDate(rc.issuedDate)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-emerald-600">{rc.percentage}%</p>
                      <p className="text-sm text-muted-foreground">Rank: {rc.rank} of {rc.totalStudents}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="mt-1" onClick={() => setShowReportCard(rc.id)}>
                    <Eye className="h-3 w-3 mr-1" />View Details
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Report Card Detail Dialog */}
          <Dialog open={!!showReportCard} onOpenChange={() => setShowReportCard(null)}>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Report Card Details</DialogTitle></DialogHeader>
              {(() => {
                const rc = child.reportCards.find(r => r.id === showReportCard)
                if (!rc) return null
                return (
                  <div className="space-y-4">
                    <div className="text-center p-4 bg-emerald-50 rounded-lg">
                      <p className="text-sm text-muted-foreground">{rc.term}</p>
                      <p className="text-3xl font-bold text-emerald-600">{rc.percentage}%</p>
                      <p className="text-sm text-muted-foreground">Rank: {rc.rank} of {rc.totalStudents} students</p>
                    </div>
                    <Table>
                      <TableHeader><TableRow><TableHead>Subject</TableHead><TableHead>Marks</TableHead><TableHead>Grade</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {rc.subjects.map((s, i) => (
                          <TableRow key={i}><TableCell className="font-medium">{s.name}</TableCell><TableCell>{s.marks}/{s.total}</TableCell><TableCell><Badge className={`${gradeColor(s.grade)} text-xs`}>{s.grade}</Badge></TableCell></TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Report card downloaded!' }); setShowReportCard(null) }}>
                      <Download className="h-4 w-4 mr-2" />Download Report Card
                    </Button>
                  </div>
                )
              })()}
            </DialogContent>
          </Dialog>
        </div>
      )
    }

    // Progress main
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-2xl font-bold">Progress</h2>
          <Select value={selectedChild.id} onValueChange={v => setSelectedChild(mockChildren.find(c => c.id === v) || mockChildren[0])}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>{mockChildren.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({c.grade})</SelectItem>)}</SelectContent>
          </Select>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{selectedChild.progress}%</p><p className="text-xs text-muted-foreground">Overall Progress</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-teal-600">{Math.round(selectedChild.subjects.reduce((s, sub) => s + sub.marks, 0) / selectedChild.subjects.reduce((s, sub) => s + sub.totalMarks, 0) * 100)}%</p><p className="text-xs text-muted-foreground">Average Marks</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">{selectedChild.attendance}%</p><p className="text-xs text-muted-foreground">Attendance</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-purple-600">{selectedChild.subjects.filter(s => s.progress >= 80).length}/{selectedChild.subjects.length}</p><p className="text-xs text-muted-foreground">Subjects ≥ 80%</p></CardContent></Card>
        </div>

        {/* Subject Progress Bars */}
        <Card>
          <CardHeader><CardTitle className="text-base">Subject Progress</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {selectedChild.subjects.map(sub => (
              <div key={sub.id} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{sub.name}</span>
                  <div className="flex items-center gap-2">
                    <Badge className={`${gradeColor(sub.grade)} text-xs`}>{sub.grade}</Badge>
                    <span className="text-xs text-muted-foreground">{sub.marks}/{sub.totalMarks}</span>
                  </div>
                </div>
                <Progress value={sub.progress} className="h-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{sub.progress}% complete</span>
                  <span>By {sub.teacher}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Grade Overview Bar Chart */}
        <Card>
          <CardHeader><CardTitle className="text-base">Grade Overview</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-40">
              {selectedChild.subjects.map(sub => (
                <div key={sub.id} className="flex-1 flex flex-col items-center gap-1 group">
                  <span className="text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">{sub.marks}%</span>
                  <div className="w-full bg-gray-100 rounded-t-md relative" style={{ height: '100%' }}>
                    <div className="absolute bottom-0 w-full rounded-t-md bg-emerald-500 transition-all group-hover:bg-emerald-600" style={{ height: `${(sub.marks / sub.totalMarks) * 100}%` }} />
                  </div>
                  <span className="text-[10px] text-muted-foreground text-center leading-tight mt-1">{sub.name.length > 6 ? sub.name.substring(0, 6) + '.' : sub.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Teacher Comments */}
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Teacher Comments</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {selectedChild.teacherComments.slice(0, 2).map(tc => (
              <div key={tc.id} className="p-3 rounded-lg bg-muted/50 border-l-4 border-l-teal-500">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium">{tc.teacher} <Badge variant="secondary" className="text-xs ml-1 bg-teal-50 text-teal-700">{tc.subject}</Badge></p>
                  <span className="text-xs text-muted-foreground">{formatDate(tc.date)}</span>
                </div>
                <p className="text-sm text-muted-foreground">{tc.comment}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('detail', { childId: selectedChild.id })}>
          View Detailed Progress <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    )
  }

  // ─── Tab: Attendance ────────────────────────────────────────────────────────
  if (currentTab === 'attendance') {
    if (currentScreen === 'detail') {
      const filteredRecords = mockAttendanceRecords.filter(r =>
        (selectedChild.id === 'c1' && r.child === 'Aarav') || (selectedChild.id === 'c2' && r.child === 'Priya')
      )
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Attendance Records — {selectedChild.name}</h2>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Status</TableHead><TableHead>Check In</TableHead><TableHead>Check Out</TableHead></TableRow></TableHeader>
                <TableBody>
                  {filteredRecords.map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{formatDate(r.date)}</TableCell>
                      <TableCell><Badge className={`${statusColor[r.status] || ''} capitalize`}>{r.status}</Badge></TableCell>
                      <TableCell>{r.checkIn}</TableCell>
                      <TableCell>{r.checkOut}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'report-absence') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Report Absence</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="space-y-2">
                <Label>Select Child</Label>
                <Select value={absenceChildId} onValueChange={setAbsenceChildId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{mockChildren.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date of Absence</Label>
                <Input type="date" value={absenceDate} onChange={e => setAbsenceDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Reason</Label>
                <Select defaultValue="health">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="health">Health/Illness</SelectItem>
                    <SelectItem value="family">Family Emergency</SelectItem>
                    <SelectItem value="vacation">Vacation/Travel</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Additional Details</Label>
                <Textarea placeholder="Provide any additional details about the absence..." value={absenceReason} onChange={e => setAbsenceReason(e.target.value)} />
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={!absenceDate}
                onClick={() => { toast({ title: 'Absence reported successfully', description: `${mockChildren.find(c => c.id === absenceChildId)?.name} — ${formatDate(absenceDate)}` }); navigate('') }}>
                <Send className="h-4 w-4 mr-2" />Submit Absence Report
              </Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Attendance main
    const presentCount = currentAttendance.filter(a => a.status === 'present').length
    const absentCount = currentAttendance.filter(a => a.status === 'absent').length
    const lateCount = currentAttendance.filter(a => a.status === 'late').length
    const workingDays = currentAttendance.filter(a => a.status !== 'holiday' && a.status !== 'noclass').length
    const attPercentage = workingDays > 0 ? Math.round(presentCount / workingDays * 100) : 0

    // March 2025: starts on Saturday (day index 6 in 0=Sun)
    const marchFirstDayOffset = 6 // Saturday = 6th column (0-indexed from Sunday)
    // For Mon-start: Sat = index 5
    const dayOffset = marchFirstDayOffset === 0 ? 6 : marchFirstDayOffset - 1

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-2xl font-bold">Attendance</h2>
          <Select value={selectedChild.id} onValueChange={v => setSelectedChild(mockChildren.find(c => c.id === v) || mockChildren[0])}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>{mockChildren.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{attPercentage}%</p><p className="text-xs text-muted-foreground">Attendance Rate</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{presentCount}</p><p className="text-xs text-muted-foreground">Present</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-red-600">{absentCount}</p><p className="text-xs text-muted-foreground">Absent</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">{lateCount}</p><p className="text-xs text-muted-foreground">Late</p></CardContent></Card>
        </div>

        {/* Monthly Summary Bar */}
        <Card>
          <CardHeader><CardTitle className="text-base">Monthly Summary</CardTitle></CardHeader>
          <CardContent>
            <div className="h-8 w-full rounded-full overflow-hidden flex bg-gray-100">
              {presentCount > 0 && <div className="bg-emerald-500 transition-all" style={{ width: `${(presentCount / 31) * 100}%` }} title={`Present: ${presentCount}`} />}
              {absentCount > 0 && <div className="bg-red-500 transition-all" style={{ width: `${(absentCount / 31) * 100}%` }} title={`Absent: ${absentCount}`} />}
              {lateCount > 0 && <div className="bg-amber-500 transition-all" style={{ width: `${(lateCount / 31) * 100}%` }} title={`Late: ${lateCount}`} />}
            </div>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-emerald-500" /><span className="text-xs">Present ({presentCount})</span></div>
              <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-red-500" /><span className="text-xs">Absent ({absentCount})</span></div>
              <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-amber-500" /><span className="text-xs">Late ({lateCount})</span></div>
              <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-purple-400" /><span className="text-xs">Holiday</span></div>
              <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-gray-200" /><span className="text-xs">No Class</span></div>
            </div>
          </CardContent>
        </Card>

        {/* Calendar Grid */}
        <Card>
          <CardHeader><CardTitle className="text-base">March 2025 — {selectedChild.name}</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1.5">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>
              ))}
              {Array.from({ length: dayOffset }, (_, i) => <div key={`e${i}`} />)}
              {currentAttendance.map(a => {
                const day = new Date(a.date).getDate()
                const isWeekend = new Date(a.date).getDay() === 0
                return (
                  <div key={a.date} className={`h-9 w-full rounded-md flex items-center justify-center text-xs font-medium ${attColor[a.status]} ${isWeekend ? 'opacity-80' : ''}`}
                    title={`${formatDate(a.date)} — ${a.status}`}>
                    {day}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('detail')}>
            View Detailed Records <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
          <Button variant="outline" onClick={() => navigate('report-absence')}>
            <AlertCircle className="h-4 w-4 mr-2" />Report Absence
          </Button>
        </div>
      </div>
    )
  }

  // ─── Tab: Fees ──────────────────────────────────────────────────────────────
  if (currentTab === 'fees') {
    const filteredFees = feeFilterChild === 'all' ? mockFees : mockFees.filter(f => f.childId === feeFilterChild)

    if (currentScreen === 'pay') {
      const feeId = screenParams?.feeId
      const fee = mockFees.find(f => f.id === feeId)
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Pay Fee</h2>
          </div>
          {fee && (
            <Card>
              <CardHeader><CardTitle className="text-base">{fee.title}</CardTitle><CardDescription>Due: {formatDate(fee.dueDate)}</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                <div className="text-3xl font-bold text-emerald-600">{formatCurrency(fee.amount)}</div>
                <Separator />
                <div className="space-y-3">
                  <Label>Payment Method</Label>
                  <Select defaultValue="upi">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="upi">UPI (GPay / PhonePe / Paytm)</SelectItem>
                      <SelectItem value="card">Credit/Debit Card</SelectItem>
                      <SelectItem value="netbanking">Net Banking</SelectItem>
                      <SelectItem value="wallet">Wallet</SelectItem>
                    </SelectContent>
                  </Select>
                  <Label>UPI ID / Card Number</Label>
                  <Input placeholder="Enter payment details" />
                </div>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => { setPayingFee(feeId); setTimeout(() => { setPayingFee(null); toast({ title: 'Payment successful!', description: `${fee.title} — ${formatCurrency(fee.amount)}` }); navigate('history') }, 2000) }}
                  disabled={!!payingFee}>
                  {payingFee ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing...</> : <>Pay {formatCurrency(fee.amount)}</>}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )
    }

    if (currentScreen === 'history') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Payment History</h2>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Fee</TableHead><TableHead>Child</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead><TableHead>Method</TableHead><TableHead>Receipt</TableHead></TableRow></TableHeader>
                <TableBody>
                  {mockPaymentHistory.map(p => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.feeTitle}</TableCell>
                      <TableCell>{p.childName}</TableCell>
                      <TableCell>{formatCurrency(p.amount)}</TableCell>
                      <TableCell>{formatDate(p.date)}</TableCell>
                      <TableCell><Badge variant="secondary" className="text-xs">{p.method}</Badge></TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => toast({ title: 'Receipt downloaded', description: `Receipt ${p.receiptNo}` })}>
                          <Download className="h-3 w-3 mr-1" />{p.receiptNo}
                        </Button>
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

    if (currentScreen === 'refund') {
      const paidFees = mockFees.filter(f => f.status === 'paid')
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Request Refund</h2>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base">Submit Refund Request</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Select Paid Fee</Label>
                <Select value={refundFeeId || ''} onValueChange={setRefundFeeId}>
                  <SelectTrigger><SelectValue placeholder="Select a paid fee" /></SelectTrigger>
                  <SelectContent>{paidFees.map(f => <SelectItem key={f.id} value={f.id}>{f.title} — {formatCurrency(f.amount)}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Reason</Label>
                <Textarea placeholder="Explain why you need a refund..." value={refundReason} onChange={e => setRefundReason(e.target.value)} />
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700"
                onClick={() => { toast({ title: 'Refund request submitted', description: 'You will be notified once it is processed.' }); setRefundReason(''); setRefundFeeId(null); navigate('') }}
                disabled={!refundFeeId || !refundReason}>
                Submit Refund Request
              </Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Fees main
    const totalPending = filteredFees.filter(f => f.status === 'pending' || f.status === 'overdue').reduce((s, f) => s + (f.amount - f.paidAmount), 0)
    const totalPaid = filteredFees.filter(f => f.status === 'paid').reduce((s, f) => s + f.paidAmount, 0)
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-2xl font-bold">Fees</h2>
          <Select value={feeFilterChild} onValueChange={setFeeFilterChild}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Children</SelectItem>
              <SelectItem value="c1">Aarav</SelectItem>
              <SelectItem value="c2">Priya</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4">
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">{formatCurrency(totalPending)}</p><p className="text-xs text-muted-foreground">Pending</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalPaid)}</p><p className="text-xs text-muted-foreground">Paid</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{filteredFees.length}</p><p className="text-xs text-muted-foreground">Total Items</p></CardContent></Card>
        </div>

        {/* Fee Breakdown Chart */}
        <Card>
          <CardHeader><CardTitle className="text-base">Fee Breakdown</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredFees.map(f => {
                const childName = mockChildren.find(c => c.id === f.childId)?.name.split(' ')[0] || ''
                return (
                  <div key={f.id} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-20 truncate">{childName}</span>
                    <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden relative">
                      <div className={`h-full rounded-full ${f.status === 'paid' ? 'bg-emerald-500' : f.status === 'overdue' ? 'bg-red-500' : 'bg-amber-500'}`}
                        style={{ width: `${(f.amount / 15000) * 100}%` }} />
                    </div>
                    <span className="text-xs font-medium w-20 text-right">{formatCurrency(f.amount)}</span>
                    <Badge className={`${statusColor[f.status]} text-[10px] capitalize w-16 justify-center`}>{f.status}</Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Fee Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Fee</TableHead><TableHead>Child</TableHead><TableHead>Amount</TableHead><TableHead>Due Date</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {filteredFees.map(f => (
                  <TableRow key={f.id}>
                    <TableCell className="font-medium">{f.title}</TableCell>
                    <TableCell>{mockChildren.find(c => c.id === f.childId)?.name.split(' ')[0]}</TableCell>
                    <TableCell>{formatCurrency(f.amount)}</TableCell>
                    <TableCell>{formatDate(f.dueDate)}</TableCell>
                    <TableCell><Badge className={`${statusColor[f.status]} capitalize`}>{f.status}</Badge></TableCell>
                    <TableCell>
                      {f.status === 'pending' || f.status === 'overdue' ? (
                        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('pay', { feeId: f.id })}>Pay</Button>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => navigate('refund', { feeId: f.id })}>Refund</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" className="w-full" onClick={() => navigate('history')}><Receipt className="h-4 w-4 mr-2" />Payment History</Button>
          <Button variant="outline" className="w-full" onClick={() => navigate('refund')}><RotateCcw className="h-4 w-4 mr-2" />Request Refund</Button>
        </div>
      </div>
    )
  }

  // ─── Tab: Messages ──────────────────────────────────────────────────────────
  if (currentTab === 'messages') {
    return <ChatPanel />
  }

  // ─── Tab: Safety ────────────────────────────────────────────────────────────
  if (currentTab === 'safety') {
    if (currentScreen === 'report') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Report a Concern</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={reportCategory} onValueChange={setReportCategory}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bullying">Bullying</SelectItem>
                    <SelectItem value="safety">Safety Concern</SelectItem>
                    <SelectItem value="health">Health Issue</SelectItem>
                    <SelectItem value="academic">Academic Concern</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Child</Label>
                <Select value={reportChildId} onValueChange={setReportChildId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{mockChildren.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Details</Label>
                <Textarea placeholder="Describe the concern in detail..." rows={5} value={reportDetails} onChange={e => setReportDetails(e.target.value)} />
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={!reportCategory || !reportDetails}
                onClick={() => { setReportSubmitted(true); setTimeout(() => { setReportSubmitted(false); toast({ title: 'Concern reported', description: 'We will investigate promptly and notify you.' }); navigate('') }, 1500) }}>
                {reportSubmitted ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Submitting...</> : <><AlertTriangle className="h-4 w-4 mr-2" />Submit Report</>}
              </Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'consent') {
      const consents = [
        { id: 'cs1', title: 'Field Trip — Science Museum', description: 'One-day educational trip on March 22', child: 'Aarav Sharma' },
        { id: 'cs2', title: 'Photography & Media Release', description: 'Allow photos/videos for school publications', child: 'Aarav Sharma' },
        { id: 'cs3', title: 'Sports Day Participation', description: 'Annual sports day on March 25', child: 'Priya Sharma' },
        { id: 'cs4', title: 'Medical Emergency Treatment', description: 'Authorize basic first aid treatment', child: 'Priya Sharma' },
      ]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Consent Management</h2>
          </div>
          <div className="space-y-3">
            {consents.map(c => (
              <Card key={c.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{c.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{c.description}</p>
                      <Badge variant="secondary" className="mt-1 text-xs bg-emerald-50 text-emerald-700">{c.child}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{consentStates[c.id] ? 'Given' : 'Not Given'}</span>
                      <Switch checked={consentStates[c.id]} onCheckedChange={v => {
                        setConsentStates(p => ({ ...p, [c.id]: v }))
                        toast({ title: v ? 'Consent given' : 'Consent withdrawn', description: c.title })
                      }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )
    }

    if (currentScreen === 'screen-time') {
      const settings = safetySettings[selectedChild.id]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Screen Time & Content Filtering</h2>
          </div>
          <div className="flex items-center gap-3 mb-2">
            <Label>Select Child:</Label>
            <Select value={selectedChild.id} onValueChange={v => setSelectedChild(mockChildren.find(c => c.id === v) || mockChildren[0])}>
              <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent>{mockChildren.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base"><Timer className="h-4 w-4 inline mr-2" />Screen Time Limit</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Daily screen time limit</span>
                <span className="text-lg font-bold text-emerald-600">{settings.screenTimeLimit} min</span>
              </div>
              <Input type="range" min={30} max={300} step={15} value={settings.screenTimeLimit}
                onChange={e => setSafetySettings(p => ({ ...p, [selectedChild.id]: { ...p[selectedChild.id], screenTimeLimit: Number(e.target.value) } }))}
                className="w-full" />
              <div className="flex justify-between text-xs text-muted-foreground"><span>30 min</span><span>5 hrs</span></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base"><Filter className="h-4 w-4 inline mr-2" />Content Filtering</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Filter Level</Label>
                <Select value={settings.contentFilter} onValueChange={v => setSafetySettings(p => ({ ...p, [selectedChild.id]: { ...p[selectedChild.id], contentFilter: v } }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="strict">Strict (Block all inappropriate content)</SelectItem>
                    <SelectItem value="moderate">Moderate (Block adult content)</SelectItem>
                    <SelectItem value="light">Light (Block only dangerous content)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium">App Restrictions</p><p className="text-xs text-muted-foreground">Block specific apps during study time</p></div>
                <Switch checked={settings.appRestrictions} onCheckedChange={v => setSafetySettings(p => ({ ...p, [selectedChild.id]: { ...p[selectedChild.id], appRestrictions: v } }))} />
              </div>
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium">Location Tracking</p><p className="text-xs text-muted-foreground">Track child&apos;s location during school hours</p></div>
                <Switch checked={settings.locationTracking} onCheckedChange={v => setSafetySettings(p => ({ ...p, [selectedChild.id]: { ...p[selectedChild.id], locationTracking: v } }))} />
              </div>
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium">Cyber Bullying Alerts</p><p className="text-xs text-muted-foreground">Get alerts if bullying is detected</p></div>
                <Switch checked={settings.cyberBullyingAlert} onCheckedChange={v => setSafetySettings(p => ({ ...p, [selectedChild.id]: { ...p[selectedChild.id], cyberBullyingAlert: v } }))} />
              </div>
            </CardContent>
          </Card>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Safety settings saved', description: `Settings updated for ${selectedChild.name}` }) }}>
            <Save className="h-4 w-4 mr-2" />Save Settings
          </Button>
        </div>
      )
    }

    if (currentScreen === 'emergency') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Emergency Contacts</h2>
          </div>
          <div className="space-y-3">
            {emergencyContacts.map(c => (
              <Card key={c.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-red-50 flex items-center justify-center"><PhoneCall className="h-5 w-5 text-red-600" /></div>
                    <div>
                      <p className="font-medium text-sm">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.relation} • {c.phone}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="text-red-500" onClick={() => { setEmergencyContacts(prev => prev.filter(ec => ec.id !== c.id)); toast({ title: 'Contact removed' }) }}>
                    <X className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          <Dialog open={addEmergencyOpen} onOpenChange={setAddEmergencyOpen}>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Emergency Contact</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="space-y-2"><Label>Name</Label><Input placeholder="Contact name" value={newContact.name} onChange={e => setNewContact(p => ({ ...p, name: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Relation</Label><Input placeholder="e.g., Uncle, Aunt" value={newContact.relation} onChange={e => setNewContact(p => ({ ...p, relation: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Phone</Label><Input placeholder="+91 XXXXXXXXXX" value={newContact.phone} onChange={e => setNewContact(p => ({ ...p, phone: e.target.value }))} /></div>
              </div>
              <DialogFooter>
                <Button className="bg-emerald-600 hover:bg-emerald-700" disabled={!newContact.name || !newContact.phone}
                  onClick={() => { setEmergencyContacts(p => [...p, { id: `ec${Date.now()}`, ...newContact }]); setNewContact({ name: '', relation: '', phone: '' }); setAddEmergencyOpen(false); toast({ title: 'Emergency contact added' }) }}>
                  Add Contact
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline" className="w-full" onClick={() => setAddEmergencyOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" />Add Emergency Contact
          </Button>
        </div>
      )
    }

    // Safety main
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Safety Center</h2>
        <Alert className="border-emerald-200 bg-emerald-50">
          <Shield className="h-4 w-4 text-emerald-600" />
          <AlertDescription className="text-emerald-800">Your children&apos;s safety is our top priority. Report any concerns and we&apos;ll investigate promptly.</AlertDescription>
        </Alert>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { screen: 'report', icon: <AlertTriangle className="h-10 w-10 text-amber-500" />, title: 'Report a Concern', desc: 'Bullying, safety, health, or academic concerns' },
            { screen: 'consent', icon: <ClipboardCheck className="h-10 w-10 text-teal-500" />, title: 'Consent Management', desc: 'Manage permissions for activities and media' },
            { screen: 'screen-time', icon: <Timer className="h-10 w-10 text-emerald-500" />, title: 'Screen Time & Filters', desc: 'Set limits, filter content, manage app access' },
            { screen: 'emergency', icon: <PhoneCall className="h-10 w-10 text-red-500" />, title: 'Emergency Contacts', desc: 'Manage emergency contact information' },
          ].map(a => (
            <Card key={a.screen} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(a.screen)}>
              <CardContent className="p-6 text-center">
                <div className="flex justify-center mb-3">{a.icon}</div>
                <p className="font-semibold">{a.title}</p>
                <p className="text-sm text-muted-foreground mt-1">{a.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Child Safety Status */}
        <Card>
          <CardHeader><CardTitle className="text-base">Child Safety Status</CardTitle></CardHeader>
          <CardContent>
            {mockChildren.map(c => {
              const s = safetySettings[c.id]
              return (
                <div key={c.id} className="p-4 rounded-lg bg-muted/50 mb-3 last:mb-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">{c.name.charAt(0)}</AvatarFallback></Avatar>
                      <div><p className="text-sm font-medium">{c.name}</p><p className="text-xs text-muted-foreground">{c.grade}</p></div>
                    </div>
                    <div className="flex items-center gap-1"><CheckCircle className="h-4 w-4 text-emerald-500" /><span className="text-xs text-emerald-600 font-medium">Active & Safe</span></div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="flex items-center gap-1"><Timer className="h-3 w-3 text-muted-foreground" />{s.screenTimeLimit} min/day</div>
                    <div className="flex items-center gap-1"><Filter className="h-3 w-3 text-muted-foreground" />{s.contentFilter} filter</div>
                    <div className="flex items-center gap-1"><Shield className="h-3 w-3 text-muted-foreground" />{s.cyberBullyingAlert ? 'Alerts On' : 'Alerts Off'}</div>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Tab: Profile ───────────────────────────────────────────────────────────
  if (currentTab === 'profile') {
    if (currentScreen === 'edit') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Edit Profile</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="flex justify-center mb-4"><Avatar className="h-20 w-20"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-2xl">{currentUser?.name?.charAt(0) || 'P'}</AvatarFallback></Avatar></div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>First Name</Label><Input defaultValue={currentUser?.name?.split(' ')[0] || ''} /></div>
                <div className="space-y-2"><Label>Last Name</Label><Input defaultValue={currentUser?.name?.split(' ').slice(1).join(' ') || ''} /></div>
                <div className="space-y-2"><Label>Email</Label><Input defaultValue={currentUser?.email || ''} /></div>
                <div className="space-y-2"><Label>Phone</Label><Input defaultValue="+91 9876543210" /></div>
                <div className="space-y-2"><Label>Gender</Label>
                  <Select defaultValue="male"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select>
                </div>
                <div className="space-y-2"><Label>Language</Label>
                  <Select defaultValue="en"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="hi">Hindi</SelectItem><SelectItem value="ta">Tamil</SelectItem></SelectContent></Select>
                </div>
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Profile updated successfully!' }); navigate('') }}>
                <Save className="h-4 w-4 mr-2" />Save Changes
              </Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'link-child') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Link Child</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <Alert className="border-teal-200 bg-teal-50">
                <Link2 className="h-4 w-4 text-teal-600" />
                <AlertDescription className="text-teal-800">Link your child&apos;s account using the invite code shared by the school or from your child&apos;s profile.</AlertDescription>
              </Alert>
              <div className="space-y-2">
                <Label>Invite Code</Label>
                <Input placeholder="Enter invite code (e.g., INV-ABC123)" value={linkInviteCode} onChange={e => setLinkInviteCode(e.target.value)} />
                <p className="text-xs text-muted-foreground">Ask your child for their invite code from Profile → Share Invite Code</p>
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={!linkInviteCode}
                onClick={() => { setLinkLoading(true); setTimeout(() => { setLinkLoading(false); toast({ title: 'Child linked successfully!', description: 'You can now track their progress.' }); setLinkInviteCode(''); navigate('') }, 2000) }}>
                {linkLoading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Linking...</> : <><Link2 className="h-4 w-4 mr-2" />Link Child</>}
              </Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'settings') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Settings</h2>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base"><BellRing className="h-4 w-4 inline mr-2" />Notification Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between"><div><p className="text-sm font-medium">Push Notifications</p><p className="text-xs text-muted-foreground">Master toggle for all push notifications</p></div><Switch checked={notifPrefs.push} onCheckedChange={v => { setNotifPrefs(p => ({ ...p, push: v, academic: v, fee: v, attendance: v, social: v, system: v })); toast({ title: `Push notifications ${v ? 'enabled' : 'disabled'}` }) }} /></div>
              <Separator />
              <div className="pl-4 space-y-3">
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-emerald-500" /><div><p className="text-sm">Academic Updates</p><p className="text-xs text-muted-foreground">Assignments, grades, results</p></div></div><Switch checked={notifPrefs.academic} onCheckedChange={v => { setNotifPrefs(p => ({ ...p, academic: v })); toast({ title: `Academic updates ${v ? 'enabled' : 'disabled'}` }) }} disabled={!notifPrefs.push} /></div>
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-amber-500" /><div><p className="text-sm">Payment Alerts</p><p className="text-xs text-muted-foreground">Fee reminders, payment confirmations</p></div></div><Switch checked={notifPrefs.fee} onCheckedChange={v => { setNotifPrefs(p => ({ ...p, fee: v })); toast({ title: `Payment alerts ${v ? 'enabled' : 'disabled'}` }) }} disabled={!notifPrefs.push} /></div>
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-cyan-500" /><div><p className="text-sm">Class Reminders</p><p className="text-xs text-muted-foreground">Live class starting, schedule changes</p></div></div><Switch checked={notifPrefs.attendance} onCheckedChange={v => { setNotifPrefs(p => ({ ...p, attendance: v })); toast({ title: `Class reminders ${v ? 'enabled' : 'disabled'}` }) }} disabled={!notifPrefs.push} /></div>
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-purple-500" /><div><p className="text-sm">Social</p><p className="text-xs text-muted-foreground">Messages, follows, mentions</p></div></div><Switch checked={notifPrefs.social} onCheckedChange={v => { setNotifPrefs(p => ({ ...p, social: v })); toast({ title: `Social notifications ${v ? 'enabled' : 'disabled'}` }) }} disabled={!notifPrefs.push} /></div>
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-gray-400" /><div><p className="text-sm">System</p><p className="text-xs text-muted-foreground">Maintenance, updates, security</p></div></div><Switch checked={notifPrefs.system} onCheckedChange={v => { setNotifPrefs(p => ({ ...p, system: v })); toast({ title: `System notifications ${v ? 'enabled' : 'disabled'}` }) }} disabled={!notifPrefs.push} /></div>
              </div>
              <Separator />
              <div className="flex items-center justify-between"><div><p className="text-sm">Email Notifications</p><p className="text-xs text-muted-foreground">Receive updates via email</p></div><Switch checked={notifPrefs.email} onCheckedChange={v => { setNotifPrefs(p => ({ ...p, email: v })); toast({ title: `Email notifications ${v ? 'enabled' : 'disabled'}` }) }} /></div>
              <div className="flex items-center justify-between"><div><p className="text-sm">SMS Notifications</p><p className="text-xs text-muted-foreground">Important alerts via SMS</p></div><Switch checked={notifPrefs.sms} onCheckedChange={v => { setNotifPrefs(p => ({ ...p, sms: v })); toast({ title: `SMS notifications ${v ? 'enabled' : 'disabled'}` }) }} /></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base"><Lock className="h-4 w-4 inline mr-2" />Change Password</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input type="password" placeholder="Current password" />
              <Input type="password" placeholder="New password" />
              <Input type="password" placeholder="Confirm new password" />
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Password updated successfully!' })}>Update Password</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'help') {
      const faqs = [
        { q: 'How do I link my child?', a: 'Go to Profile → Link Child and enter the invite code from your child\'s account.' },
        { q: 'How do I pay fees?', a: 'Navigate to the Fees tab and click Pay on any pending fee item.' },
        { q: 'How do I report a safety concern?', a: 'Go to the Safety tab and click Report a Concern.' },
        { q: 'Can I track multiple children?', a: 'Yes! You can link multiple children and switch between them using the dropdown.' },
        { q: 'How do I request a refund?', a: 'Go to Fees → Request Refund and select a paid fee item.' },
      ]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Help & Support</h2>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base">Frequently Asked Questions</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {faqs.map((f, i) => (
                <div key={i} className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium text-sm">{f.q}</p>
                  <p className="text-sm text-muted-foreground mt-1">{f.a}</p>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <HelpCircle className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <p className="font-semibold">Need more help?</p>
              <p className="text-sm text-muted-foreground mt-1">Contact our support team at support@teachus.com</p>
              <Button variant="outline" className="mt-3"><Mail className="h-4 w-4 mr-2" />Email Support</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Profile main
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Profile</h2>

        {/* Profile Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="h-16 w-16"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-2xl">{currentUser?.name?.charAt(0) || 'P'}</AvatarFallback></Avatar>
              <div>
                <p className="text-xl font-bold">{currentUser?.name || 'Parent User'}</p>
                <p className="text-sm text-muted-foreground">{currentUser?.email || 'parent@email.com'}</p>
                <Badge variant="secondary" className="mt-1 bg-emerald-100 text-emerald-700">Parent</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{currentUser?.email}</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />+91 9876543210</div>
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />New Delhi, India</div>
              <div className="flex items-center gap-2"><Shield className="h-4 w-4 text-emerald-500" />Verified Account</div>
            </div>
            <Button className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('edit')}>
              <Edit className="h-4 w-4 mr-2" />Edit Profile
            </Button>
          </CardContent>
        </Card>

        {/* Linked Children */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Linked Children</CardTitle>
            <Button size="sm" variant="outline" onClick={() => navigate('link-child')}><Plus className="h-4 w-4 mr-1" />Link Child</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockChildren.map(c => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8"><AvatarFallback className="bg-teal-100 text-teal-700 text-xs">{c.name.charAt(0)}</AvatarFallback></Avatar>
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.grade} • {c.section} • {c.board}</p>
                  </div>
                </div>
                <Button size="sm" variant="ghost" className="text-emerald-600" onClick={() => { setSelectedChild(c); setCurrentTab('progress') }}>View Progress</Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-3">
          <Button variant="outline" className="h-auto py-3 flex-col gap-1" onClick={() => navigate('settings')}><Settings className="h-5 w-5" /><span className="text-xs">Settings</span></Button>
          <Button variant="outline" className="h-auto py-3 flex-col gap-1" onClick={() => navigate('help')}><HelpCircle className="h-5 w-5" /><span className="text-xs">Help</span></Button>
          <Button variant="outline" className="h-auto py-3 flex-col gap-1" onClick={() => navigate('link-child')}><UserPlus className="h-5 w-5" /><span className="text-xs">Add Child</span></Button>
        </div>
      </div>
    )
  }

  // Fallback
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-center">
        <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-muted-foreground">Select a tab to get started</p>
      </div>
    </div>
  )
}
