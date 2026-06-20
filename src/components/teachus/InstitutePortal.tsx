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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  GraduationCap, Users, Wallet, TrendingUp, BookOpen, Calendar, CreditCard,
  Plus, Search, Upload, Settings, DollarSign, BarChart3, Clock, CheckCircle,
  AlertCircle, Eye, Edit, Trash2, UserPlus, BookMarked, Layers, Bell,
  MessageSquare, Shield, FileText, XCircle, AlertTriangle, Star, Loader2
} from 'lucide-react'
import { useEffect, useState, useMemo, useRef } from 'react'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, AreaChart, Area
} from 'recharts'

// ─── Types ───────────────────────────────────────────────────────────────────
interface StudentInfo {
  id: string
  userId: string
  grade?: string
  schoolName?: string
  createdAt: string
  user?: { id: string; name: string; email: string; phone?: string; avatar?: string; isVerified: boolean; createdAt: string }
  parent?: { id: string; user?: { name: string; email: string; phone?: string } }
  institutes?: { instituteId: string; enrolledAt: string; batchId?: string; institute: { id: string; name: string } }[]
}

interface TeacherInfo {
  id: string
  userId: string
  specialization?: string
  qualification?: string
  bio?: string
  verificationStatus: string
  rating: number
  totalStudents: number
  totalCourses: number
  totalEarnings: number
  user?: { id: string; name: string; email: string; phone?: string; avatar?: string; isVerified: boolean }
  courses?: { id: string; title: string; category?: string; level: string; price: number; rating: number; totalEnrolled: number; isPublished: boolean }[]
  institutes?: { instituteId: string; role: string; institute: { id: string; name: string } }[]
}

interface FeeRecord {
  id: string
  instituteId: string
  studentId?: string
  amount: number
  currency: string
  type: string
  status: string
  dueDate: string
  paidDate?: string
  transactionId?: string
  institute?: { id: string; name: string }
}

