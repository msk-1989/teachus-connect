'use client'

import { useAppStore } from '@/store/useAppStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Switch } from '@/components/ui/switch'
import {
  GraduationCap, Users, Wallet, TrendingUp, BookOpen, Calendar, CreditCard,
  Plus, Search, Upload, Settings, DollarSign, BarChart3, Clock, CheckCircle,
  AlertCircle, Eye, Edit, Trash2, UserPlus, BookMarked, Layers, Bell,
  Shield, FileText, XCircle, AlertTriangle, Star, Loader2, ArrowLeft,
  ChevronRight, Building, Palette, Globe, Mail, Phone, HelpCircle,
  CreditCard as CardIcon, Crown, Zap, Database, Megaphone, ClipboardList,
  Timer, MapPin
} from 'lucide-react'
import { useState, useMemo } from 'react'


// ─── Mock Data ────────────────────────────────────────────────────────────────

const mockEnrollmentData = [
  { month: 'Jan', students: 120 }, { month: 'Feb', students: 145 },
  { month: 'Mar', students: 165 }, { month: 'Apr', students: 180 },
  { month: 'May', students: 210 }, { month: 'Jun', students: 235 },
]

const mockStudents = [
  { id: 's1', name: 'Aarav Sharma', email: 'aarav@school.com', grade: 'Grade 8', enrolled: 4, attendance: 92, fees: 'paid' },
  { id: 's2', name: 'Priya Patel', email: 'priya@school.com', grade: 'Grade 5', enrolled: 3, attendance: 96, fees: 'pending' },
  { id: 's3', name: 'Rahul Kumar', email: 'rahul@school.com', grade: 'Grade 10', enrolled: 5, attendance: 88, fees: 'paid' },
  { id: 's4', name: 'Sneha Gupta', email: 'sneha@school.com', grade: 'Grade 7', enrolled: 4, attendance: 94, fees: 'overdue' },
  { id: 's5', name: 'Vikram Singh', email: 'vikram@school.com', grade: 'Grade 9', enrolled: 3, attendance: 91, fees: 'paid' },
]

const mockTeachers = [
  { id: 't1', name: 'Dr. Meera Joshi', email: 'meera@school.com', subjects: ['Math', 'Physics'], rating: 4.8, students: 45, courses: 3 },
  { id: 't2', name: 'Prof. Amit Verma', email: 'amit@school.com', subjects: ['English', 'History'], rating: 4.5, students: 38, courses: 2 },
  { id: 't3', name: 'Mrs. Kavita Nair', email: 'kavita@school.com', subjects: ['Chemistry', 'Biology'], rating: 4.7, students: 42, courses: 3 },
]

const mockCourses = [
  { id: 'co1', title: 'Advanced Mathematics', teacher: 'Dr. Meera Joshi', students: 35, lessons: 24, published: true },
  { id: 'co2', title: 'English Literature', teacher: 'Prof. Amit Verma', students: 28, lessons: 18, published: true },
  { id: 'co3', title: 'Organic Chemistry', teacher: 'Mrs. Kavita Nair', students: 22, lessons: 20, published: false },
  { id: 'co4', title: 'Modern Physics', teacher: 'Dr. Meera Joshi', students: 30, lessons: 22, published: true },
]

const mockBatches = [
  { id: 'b1', name: 'Morning Batch A', students: 25, timing: '8:00 AM - 12:00 PM', courses: 3 },
  { id: 'b2', name: 'Morning Batch B', students: 20, timing: '8:00 AM - 12:00 PM', courses: 2 },
  { id: 'b3', name: 'Afternoon Batch', students: 30, timing: '1:00 PM - 5:00 PM', courses: 4 },
]

const mockTimetable = [
  { day: 'Monday', slots: [{ time: '8:00-9:00', subject: 'Math', teacher: 'Dr. Joshi' }, { time: '9:00-10:00', subject: 'English', teacher: 'Prof. Verma' }, { time: '10:30-11:30', subject: 'Physics', teacher: 'Dr. Joshi' }, { time: '11:30-12:30', subject: 'Chemistry', teacher: 'Mrs. Nair' }] },
  { day: 'Tuesday', slots: [{ time: '8:00-9:00', subject: 'English', teacher: 'Prof. Verma' }, { time: '9:00-10:00', subject: 'Math', teacher: 'Dr. Joshi' }, { time: '10:30-11:30', subject: 'Biology', teacher: 'Mrs. Nair' }, { time: '11:30-12:30', subject: 'History', teacher: 'Prof. Verma' }] },
]

