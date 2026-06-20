'use client'

import { useAppStore } from '@/store/useAppStore'
import { ChatPanel } from '@/components/teachus/ChatPanel'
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
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import {
  GraduationCap, Users, Wallet, TrendingUp, BookOpen, Calendar, CreditCard,
  Plus, Search, Clock, CheckCircle, AlertCircle, ChevronRight, MessageSquare,
  DollarSign, BarChart3, Bell, Eye, Link2, AlertTriangle, Loader2, ArrowLeft,
  Shield, Heart, FileText, Settings, HelpCircle, ChevronDown, Edit, Phone,
  Mail, MapPin, Lock, BellRing, HandCoins, RotateCcw, Receipt, XCircle,
  Activity, Star, ClipboardCheck
} from 'lucide-react'
import { useState, useMemo } from 'react'


// ─── Mock Data ────────────────────────────────────────────────────────────────

const mockChildren = [
  { id: 'c1', name: 'Aarav Sharma', grade: 'Grade 8', avatar: '', email: 'aarav@school.com', progress: 78, attendance: 92 },
  { id: 'c2', name: 'Priya Sharma', grade: 'Grade 5', avatar: '', email: 'priya@school.com', progress: 85, attendance: 96 },
]

const mockNotifications = [
  { id: 'n1', title: 'Fee Payment Due', message: 'Term 2 fee payment of ₹12,000 is due by March 15', type: 'warning', category: 'fee', isRead: false, createdAt: '2025-03-10' },
  { id: 'n2', title: 'Parent-Teacher Meeting', message: 'PTM scheduled for March 20 at 10:00 AM', type: 'info', category: 'event', isRead: false, createdAt: '2025-03-09' },
  { id: 'n3', title: 'Excellent Progress!', message: 'Aarav scored 95% in Mathematics test', type: 'success', category: 'academic', isRead: true, createdAt: '2025-03-08' },
  { id: 'n4', title: 'Attendance Alert', message: 'Priya was absent on March 7', type: 'warning', category: 'attendance', isRead: true, createdAt: '2025-03-07' },
  { id: 'n5', title: 'Sports Day', message: 'Annual sports day on March 25', type: 'info', category: 'event', isRead: true, createdAt: '2025-03-06' },
]

const mockCourseProgress = [
  { id: 'cp1', course: 'Mathematics', progress: 85, grade: 'A', lessons: 24, completed: 20, timeSpent: '32h' },
  { id: 'cp2', course: 'Science', progress: 72, grade: 'B+', lessons: 20, completed: 14, timeSpent: '28h' },
  { id: 'cp3', course: 'English', progress: 90, grade: 'A+', lessons: 18, completed: 16, timeSpent: '24h' },
  { id: 'cp4', course: 'History', progress: 65, grade: 'B', lessons: 16, completed: 10, timeSpent: '18h' },
  { id: 'cp5', course: 'Geography', progress: 78, grade: 'B+', lessons: 14, completed: 11, timeSpent: '16h' },
]

const mockSubjectRadar = [
  { subject: 'Math', score: 85 }, { subject: 'Science', score: 72 },
  { subject: 'English', score: 90 }, { subject: 'History', score: 65 },
  { subject: 'Geography', score: 78 }, { subject: 'Art', score: 88 },
]

const mockAttendance: Record<string, string> = (() => {
  const d: Record<string, string> = {}
  for (let i = 1; i <= 28; i++) {
    const day = `2025-03-${String(i).padStart(2, '0')}`
    const r = Math.random()
    if (r < 0.75) d[day] = 'present'
    else if (r < 0.9) d[day] = 'absent'
    else d[day] = 'late'
  }
  return d
})()

const mockAttendanceRecords = [
  { id: 'a1', date: '2025-03-10', status: 'present', checkIn: '08:02 AM', checkOut: '03:15 PM', subject: 'Mathematics' },
  { id: 'a2', date: '2025-03-09', status: 'present', checkIn: '08:00 AM', checkOut: '03:20 PM', subject: 'Science' },
  { id: 'a3', date: '2025-03-07', status: 'absent', checkIn: '-', checkOut: '-', subject: '-' },
  { id: 'a4', date: '2025-03-06', status: 'late', checkIn: '08:45 AM', checkOut: '03:15 PM', subject: 'English' },
  { id: 'a5', date: '2025-03-05', status: 'present', checkIn: '07:58 AM', checkOut: '03:20 PM', subject: 'History' },
]