interface PayoutRecord {
  id: string
  teacherId: string
  amount: number
  currency: string
  status: string
  transactionId?: string
  createdAt: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
const currencySymbol = (c: string) => c === 'INR' ? '₹' : c === 'USD' ? '$' : c

function formatCurrency(amount: number, currency = 'INR') {
  return `${currencySymbol(currency)}${amount.toLocaleString('en-IN')}`
}

function formatDate(dateStr: string) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

// ─── Shared data type for sub-components ─────────────────────────────────────
interface InstituteData {
  students: StudentInfo[]
  teachers: TeacherInfo[]
  fees: FeeRecord[]
  payouts: PayoutRecord[]
  courses: any[]
  loading: Record<string, boolean>
  searchStudents: string
  setSearchStudents: (v: string) => void
  searchTeachers: string
  setSearchTeachers: (v: string) => void
  academicSubTab: string
  setAcademicSubTab: (v: string) => void
  addStudentOpen: boolean
  setAddStudentOpen: (v: boolean) => void
  addTeacherOpen: boolean
  setAddTeacherOpen: (v: boolean) => void
  createFeeOpen: boolean
  setCreateFeeOpen: (v: boolean) => void
  importOpen: boolean
  setImportOpen: (v: boolean) => void
  newStudent: { name: string; email: string; phone: string; grade: string }
  setNewStudent: React.Dispatch<React.SetStateAction<{ name: string; email: string; phone: string; grade: string }>>
  newTeacher: { name: string; email: string; phone: string; specialization: string; qualification: string }
  setNewTeacher: React.Dispatch<React.SetStateAction<{ name: string; email: string; phone: string; specialization: string; qualification: string }>>
  newFee: { studentId: string; amount: string; type: string; dueDate: string }
  setNewFee: React.Dispatch<React.SetStateAction<{ studentId: string; amount: string; type: string; dueDate: string }>>
  settingsForm: { name: string; description: string; address: string; phone: string; email: string; website: string }
  setSettingsForm: React.Dispatch<React.SetStateAction<{ name: string; description: string; address: string; phone: string; email: string; website: string }>>
  instituteProfile: any
  instituteId: string
  currentUser: any
  setCurrentTab: (tab: string) => void
}

// ─── Sub-components (defined OUTSIDE main component) ─────────────────────────

function DashboardTab({ data }: { data: InstituteData }) {
  const { students, teachers, courses, fees, payouts, instituteProfile, currentUser, setCurrentTab, setAddStudentOpen, setAddTeacherOpen, setAcademicSubTab } = data

  const totalRevenue = useMemo(() => fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amount, 0), [fees])
  const enrollmentTrend = useMemo(() => [
    { month: 'Jan', students: Math.round(students.length * 0.4) },
    { month: 'Feb', students: Math.round(students.length * 0.5) },
    { month: 'Mar', students: Math.round(students.length * 0.55) },
    { month: 'Apr', students: Math.round(students.length * 0.65) },
    { month: 'May', students: Math.round(students.length * 0.7) },
    { month: 'Jun', students: Math.round(students.length * 0.8) },
    { month: 'Jul', students: Math.round(students.length * 0.85) },
    { month: 'Aug', students: Math.round(students.length * 0.9) },
    { month: 'Sep', students: students.length },
  ], [students.length])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome, {instituteProfile?.name || currentUser?.name || 'Institute'}! 🏫</h2>
        <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening at your institute today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-emerald-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-950 rounded-lg"><GraduationCap className="h-5 w-5 text-emerald-600" /></div>
            <div><p className="text-xs text-muted-foreground">Total Students</p><p className="text-2xl font-bold">{students.length}</p></div>
          </div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-teal-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-100 dark:bg-teal-950 rounded-lg"><Users className="h-5 w-5 text-teal-600" /></div>
            <div><p className="text-xs text-muted-foreground">Total Teachers</p><p className="text-2xl font-bold">{teachers.length}</p></div>
          </div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-cyan-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-100 dark:bg-cyan-950 rounded-lg"><BookOpen className="h-5 w-5 text-cyan-600" /></div>
            <div><p className="text-xs text-muted-foreground">Total Courses</p><p className="text-2xl font-bold">{courses.length}</p></div>
          </div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-amber-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-950 rounded-lg"><DollarSign className="h-5 w-5 text-amber-600" /></div>
            <div><p className="text-xs text-muted-foreground">Monthly Revenue</p><p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p></div>
          </div>
        </CardContent></Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Enrollment Trend</CardTitle><CardDescription>Student enrollment over time</CardDescription></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={enrollmentTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <RechartsTooltip />
                  <Line type="monotone" dataKey="students" stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Recent Activities</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { icon: UserPlus, text: 'New student Arjun Mehta enrolled', time: '2 hours ago', color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-950' },
                { icon: BookOpen, text: 'New course "Advanced Physics" created', time: '5 hours ago', color: 'text-teal-600 bg-teal-100 dark:bg-teal-950' },
                { icon: CreditCard, text: 'Fee payment of ₹5,000 received', time: '1 day ago', color: 'text-amber-600 bg-amber-100 dark:bg-amber-950' },
                { icon: Users, text: 'Teacher Dr. Sharma verified', time: '2 days ago', color: 'text-cyan-600 bg-cyan-100 dark:bg-cyan-950' },
                { icon: CheckCircle, text: 'Batch A attendance marked', time: '2 days ago', color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-950' },
              ].map((activity, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${activity.color}`}><activity.icon className="h-4 w-4" /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{activity.text}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="hover:shadow-md transition-shadow cursor-pointer group"
            onClick={() => { setCurrentTab('students'); setAddStudentOpen(true) }}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 bg-emerald-100 dark:bg-emerald-950 rounded-xl group-hover:scale-110 transition-transform">
                <UserPlus className="h-6 w-6 text-emerald-600" />
              </div>
              <div><h4 className="font-semibold">Add Student</h4><p className="text-sm text-muted-foreground">Enroll a new student</p></div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow cursor-pointer group"
            onClick={() => { setCurrentTab('teachers'); setAddTeacherOpen(true) }}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 bg-teal-100 dark:bg-teal-950 rounded-xl group-hover:scale-110 transition-transform">
                <Users className="h-6 w-6 text-teal-600" />
              </div>
              <div><h4 className="font-semibold">Add Teacher</h4><p className="text-sm text-muted-foreground">Register a new teacher</p></div>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow cursor-pointer group"
            onClick={() => { setCurrentTab('academic'); setAcademicSubTab('courses') }}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 bg-cyan-100 dark:bg-cyan-950 rounded-xl group-hover:scale-110 transition-transform">
                <BookOpen className="h-6 w-6 text-cyan-600" />
              </div>
              <div><h4 className="font-semibold">Create Course</h4><p className="text-sm text-muted-foreground">Add a new course</p></div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function StudentsTab({ data }: { data: InstituteData }) {
  const { students, searchStudents, setSearchStudents, loading, addStudentOpen, setAddStudentOpen, importOpen, setImportOpen, newStudent, setNewStudent } = data

  const filteredStudents = useMemo(() => {
    if (!searchStudents) return students
    const q = searchStudents.toLowerCase()
    return students.filter(s =>
      s.user?.name?.toLowerCase().includes(q) ||
      s.user?.email?.toLowerCase().includes(q) ||
      s.grade?.toLowerCase().includes(q)
    )
  }, [students, searchStudents])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Students</h2>
          <p className="text-muted-foreground mt-1">{students.length} students enrolled</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search students..." value={searchStudents} onChange={e => setSearchStudents(e.target.value)}
              className="pl-9 w-full sm:w-64" />
          </div>
          <Dialog open={importOpen} onOpenChange={setImportOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm"><Upload className="h-4 w-4 mr-1" /> Import</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Import Students</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                  <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                  <p className="text-sm text-muted-foreground mb-2">Upload a CSV or Excel file</p>
                  <Button variant="outline" size="sm">Choose File</Button>
                </div>
                <p className="text-xs text-muted-foreground">Supported formats: .csv, .xlsx. Max 500 students per import.</p>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={addStudentOpen} onOpenChange={setAddStudentOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="h-4 w-4 mr-1" /> Add Student
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add New Student</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2"><Label>Full Name</Label><Input placeholder="Enter student name" value={newStudent.name} onChange={e => setNewStudent(p => ({ ...p, name: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="Enter email" value={newStudent.email} onChange={e => setNewStudent(p => ({ ...p, email: e.target.value }))} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Phone</Label><Input placeholder="Phone number" value={newStudent.phone} onChange={e => setNewStudent(p => ({ ...p, phone: e.target.value }))} /></div>
                  <div className="space-y-2">
                    <Label>Grade</Label>
                    <Select value={newStudent.grade} onValueChange={v => setNewStudent(p => ({ ...p, grade: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger>
                      <SelectContent>
                        {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'].map(g => (
                          <SelectItem key={g} value={g}>{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setAddStudentOpen(false)}>Add Student</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading.students ? (
            <div className="p-4 space-y-3">{[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-8 text-center">
              <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No students found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell">Email</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead className="hidden lg:table-cell">Batch</TableHead>
                    <TableHead className="hidden sm:table-cell">Enrolled</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map(s => (
                    <TableRow key={s.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-xs">
                              {s.user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'S'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{s.user?.name || 'Unknown'}</p>
                            <p className="text-xs text-muted-foreground md:hidden">{s.user?.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{s.user?.email}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs">{s.grade || 'N/A'}</Badge></TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {s.institutes?.[0]?.batchId ? `Batch ${s.institutes[0].batchId.substring(0, 6)}` : 'Unassigned'}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                        {s.institutes?.[0]?.enrolledAt ? formatDate(s.institutes[0].enrolledAt) : formatDate(s.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Badge className={s.user?.isVerified ? 'bg-emerald-600' : 'bg-amber-500'}>
                          {s.user?.isVerified ? 'Active' : 'Pending'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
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
}

function TeachersTab({ data }: { data: InstituteData }) {
  const { teachers, searchTeachers, setSearchTeachers, loading, addTeacherOpen, setAddTeacherOpen, newTeacher, setNewTeacher } = data

  const filteredTeachers = useMemo(() => {
    if (!searchTeachers) return teachers
    const q = searchTeachers.toLowerCase()
    return teachers.filter(t =>
      t.user?.name?.toLowerCase().includes(q) ||
      t.specialization?.toLowerCase().includes(q) ||
      t.qualification?.toLowerCase().includes(q)
    )
  }, [teachers, searchTeachers])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Teachers</h2>
          <p className="text-muted-foreground mt-1">{teachers.length} teachers registered</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search teachers..." value={searchTeachers} onChange={e => setSearchTeachers(e.target.value)}
              className="pl-9 w-full sm:w-64" />
          </div>
          <Dialog open={addTeacherOpen} onOpenChange={setAddTeacherOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="h-4 w-4 mr-1" /> Add Teacher
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add New Teacher</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2"><Label>Full Name</Label><Input placeholder="Enter teacher name" value={newTeacher.name} onChange={e => setNewTeacher(p => ({ ...p, name: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="Enter email" value={newTeacher.email} onChange={e => setNewTeacher(p => ({ ...p, email: e.target.value }))} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Specialization</Label><Input placeholder="e.g., Mathematics" value={newTeacher.specialization} onChange={e => setNewTeacher(p => ({ ...p, specialization: e.target.value }))} /></div>
                  <div className="space-y-2"><Label>Qualification</Label><Input placeholder="e.g., M.Sc, B.Ed" value={newTeacher.qualification} onChange={e => setNewTeacher(p => ({ ...p, qualification: e.target.value }))} /></div>
                </div>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setAddTeacherOpen(false)}>Add Teacher</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading.teachers ? (
            <div className="p-4 space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : filteredTeachers.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No teachers found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead className="hidden md:table-cell">Classes</TableHead>
                    <TableHead className="hidden sm:table-cell">Students</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTeachers.map(t => (
                    <TableRow key={t.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300 text-xs">
                              {t.user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'T'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{t.user?.name || 'Unknown'}</p>
                            <p className="text-xs text-muted-foreground">{t.qualification || 'N/A'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{t.specialization || 'N/A'}</TableCell>
                      <TableCell className="hidden md:table-cell"><Badge variant="outline" className="text-xs">{t.courses?.length || 0} courses</Badge></TableCell>
                      <TableCell className="hidden sm:table-cell text-sm">{t.totalStudents}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-medium">{t.rating?.toFixed(1)}</span>
                          <span className="text-amber-500 text-xs">★</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={t.verificationStatus === 'verified' ? 'bg-emerald-600' : t.verificationStatus === 'rejected' ? 'bg-rose-600' : 'bg-amber-500'}>
                          {t.verificationStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="sm" title="Assign Subject"><BookMarked className="h-4 w-4" /></Button>
                        </div>
                      </TableCell>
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
}

function AcademicTab({ data }: { data: InstituteData }) {
  const { courses, loading, academicSubTab, setAcademicSubTab } = data

  const timetableData = useMemo(() => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const periods = ['9:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-1:00', '2:00-3:00', '3:00-4:00']
    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'English', 'Biology', 'Computer Science', 'History', 'Physical Ed', 'Art']
    return days.map(day => ({
      day,
      periods: periods.map((time, i) => ({
        time,
        subject: day === 'Saturday' && i > 3 ? '—' : subjects[(days.indexOf(day) * 6 + i) % subjects.length],
        teacher: ['Dr. Sharma', 'Ms. Patel', 'Mr. Kumar', 'Mrs. Singh', 'Dr. Gupta', 'Mr. Rao'][i]
      }))
    }))
  }, [])

  const batches = useMemo(() => [
    { id: '1', name: 'Batch A - Morning', course: 'Mathematics', studentCount: 25, maxStudents: 30, timing: '9:00 AM - 12:00 PM' },
    { id: '2', name: 'Batch B - Afternoon', course: 'Physics', studentCount: 20, maxStudents: 30, timing: '2:00 PM - 5:00 PM' },
    { id: '3', name: 'Batch C - Evening', course: 'Chemistry', studentCount: 18, maxStudents: 25, timing: '5:00 PM - 7:00 PM' },
    { id: '4', name: 'Weekend Batch', course: 'English', studentCount: 30, maxStudents: 40, timing: '10:00 AM - 1:00 PM' },
  ], [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Academic</h2>
        <p className="text-muted-foreground mt-1">Manage courses, timetables, and batches.</p>
      </div>

      <Tabs value={academicSubTab} onValueChange={setAcademicSubTab}>
        <TabsList className="bg-muted/50">
          <TabsTrigger value="courses" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <BookOpen className="h-4 w-4 mr-1" /> Courses
          </TabsTrigger>
          <TabsTrigger value="timetable" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <Calendar className="h-4 w-4 mr-1" /> Timetable
          </TabsTrigger>
          <TabsTrigger value="batches" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <Layers className="h-4 w-4 mr-1" /> Batches
          </TabsTrigger>
        </TabsList>

        {/* Courses */}
        <TabsContent value="courses" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{courses.length} courses</p>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white"><Plus className="h-4 w-4 mr-1" /> Add Course</Button>
          </div>
          {loading.courses ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <Card key={i}><CardContent className="p-4"><div className="space-y-2">
                  <Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-20" />
                </div></CardContent></Card>
              ))}
            </div>
          ) : courses.length === 0 ? (
            <Card><CardContent className="p-8 text-center">
              <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No courses yet. Create your first course!</p>
            </CardContent></Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.map((course: any) => (
                <Card key={course.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="p-2 bg-emerald-100 dark:bg-emerald-950 rounded-lg"><BookOpen className="h-4 w-4 text-emerald-600" /></div>
                      <Badge variant={course.isPublished ? 'default' : 'outline'} className={course.isPublished ? 'bg-emerald-600' : ''}>
                        {course.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                    </div>
                    <h4 className="font-semibold text-sm mt-2 line-clamp-2">{course.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1 capitalize">{course.level} · {course.category || 'General'}</p>
                    <Separator className="my-3" />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{course.totalLessons} lessons</span>
                      <span>{course.totalEnrolled} enrolled</span>
                      <span>{course.isFree ? 'Free' : formatCurrency(course.price, course.currency)}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      <Button variant="ghost" size="sm" className="text-xs h-7"><Edit className="h-3 w-3 mr-1" /> Edit</Button>
                      <Button variant="ghost" size="sm" className="text-xs h-7 text-rose-600"><Trash2 className="h-3 w-3 mr-1" /> Delete</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Timetable */}
        <TabsContent value="timetable" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Weekly Schedule</CardTitle>
                <Button size="sm" variant="outline"><Edit className="h-4 w-4 mr-1" /> Edit Timetable</Button>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-28">Time</TableHead>
                    {timetableData.map(d => (
                      <TableHead key={d.day} className="text-center min-w-28">{d.day}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {timetableData[0]?.periods.map((_, periodIdx) => (
                    <TableRow key={periodIdx}>
                      <TableCell className="font-medium text-xs text-muted-foreground whitespace-nowrap">
                        {timetableData[0].periods[periodIdx].time}
                      </TableCell>
                      {timetableData.map(day => (
                        <TableCell key={day.day} className="text-center p-1">
                          {day.periods[periodIdx].subject === '—' ? (
                            <span className="text-muted-foreground/50 text-xs">—</span>
                          ) : (
                            <div className="p-1.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-center">
                              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{day.periods[periodIdx].subject}</p>
                              <p className="text-[10px] text-muted-foreground">{day.periods[periodIdx].teacher}</p>
                            </div>
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Batches */}
        <TabsContent value="batches" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{batches.length} batches</p>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white"><Plus className="h-4 w-4 mr-1" /> Add Batch</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {batches.map(batch => (
              <Card key={batch.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-sm">{batch.name}</h4>
                      <p className="text-xs text-muted-foreground">{batch.course} · {batch.timing}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">{batch.studentCount}/{batch.maxStudents}</Badge>
                  </div>
                  <Progress value={(batch.studentCount / batch.maxStudents) * 100} className="h-2" />
                  <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                    <span>{batch.studentCount} students</span>
                    <span>{batch.maxStudents - batch.studentCount} seats left</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function FinanceTab({ data }: { data: InstituteData }) {
  const { fees, payouts, loading, createFeeOpen, setCreateFeeOpen, students, newFee, setNewFee } = data

  const totalRevenue = useMemo(() => fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amount, 0), [fees])
  const pendingFees = useMemo(() => fees.filter(f => f.status === 'pending').reduce((s, f) => s + f.amount, 0), [fees])
  const totalPayouts = useMemo(() => payouts.filter(p => p.status === 'completed').reduce((s, p) => s + p.amount, 0), [payouts])
  const netIncome = useMemo(() => totalRevenue - totalPayouts, [totalRevenue, totalPayouts])

  const revenueChart = useMemo(() => {
    const base = totalRevenue / 6
    return [
      { month: 'Jan', revenue: Math.round(base * 0.6), payouts: Math.round(totalPayouts * 0.4) },
      { month: 'Feb', revenue: Math.round(base * 0.8), payouts: Math.round(totalPayouts * 0.5) },
      { month: 'Mar', revenue: Math.round(base * 0.9), payouts: Math.round(totalPayouts * 0.6) },
      { month: 'Apr', revenue: Math.round(base * 1.1), payouts: Math.round(totalPayouts * 0.7) },
      { month: 'May', revenue: Math.round(base * 1.0), payouts: Math.round(totalPayouts * 0.8) },
      { month: 'Jun', revenue: totalRevenue, payouts: totalPayouts },
    ]
  }, [totalRevenue, totalPayouts])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Finance</h2>
          <p className="text-muted-foreground mt-1">Track revenue, fees, and payouts.</p>
        </div>
        <Dialog open={createFeeOpen} onOpenChange={setCreateFeeOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white"><Plus className="h-4 w-4 mr-1" /> Create Fee</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Fee Record</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Student</Label>
                <Select value={newFee.studentId} onValueChange={v => setNewFee(p => ({ ...p, studentId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                  <SelectContent>
                    {students.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.user?.name || s.id}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Amount (₹)</Label><Input type="number" placeholder="Enter amount" value={newFee.amount} onChange={e => setNewFee(p => ({ ...p, amount: e.target.value }))} /></div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={newFee.type} onValueChange={v => setNewFee(p => ({ ...p, type: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tuition">Tuition</SelectItem>
                      <SelectItem value="exam">Exam</SelectItem>
                      <SelectItem value="library">Library</SelectItem>
                      <SelectItem value="lab">Lab</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2"><Label>Due Date</Label><Input type="date" value={newFee.dueDate} onChange={e => setNewFee(p => ({ ...p, dueDate: e.target.value }))} /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setCreateFeeOpen(false)}>Create Fee</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-emerald-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-950 rounded-lg"><TrendingUp className="h-5 w-5 text-emerald-600" /></div>
            <div><p className="text-xs text-muted-foreground">Total Revenue</p><p className="text-lg font-bold">{formatCurrency(totalRevenue)}</p></div>
          </div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-amber-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-950 rounded-lg"><Clock className="h-5 w-5 text-amber-600" /></div>
            <div><p className="text-xs text-muted-foreground">Pending Fees</p><p className="text-lg font-bold">{formatCurrency(pendingFees)}</p></div>
          </div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-rose-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-100 dark:bg-rose-950 rounded-lg"><CreditCard className="h-5 w-5 text-rose-600" /></div>
            <div><p className="text-xs text-muted-foreground">Total Payouts</p><p className="text-lg font-bold">{formatCurrency(totalPayouts)}</p></div>
          </div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-teal-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-100 dark:bg-teal-950 rounded-lg"><DollarSign className="h-5 w-5 text-teal-600" /></div>
            <div><p className="text-xs text-muted-foreground">Net Income</p><p className="text-lg font-bold">{formatCurrency(netIncome)}</p></div>
          </div>
        </CardContent></Card>
      </div>

      {/* Revenue Chart */}
      <Card>
        <CardHeader><CardTitle className="text-base">Revenue & Payouts</CardTitle><CardDescription>Monthly financial overview</CardDescription></CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <RechartsTooltip />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2} />
                <Area type="monotone" dataKey="payouts" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.1} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Fee Collection */}
      <Card>
        <CardHeader><CardTitle className="text-base">Fee Collection</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading.fees ? (
            <div className="p-4 space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : fees.length === 0 ? (
            <div className="p-8 text-center"><CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-3" /><p className="text-muted-foreground">No fee records</p></div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fees.slice(0, 15).map(fee => (
                    <TableRow key={fee.id}>
                      <TableCell className="capitalize font-medium text-sm">{fee.type}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{fee.studentId ? fee.studentId.substring(0, 12) + '...' : 'General'}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(fee.amount, fee.currency)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(fee.dueDate)}</TableCell>
                      <TableCell>
                        <Badge className={fee.status === 'paid' ? 'bg-emerald-600' : fee.status === 'overdue' ? 'bg-rose-600' : 'bg-amber-500'}>{fee.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payout History */}
      <Card>
        <CardHeader><CardTitle className="text-base">Payout History</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading.payouts ? (
            <div className="p-4 space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : payouts.length === 0 ? (
            <div className="p-8 text-center"><Wallet className="h-12 w-12 mx-auto text-muted-foreground mb-3" /><p className="text-muted-foreground">No payout records</p></div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payouts.slice(0, 10).map(payout => (
                    <TableRow key={payout.id}>
                      <TableCell className="text-sm">{formatDate(payout.createdAt)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{payout.teacherId.substring(0, 12)}...</TableCell>
                      <TableCell className="font-medium">{formatCurrency(payout.amount, payout.currency)}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{payout.transactionId || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge className={payout.status === 'completed' ? 'bg-emerald-600' : payout.status === 'failed' ? 'bg-rose-600' : 'bg-amber-500'}>
                          {payout.status}
                        </Badge>
                      </TableCell>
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
}

function SettingsTab({ data }: { data: InstituteData }) {
  const { students, teachers, courses, instituteProfile, settingsForm, setSettingsForm } = data
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [upgrading, setUpgrading] = useState(false)

  // Verification state
  const [verificationDocs, setVerificationDocs] = useState<Record<string, { status: string; reason?: string }>>({
    registrationCert: { status: 'not_submitted' },
    taxDocument: { status: 'not_submitted' },
  })
  const [submittingVerification, setSubmittingVerification] = useState(false)

  const currentVerificationStatus = instituteProfile?.verificationStatus || 'pending'
  const currentPlan = instituteProfile?.subscriptionPlan || 'free'

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      priceSubtext: '/mo',
      maxStudents: 100,
      maxTeachers: 10,
      maxCourses: 10,
      features: ['Up to 100 students', 'Up to 10 teachers', 'Basic analytics', 'Email support'],
    },
    {
      id: 'starter',
      name: 'Starter',
      price: '$29',
      priceSubtext: '/mo',
      maxStudents: 500,
      maxTeachers: 25,
      maxCourses: 50,
      features: ['Up to 500 students', 'Up to 25 teachers', 'Advanced analytics', 'Priority support', 'Custom branding'],
    },
    {
      id: 'professional',
      name: 'Professional',
      price: '$99',
      priceSubtext: '/mo',
      maxStudents: 2000,
      maxTeachers: 100,
      maxCourses: 200,
      features: ['Up to 2,000 students', 'Up to 100 teachers', 'Full analytics suite', '24/7 support', 'API access', 'Custom domain'],
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: '$299',
      priceSubtext: '/mo',
      maxStudents: -1,
      maxTeachers: -1,
      maxCourses: -1,
      features: ['Unlimited students', 'Unlimited teachers', 'White-label solution', 'Dedicated account manager', 'SLA guarantee', 'Custom integrations'],
    },
  ]

  const handleDocUpload = (docType: string) => {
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
          instituteId: instituteProfile?.id,
          documents: verificationDocs,
          type: 'institute',
        }),
      })
    } catch { /* silent */ }
    setSubmittingVerification(false)
  }

  const handleUpgrade = async (planId: string) => {
    setUpgrading(true)
    try {
      await fetch('/api/subscription-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instituteId: instituteProfile?.id,
          planId,
        }),
      })
    } catch { /* silent */ }
    setUpgrading(false)
    setUpgradeDialogOpen(false)
    setSelectedPlan(null)
  }

  const allDocsUploaded = Object.values(verificationDocs).every(d => d.status !== 'not_submitted')

  const currentPlanData = plans.find(p => p.id === currentPlan) || plans[0]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground mt-1">Manage your institute settings and preferences.</p>
      </div>

      {/* Institute Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Institute Information</CardTitle>
          <CardDescription>Update your institute details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-2xl">
                {(settingsForm.name || 'I').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <Button variant="outline" size="sm">Upload Logo</Button>
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 2MB</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Institute Name</Label><Input value={settingsForm.name} onChange={e => setSettingsForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={settingsForm.phone} onChange={e => setSettingsForm(p => ({ ...p, phone: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={settingsForm.email} onChange={e => setSettingsForm(p => ({ ...p, email: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Website</Label><Input value={settingsForm.website} onChange={e => setSettingsForm(p => ({ ...p, website: e.target.value }))} /></div>
            <div className="space-y-2 md:col-span-2"><Label>Description</Label><Textarea value={settingsForm.description} onChange={e => setSettingsForm(p => ({ ...p, description: e.target.value }))} rows={3} /></div>
            <div className="space-y-2 md:col-span-2"><Label>Address</Label><Textarea value={settingsForm.address} onChange={e => setSettingsForm(p => ({ ...p, address: e.target.value }))} rows={2} /></div>
          </div>
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Save Changes</Button>
        </CardContent>
      </Card>

      {/* Subscription Plan Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-emerald-600" />
            Subscription Plan
          </CardTitle>
          <CardDescription>Your current plan and usage</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Current plan display with usage stats */}
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Badge className="bg-emerald-600 mb-2 text-sm">{currentPlanData.name} Plan</Badge>
                <p className="text-sm text-muted-foreground">{currentPlanData.price}{currentPlanData.priceSubtext}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{currentPlanData.price}</p>
                <p className="text-xs text-muted-foreground">{currentPlanData.priceSubtext.replace('/', 'per ')}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Students</p>
                <div className="flex items-center gap-2">
                  <Progress value={currentPlanData.maxStudents === -1 ? 10 : (students.length / currentPlanData.maxStudents) * 100} className="h-2 flex-1" />
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {students.length}/{currentPlanData.maxStudents === -1 ? '∞' : currentPlanData.maxStudents}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Teachers</p>
                <div className="flex items-center gap-2">
                  <Progress value={currentPlanData.maxTeachers === -1 ? 10 : (teachers.length / currentPlanData.maxTeachers) * 100} className="h-2 flex-1" />
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {teachers.length}/{currentPlanData.maxTeachers === -1 ? '∞' : currentPlanData.maxTeachers}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Courses</p>
                <div className="flex items-center gap-2">
                  <Progress value={currentPlanData.maxCourses === -1 ? 10 : (courses.length / currentPlanData.maxCourses) * 100} className="h-2 flex-1" />
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {courses.length}/{currentPlanData.maxCourses === -1 ? '∞' : currentPlanData.maxCourses}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Plan Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative rounded-lg border-2 p-4 transition-all ${
                  plan.id === currentPlan
                    ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
                    : 'border-gray-200 dark:border-gray-700 hover:border-emerald-300'
                }`}
              >
                {plan.id === currentPlan && (
                  <div className="absolute -top-2 left-4">
                    <Badge className="bg-emerald-600 text-xs">Current</Badge>
                  </div>
                )}
                <div className="mb-3">
                  <h3 className="font-semibold">{plan.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold">{plan.price}</span>
                    <span className="text-xs text-muted-foreground">{plan.priceSubtext}</span>
                  </div>
                </div>
                <ul className="space-y-1.5 mb-4">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CheckCircle className="h-3 w-3 text-emerald-600 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                {plan.id === currentPlan ? (
                  <Button variant="outline" size="sm" className="w-full" disabled>Current Plan</Button>
                ) : (
                  <Button
                    size="sm"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => { setSelectedPlan(plan.id); setUpgradeDialogOpen(true) }}
                  >
                    Upgrade
                  </Button>
                )}
              </div>
            ))}
          </div>

          {/* Upgrade Confirmation Dialog */}
          <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Plan Upgrade</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <p className="text-sm text-muted-foreground">
                  You are about to upgrade to the <span className="font-semibold text-foreground">{plans.find(p => p.id === selectedPlan)?.name}</span> plan
                  ({plans.find(p => p.id === selectedPlan)?.price}{plans.find(p => p.id === selectedPlan)?.priceSubtext}).
                </p>
                <div className="flex items-center gap-3">
                  <Button
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => handleUpgrade(selectedPlan || 'free')}
                    disabled={upgrading}
                  >
                    {upgrading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                    Confirm Upgrade
                  </Button>
                  <Button variant="outline" onClick={() => setUpgradeDialogOpen(false)}>Cancel</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Verification Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-600" />
            Institute Verification
          </CardTitle>
          <CardDescription>Verify your institute to unlock all features</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status Banner */}
          {currentVerificationStatus === 'verified' ? (
            <Alert className="border-emerald-300 bg-emerald-50 dark:bg-emerald-950/50">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
              <AlertDescription className="text-emerald-700 dark:text-emerald-300 font-medium">
                Institute Verified ✓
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
                Verification Rejected — {instituteProfile?.rejectionReason || 'Please resubmit your documents'}
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-amber-300 bg-amber-50 dark:bg-amber-950/50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-700 dark:text-amber-300 font-medium">
                Verification Pending — Submit your documents to get verified
              </AlertDescription>
            </Alert>
          )}

          {/* Document Uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'registrationCert', label: 'Registration Certificate', icon: <FileText className="h-5 w-5 text-emerald-600" /> },
              { key: 'taxDocument', label: 'Tax Document', icon: <FileText className="h-5 w-5 text-teal-600" /> },
            ].map((doc) => (
              <div key={doc.key} className="flex items-start gap-4 p-4 rounded-lg border bg-muted/30">
                <div className="p-2 rounded-lg bg-white dark:bg-gray-800 shadow-sm">
                  {doc.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-sm">{doc.label}</p>
                    <Badge className={
                      verificationDocs[doc.key]?.status === 'verified' ? 'bg-emerald-600' :
                      verificationDocs[doc.key]?.status === 'pending' ? 'bg-amber-500' :
                      verificationDocs[doc.key]?.status === 'rejected' ? 'bg-rose-600' :
                      'bg-gray-100 text-gray-600'
                    }>
                      {verificationDocs[doc.key]?.status === 'verified' ? 'Verified' :
                       verificationDocs[doc.key]?.status === 'pending' ? 'Pending' :
                       verificationDocs[doc.key]?.status === 'rejected' ? 'Rejected' :
                       'Not Submitted'}
                    </Badge>
                  </div>
                  {verificationDocs[doc.key]?.status === 'rejected' && verificationDocs[doc.key]?.reason && (
                    <p className="text-xs text-rose-600 mt-1">Reason: {verificationDocs[doc.key].reason}</p>
                  )}
                  {(verificationDocs[doc.key]?.status === 'not_submitted' || verificationDocs[doc.key]?.status === 'rejected') && (
                    <Button variant="outline" size="sm" className="mt-2 gap-1 text-xs" onClick={() => handleDocUpload(doc.key)}>
                      <Upload className="h-3 w-3" />
                      {verificationDocs[doc.key]?.status === 'rejected' ? 'Resubmit' : 'Upload'}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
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

      {/* Integration Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Integration Settings</CardTitle>
          <CardDescription>Connect third-party services</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { name: 'Stripe', desc: 'Payment processing', connected: true, icon: CreditCard },
            { name: 'Agora', desc: 'Live video classes', connected: false, icon: MessageSquare },
            { name: 'Firebase', desc: 'Push notifications', connected: false, icon: Bell },
            { name: 'Google Classroom', desc: 'Sync assignments', connected: false, icon: BookOpen },
          ].map((integration, i) => (
            <div key={i} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg"><integration.icon className="h-5 w-5 text-muted-foreground" /></div>
                <div>
                  <p className="font-medium text-sm">{integration.name}</p>
                  <p className="text-xs text-muted-foreground">{integration.desc}</p>
                </div>
              </div>
              <Button variant={integration.connected ? 'outline' : 'default'} size="sm"
                className={integration.connected ? '' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}>
                {integration.connected ? 'Connected' : 'Connect'}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────
export function InstitutePortal() {
  const { currentUser, currentTab, setCurrentTab } = useAppStore()
  const [students, setStudents] = useState<StudentInfo[]>([])
  const [teachers, setTeachers] = useState<TeacherInfo[]>([])
  const [fees, setFees] = useState<FeeRecord[]>([])
  const [payouts, setPayouts] = useState<PayoutRecord[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState<Record<string, boolean>>({})
  const [searchStudents, setSearchStudents] = useState('')
  const [searchTeachers, setSearchTeachers] = useState('')
  const [academicSubTab, setAcademicSubTab] = useState('courses')
  const [addStudentOpen, setAddStudentOpen] = useState(false)
  const [addTeacherOpen, setAddTeacherOpen] = useState(false)
  const [createFeeOpen, setCreateFeeOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [newStudent, setNewStudent] = useState({ name: '', email: '', phone: '', grade: '' })
  const [newTeacher, setNewTeacher] = useState({ name: '', email: '', phone: '', specialization: '', qualification: '' })
  const [newFee, setNewFee] = useState({ studentId: '', amount: '', type: 'tuition', dueDate: '' })
  const instituteProfile = currentUser?.instituteProfile
  const instituteId = instituteProfile?.id || currentUser?.instituteId || ''

  const [settingsForm, setSettingsForm] = useState(() => ({
    name: instituteProfile?.name || '',
    description: instituteProfile?.description || '',
    address: instituteProfile?.address || '',
    phone: instituteProfile?.phone || '',
    email: instituteProfile?.email || '',
    website: instituteProfile?.website || '',
  }))

  // Fetch students
  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(p => ({ ...p, students: true }))
      try {
        const res = await fetch(`/api/students?instituteId=${instituteId}&limit=100`)
        const data = await res.json()
        if (data.students) setStudents(data.students)
      } catch { /* silent */ }
      setLoading(p => ({ ...p, students: false }))
    }
    if (instituteId) fetchStudents()
  }, [instituteId])

  // Fetch teachers
  useEffect(() => {
    const fetchTeachers = async () => {
      setLoading(p => ({ ...p, teachers: true }))
      try {
        const res = await fetch('/api/teachers?limit=100')
        const data = await res.json()
        if (data.teachers) setTeachers(data.teachers)
      } catch { /* silent */ }
      setLoading(p => ({ ...p, teachers: false }))
    }
    fetchTeachers()
  }, [])

  // Fetch fees
  useEffect(() => {
    const fetchFees = async () => {
      setLoading(p => ({ ...p, fees: true }))
      try {
        const res = await fetch(`/api/fees?instituteId=${instituteId}&limit=100`)
        const data = await res.json()
        if (data.fees) setFees(data.fees)
      } catch { /* silent */ }
      setLoading(p => ({ ...p, fees: false }))
    }
    if (instituteId) fetchFees()
  }, [instituteId])

  // Fetch payouts
  useEffect(() => {
    const fetchPayouts = async () => {
      setLoading(p => ({ ...p, payouts: true }))
      try {
        const res = await fetch('/api/payouts?limit=50')
        const data = await res.json()
        if (data.payouts) setPayouts(data.payouts)
      } catch { /* silent */ }
      setLoading(p => ({ ...p, payouts: false }))
    }
    fetchPayouts()
  }, [])

  // Fetch courses
  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(p => ({ ...p, courses: true }))
      try {
        const res = await fetch(`/api/courses?instituteId=${instituteId}&limit=100`)
        const data = await res.json()
        if (data.courses) setCourses(data.courses)
      } catch { /* silent */ }
      setLoading(p => ({ ...p, courses: false }))
    }
    if (instituteId) fetchCourses()
  }, [instituteId])

  const data: InstituteData = {
    students, teachers, fees, payouts, courses, loading,
    searchStudents, setSearchStudents, searchTeachers, setSearchTeachers,
    academicSubTab, setAcademicSubTab,
    addStudentOpen, setAddStudentOpen, addTeacherOpen, setAddTeacherOpen,
    createFeeOpen, setCreateFeeOpen, importOpen, setImportOpen,
    newStudent, setNewStudent, newTeacher, setNewTeacher, newFee, setNewFee,
    settingsForm, setSettingsForm,
    instituteProfile, instituteId, currentUser, setCurrentTab,
  }

  const renderTab = () => {
    switch (currentTab) {
      case 'dashboard': return <DashboardTab data={data} />
      case 'students': return <StudentsTab data={data} />
      case 'teachers': return <TeachersTab data={data} />
      case 'academic': return <AcademicTab data={data} />
      case 'finance': return <FinanceTab data={data} />
      case 'settings': return <SettingsTab data={data} />
      default: return <DashboardTab data={data} />
    }
  }

  return (
    <div className="transition-opacity duration-200 ease-in-out">
      {renderTab()}
    </div>
  )
}