const mockFees = [
  { id: 'f1', title: 'Tuition Fee - Term 2', amount: 12000, students: 45, collected: 38, status: 'active' },
  { id: 'f2', title: 'Lab Fee', amount: 2500, students: 45, collected: 20, status: 'active' },
  { id: 'f3', title: 'Sports Fee', amount: 1500, students: 45, collected: 45, status: 'closed' },
]

const mockFeeCollections = [
  { id: 'fc1', student: 'Aarav Sharma', fee: 'Tuition Fee - Term 2', amount: 12000, date: '2025-03-10', method: 'UPI' },
  { id: 'fc2', student: 'Rahul Kumar', fee: 'Tuition Fee - Term 2', amount: 12000, date: '2025-03-09', method: 'Card' },
  { id: 'fc3', student: 'Vikram Singh', fee: 'Lab Fee', amount: 2500, date: '2025-03-08', method: 'Net Banking' },
]

const mockNotifications = [
  { id: 'n1', title: 'New Enrollment', message: '5 new students enrolled this week', type: 'info', isRead: false, createdAt: '2025-03-10' },
  { id: 'n2', title: 'Fee Collection', message: '₹45,000 collected today', type: 'success', isRead: false, createdAt: '2025-03-09' },
  { id: 'n3', title: 'Verification Update', message: 'Your verification is being reviewed', type: 'info', isRead: true, createdAt: '2025-03-08' },
]