const mockFees = [
  { id: 'f1', title: 'Tuition Fee - Term 2', amount: 12000, dueDate: '2025-03-15', status: 'pending', paidAmount: 0 },
  { id: 'f2', title: 'Lab Fee', amount: 2500, dueDate: '2025-03-20', status: 'pending', paidAmount: 0 },
  { id: 'f3', title: 'Tuition Fee - Term 1', amount: 12000, dueDate: '2025-01-15', status: 'paid', paidAmount: 12000 },
  { id: 'f4', title: 'Sports Fee', amount: 1500, dueDate: '2025-01-10', status: 'paid', paidAmount: 1500 },
  { id: 'f5', title: 'Library Fee', amount: 800, dueDate: '2025-02-28', status: 'overdue', paidAmount: 0 },
]

const mockPaymentHistory = [
  { id: 'ph1', feeTitle: 'Tuition Fee - Term 1', amount: 12000, date: '2025-01-12', method: 'UPI', txnId: 'TXN2025011201' },
  { id: 'ph2', feeTitle: 'Sports Fee', amount: 1500, date: '2025-01-10', method: 'Card', txnId: 'TXN2025011002' },
]

const mockRefunds = [
  { id: 'r1', feeTitle: 'Sports Fee', amount: 1500, status: 'approved', date: '2025-02-20', reason: 'Student transferred' },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

const statusColor: Record<string, string> = {
  paid: 'bg-emerald-100 text-emerald-700', pending: 'bg-amber-100 text-amber-700',
  overdue: 'bg-red-100 text-red-700', approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700', processing: 'bg-amber-100 text-amber-700',
}

const attColor: Record<string, string> = {
  present: 'bg-emerald-500', absent: 'bg-red-500', late: 'bg-amber-500',
}

// ─── Parent Portal ────────────────────────────────────────────────────────────

export function ParentPortal() {
  const { currentTab, currentScreen, screenParams, setCurrentScreen, setCurrentTab, currentUser } = useAppStore()
  const [selectedChild, setSelectedChild] = useState(mockChildren[0])
  const [loading, setLoading] = useState(false)
  const [payingFee, setPayingFee] = useState<string | null>(null)
  const [refundReason, setRefundReason] = useState('')
  const [refundFeeId, setRefundFeeId] = useState<string | null>(null)
  const [reportCategory, setReportCategory] = useState('')
  const [reportDetails, setReportDetails] = useState('')
  const [reportSubmitted, setReportSubmitted] = useState(false)
  const [editProfile, setEditProfile] = useState(false)
  const [linkStudentId, setLinkStudentId] = useState('')
  const [linkInviteCode, setLinkInviteCode] = useState('')
  const [consentStates, setConsentStates] = useState<Record<string, boolean>>({ cs1: true, cs2: false, cs3: true, cs4: true })
  const [linkLoading, setLinkLoading] = useState(false)
  const [parentNotifPrefs, setParentNotifPrefs] = useState({ email: true, sms: false, push: true, fee: true, attendance: true, academic: true })

  const navigate = (screen: string, params?: Record<string, any>) => setCurrentScreen(screen, params)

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
                  <div className={`mt-0.5 h-2 w-2 rounded-full flex-shrink-0 ${n.type === 'success' ? 'bg-emerald-500' : n.type === 'warning' ? 'bg-amber-500' : 'bg-teal-500'}`} />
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

    // Default dashboard
    const unreadNotifs = mockNotifications.filter(n => !n.isRead).length
    return (
      <div className="space-y-6">
        {/* Welcome */}
        <div>
          <h2 className="text-2xl font-bold">Welcome, {currentUser?.name || 'Parent'} 👋</h2>
          <p className="text-muted-foreground mt-1">Here&apos;s an overview of your children&apos;s progress</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Children', value: mockChildren.length, icon: <Users className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Avg Progress', value: '82%', icon: <TrendingUp className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50' },
            { label: 'Pending Fees', value: '₹14,500', icon: <Wallet className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50' },
            { label: 'Upcoming Events', value: '3', icon: <Calendar className="h-5 w-5" />, color: 'text-purple-600 bg-purple-50' },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${s.color}`}>{s.icon}</div>
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Children Cards */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Your Children</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {mockChildren.map(c => (
              <Card key={c.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => { setSelectedChild(c); setCurrentTab('progress'); navigate('detail', { childId: c.id }) }}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="h-10 w-10"><AvatarFallback className="bg-emerald-100 text-emerald-700">{c.name.charAt(0)}</AvatarFallback></Avatar>
                    <div><p className="font-semibold">{c.name}</p><p className="text-xs text-muted-foreground">{c.grade}</p></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Progress</p>
                      <Progress value={c.progress} className="h-2 mt-1" />
                      <p className="text-xs font-medium mt-0.5">{c.progress}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Attendance</p>
                      <div className="flex items-center gap-1 mt-1">
                        <CheckCircle className="h-3 w-3 text-emerald-500" />
                        <span className="text-sm font-medium">{c.attendance}%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Notifications */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold">Recent Notifications</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('notifications')} className="text-emerald-600">
              View All <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
          <div className="space-y-2">
            {mockNotifications.slice(0, 3).map(n => (
              <Card key={n.id} className={`${!n.isRead ? 'border-emerald-200 bg-emerald-50/20' : ''}`}>
                <CardContent className="p-3 flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full flex-shrink-0 ${n.type === 'success' ? 'bg-emerald-500' : n.type === 'warning' ? 'bg-amber-500' : 'bg-teal-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{n.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{n.message}</p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{formatDate(n.createdAt)}</span>
                </CardContent>
              </Card>
            ))}
          </div>
          {unreadNotifs > 0 && <Badge variant="secondary" className="mt-2 bg-emerald-100 text-emerald-700">{unreadNotifs} unread</Badge>}
        </div>
      </div>
    )
  }

  // ─── Tab: Progress ──────────────────────────────────────────────────────────
  if (currentTab === 'progress') {
    if (currentScreen === 'detail') {
      const childId = screenParams?.childId || selectedChild.id
      const child = mockChildren.find(c => c.id === childId) || selectedChild
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <Avatar className="h-8 w-8"><AvatarFallback className="bg-emerald-100 text-emerald-700">{child.name.charAt(0)}</AvatarFallback></Avatar>
            <h2 className="text-2xl font-bold">{child.name} - Progress</h2>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{child.progress}%</p><p className="text-xs text-muted-foreground">Overall Progress</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-teal-600">A</p><p className="text-xs text-muted-foreground">Average Grade</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">71</p><p className="text-xs text-muted-foreground">Lessons Completed</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-purple-600">118h</p><p className="text-xs text-muted-foreground">Time Spent</p></CardContent></Card>
          </div>

          {/* Course Grades */}
          <Card>
            <CardHeader><CardTitle className="text-base">Course Grades</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Grade</TableHead><TableHead>Completed</TableHead><TableHead>Time</TableHead><TableHead>Progress</TableHead></TableRow></TableHeader>
                <TableBody>
                  {mockCourseProgress.map(cp => (
                    <TableRow key={cp.id}>
                      <TableCell className="font-medium">{cp.course}</TableCell>
                      <TableCell><Badge variant="secondary" className="bg-emerald-100 text-emerald-700">{cp.grade}</Badge></TableCell>
                      <TableCell>{cp.completed}/{cp.lessons}</TableCell>
                      <TableCell>{cp.timeSpent}</TableCell>
                      <TableCell><div className="flex items-center gap-2"><Progress value={cp.progress} className="h-2 w-20" /><span className="text-xs">{cp.progress}%</span></div></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default progress
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Progress</h2>
          <Select value={selectedChild.id} onValueChange={v => setSelectedChild(mockChildren.find(c => c.id === v) || mockChildren[0])}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>{mockChildren.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        {/* Course Progress */}
        <Card>
          <CardHeader><CardTitle className="text-base">Course Progress</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {mockCourseProgress.map(cp => (
              <div key={cp.id} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{cp.course}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 text-xs">{cp.grade}</Badge>
                    <span className="text-xs text-muted-foreground">{cp.completed}/{cp.lessons} lessons</span>
                  </div>
                </div>
                <Progress value={cp.progress} className="h-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{cp.progress}% complete</span>
                  <span>{cp.timeSpent} spent</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Subject Performance */}
        <Card>
          <CardHeader><CardTitle className="text-base">Subject Performance</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {mockSubjectRadar.map(s => (
              <div key={s.subject} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.subject}</span>
                  <span className="text-muted-foreground">{s.score}%</span>
                </div>
                <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${s.score}%` }}
                  />
                </div>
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
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Attendance Records</h2>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Status</TableHead><TableHead>Check In</TableHead><TableHead>Check Out</TableHead><TableHead>Subject</TableHead></TableRow></TableHeader>
                <TableBody>
                  {mockAttendanceRecords.map(r => (
                    <TableRow key={r.id}>
                      <TableCell>{formatDate(r.date)}</TableCell>
                      <TableCell><Badge className={`${statusColor[r.status] || ''} capitalize`}>{r.status}</Badge></TableCell>
                      <TableCell>{r.checkIn}</TableCell>
                      <TableCell>{r.checkOut}</TableCell>
                      <TableCell>{r.subject}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default attendance
    const days = Object.keys(mockAttendance).sort()
    const presentCount = Object.values(mockAttendance).filter(v => v === 'present').length
    const absentCount = Object.values(mockAttendance).filter(v => v === 'absent').length
    const lateCount = Object.values(mockAttendance).filter(v => v === 'late').length

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Attendance</h2>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{presentCount}</p><p className="text-xs text-muted-foreground">Present</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-red-600">{absentCount}</p><p className="text-xs text-muted-foreground">Absent</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">{lateCount}</p><p className="text-xs text-muted-foreground">Late</p></CardContent></Card>
        </div>

        {/* Calendar Grid */}
        <Card>
          <CardHeader><CardTitle className="text-base">March 2025</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>
              ))}
              {/* March 2025 starts on Saturday */}
              {Array.from({ length: 5 }, (_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: 31 }, (_, i) => {
                const day = i + 1
                const dateStr = `2025-03-${String(day).padStart(2, '0')}`
                const status = mockAttendance[dateStr]
                return (
                  <div key={day} className={`h-10 w-full rounded-md flex items-center justify-center text-xs font-medium ${status ? attColor[status] + ' text-white' : 'bg-gray-100 text-muted-foreground'}`}>
                    {day}
                  </div>
                )
              })}
            </div>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-emerald-500" /><span className="text-xs">Present</span></div>
              <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-red-500" /><span className="text-xs">Absent</span></div>
              <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-amber-500" /><span className="text-xs">Late</span></div>
            </div>
          </CardContent>
        </Card>

        <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('detail')}>
          View Detailed Records <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    )
  }

  // ─── Tab: Fees ──────────────────────────────────────────────────────────────
  if (currentTab === 'fees') {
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
                <div className="text-3xl font-bold text-emerald-600">₹{fee.amount.toLocaleString()}</div>
                <Separator />
                <div className="space-y-3">
                  <Label>Payment Method</Label>
                  <Select defaultValue="upi">
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="card">Credit/Debit Card</SelectItem>
                      <SelectItem value="netbanking">Net Banking</SelectItem>
                      <SelectItem value="wallet">Wallet</SelectItem>
                    </SelectContent>
                  </Select>
                  <Label>UPI ID / Card Number</Label>
                  <Input placeholder="Enter payment details" />
                </div>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { setPayingFee(feeId); setTimeout(() => { setPayingFee(null); navigate('history') }, 1500) }} disabled={!!payingFee}>
                  {payingFee ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing...</> : <>Pay ₹{fee.amount.toLocaleString()}</>}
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
          {mockPaymentHistory.length === 0 ? (
            <Card><CardContent className="p-8 text-center"><Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-3" /><p className="text-muted-foreground">No payment history yet</p></CardContent></Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Fee</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead><TableHead>Method</TableHead><TableHead>Txn ID</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {mockPaymentHistory.map(p => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.feeTitle}</TableCell>
                        <TableCell>₹{p.amount.toLocaleString()}</TableCell>
                        <TableCell>{formatDate(p.date)}</TableCell>
                        <TableCell>{p.method}</TableCell>
                        <TableCell className="text-xs font-mono">{p.txnId}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      )
    }

    if (currentScreen === 'refund') {
      const feeId = screenParams?.feeId || refundFeeId
      const fee = mockFees.find(f => f.id === feeId)
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Request Refund</h2>
          </div>

          {/* Existing Refunds */}
          {mockRefunds.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Refund Status</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {mockRefunds.map(r => (
                  <div key={r.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <p className="text-sm font-medium">{r.feeTitle}</p>
                      <p className="text-xs text-muted-foreground">{r.reason}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">₹{r.amount.toLocaleString()}</p>
                      <Badge className={`${statusColor[r.status] || ''} text-xs capitalize`}>{r.status}</Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Refund Form */}
          <Card>
            <CardHeader><CardTitle className="text-base">Submit Refund Request</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {fee && <Alert><AlertDescription>Requesting refund for: <strong>{fee.title}</strong> - ₹{fee.amount.toLocaleString()}</AlertDescription></Alert>}
              <div className="space-y-2">
                <Label>Select Fee</Label>
                <Select value={feeId || ''} onValueChange={setRefundFeeId}>
                  <SelectTrigger><SelectValue placeholder="Select a paid fee" /></SelectTrigger>
                  <SelectContent>
                    {mockFees.filter(f => f.status === 'paid').map(f => <SelectItem key={f.id} value={f.id}>{f.title} - ₹{f.amount.toLocaleString()}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Reason</Label>
                <Textarea placeholder="Explain why you need a refund..." value={refundReason} onChange={e => setRefundReason(e.target.value)} />
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { setReportSubmitted(true); setTimeout(() => { setReportSubmitted(false); navigate('') }, 2000) }} disabled={!refundFeeId || !refundReason || reportSubmitted}>
                {reportSubmitted ? <><CheckCircle className="h-4 w-4 mr-2" />Submitted!</> : <>Submit Refund Request</>}
              </Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default fees
    const totalPending = mockFees.filter(f => f.status === 'pending' || f.status === 'overdue').reduce((s, f) => s + f.amount, 0)
    const totalPaid = mockFees.filter(f => f.status === 'paid').reduce((s, f) => s + f.paidAmount, 0)
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Fees</h2>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">₹{totalPending.toLocaleString()}</p><p className="text-xs text-muted-foreground">Pending</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">₹{totalPaid.toLocaleString()}</p><p className="text-xs text-muted-foreground">Paid</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{mockFees.length}</p><p className="text-xs text-muted-foreground">Total Fees</p></CardContent></Card>
        </div>

        {/* Fee Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Fee</TableHead><TableHead>Amount</TableHead><TableHead>Due Date</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {mockFees.map(f => (
                  <TableRow key={f.id}>
                    <TableCell className="font-medium">{f.title}</TableCell>
                    <TableCell>₹{f.amount.toLocaleString()}</TableCell>
                    <TableCell>{formatDate(f.dueDate)}</TableCell>
                    <TableCell><Badge className={`${statusColor[f.status] || ''} capitalize`}>{f.status}</Badge></TableCell>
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
                <Select defaultValue={selectedChild.id}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{mockChildren.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Details</Label>
                <Textarea placeholder="Describe the concern in detail..." rows={5} value={reportDetails} onChange={e => setReportDetails(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="anon" className="rounded" />
                <Label htmlFor="anon" className="text-sm text-muted-foreground">Submit anonymously</Label>
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { setReportSubmitted(true); setTimeout(() => { setReportSubmitted(false); navigate('') }, 2000) }} disabled={!reportCategory || !reportDetails || reportSubmitted}>
                {reportSubmitted ? <><CheckCircle className="h-4 w-4 mr-2" />Report Submitted!</> : <>Submit Report</>}
              </Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'consent') {
      const consents = [
        { id: 'cs1', title: 'Field Trip - Science Museum', description: 'One-day educational trip on March 22', child: 'Aarav Sharma', given: true },
        { id: 'cs2', title: 'Photography & Media Release', description: 'Allow photos/videos for school publications', child: 'Aarav Sharma', given: false },
        { id: 'cs3', title: 'Sports Day Participation', description: 'Annual sports day on March 25', child: 'Priya Sharma', given: true },
        { id: 'cs4', title: 'Medical Emergency Treatment', description: 'Authorize basic first aid treatment', child: 'Priya Sharma', given: true },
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
                      <Switch checked={consentStates[c.id]} onCheckedChange={v => setConsentStates(p => ({ ...p, [c.id]: v }))} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )
    }

    // Default safety
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Safety Center</h2>
        <Alert className="border-emerald-200 bg-emerald-50">
          <Shield className="h-4 w-4 text-emerald-600" />
          <AlertDescription className="text-emerald-800">Your children&apos;s safety is our top priority. Report any concerns and we&apos;ll investigate promptly.</AlertDescription>
        </Alert>

        {/* Report Options */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('report')}>
            <CardContent className="p-6 text-center">
              <AlertTriangle className="h-10 w-10 mx-auto text-amber-500 mb-3" />
              <p className="font-semibold">Report a Concern</p>
              <p className="text-sm text-muted-foreground mt-1">Bullying, safety, health, or academic concerns</p>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('consent')}>
            <CardContent className="p-6 text-center">
              <ClipboardCheck className="h-10 w-10 mx-auto text-teal-500 mb-3" />
              <p className="font-semibold">Consent Management</p>
              <p className="text-sm text-muted-foreground mt-1">Manage permissions for activities and media</p>
            </CardContent>
          </Card>
        </div>

        {/* Child Safety Info */}
        <Card>
          <CardHeader><CardTitle className="text-base">Child Safety Information</CardTitle></CardHeader>
          <CardContent>
            {mockChildren.map(c => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 mb-2 last:mb-0">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">{c.name.charAt(0)}</AvatarFallback></Avatar>
                  <div><p className="text-sm font-medium">{c.name}</p><p className="text-xs text-muted-foreground">{c.grade}</p></div>
                </div>
                <div className="flex items-center gap-1"><CheckCircle className="h-4 w-4 text-emerald-500" /><span className="text-xs text-emerald-600 font-medium">Active & Safe</span></div>
              </div>
            ))}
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
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Save Changes</Button>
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
                <AlertDescription className="text-teal-800">Link your child&apos;s account using their Student ID or the invite code shared by the school.</AlertDescription>
              </Alert>
              <div className="space-y-2">
                <Label>Student ID</Label>
                <Input placeholder="Enter student ID (e.g., STU2025001)" value={linkStudentId} onChange={e => setLinkStudentId(e.target.value)} />
              </div>
              <div className="text-center text-sm text-muted-foreground">— or —</div>
              <div className="space-y-2">
                <Label>Invite Code</Label>
                <Input placeholder="Enter invite code" value={linkInviteCode} onChange={e => setLinkInviteCode(e.target.value)} />
                <p className="text-xs text-muted-foreground">Ask your child for their invite code from their profile</p>
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={!linkStudentId && !linkInviteCode} onClick={() => { setLinkLoading(true); setTimeout(() => { setLinkLoading(false); navigate('') }, 1500) }}>
                {linkLoading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Linking...</> : <>Link Child</>}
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

          {/* Notification Preferences */}
          <Card>
            <CardHeader><CardTitle className="text-base"><BellRing className="h-4 w-4 inline mr-2" />Notification Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: 'email', label: 'Email Notifications' },
                { key: 'sms', label: 'SMS Notifications' },
                { key: 'push', label: 'Push Notifications' },
                { key: 'fee', label: 'Fee Reminders' },
                { key: 'attendance', label: 'Attendance Alerts' },
                { key: 'academic', label: 'Academic Updates' },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between">
                  <span className="text-sm">{item.label}</span>
                  <Switch checked={parentNotifPrefs[item.key as keyof typeof parentNotifPrefs]} onCheckedChange={v => setParentNotifPrefs(p => ({ ...p, [item.key]: v }))} />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardHeader><CardTitle className="text-base"><Lock className="h-4 w-4 inline mr-2" />Change Password</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input type="password" placeholder="Current password" />
              <Input type="password" placeholder="New password" />
              <Input type="password" placeholder="Confirm new password" />
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Update Password</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'help') {
      const faqs = [
        { q: 'How do I link my child?', a: 'Go to Profile > Link Child and enter the Student ID or invite code.' },
        { q: 'How do I pay fees?', a: 'Navigate to the Fees tab and click Pay on any pending fee.' },
        { q: 'How do I report a safety concern?', a: 'Go to the Safety tab and click Report a Concern.' },
        { q: 'Can I track multiple children?', a: 'Yes, you can link multiple children and switch between them.' },
        { q: 'How do I request a refund?', a: 'Go to Fees > Request Refund and select a paid fee.' },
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

    // Default profile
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
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />Mumbai, India</div>
              <div className="flex items-center gap-2"><Shield className="h-4 w-4 text-emerald-500" />Verified</div>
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
                  <div><p className="text-sm font-medium">{c.name}</p><p className="text-xs text-muted-foreground">{c.grade}</p></div>
                </div>
                <Button size="sm" variant="ghost" className="text-emerald-600" onClick={() => { setSelectedChild(c); setCurrentTab('progress') }}>View Progress</Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-auto py-3 flex-col gap-1" onClick={() => navigate('settings')}><Settings className="h-5 w-5" /><span className="text-xs">Settings</span></Button>
          <Button variant="outline" className="h-auto py-3 flex-col gap-1" onClick={() => navigate('help')}><HelpCircle className="h-5 w-5" /><span className="text-xs">Help</span></Button>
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
