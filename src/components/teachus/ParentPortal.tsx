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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  GraduationCap, Users, Wallet, TrendingUp, BookOpen, Calendar, CreditCard,
  Plus, Search, Clock, CheckCircle, AlertCircle, ChevronRight, MessageSquare,
  DollarSign, BarChart3, Bell, Eye, Link2, Unlink, AlertTriangle, Loader2
} from 'lucide-react'
import { useEffect, useState, useMemo, useRef } from 'react'
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar as RechartsRadar,
  ResponsiveContainer
} from 'recharts'

// ─── Types ───────────────────────────────────────────────────────────────────
interface ChildInfo {
  id: string
  name: string
  grade: string
  avatar?: string
  email: string
}

interface AttendanceRecord {
  id: string
  studentId: string
  courseId: string
  date: string
  status: string
  student?: { id: string; name: string; email: string }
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
  institute?: { id: string; name: string; logo?: string }
}

interface EnrollmentInfo {
  id: string
  courseId: string
  progress: number
  status: string
  course: {
    id: string
    title: string
    category?: string
    level: string
    totalLessons: number
    rating: number
  }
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

// ─── Shared types for sub-components ─────────────────────────────────────────
interface ParentData {
  children: ChildInfo[]
  selectedChildId: string
  setSelectedChildId: (id: string) => void
  attendance: AttendanceRecord[]
  fees: FeeRecord[]
  enrollments: EnrollmentInfo[]
  notifications: any[]
  loading: Record<string, boolean>
  profileForm: { name: string; phone: string; occupation: string; address: string }
  setProfileForm: React.Dispatch<React.SetStateAction<{ name: string; phone: string; occupation: string; address: string }>>
  currentUser: any
  parentProfile: any
  setCurrentTab: (tab: string) => void
}

// ─── Sub-components (defined OUTSIDE main component) ─────────────────────────

function DashboardTab({ data }: { data: ParentData }) {
  const {
    children, enrollments, fees, notifications, loading,
    currentUser, setSelectedChildId, setCurrentTab
  } = data

  const avgProgress = useMemo(() => {
    if (enrollments.length === 0) return 0
    return Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
  }, [enrollments])

  const pendingFees = useMemo(() => {
    return fees.filter(f => f.status === 'pending' || f.status === 'overdue').reduce((sum, f) => sum + f.amount, 0)
  }, [fees])

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome back, {currentUser?.name || 'Parent'}! 👋</h2>
        <p className="text-muted-foreground mt-1">Here&apos;s an overview of your children&apos;s progress.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-950 rounded-lg"><Users className="h-5 w-5 text-emerald-600" /></div>
              <div><p className="text-xs text-muted-foreground">Children</p><p className="text-2xl font-bold">{children.length}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-teal-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-100 dark:bg-teal-950 rounded-lg"><TrendingUp className="h-5 w-5 text-teal-600" /></div>
              <div><p className="text-xs text-muted-foreground">Avg Progress</p><p className="text-2xl font-bold">{avgProgress}%</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 dark:bg-amber-950 rounded-lg"><Wallet className="h-5 w-5 text-amber-600" /></div>
              <div><p className="text-xs text-muted-foreground">Pending Fees</p><p className="text-2xl font-bold">{formatCurrency(pendingFees)}</p></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-rose-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-100 dark:bg-rose-950 rounded-lg"><Calendar className="h-5 w-5 text-rose-600" /></div>
              <div><p className="text-xs text-muted-foreground">Upcoming Events</p><p className="text-2xl font-bold">3</p></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Children Overview */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Your Children</h3>
        {loading.children ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map(i => (
              <Card key={i}><CardContent className="p-4"><div className="space-y-3">
                <Skeleton className="h-6 w-32" /><Skeleton className="h-4 w-20" />
                <Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-24" />
              </div></CardContent></Card>
            ))}
          </div>
        ) : children.length === 0 ? (
          <Card><CardContent className="p-8 text-center">
            <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No children linked yet</p>
          </CardContent></Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {children.map(child => {
              const childProgress = enrollments.length > 0
                ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length)
                : 0
              const childAttPct = data.attendance.length > 0
                ? Math.round((data.attendance.filter(a => a.status === 'present').length / data.attendance.length) * 100)
                : 0
              return (
                <Card key={child.id} className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => { setSelectedChildId(child.id); setCurrentTab('progress') }}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                          {child.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold truncate">{child.name}</h4>
                          <Badge variant="outline" className="text-xs shrink-0">{child.grade}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{child.email}</p>
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-medium">{childProgress}%</span>
                          </div>
                          <Progress value={childProgress} className="h-2" />
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Attendance</span>
                            <span className="font-medium">{childAttPct}%</span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Recent Notifications */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Recent Notifications</h3>
        <Card>
          <CardContent className="p-0">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                <p className="text-muted-foreground">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y">
                {notifications.slice(0, 5).map((n: any) => (
                  <div key={n.id} className="flex items-start gap-3 p-4 hover:bg-muted/50 transition-colors">
                    <div className={`p-2 rounded-lg shrink-0 ${
                      n.type === 'success' ? 'bg-emerald-100 dark:bg-emerald-950' :
                      n.type === 'warning' ? 'bg-amber-100 dark:bg-amber-950' :
                      n.type === 'error' ? 'bg-rose-100 dark:bg-rose-950' :
                      'bg-teal-100 dark:bg-teal-950'
                    }`}>
                      {n.type === 'success' ? <CheckCircle className="h-4 w-4 text-emerald-600" /> :
                       n.type === 'warning' ? <AlertCircle className="h-4 w-4 text-amber-600" /> :
                       n.type === 'error' ? <AlertCircle className="h-4 w-4 text-rose-600" /> :
                       <Bell className="h-4 w-4 text-teal-600" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm">{n.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatDate(n.createdAt)}</p>
                    </div>
                    {!n.isRead && <div className="w-2 h-2 bg-emerald-500 rounded-full shrink-0 mt-2" />}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ProgressTab({ data }: { data: ParentData }) {
  const { children, selectedChildId, setSelectedChildId, enrollments, loading } = data
  const selectedChild = children.find(c => c.id === selectedChildId)

  const subjectPerformance = useMemo(() => {
    if (enrollments.length === 0) {
      return [
        { subject: 'Math', score: 0 }, { subject: 'Science', score: 0 },
        { subject: 'English', score: 0 }, { subject: 'History', score: 0 },
        { subject: 'Art', score: 0 }
      ]
    }
    return enrollments.map(e => ({
      subject: e.course?.title?.substring(0, 12) || 'Course',
      score: Math.round(e.progress)
    }))
  }, [enrollments])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Academic Progress</h2>
          <p className="text-muted-foreground mt-1">Track your child&apos;s learning journey.</p>
        </div>
        <Select value={selectedChildId} onValueChange={setSelectedChildId}>
          <SelectTrigger className="w-full sm:w-56"><SelectValue placeholder="Select child" /></SelectTrigger>
          <SelectContent>
            {children.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({c.grade})</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {selectedChild && (
        <>
          {/* Course Progress */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Course Progress</h3>
            {loading.enrollments ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <Card key={i}><CardContent className="p-4"><div className="space-y-2">
                    <Skeleton className="h-5 w-48" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-20" />
                  </div></CardContent></Card>
                ))}
              </div>
            ) : enrollments.length === 0 ? (
              <Card><CardContent className="p-8 text-center">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No enrollments found for this child</p>
              </CardContent></Card>
            ) : (
              <div className="space-y-3">
                {enrollments.map(e => (
                  <Card key={e.id} className="hover:shadow-sm transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-100 dark:bg-emerald-950 rounded-lg">
                            <BookOpen className="h-4 w-4 text-emerald-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-sm">{e.course?.title || 'Untitled Course'}</h4>
                            <p className="text-xs text-muted-foreground capitalize">{e.course?.level || 'N/A'} · {e.course?.totalLessons || 0} lessons</p>
                          </div>
                        </div>
                        <Badge variant={e.progress >= 80 ? 'default' : e.progress >= 40 ? 'secondary' : 'outline'}
                          className={e.progress >= 80 ? 'bg-emerald-600' : ''}>
                          {Math.round(e.progress)}%
                        </Badge>
                      </div>
                      <Progress value={e.progress} className="h-2" />
                      <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                        <span className="capitalize">{e.status}</span>
                        <span>Rating: {e.course?.rating?.toFixed(1) || '—'}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Subject Performance Radar */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Subject Performance</CardTitle>
              <CardDescription>Performance overview across subjects</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={subjectPerformance}>
                    <PolarGrid strokeDasharray="3 3" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                    <RechartsRadar name="Score" dataKey="score" stroke="#10b981" fill="#10b981" fillOpacity={0.3} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Recent Grades */}
          <Card>
            <CardHeader><CardTitle className="text-base">Recent Grades & Assignments</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Assignment</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { name: 'Mid-term Exam', type: 'Exam', score: '85/100', status: 'graded' },
                    { name: 'Chapter 5 Quiz', type: 'Quiz', score: '92/100', status: 'graded' },
                    { name: 'Science Project', type: 'Assignment', score: '78/100', status: 'graded' },
                    { name: 'Homework Set 8', type: 'Homework', score: '—', status: 'submitted' },
                    { name: 'Final Presentation', type: 'Assignment', score: '—', status: 'pending' },
                  ].map((item, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs">{item.type}</Badge></TableCell>
                      <TableCell>{item.score}</TableCell>
                      <TableCell>
                        <Badge className={item.status === 'graded' ? 'bg-emerald-600' : item.status === 'submitted' ? 'bg-teal-600' : 'bg-amber-500'}>
                          {item.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

function AttendanceTab({ data }: { data: ParentData }) {
  const { children, selectedChildId, setSelectedChildId, attendance, loading } = data
  const selectedChild = children.find(c => c.id === selectedChildId)
  const now = new Date()
  const monthName = now.toLocaleString('default', { month: 'long', year: 'numeric' })
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const attendanceStats = useMemo(() => {
    const present = attendance.filter(a => a.status === 'present').length
    const absent = attendance.filter(a => a.status === 'absent').length
    const late = attendance.filter(a => a.status === 'late').length
    const total = attendance.length || 1
    return { present, absent, late, percentage: Math.round((present / total) * 100) }
  }, [attendance])

  const attendanceCalendar = useMemo(() => {
    const year = now.getFullYear()
    const month = now.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const firstDay = new Date(year, month, 1).getDay()
    const days: { day: number; status: string | null }[] = []
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: 0, status: null })
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = new Date(year, month, d).toISOString().split('T')[0]
      const record = attendance.find(a => a.date && new Date(a.date).toISOString().split('T')[0] === dateStr)
      days.push({ day: d, status: record?.status || null })
    }
    return days
  }, [attendance])

  if (!selectedChild) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Attendance</h2>
          <p className="text-muted-foreground mt-1">Track daily attendance records.</p>
        </div>
        <Select value={selectedChildId} onValueChange={setSelectedChildId}>
          <SelectTrigger className="w-full sm:w-56"><SelectValue placeholder="Select child" /></SelectTrigger>
          <SelectContent>
            {children.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({c.grade})</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardContent className="p-4 text-center">
          <CheckCircle className="h-8 w-8 mx-auto text-emerald-500 mb-2" />
          <p className="text-2xl font-bold">{attendanceStats.present}</p>
          <p className="text-xs text-muted-foreground">Present Days</p>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <AlertCircle className="h-8 w-8 mx-auto text-rose-500 mb-2" />
          <p className="text-2xl font-bold">{attendanceStats.absent}</p>
          <p className="text-xs text-muted-foreground">Absent Days</p>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <Clock className="h-8 w-8 mx-auto text-amber-500 mb-2" />
          <p className="text-2xl font-bold">{attendanceStats.late}</p>
          <p className="text-xs text-muted-foreground">Late Days</p>
        </CardContent></Card>
        <Card><CardContent className="p-4 text-center">
          <BarChart3 className="h-8 w-8 mx-auto text-teal-500 mb-2" />
          <p className="text-2xl font-bold">{attendanceStats.percentage}%</p>
          <p className="text-xs text-muted-foreground">Attendance Rate</p>
        </CardContent></Card>
      </div>

      {/* Calendar */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{monthName}</CardTitle>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Present</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-rose-500 inline-block" /> Absent</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Late</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading.attendance ? (
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 35 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-md" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {dayNames.map(d => (
                <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>
              ))}
              {attendanceCalendar.map((day, i) => (
                <div key={i} className={`aspect-square flex items-center justify-center rounded-md text-sm font-medium transition-colors ${
                  day.day === 0 ? '' :
                  day.status === 'present' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                  day.status === 'absent' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' :
                  day.status === 'late' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
                  day.day <= now.getDate() ? 'bg-muted text-muted-foreground' : 'text-muted-foreground/50'
                }`}>
                  {day.day > 0 ? day.day : ''}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Attendance History */}
      <Card>
        <CardHeader><CardTitle className="text-base">Recent Attendance</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendance.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center py-8 text-muted-foreground">No attendance records</TableCell></TableRow>
              ) : (
                attendance.slice(0, 10).map(a => (
                  <TableRow key={a.id}>
                    <TableCell>{formatDate(a.date)}</TableCell>
                    <TableCell className="text-muted-foreground">{a.courseId.substring(0, 12)}...</TableCell>
                    <TableCell>
                      <Badge className={
                        a.status === 'present' ? 'bg-emerald-600' :
                        a.status === 'absent' ? 'bg-rose-600' :
                        'bg-amber-500'
                      }>{a.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function FeesTab({ data }: { data: ParentData }) {
  const { children, selectedChildId, setSelectedChildId, fees, loading } = data
  const selectedChild = children.find(c => c.id === selectedChildId)

  const feeSummary = useMemo(() => {
    const total = fees.reduce((s, f) => s + f.amount, 0)
    const paid = fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amount, 0)
    const pending = fees.filter(f => f.status === 'pending').reduce((s, f) => s + f.amount, 0)
    const overdue = fees.filter(f => f.status === 'overdue').reduce((s, f) => s + f.amount, 0)
    return { total, paid, pending, overdue }
  }, [fees])

  if (!selectedChild) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Fees & Payments</h2>
          <p className="text-muted-foreground mt-1">Manage fee payments and view history.</p>
        </div>
        <Select value={selectedChildId} onValueChange={setSelectedChildId}>
          <SelectTrigger className="w-full sm:w-56"><SelectValue placeholder="Select child" /></SelectTrigger>
          <SelectContent>
            {children.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({c.grade})</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Fee Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-teal-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-100 dark:bg-teal-950 rounded-lg"><DollarSign className="h-5 w-5 text-teal-600" /></div>
            <div><p className="text-xs text-muted-foreground">Total Fees</p><p className="text-lg font-bold">{formatCurrency(feeSummary.total)}</p></div>
          </div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-emerald-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-950 rounded-lg"><CheckCircle className="h-5 w-5 text-emerald-600" /></div>
            <div><p className="text-xs text-muted-foreground">Paid</p><p className="text-lg font-bold">{formatCurrency(feeSummary.paid)}</p></div>
          </div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-amber-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-950 rounded-lg"><Clock className="h-5 w-5 text-amber-600" /></div>
            <div><p className="text-xs text-muted-foreground">Pending</p><p className="text-lg font-bold">{formatCurrency(feeSummary.pending)}</p></div>
          </div>
        </CardContent></Card>
        <Card className="border-l-4 border-l-rose-500"><CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-100 dark:bg-rose-950 rounded-lg"><AlertCircle className="h-5 w-5 text-rose-600" /></div>
            <div><p className="text-xs text-muted-foreground">Overdue</p><p className="text-lg font-bold">{formatCurrency(feeSummary.overdue)}</p></div>
          </div>
        </CardContent></Card>
      </div>

      {/* Fee Table */}
      <Card>
        <CardHeader><CardTitle className="text-base">Fee Details</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading.fees ? (
            <div className="p-4 space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : fees.length === 0 ? (
            <div className="p-8 text-center">
              <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No fee records found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fees.map(fee => (
                    <TableRow key={fee.id}>
                      <TableCell className="font-medium capitalize">{fee.type}</TableCell>
                      <TableCell>{formatCurrency(fee.amount, fee.currency)}</TableCell>
                      <TableCell>{formatDate(fee.dueDate)}</TableCell>
                      <TableCell>
                        <Badge className={
                          fee.status === 'paid' ? 'bg-emerald-600' :
                          fee.status === 'overdue' ? 'bg-rose-600' :
                          'bg-amber-500'
                        }>{fee.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {fee.status !== 'paid' ? (
                          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                            <CreditCard className="h-3 w-3 mr-1" /> Pay
                          </Button>
                        ) : (
                          <span className="text-xs text-emerald-600 flex items-center justify-end gap-1">
                            <CheckCircle className="h-3 w-3" /> Paid
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card>
        <CardHeader><CardTitle className="text-base">Payment History</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fees.filter(f => f.status === 'paid').length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No payment history</TableCell></TableRow>
              ) : (
                fees.filter(f => f.status === 'paid').map(fee => (
                  <TableRow key={fee.id}>
                    <TableCell>{fee.paidDate ? formatDate(fee.paidDate) : '—'}</TableCell>
                    <TableCell className="capitalize">{fee.type} Fee</TableCell>
                    <TableCell className="font-mono text-xs">{fee.transactionId || 'N/A'}</TableCell>
                    <TableCell className="text-emerald-600 font-medium">{formatCurrency(fee.amount, fee.currency)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function MessagesTab() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Messages</h2>
        <p className="text-muted-foreground mt-1">Chat with teachers and institute staff.</p>
      </div>
      <ChatPanel />
    </div>
  )
}

function ProfileTab({ data }: { data: ParentData }) {
  const { children, profileForm, setProfileForm, currentUser, parentProfile, setCurrentTab } = data
  const [linkStudentId, setLinkStudentId] = useState('')
  const [linkInviteCode, setLinkInviteCode] = useState('')
  const [linking, setLinking] = useState(false)
  const [unlinkConfirm, setUnlinkConfirm] = useState<string | null>(null)

  const handleLinkChild = async () => {
    if (!linkStudentId && !linkInviteCode) return
    setLinking(true)
    try {
      const res = await fetch('/api/link-child', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentId: parentProfile?.id,
          studentId: linkStudentId || undefined,
          inviteCode: linkInviteCode || undefined,
        }),
      })
      if (res.ok) {
        setLinkStudentId('')
        setLinkInviteCode('')
      }
    } catch { /* silent */ }
    setLinking(false)
  }

  const handleUnlink = async (childId: string) => {
    try {
      await fetch('/api/link-child', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parentId: parentProfile?.id, childId }),
      })
    } catch { /* silent */ }
    setUnlinkConfirm(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Profile & Settings</h2>
        <p className="text-muted-foreground mt-1">Manage your profile and preferences.</p>
      </div>

      {/* Link Child Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Link2 className="h-5 w-5 text-emerald-600" />
            Link Your Child&apos;s Account
          </CardTitle>
          <CardDescription>Enter your child&apos;s Student ID or Invite Code to monitor their progress</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="link-student-id">Student ID</Label>
              <Input
                id="link-student-id"
                placeholder="Enter student ID"
                value={linkStudentId}
                onChange={e => setLinkStudentId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="link-invite-code">Invite Code</Label>
                <span className="text-xs text-muted-foreground" title="Ask your child for their invite code from their profile">(?)</span>
              </div>
              <Input
                id="link-invite-code"
                placeholder="Enter invite code"
                value={linkInviteCode}
                onChange={e => setLinkInviteCode(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Ask your child for their invite code from their profile</p>
            </div>
          </div>
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={handleLinkChild}
            disabled={linking || (!linkStudentId && !linkInviteCode)}
          >
            {linking ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Link2 className="h-4 w-4 mr-1" />}
            Link Child
          </Button>
        </CardContent>
      </Card>

      {/* Profile Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Personal Information</CardTitle>
          <CardDescription>Update your personal details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="parent-name">Full Name</Label>
              <Input id="parent-name" value={profileForm.name} onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="parent-phone">Phone</Label>
              <Input id="parent-phone" value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="parent-occupation">Occupation</Label>
              <Input id="parent-occupation" value={profileForm.occupation} onChange={e => setProfileForm(p => ({ ...p, occupation: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="parent-address">Address</Label>
              <Textarea id="parent-address" value={profileForm.address} onChange={e => setProfileForm(p => ({ ...p, address: e.target.value }))} rows={2} />
            </div>
          </div>
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Save Changes</Button>
        </CardContent>
      </Card>

      {/* Linked Children Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-emerald-600" />
            Linked Children
          </CardTitle>
          <CardDescription>View and manage your linked children accounts</CardDescription>
        </CardHeader>
        <CardContent>
          {children.length === 0 ? (
            <div className="text-center py-8">
              <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-3 opacity-50" />
              <p className="text-muted-foreground font-medium">No children linked yet</p>
              <p className="text-xs text-muted-foreground mt-1">Use the form above to link your child&apos;s account</p>
            </div>
          ) : (
            <div className="space-y-3">
              {children.map(child => (
                <div key={child.id} className="flex items-center gap-3 p-4 rounded-lg border bg-muted/30">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      {child.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{child.name}</p>
                    <p className="text-xs text-muted-foreground">{child.email} · Grade {child.grade}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1"
                      onClick={() => setCurrentTab('progress')}
                    >
                      <Eye className="h-3 w-3" /> View Progress
                    </Button>
                    {unlinkConfirm === child.id ? (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleUnlink(child.id)}
                        >
                          Confirm
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setUnlinkConfirm(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-500 hover:text-rose-700"
                        onClick={() => setUnlinkConfirm(child.id)}
                      >
                        <Unlink className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notification Preferences</CardTitle>
          <CardDescription>Choose what notifications you receive</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { label: 'Attendance Alerts', desc: 'Get notified when your child is absent', default: true },
            { label: 'Fee Reminders', desc: 'Receive fee payment reminders', default: true },
            { label: 'Grade Updates', desc: 'Notifications for new grades and assignments', default: true },
            { label: 'Course Updates', desc: 'Updates about enrolled courses', default: false },
            { label: 'Event Announcements', desc: 'School events and activities', default: true },
          ].map((pref, i) => (
            <div key={i} className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-sm">{pref.label}</p>
                <p className="text-xs text-muted-foreground">{pref.desc}</p>
              </div>
              <Button variant={pref.default ? 'default' : 'outline'} size="sm"
                className={pref.default ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}>
                {pref.default ? 'On' : 'Off'}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────
export function ParentPortal() {
  const { currentUser, currentTab, setCurrentTab } = useAppStore()
  const [children, setChildren] = useState<ChildInfo[]>([])
  const [selectedChildId, setSelectedChildId] = useState<string>('')
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [fees, setFees] = useState<FeeRecord[]>([])
  const [enrollments, setEnrollments] = useState<EnrollmentInfo[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState<Record<string, boolean>>({})
  const parentProfile = currentUser?.parentProfile

  const [profileForm, setProfileForm] = useState(() => ({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    occupation: parentProfile?.occupation || '',
    address: parentProfile?.address || ''
  }))

  // Fetch children
  useEffect(() => {
    if (!currentUser) return
    const fetchChildren = async () => {
      setLoading(p => ({ ...p, children: true }))
      try {
        const res = await fetch('/api/students?limit=50')
        const data = await res.json()
        if (data.students) {
          const kids: ChildInfo[] = data.students
            .filter((s: any) => s.parentId === parentProfile?.id || s.parent?.userId === currentUser?.id)
            .map((s: any) => ({
              id: s.id,
              name: s.user?.name || 'Student',
              grade: s.grade || '—',
              avatar: s.user?.avatar,
              email: s.user?.email || ''
            }))
          if (kids.length === 0 && data.students.length > 0) {
            const demoKids: ChildInfo[] = data.students.slice(0, 2).map((s: any) => ({
              id: s.id,
              name: s.user?.name || 'Student',
              grade: s.grade || '—',
              avatar: s.user?.avatar,
              email: s.user?.email || ''
            }))
            setChildren(demoKids)
            if (!selectedChildId && demoKids.length > 0) setSelectedChildId(demoKids[0].id)
          } else {
            setChildren(kids)
            if (!selectedChildId && kids.length > 0) setSelectedChildId(kids[0].id)
          }
        }
      } catch { /* silent */ }
      setLoading(p => ({ ...p, children: false }))
    }
    fetchChildren()
  }, [currentUser?.id, parentProfile?.id])

  // Fetch attendance for selected child
  useEffect(() => {
    if (!selectedChildId) return
    const fetchAttendance = async () => {
      setLoading(p => ({ ...p, attendance: true }))
      try {
        const res = await fetch(`/api/attendance?studentId=${selectedChildId}&limit=100`)
        const data = await res.json()
        if (data.records) setAttendance(data.records)
      } catch { /* silent */ }
      setLoading(p => ({ ...p, attendance: false }))
    }
    fetchAttendance()
  }, [selectedChildId])

  // Fetch fees for selected child
  useEffect(() => {
    if (!selectedChildId) return
    const fetchFees = async () => {
      setLoading(p => ({ ...p, fees: true }))
      try {
        const res = await fetch(`/api/fees?studentId=${selectedChildId}&limit=50`)
        const data = await res.json()
        if (data.fees) setFees(data.fees)
      } catch { /* silent */ }
      setLoading(p => ({ ...p, fees: false }))
    }
    fetchFees()
  }, [selectedChildId])

  // Fetch enrollments for selected child
  useEffect(() => {
    if (!selectedChildId) return
    const fetchEnrollments = async () => {
      setLoading(p => ({ ...p, enrollments: true }))
      try {
        const res = await fetch(`/api/enrollments?studentId=${selectedChildId}`)
        const data = await res.json()
        if (data.enrollments) setEnrollments(data.enrollments)
      } catch { /* silent */ }
      setLoading(p => ({ ...p, enrollments: false }))
    }
    fetchEnrollments()
  }, [selectedChildId])

  // Fetch notifications
  useEffect(() => {
    if (!currentUser) return
    const fetchNotifs = async () => {
      try {
        const res = await fetch(`/api/notifications?userId=${currentUser.id}&limit=10`)
        const data = await res.json()
        if (data.notifications) setNotifications(data.notifications)
      } catch { /* silent */ }
    }
    fetchNotifs()
  }, [currentUser])

  const data: ParentData = {
    children, selectedChildId, setSelectedChildId,
    attendance, fees, enrollments, notifications, loading,
    profileForm, setProfileForm,
    currentUser, parentProfile, setCurrentTab
  }

  const renderTab = () => {
    switch (currentTab) {
      case 'dashboard': return <DashboardTab data={data} />
      case 'progress': return <ProgressTab data={data} />
      case 'attendance': return <AttendanceTab data={data} />
      case 'fees': return <FeesTab data={data} />
      case 'messages': return <MessagesTab />
      case 'profile': return <ProfileTab data={data} />
      default: return <DashboardTab data={data} />
    }
  }

  return (
    <div className="transition-opacity duration-200 ease-in-out">
      {renderTab()}
    </div>
  )
}