const statusColor: Record<string, string> = {
  paid: 'bg-emerald-100 text-emerald-700', pending: 'bg-amber-100 text-amber-700',
  overdue: 'bg-red-100 text-red-700', active: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-gray-100 text-gray-700', verified: 'bg-emerald-100 text-emerald-700',
  pending: 'bg-amber-100 text-amber-700', rejected: 'bg-red-100 text-red-700',
  submitted: 'bg-teal-100 text-teal-700',
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ─── Institute Portal ─────────────────────────────────────────────────────────

export function InstitutePortal() {
  const { currentTab, currentScreen, screenParams, setCurrentScreen, currentUser } = useAppStore()
  const navigate = (screen: string, params?: Record<string, any>) => setCurrentScreen(screen, params)

  const [addStudentOpen, setAddStudentOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [addTeacherOpen, setAddTeacherOpen] = useState(false)
  const [createFeeOpen, setCreateFeeOpen] = useState(false)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [academicSubTab, setAcademicSubTab] = useState('courses')
  const [verificationSubTab, setVerificationSubTab] = useState('status')
  const [docUploaded, setDocUploaded] = useState<Record<string, boolean>>({})
  const [submitted, setSubmitted] = useState(false)
  const [instituteNotifPrefs, setInstituteNotifPrefs] = useState({ enrollment: true, fee: true, attendance: true, academic: true, email: true, sms: false })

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
              <Card key={n.id} className={`${!n.isRead ? 'border-emerald-200 bg-emerald-50/30' : ''}`}>
                <CardContent className="p-4 flex items-start gap-3">
                  <div className={`mt-0.5 h-2 w-2 rounded-full flex-shrink-0 ${n.type === 'success' ? 'bg-emerald-500' : 'bg-teal-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{n.title}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{formatDate(n.createdAt)}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Welcome, {currentUser?.name || 'Institute'} 👋</h2>
          <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening at your institute today</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Students', value: '235', icon: <GraduationCap className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50', change: '+12 this week' },
            { label: 'Teachers', value: '18', icon: <Users className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50', change: '+2 this month' },
            { label: 'Revenue', value: '₹4.2L', icon: <DollarSign className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50', change: '+18% vs last' },
            { label: 'Courses', value: '24', icon: <BookOpen className="h-5 w-5" />, color: 'text-purple-600 bg-purple-50', change: '3 new' },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${s.color}`}>{s.icon}</div>
                  <p className="text-2xl font-bold">{s.value}</p>
                </div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xs text-emerald-600 font-medium mt-0.5">{s.change}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Enrollment Chart */}
        <Card>
          <CardHeader><CardTitle className="text-base">Enrollment Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-48">
              {mockEnrollmentData.map(d => {
                const maxStudents = Math.max(...mockEnrollmentData.map(e => e.students))
                const heightPct = (d.students / maxStudents) * 100
                return (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs font-medium text-emerald-700">{d.students}</span>
                    <div className="w-full bg-gray-100 rounded-t-md relative" style={{ height: `${heightPct}%` }}>
                      <div className="absolute inset-0 bg-emerald-500 rounded-t-md" style={{ height: '100%' }} />
                    </div>
                    <span className="text-xs text-muted-foreground">{d.month}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity & Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { text: 'New student enrolled: Vikram Singh', time: '2h ago', icon: <UserPlus className="h-4 w-4 text-emerald-500" /> },
                { text: 'Fee collected: ₹12,000 from Aarav', time: '4h ago', icon: <DollarSign className="h-4 w-4 text-amber-500" /> },
                { text: 'Course published: Advanced Math', time: '1d ago', icon: <BookOpen className="h-4 w-4 text-teal-500" /> },
              ].map((a, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                  {a.icon}
                  <div className="flex-1 min-w-0"><p className="text-sm truncate">{a.text}</p></div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{a.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              {[
                { label: 'Add Student', icon: <UserPlus className="h-5 w-5" />, action: () => { setCurrentScreen('add') } },
                { label: 'Add Teacher', icon: <Users className="h-5 w-5" />, action: () => { setCurrentTab('teachers'); setCurrentScreen('add') } },
                { label: 'Create Fee', icon: <CreditCard className="h-5 w-5" />, action: () => { setCurrentTab('fees'); setCurrentScreen('create') } },
                { label: 'Notifications', icon: <Bell className="h-5 w-5" />, action: () => navigate('notifications') },
              ].map(q => (
                <Button key={q.label} variant="outline" className="h-auto py-3 flex-col gap-1" onClick={q.action}>
                  {q.icon}<span className="text-xs">{q.label}</span>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ─── Tab: Students ──────────────────────────────────────────────────────────
  if (currentTab === 'students') {
    if (currentScreen === 'add') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Add Student</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>First Name</Label><Input placeholder="Enter first name" /></div>
                <div className="space-y-2"><Label>Last Name</Label><Input placeholder="Enter last name" /></div>
                <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="student@email.com" /></div>
                <div className="space-y-2"><Label>Phone</Label><Input placeholder="+91 9876543210" /></div>
                <div className="space-y-2"><Label>Grade</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger><SelectContent>
                    {Array.from({ length: 12 }, (_, i) => <SelectItem key={i} value={`Grade ${i + 1}`}>Grade {i + 1}</SelectItem>)}
                  </SelectContent></Select>
                </div>
                <div className="space-y-2"><Label>Batch</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select batch" /></SelectTrigger><SelectContent>
                    {mockBatches.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                  </SelectContent></Select>
                </div>
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Add Student</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'import') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Import Students</h2>
          </div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <Alert className="border-teal-200 bg-teal-50">
                <FileText className="h-4 w-4 text-teal-600" />
                <AlertDescription className="text-teal-800">Upload a CSV or Excel file with student data. Required columns: First Name, Last Name, Email, Grade.</AlertDescription>
              </Alert>
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-emerald-400 transition-colors cursor-pointer">
                <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                <p className="font-medium">Drag & drop or click to upload</p>
                <p className="text-sm text-muted-foreground mt-1">CSV, XLSX up to 5MB</p>
              </div>
              <Button variant="outline" className="w-full"><Download className="h-4 w-4 mr-2" />Download Template</Button>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Import Students</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'detail') {
      const studentId = screenParams?.studentId
      const student = mockStudents.find(s => s.id === studentId) || mockStudents[0]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">{student.name}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{student.enrolled}</p><p className="text-xs text-muted-foreground">Courses Enrolled</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-teal-600">{student.attendance}%</p><p className="text-xs text-muted-foreground">Attendance</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><Badge className={`${statusColor[student.fees] || ''} capitalize`}>{student.fees}</Badge><p className="text-xs text-muted-foreground mt-1">Fee Status</p></CardContent></Card>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base">Student Info</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span>{student.email}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Grade</span><span>{student.grade}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Joined</span><span>Jan 2025</span></div>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'promote') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Promote Students</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>From Grade</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger><SelectContent>
                    {Array.from({ length: 12 }, (_, i) => <SelectItem key={i} value={`Grade ${i + 1}`}>Grade {i + 1}</SelectItem>)}
                  </SelectContent></Select>
                </div>
                <div className="space-y-2"><Label>To Grade</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger><SelectContent>
                    {Array.from({ length: 12 }, (_, i) => <SelectItem key={i} value={`Grade ${i + 1}`}>Grade {i + 1}</SelectItem>)}
                  </SelectContent></Select>
                </div>
              </div>
              <Alert><AlertDescription>This will promote all eligible students from the selected grade. This action cannot be undone.</AlertDescription></Alert>
              <div className="text-sm text-muted-foreground">Students found: 25</div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700"><TrendingUp className="h-4 w-4 mr-2" />Promote Students</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default students list
    const filteredStudents = mockStudents.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.email.toLowerCase().includes(searchQuery.toLowerCase()))
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Students</h2>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate('import')}><Upload className="h-4 w-4 mr-2" />Import</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('add')}><Plus className="h-4 w-4 mr-2" />Add Student</Button>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search students..." className="pl-8" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Grade</TableHead><TableHead>Attendance</TableHead><TableHead>Fees</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {filteredStudents.map(s => (
                  <TableRow key={s.id}>
                    <TableCell><div className="flex items-center gap-2"><Avatar className="h-7 w-7"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">{s.name.charAt(0)}</AvatarFallback></Avatar><span className="font-medium">{s.name}</span></div></TableCell>
                    <TableCell className="text-muted-foreground">{s.email}</TableCell>
                    <TableCell>{s.grade}</TableCell>
                    <TableCell><span className={s.attendance >= 90 ? 'text-emerald-600' : 'text-amber-600'}>{s.attendance}%</span></TableCell>
                    <TableCell><Badge className={`${statusColor[s.fees] || ''} capitalize text-xs`}>{s.fees}</Badge></TableCell>
                    <TableCell><Button size="sm" variant="ghost" onClick={() => navigate('detail', { studentId: s.id })}><Eye className="h-4 w-4" /></Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Button variant="outline" className="w-full" onClick={() => navigate('promote')}><TrendingUp className="h-4 w-4 mr-2" />Batch Promote Students</Button>
      </div>
    )
  }

  // ─── Tab: Teachers ──────────────────────────────────────────────────────────
  if (currentTab === 'teachers') {
    if (currentScreen === 'add') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Add Teacher</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Full Name</Label><Input placeholder="Enter full name" /></div>
                <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="teacher@email.com" /></div>
                <div className="space-y-2"><Label>Phone</Label><Input placeholder="+91 9876543210" /></div>
                <div className="space-y-2"><Label>Subject</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger><SelectContent>
                    <SelectItem value="math">Mathematics</SelectItem>
                    <SelectItem value="science">Science</SelectItem>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="history">History</SelectItem>
                  </SelectContent></Select>
                </div>
                <div className="space-y-2 md:col-span-2"><Label>Qualification</Label><Input placeholder="e.g., M.Sc Mathematics, B.Ed" /></div>
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Add Teacher</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'detail') {
      const teacherId = screenParams?.teacherId
      const teacher = mockTeachers.find(t => t.id === teacherId) || mockTeachers[0]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">{teacher.name}</h2>
          </div>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <Avatar className="h-16 w-16"><AvatarFallback className="bg-teal-100 text-teal-700 text-2xl">{teacher.name.charAt(0)}</AvatarFallback></Avatar>
                <div>
                  <p className="text-xl font-bold">{teacher.name}</p>
                  <p className="text-sm text-muted-foreground">{teacher.email}</p>
                  <div className="flex items-center gap-1 mt-1"><Star className="h-4 w-4 text-amber-500 fill-amber-500" /><span className="text-sm font-medium">{teacher.rating}</span></div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-muted/50 rounded-lg"><p className="text-xl font-bold">{teacher.courses}</p><p className="text-xs text-muted-foreground">Courses</p></div>
                <div className="text-center p-3 bg-muted/50 rounded-lg"><p className="text-xl font-bold">{teacher.students}</p><p className="text-xs text-muted-foreground">Students</p></div>
                <div className="text-center p-3 bg-muted/50 rounded-lg"><p className="text-xl font-bold">{teacher.subjects.length}</p><p className="text-xs text-muted-foreground">Subjects</p></div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Subjects</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {teacher.subjects.map(s => <Badge key={s} className="bg-emerald-100 text-emerald-700">{s}</Badge>)}
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default teachers list
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Teachers</h2>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('add')}><Plus className="h-4 w-4 mr-2" />Add Teacher</Button>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockTeachers.map(t => (
            <Card key={t.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('detail', { teacherId: t.id })}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="h-10 w-10"><AvatarFallback className="bg-teal-100 text-teal-700">{t.name.charAt(0)}</AvatarFallback></Avatar>
                  <div><p className="font-semibold text-sm">{t.name}</p><p className="text-xs text-muted-foreground">{t.email}</p></div>
                </div>
                <div className="flex flex-wrap gap-1 mb-3">
                  {t.subjects.map(s => <Badge key={s} variant="secondary" className="text-xs bg-emerald-50 text-emerald-700">{s}</Badge>)}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" /><span className="font-medium">{t.rating}</span></div>
                  <span className="text-muted-foreground">{t.students} students</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  // ─── Tab: Academic ──────────────────────────────────────────────────────────
  if (currentTab === 'academic') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Academic</h2>
        <Tabs value={academicSubTab} onValueChange={setAcademicSubTab}>
          <TabsList className="grid grid-cols-3 w-full max-w-md">
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="timetable">Timetable</TabsTrigger>
            <TabsTrigger value="batches">Batches</TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="mt-4 space-y-4">
            <div className="flex justify-end"><Button className="bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4 mr-2" />Add Course</Button></div>
            <div className="grid md:grid-cols-2 gap-4">
              {mockCourses.map(c => (
                <Card key={c.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold">{c.title}</p>
                        <p className="text-sm text-muted-foreground">{c.teacher}</p>
                      </div>
                      <Badge className={c.published ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>{c.published ? 'Published' : 'Draft'}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{c.students} students</span>
                      <span>{c.lessons} lessons</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="timetable" className="mt-4 space-y-4">
            {mockTimetable.map(day => (
              <Card key={day.day}>
                <CardHeader className="pb-2"><CardTitle className="text-base">{day.day}</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {day.slots.map((slot, i) => (
                      <div key={i} className="p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                        <p className="text-xs font-medium text-emerald-700">{slot.time}</p>
                        <p className="text-sm font-semibold mt-0.5">{slot.subject}</p>
                        <p className="text-xs text-muted-foreground">{slot.teacher}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="batches" className="mt-4 space-y-4">
            <div className="flex justify-end"><Button className="bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4 mr-2" />Add Batch</Button></div>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Batch Name</TableHead><TableHead>Students</TableHead><TableHead>Timing</TableHead><TableHead>Courses</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {mockBatches.map(b => (
                      <TableRow key={b.id}>
                        <TableCell className="font-medium">{b.name}</TableCell>
                        <TableCell>{b.students}</TableCell>
                        <TableCell>{b.timing}</TableCell>
                        <TableCell>{b.courses}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  // ─── Tab: Fees ──────────────────────────────────────────────────────────────
  if (currentTab === 'fees') {
    if (currentScreen === 'create') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Create Fee</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Fee Title</Label><Input placeholder="e.g., Tuition Fee - Term 2" /></div>
                <div className="space-y-2"><Label>Amount (₹)</Label><Input type="number" placeholder="0" /></div>
                <div className="space-y-2"><Label>Due Date</Label><Input type="date" /></div>
                <div className="space-y-2"><Label>Applicable To</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>
                    <SelectItem value="all">All Students</SelectItem>
                    <SelectItem value="grade">Specific Grade</SelectItem>
                    <SelectItem value="batch">Specific Batch</SelectItem>
                  </SelectContent></Select>
                </div>
              </div>
              <div className="space-y-2"><Label>Description</Label><Textarea placeholder="Fee description..." /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Create Fee</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'collect') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Fee Collection</h2>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Fee</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead><TableHead>Method</TableHead></TableRow></TableHeader>
                <TableBody>
                  {mockFeeCollections.map(fc => (
                    <TableRow key={fc.id}>
                      <TableCell className="font-medium">{fc.student}</TableCell>
                      <TableCell>{fc.fee}</TableCell>
                      <TableCell>₹{fc.amount.toLocaleString()}</TableCell>
                      <TableCell>{formatDate(fc.date)}</TableCell>
                      <TableCell>{fc.method}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'reports') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Fee Reports</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">₹5.4L</p><p className="text-xs text-muted-foreground">Total Collected</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">₹1.2L</p><p className="text-xs text-muted-foreground">Pending</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-red-600">₹36K</p><p className="text-xs text-muted-foreground">Overdue</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">82%</p><p className="text-xs text-muted-foreground">Collection Rate</p></CardContent></Card>
          </div>
          <Card>
            <CardContent className="p-6 text-center">
              <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="font-medium">Detailed Fee Analytics</p>
              <p className="text-sm text-muted-foreground mt-1">Fee collection trends and breakdowns</p>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default fees
    const totalCollected = mockFees.reduce((s, f) => s + (f.amount * f.collected), 0)
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Fees</h2>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('create')}><Plus className="h-4 w-4 mr-2" />Create Fee</Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">₹{(totalCollected / 100000).toFixed(1)}L</p><p className="text-xs text-muted-foreground">Total Collected</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">{mockFees.filter(f => f.status === 'active').length}</p><p className="text-xs text-muted-foreground">Active Fees</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">45</p><p className="text-xs text-muted-foreground">Total Students</p></CardContent></Card>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Fee</TableHead><TableHead>Amount</TableHead><TableHead>Students</TableHead><TableHead>Collected</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {mockFees.map(f => (
                  <TableRow key={f.id}>
                    <TableCell className="font-medium">{f.title}</TableCell>
                    <TableCell>₹{f.amount.toLocaleString()}</TableCell>
                    <TableCell>{f.students}</TableCell>
                    <TableCell>{f.collected}/{f.students}</TableCell>
                    <TableCell><Badge className={`${statusColor[f.status] || ''} capitalize text-xs`}>{f.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" className="w-full" onClick={() => navigate('collect')}><CreditCard className="h-4 w-4 mr-2" />Collection Records</Button>
          <Button variant="outline" className="w-full" onClick={() => navigate('reports')}><BarChart3 className="h-4 w-4 mr-2" />Fee Reports</Button>
        </div>
      </div>
    )
  }

  // ─── Tab: Verification ──────────────────────────────────────────────────────
  if (currentTab === 'verification') {
    if (currentScreen === 'documents') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Upload Documents</h2>
          </div>

          {[
            { key: 'regCert', title: 'Registration Certificate', desc: 'Official institute registration document' },
            { key: 'taxDoc', title: 'Tax Document', desc: 'GST/PAN/TIN certificate' },
            { key: 'addressProof', title: 'Address Proof', desc: 'Utility bill or rental agreement' },
            { key: 'photoId', title: 'Photo ID', desc: 'Director/Principal ID proof' },
          ].map(doc => (
            <Card key={doc.key}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{doc.title}</p>
                  <p className="text-xs text-muted-foreground">{doc.desc}</p>
                </div>
                {docUploaded[doc.key] ? (
                  <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle className="h-3 w-3 mr-1" />Uploaded</Badge>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => setDocUploaded(p => ({ ...p, [doc.key]: true }))}><Upload className="h-4 w-4 mr-1" />Upload</Button>
                )}
              </CardContent>
            </Card>
          ))}

          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { setSubmitted(true); setTimeout(() => { setSubmitted(false); navigate('') }, 2000) }} disabled={submitted}>
            {submitted ? <><CheckCircle className="h-4 w-4 mr-2" />Submitted!</> : <>Submit Documents</>}
          </Button>
        </div>
      )
    }

    if (currentScreen === 'submit') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Submit for Verification</h2>
          </div>
          <Card>
            <CardContent className="p-6 text-center">
              <Shield className="h-12 w-12 mx-auto text-emerald-500 mb-4" />
              <h3 className="text-lg font-semibold">Ready to Submit?</h3>
              <p className="text-sm text-muted-foreground mt-2 mb-4">Make sure all required documents are uploaded before submitting for verification.</p>
              <div className="space-y-2 mb-4 text-left">
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded"><span className="text-sm">Registration Certificate</span><Badge className="bg-emerald-100 text-emerald-700 text-xs">Uploaded</Badge></div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded"><span className="text-sm">Tax Document</span><Badge className="bg-amber-100 text-amber-700 text-xs">Pending</Badge></div>
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Submit for Verification</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default verification
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Verification</h2>

        <Alert className="border-amber-200 bg-amber-50">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">Your institute verification is <strong>pending</strong>. Upload required documents and submit for review.</AlertDescription>
        </Alert>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-14 w-14 rounded-full bg-amber-100 flex items-center justify-center"><Shield className="h-7 w-7 text-amber-600" /></div>
              <div>
                <p className="text-lg font-semibold">Verification Status</p>
                <Badge className="bg-amber-100 text-amber-700 mt-1">Pending</Badge>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-4">Complete the verification process to unlock all features and build trust with parents and students.</p>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="w-full" onClick={() => navigate('documents')}><Upload className="h-4 w-4 mr-2" />Upload Documents</Button>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('submit')}><Shield className="h-4 w-4 mr-2" />Submit</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Tab: Subscription ──────────────────────────────────────────────────────
  if (currentTab === 'subscription') {
    if (currentScreen === 'upgrade') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Upgrade Plan</h2>
          </div>
          <Card>
            <CardContent className="p-6 text-center">
              <Crown className="h-12 w-12 mx-auto text-amber-500 mb-4" />
              <h3 className="text-lg font-semibold">Upgrade to Professional?</h3>
              <p className="text-3xl font-bold mt-2">₹99<span className="text-base font-normal text-muted-foreground">/month</span></p>
              <p className="text-sm text-muted-foreground mt-2 mb-4">Unlock unlimited students, teachers, and advanced features.</p>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Confirm Upgrade</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default subscription
    const plans = [
      { name: 'Free', price: 0, features: ['50 Students', '5 Teachers', '2 Courses', 'Basic Support'], current: true },
      { name: 'Starter', price: 29, features: ['200 Students', '15 Teachers', '10 Courses', 'Email Support', 'Analytics'], current: false },
      { name: 'Professional', price: 99, features: ['Unlimited Students', 'Unlimited Teachers', 'Unlimited Courses', 'Priority Support', 'Advanced Analytics', 'Custom Branding'], current: false },
      { name: 'Enterprise', price: 299, features: ['Everything in Pro', 'Dedicated Manager', 'Custom Integration', 'SLA Guarantee', 'Training Sessions'], current: false },
    ]

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Subscription</h2>

        {/* Current Plan */}
        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm text-muted-foreground">Current Plan</p>
                <p className="text-xl font-bold text-emerald-700">Free</p>
              </div>
              <Badge className="bg-emerald-100 text-emerald-700">Active</Badge>
            </div>
            <div className="space-y-2">
              <div><div className="flex justify-between text-xs mb-1"><span>Students (35/50)</span><span>70%</span></div><Progress value={70} className="h-2" /></div>
              <div><div className="flex justify-between text-xs mb-1"><span>Teachers (3/5)</span><span>60%</span></div><Progress value={60} className="h-2" /></div>
              <div><div className="flex justify-between text-xs mb-1"><span>Courses (2/2)</span><span>100%</span></div><Progress value={100} className="h-2" /></div>
            </div>
          </CardContent>
        </Card>

        {/* Plan Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map(p => (
            <Card key={p.name} className={`relative ${p.name === 'Professional' ? 'border-emerald-300 ring-2 ring-emerald-200' : ''}`}>
              {p.name === 'Professional' && <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-emerald-600">Recommended</Badge>}
              <CardContent className="p-4">
                <p className="font-semibold">{p.name}</p>
                <p className="text-2xl font-bold mt-1">₹{p.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                <Separator className="my-3" />
                <ul className="space-y-1.5 mb-4">
                  {p.features.map(f => (
                    <li key={f} className="text-xs flex items-center gap-1.5"><CheckCircle className="h-3 w-3 text-emerald-500 flex-shrink-0" />{f}</li>
                  ))}
                </ul>
                {p.current ? (
                  <Button className="w-full" variant="outline" disabled>Current Plan</Button>
                ) : (
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('upgrade')}>Upgrade</Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  // ─── Tab: Settings ──────────────────────────────────────────────────────────
  if (currentTab === 'settings') {
    if (currentScreen === 'branding') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Branding</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="space-y-2"><Label>Institute Logo</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-emerald-400">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Upload logo (PNG, SVG)</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Primary Color</Label><div className="flex gap-2"><Input defaultValue="#10b981" /><div className="h-10 w-10 rounded-md bg-emerald-500 border" /></div></div>
                <div className="space-y-2"><Label>Secondary Color</Label><div className="flex gap-2"><Input defaultValue="#14b8a6" /><div className="h-10 w-10 rounded-md bg-teal-500 border" /></div></div>
              </div>
              <div className="space-y-2"><Label>Custom Domain</Label><Input placeholder="learn.yourinstitute.com" /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Save Branding</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'notifications') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Notification Preferences</h2>
          </div>
          <Card>
            <CardContent className="space-y-3 p-6">
              {[
                { key: 'enrollment', label: 'New Enrollment Alerts' },
                { key: 'fee', label: 'Fee Collection Updates' },
                { key: 'attendance', label: 'Attendance Alerts' },
                { key: 'academic', label: 'Academic Updates' },
                { key: 'email', label: 'Email Notifications' },
                { key: 'sms', label: 'SMS Notifications' },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between py-2">
                  <span className="text-sm">{item.label}</span>
                  <Switch checked={instituteNotifPrefs[item.key as keyof typeof instituteNotifPrefs]} onCheckedChange={v => setInstituteNotifPrefs(p => ({ ...p, [item.key]: v }))} />
                </div>
              ))}
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 mt-2">Save Preferences</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'help') {
      const faqs = [
        { q: 'How do I add students?', a: 'Go to Students tab and click Add Student or Import for bulk upload.' },
        { q: 'How do I get verified?', a: 'Go to Verification tab, upload required documents, and submit for review.' },
        { q: 'Can I customize my institute page?', a: 'Yes, go to Settings > Branding to add your logo, colors, and custom domain.' },
        { q: 'How do fee payments work?', a: 'Create fees and parents can pay online. You can track collections in the Fees tab.' },
      ]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Help & Support</h2>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base">FAQ</CardTitle></CardHeader>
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
              <p className="text-sm text-muted-foreground mt-1">Contact support@teachus.com</p>
              <Button variant="outline" className="mt-3"><Mail className="h-4 w-4 mr-2" />Email Support</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default settings
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Settings</h2>

        <Card>
          <CardHeader><CardTitle className="text-base">Institute Information</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-14 w-14 rounded-lg bg-emerald-100 flex items-center justify-center"><Building className="h-7 w-7 text-emerald-600" /></div>
              <div><p className="font-semibold">{currentUser?.name || 'My Institute'}</p><Badge variant="secondary" className="bg-amber-100 text-amber-700 mt-1">Pending Verification</Badge></div>
            </div>
            <div className="grid md:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{currentUser?.email || 'institute@email.com'}</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />+91 9876543210</div>
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />Mumbai, India</div>
              <div className="flex items-center gap-2"><Globe className="h-4 w-4 text-muted-foreground" />myinstitute.teachus.com</div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" onClick={() => navigate('branding')}><Palette className="h-5 w-5" /><span className="text-xs">Branding</span></Button>
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" onClick={() => navigate('notifications')}><Bell className="h-5 w-5" /><span className="text-xs">Notifications</span></Button>
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" onClick={() => navigate('help')}><HelpCircle className="h-5 w-5" /><span className="text-xs">Help</span></Button>
        </div>
      </div>
    )
  }

  // Fallback
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-center">
        <Building className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-muted-foreground">Select a tab to get started</p>
      </div>
    </div>
  )
}

// Missing icon reference
function Download(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  )
}
