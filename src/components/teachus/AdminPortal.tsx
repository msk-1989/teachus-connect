'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAppStore } from '@/store/useAppStore'
import {
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import {
  Users, BookOpen, DollarSign, Settings, BarChart3, TrendingUp,
  Shield, Key, Eye, EyeOff, Search, Filter, Trash2, CheckCircle,
  XCircle, AlertTriangle, Download, RefreshCw, Activity, Globe,
  Server, Lock, ChevronLeft, ChevronRight, Save, X, Loader2,
  FileText, Clock, Award, CreditCard, Building, GraduationCap,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'

// - Types -----------------------

interface DashboardStats {
  totalUsers: number
  totalStudents: number
  totalTeachers: number
  totalInstitutes: number
  totalCourses: number
  totalEnrollments: number
  totalPayments: number
  totalRevenue: number
  totalMessages: number
  totalNotifications: number
}

interface RecentEnrollment {
  id: string
  enrolledAt: string
  student: { id: string; name: string; avatar?: string }
  course: { id: string; title: string; price: number }
}

interface TopCourse {
  id: string
  title: string
  totalEnrolled: number
  rating: number
  price: number
  category: string | null
  teacher: { user: { name: string } } | null
}

interface CoursesByCategory {
  category: string
  count: number
}

interface AdminUser {
  id: string
  name: string
  email: string
  phone?: string
  role: string
  isActive: boolean
  isVerified: boolean
  country: string
  createdAt: string
}

interface AdminCourse {
  id: string
  title: string
  category: string | null
  price: number
  currency: string
  isFree: boolean
  isPublished: boolean
  isFeatured: boolean
  totalEnrolled: number
  rating: number
  totalReviews: number
  teacher: { user: { name: string } } | null
}

interface IntegrationSetting {
  id: string
  key: string
  value: string
  category: string
  description?: string
}

interface AuditLogEntry {
  id: string
  userId: string
  action: string
  entity: string
  entityId?: string
  details?: string
  createdAt: string
}

interface VerificationRecord {
  id: string
  userId: string
  userName: string
  userEmail: string
  userRole: string
  status: string
  documents: { type: string; status: string; reason?: string }[]
  submittedAt: string
  rejectionReason?: string
}

interface SubscriptionPlan {
  id: string
  name: string
  price: number
  maxStudents: number
  maxTeachers: number
  features: string[]
  active: boolean
}

interface RefundRequest {
  id: string
  userId: string
  userName: string
  amount: number
  currency: string
  reason: string
  status: string
  createdAt: string
}

// - Colors ----------------------

const CHART_COLORS = ['#10b981', '#14b8a6', '#06b6d4', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']
const PIE_COLORS = ['#10b981', '#14b8a6', '#06b6d4', '#f59e0b', '#ef4444']

const ROLE_LABELS: Record<string, string> = {
  student: 'Students',
  teacher: 'Teachers',
  institute: 'Institutes',
  parent: 'Parents',
  admin: 'Admins',
}

const INTEGRATION_FIELDS: Record<string, { label: string; sensitive: boolean }[]> = {
  Agora: [
    { label: 'App ID', sensitive: false },
    { label: 'Certificate', sensitive: true },
  ],
  MSG247: [
    { label: 'API Key', sensitive: true },
    { label: 'Sender ID', sensitive: false },
  ],
  Sandbox: [
    { label: 'API Key', sensitive: true },
    { label: 'Secret Key', sensitive: true },
  ],
  Firebase: [
    { label: 'Project ID', sensitive: false },
    { label: 'Service Account', sensitive: true },
  ],
  Stripe: [
    { label: 'Public Key', sensitive: false },
    { label: 'Secret Key', sensitive: true },
  ],
  PayPal: [
    { label: 'Client ID', sensitive: false },
    { label: 'Secret', sensitive: true },
  ],
}

// - Skeleton Loaders --------------------

function StatSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
          <Skeleton className="h-12 w-12 rounded-xl" />
        </div>
      </CardContent>
    </Card>
  )
}

function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  )
}

function ChartSkeleton() {
  return <Skeleton className="h-64 w-full rounded-lg" />
}

// - Dashboard Tab ---------------------

function DashboardTab() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentEnrollments, setRecentEnrollments] = useState<RecentEnrollment[]>([])
  const [topCourses, setTopCourses] = useState<TopCourse[]>([])
  const [coursesByCategory, setCoursesByCategory] = useState<CoursesByCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin')
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setStats(data.stats)
      setRecentEnrollments(data.recentEnrollments || [])
      setTopCourses(data.topCourses || [])
      setCoursesByCategory(data.coursesByCategory || [])
    } catch {
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  const userBreakdown = stats
    ? [
        { name: 'Students', value: stats.totalStudents },
        { name: 'Teachers', value: stats.totalTeachers },
        { name: 'Institutes', value: stats.totalInstitutes },
        { name: 'Others', value: stats.totalUsers - stats.totalStudents - stats.totalTeachers - stats.totalInstitutes },
      ].filter(d => d.value > 0)
    : []

  const enrollmentTrend = [
    { month: 'Jan', enrollments: 12 },
    { month: 'Feb', enrollments: 19 },
    { month: 'Mar', enrollments: 25 },
    { month: 'Apr', enrollments: 31 },
    { month: 'May', enrollments: 42 },
    { month: 'Jun', enrollments: stats?.totalEnrollments || 55 },
  ]

  const revenueTrend = [
    { month: 'Jan', revenue: 12000 },
    { month: 'Feb', revenue: 19000 },
    { month: 'Mar', revenue: 25000 },
    { month: 'Apr', revenue: 31000 },
    { month: 'May', revenue: 42000 },
    { month: 'Jun', revenue: stats?.totalRevenue || 55000 },
  ]

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
        ) : (
          <>
            <Card className="border-emerald-200 dark:border-emerald-900">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Users</p>
                    <p className="text-3xl font-bold text-emerald-600">{stats?.totalUsers || 0}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-900/30">
                    <Users className="h-6 w-6 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-teal-200 dark:border-teal-900">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Courses</p>
                    <p className="text-3xl font-bold text-teal-600">{stats?.totalCourses || 0}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-teal-100 dark:bg-teal-900/30">
                    <BookOpen className="h-6 w-6 text-teal-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-cyan-200 dark:border-cyan-900">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Enrollments</p>
                    <p className="text-3xl font-bold text-cyan-600">{stats?.totalEnrollments || 0}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-cyan-100 dark:bg-cyan-900/30">
                    <TrendingUp className="h-6 w-6 text-cyan-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-amber-200 dark:border-amber-900">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-3xl font-bold text-amber-600">
                      ${(stats?.totalRevenue || 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-900/30">
                    <DollarSign className="h-6 w-6 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Users by Role</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton /> : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={userBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {userBreakdown.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Enrollment Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton /> : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={enrollmentTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="enrollments"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: '#10b981' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton /> : (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={revenueTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#14b8a6"
                    fill="#14b8a6"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent & Top */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recent Enrollments</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <TableSkeleton rows={5} /> : recentEnrollments.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No enrollments yet</p>
            ) : (
              <div className="max-h-64 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentEnrollments.map((e) => (
                      <TableRow key={e.id}>
                        <TableCell className="font-medium">{e.student?.name || 'N/A'}</TableCell>
                        <TableCell className="max-w-32 truncate">{e.course?.title || 'N/A'}</TableCell>
                        <TableCell>${e.course?.price || 0}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(e.enrolledAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Platform Health</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <TableSkeleton rows={4} /> : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Activity className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-medium">API Server</span>
                  </div>
                  <Badge className="bg-emerald-600">Online</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Server className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-medium">Database</span>
                  </div>
                  <Badge className="bg-emerald-600">Healthy</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-medium">CDN</span>
                  </div>
                  <Badge className="bg-emerald-600">Active</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Lock className="h-5 w-5 text-amber-600" />
                    <span className="text-sm font-medium">SSL Certificate</span>
                  </div>
                  <Badge className="bg-amber-600">Valid</Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Courses by Category */}
      {coursesByCategory.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Courses by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {coursesByCategory.map((c, i) => (
                <div key={c.category} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                  />
                  <span className="text-sm font-medium">{c.category}</span>
                  <Badge variant="secondary">{c.count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// - Users Tab ---------------------

function UsersTab() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [verificationFilter, setVerificationFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [reviewingUser, setReviewingUser] = useState<AdminUser | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      params.set('action', 'users')
      params.set('page', page.toString())
      params.set('limit', '10')
      if (search) params.set('search', search)
      if (roleFilter !== 'all') params.set('role', roleFilter)

      const res = await fetch(`/api/admin?${params}`)
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setUsers(data.users || [])
      setTotalPages(data.pagination?.totalPages || 1)
      setTotal(data.pagination?.total || 0)
    } catch {
      setError('Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [page, search, roleFilter])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleToggleStatus = async (userId: string, currentActive: boolean) => {
    setActionLoading(userId)
    try {
      const res = await fetch(`/api/admin`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: `user_status_${userId}`,
          value: currentActive ? 'inactive' : 'active',
          category: 'user_management',
        }),
      })
      if (res.ok) {
        setUsers(prev => prev.map(u =>
          u.id === userId ? { ...u, isActive: !currentActive } : u
        ))
      }
    } catch {
      // silently fail
    } finally {
      setActionLoading(null)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    setActionLoading(userId)
    try {
      await fetch(`/api/admin`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: `user_delete_${userId}`,
          value: 'true',
          category: 'user_management',
        }),
      })
      setUsers(prev => prev.filter(u => u.id !== userId))
    } catch {
      // silently fail
    } finally {
      setActionLoading(null)
    }
  }

  const filteredUsers = users.filter(u => {
    if (statusFilter === 'active' && !u.isActive) return false
    if (statusFilter === 'inactive' && u.isActive) return false
    if (verificationFilter === 'verified' && !u.isVerified) return false
    if (verificationFilter === 'pending' && u.isVerified) return false
    if (verificationFilter === 'rejected' && u.isVerified) return false
    return true
  })

  const handleReviewVerification = async (action: 'approve' | 'reject') => {
    if (!reviewingUser) return
    if (action === 'reject' && !rejectionReason.trim()) return
    setReviewLoading(true)
    try {
      await fetch('/api/teacher-verification', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: reviewingUser.id,
          status: action === 'approve' ? 'verified' : 'rejected',
          rejectionReason: action === 'reject' ? rejectionReason : undefined,
        }),
      })
      setUsers(prev => prev.map(u =>
        u.id === reviewingUser.id ? { ...u, isVerified: action === 'approve' } : u
      ))
    } catch { /* silent */ }
    setReviewLoading(false)
    setReviewDialogOpen(false)
    setReviewingUser(null)
    setRejectionReason('')
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      case 'teacher': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
      case 'student': return 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400'
      case 'institute': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
      case 'parent': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
    }
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="pl-10"
          />
        </div>
        <Select value={roleFilter} onValueChange={(v) => { setRoleFilter(v); setPage(1) }}>
          <SelectTrigger className="w-full sm:w-40">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="student">Students</SelectItem>
            <SelectItem value="teacher">Teachers</SelectItem>
            <SelectItem value="institute">Institutes</SelectItem>
            <SelectItem value="parent">Parents</SelectItem>
            <SelectItem value="admin">Admins</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
        <Select value={verificationFilter} onValueChange={setVerificationFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <Shield className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Verification" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Verification</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground">{total} users found</p>

      {/* Table */}
      {error ? (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : loading ? (
        <TableSkeleton rows={8} />
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Verified</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No users found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs bg-emerald-100 text-emerald-700">
                              {user.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{user.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{user.email}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                          {ROLE_LABELS[user.role] || user.role}
                        </span>
                      </TableCell>
                      <TableCell>
                        {user.isActive ? (
                          <Badge className="bg-emerald-600">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {user.isVerified ? (
                          <CheckCircle className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-400" />
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedUser(user)}
                              >
                                View
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>User Details</DialogTitle>
                              </DialogHeader>
                              {selectedUser && (
                                <div className="space-y-4">
                                  <div className="flex items-center gap-4">
                                    <Avatar className="h-16 w-16">
                                      <AvatarFallback className="text-lg bg-emerald-100 text-emerald-700">
                                        {selectedUser.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <h3 className="font-semibold text-lg">{selectedUser.name}</h3>
                                      <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${getRoleBadgeColor(selectedUser.role)}`}>
                                        {ROLE_LABELS[selectedUser.role] || selectedUser.role}
                                      </span>
                                    </div>
                                  </div>
                                  <Separator />
                                  <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div><span className="text-muted-foreground">Phone:</span> {selectedUser.phone || 'N/A'}</div>
                                    <div><span className="text-muted-foreground">Country:</span> {selectedUser.country || 'N/A'}</div>
                                    <div><span className="text-muted-foreground">Status:</span> {selectedUser.isActive ? 'Active' : 'Inactive'}</div>
                                    <div><span className="text-muted-foreground">Verified:</span> {selectedUser.isVerified ? 'Yes' : 'No'}</div>
                                    <div className="col-span-2"><span className="text-muted-foreground">Joined:</span> {new Date(selectedUser.createdAt).toLocaleString()}</div>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleStatus(user.id, user.isActive)}
                            disabled={actionLoading === user.id}
                          >
                            {actionLoading === user.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : user.isActive ? (
                              'Deactivate'
                            ) : (
                              'Activate'
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
                            disabled={actionLoading === user.id}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          {user.role === 'teacher' && !user.isVerified && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1"
                              onClick={() => { setReviewingUser(user); setReviewDialogOpen(true) }}
                            >
                              <Shield className="h-3 w-3" /> Review
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Review Verification Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Verification</DialogTitle>
          </DialogHeader>
          {reviewingUser && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">
                  <AvatarFallback className="text-lg bg-emerald-100 text-emerald-700">
                    {reviewingUser.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{reviewingUser.name}</h3>
                  <p className="text-sm text-muted-foreground">{reviewingUser.email}</p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${getRoleBadgeColor(reviewingUser.role)}`}>
                    {ROLE_LABELS[reviewingUser.role] || reviewingUser.role}
                  </span>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-sm font-medium mb-2">Uploaded Documents</p>
                <div className="space-y-2">
                  {['Aadhaar/National ID', 'PAN Card', 'Address Proof', 'Bank Details'].map((doc, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{doc}</span>
                      </div>
                      <Badge className="bg-amber-500">Pending</Badge>
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <Label>Rejection Reason (required if rejecting)</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  rows={3}
                />
              </div>
              <div className="flex items-center gap-3">
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  disabled={reviewLoading}
                  onClick={() => handleReviewVerification('approve')}
                >
                  {reviewLoading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <CheckCircle className="h-4 w-4 mr-1" />}
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  disabled={reviewLoading || !rejectionReason.trim()}
                  onClick={() => handleReviewVerification('reject')}
                >
                  {reviewLoading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <XCircle className="h-4 w-4 mr-1" />}
                  Reject
                </Button>
                <Button variant="outline" onClick={() => { setReviewDialogOpen(false); setReviewingUser(null); setRejectionReason('') }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// - Courses Tab ---------------------

function CoursesTab() {
  const [courses, setCourses] = useState<AdminCourse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchCourses = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      params.set('limit', '10')
      if (search) params.set('search', search)

      const res = await fetch(`/api/courses?${params}`)
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setCourses(data.courses || [])
      setTotalPages(data.pagination?.totalPages || 1)
      setTotal(data.pagination?.total || 0)
    } catch {
      setError('Failed to load courses')
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => { fetchCourses() }, [fetchCourses])

  const handleToggleFeatured = async (courseId: string, currentFeatured: boolean) => {
    try {
      await fetch(`/api/courses/${courseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !currentFeatured }),
      })
      setCourses(prev => prev.map(c =>
        c.id === courseId ? { ...c, isFeatured: !currentFeatured } : c
      ))
    } catch {
      // silently fail
    }
  }

  const handleTogglePublish = async (courseId: string, currentPublished: boolean) => {
    try {
      await fetch(`/api/courses/${courseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !currentPublished }),
      })
      setCourses(prev => prev.map(c =>
        c.id === courseId ? { ...c, isPublished: !currentPublished } : c
      ))
    } catch {
      // silently fail
    }
  }

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return
    try {
      await fetch(`/api/courses/${courseId}`, { method: 'DELETE' })
      setCourses(prev => prev.filter(c => c.id !== courseId))
    } catch {
      // silently fail
    }
  }

  const filteredCourses = courses.filter(c => {
    if (statusFilter === 'published' && !c.isPublished) return false
    if (statusFilter === 'draft' && c.isPublished) return false
    if (statusFilter === 'featured' && !c.isFeatured) return false
    return true
  })

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Courses</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="featured">Featured</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={fetchCourses}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">{total} courses found</p>

      {/* Table */}
      {error ? (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : loading ? (
        <TableSkeleton rows={8} />
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Teacher</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Enrolled</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCourses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No courses found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCourses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell className="font-medium max-w-48 truncate">{course.title}</TableCell>
                      <TableCell className="text-sm">{course.teacher?.user?.name || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{course.category || 'N/A'}</Badge>
                      </TableCell>
                      <TableCell>
                        {course.isFree ? (
                          <Badge className="bg-emerald-600">Free</Badge>
                        ) : (
                          `${course.currency} ${course.price}`
                        )}
                      </TableCell>
                      <TableCell>{course.totalEnrolled}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <span className="text-sm">{course.rating.toFixed(1)}</span>
                          <span className="text-xs text-muted-foreground">({course.totalReviews})</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {course.isPublished && <Badge className="bg-emerald-600 text-xs">Live</Badge>}
                          {course.isFeatured && <Badge className="bg-amber-500 text-xs">Featured</Badge>}
                          {!course.isPublished && <Badge variant="secondary" className="text-xs">Draft</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleFeatured(course.id, course.isFeatured)}
                          >
                            {course.isFeatured ? 'Unfeature' : 'Feature'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleTogglePublish(course.id, course.isPublished)}
                          >
                            {course.isPublished ? 'Unpublish' : 'Publish'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteCourse(course.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// - Integrations Tab --------------------

function IntegrationsTab() {
  const [integrations, setIntegrations] = useState<IntegrationSetting[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editValues, setEditValues] = useState<Record<string, string>>({})
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({})
  const [savingCategory, setSavingCategory] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState<Record<string, boolean>>({})

  const fetchIntegrations = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin?action=integrations')
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      const items = data.integrations || []
      setIntegrations(items)
      // Initialize edit values
      const values: Record<string, string> = {}
      items.forEach((item: IntegrationSetting) => {
        values[item.key] = item.value
      })
      setEditValues(values)
    } catch {
      setError('Failed to load integrations')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchIntegrations() }, [fetchIntegrations])

  const handleSaveCategory = async (category: string) => {
    setSavingCategory(category)
    setSaveSuccess(prev => ({ ...prev, [category]: false }))
    try {
      const fields = INTEGRATION_FIELDS[category]
      if (!fields) return

      for (const field of fields) {
        const key = `${category.toLowerCase()}_${field.label.toLowerCase().replace(/\s+/g, '_')}`
        const value = editValues[key]
        if (value !== undefined) {
          await fetch('/api/admin', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              key,
              value,
              category,
              description: `${category} ${field.label}`,
            }),
          })
        }
      }
      setSaveSuccess(prev => ({ ...prev, [category]: true }))
      setTimeout(() => setSaveSuccess(prev => ({ ...prev, [category]: false })), 3000)
    } catch {
      // silently fail
    } finally {
      setSavingCategory(null)
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Agora': return <Shield className="h-5 w-5 text-emerald-600" />
      case 'MSG247': return <Globe className="h-5 w-5 text-teal-600" />
      case 'Sandbox': return <Server className="h-5 w-5 text-cyan-600" />
      case 'Firebase': return <Activity className="h-5 w-5 text-amber-600" />
      case 'Stripe': return <DollarSign className="h-5 w-5 text-emerald-600" />
      case 'PayPal': return <DollarSign className="h-5 w-5 text-teal-600" />
      default: return <Key className="h-5 w-5 text-muted-foreground" />
    }
  }

  const getExistingValue = (category: string, fieldLabel: string): string => {
    const key = `${category.toLowerCase()}_${fieldLabel.toLowerCase().replace(/\s+/g, '_')}`
    // Check if we have it from the API
    const existing = integrations.find(i => i.key === key)
    return editValues[key] ?? existing?.value ?? ''
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Integration Settings</h3>
          <p className="text-sm text-muted-foreground">Configure third-party service integrations</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchIntegrations}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <Skeleton className="h-10 w-full mb-3" />
                <Skeleton className="h-10 w-full mb-3" />
                <Skeleton className="h-10 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(INTEGRATION_FIELDS).map(([category, fields]) => (
            <Card key={category}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  {getCategoryIcon(category)}
                  <div>
                    <CardTitle className="text-base">{category}</CardTitle>
                    <CardDescription className="text-xs">
                      {category === 'Agora' && 'Video calling & live streaming'}
                      {category === 'MSG247' && 'SMS & messaging gateway'}
                      {category === 'Sandbox' && 'Payment testing environment'}
                      {category === 'Firebase' && 'Push notifications & analytics'}
                      {category === 'Stripe' && 'Payment processing'}
                      {category === 'PayPal' && 'Alternative payment gateway'}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {fields.map((field) => {
                  const key = `${category.toLowerCase()}_${field.label.toLowerCase().replace(/\s+/g, '_')}`
                  const isSecret = field.sensitive
                  const isShowing = showSecrets[key]

                  return (
                    <div key={field.label} className="space-y-1.5">
                      <Label className="text-sm flex items-center gap-2">
                        {field.label}
                        {isSecret && <Lock className="h-3 w-3 text-muted-foreground" />}
                      </Label>
                      <div className="relative">
                        <Input
                          type={isSecret && !isShowing ? 'password' : 'text'}
                          value={getExistingValue(category, field.label)}
                          onChange={(e) =>
                            setEditValues(prev => ({ ...prev, [key]: e.target.value }))
                          }
                          placeholder={`Enter ${field.label}`}
                          className={isSecret ? 'pr-10' : ''}
                        />
                        {isSecret && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                            onClick={() => setShowSecrets(prev => ({ ...prev, [key]: !prev[key] }))}
                          >
                            {isShowing ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
                <div className="flex items-center gap-2 pt-2">
                  <Button
                    size="sm"
                    onClick={() => handleSaveCategory(category)}
                    disabled={savingCategory === category}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    {savingCategory === category ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Save
                  </Button>
                  {saveSuccess[category] && (
                    <span className="text-sm text-emerald-600 flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      Saved!
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

// - Reports Tab ---------------------

function ReportsTab() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('6months')

  useEffect(() => {
    async function fetchStats() {
      setLoading(true)
      try {
        const res = await fetch('/api/admin')
        if (res.ok) {
          const data = await res.json()
          setStats(data.stats)
        }
      } catch {
        // silently fail
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  const userGrowthData = [
    { month: 'Jan', users: 45 },
    { month: 'Feb', users: 72 },
    { month: 'Mar', users: 110 },
    { month: 'Apr', users: 165 },
    { month: 'May', users: 230 },
    { month: 'Jun', users: stats?.totalUsers || 310 },
  ]

  const revenueByMonthData = [
    { month: 'Jan', revenue: 8000 },
    { month: 'Feb', revenue: 12500 },
    { month: 'Mar', revenue: 18000 },
    { month: 'Apr', revenue: 24000 },
    { month: 'May', revenue: 35000 },
    { month: 'Jun', revenue: stats?.totalRevenue || 48000 },
  ]

  const coursePopularityData = [
    { name: 'React Mastery', enrolled: 156 },
    { name: 'Python Basics', enrolled: 142 },
    { name: 'Data Science', enrolled: 98 },
    { name: 'UI/UX Design', enrolled: 87 },
    { name: 'Mobile Dev', enrolled: 65 },
  ]

  const teacherPerformanceData = [
    { name: 'Dr. Smith', courses: 5, students: 234, rating: 4.8, revenue: 12500 },
    { name: 'Prof. Johnson', courses: 3, students: 189, rating: 4.6, revenue: 9800 },
    { name: 'Ms. Williams', courses: 4, students: 156, rating: 4.5, revenue: 7200 },
    { name: 'Mr. Brown', courses: 2, students: 98, rating: 4.3, revenue: 4500 },
  ]

  const engagementMetrics = [
    { label: 'Avg. Completion Rate', value: '67%', color: 'text-emerald-600' },
    { label: 'Avg. Session Duration', value: '42 min', color: 'text-teal-600' },
    { label: 'Active Users (7d)', value: `${Math.round((stats?.totalUsers || 0) * 0.4)}`, color: 'text-cyan-600' },
    { label: 'Assignments Submitted', value: '89%', color: 'text-amber-600' },
  ]

  return (
    <div className="space-y-6">
      {/* Header with filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Platform Analytics</h3>
          <p className="text-sm text-muted-foreground">Comprehensive platform performance report</p>
        </div>
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1month">Last Month</SelectItem>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* User Growth */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">User Growth</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton /> : (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={userGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="users" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Revenue by Month */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Revenue by Month</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton /> : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={revenueByMonthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Course Popularity + Engagement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Course Popularity</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton /> : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={coursePopularityData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="enrolled" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Student Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {engagementMetrics.map((metric) => (
                  <div key={metric.label} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm text-muted-foreground">{metric.label}</span>
                    <span className={`text-lg font-bold ${metric.color}`}>{metric.value}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Teacher Performance Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Teacher Performance</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? <TableSkeleton rows={4} /> : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Courses</TableHead>
                    <TableHead>Students</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teacherPerformanceData.map((teacher) => (
                    <TableRow key={teacher.name}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs bg-emerald-100 text-emerald-700">
                              {teacher.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          {teacher.name}
                        </div>
                      </TableCell>
                      <TableCell>{teacher.courses}</TableCell>
                      <TableCell>{teacher.students}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <span>{teacher.rating}</span>
                          <span className="text-amber-500">★</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">${teacher.revenue.toLocaleString()}</TableCell>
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

// - Settings Tab --------------------

function SettingsTab() {
  const [currency, setCurrency] = useState('INR')
  const [language, setLanguage] = useState('en')
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([])
  const [auditLoading, setAuditLoading] = useState(true)

  const emailTemplates = [
    { id: 'welcome', name: 'Welcome Email', subject: 'Welcome to TeachUs Connect!' },
    { id: 'enrollment', name: 'Enrollment Confirmation', subject: 'You have been enrolled in {course}' },
    { id: 'payment', name: 'Payment Receipt', subject: 'Payment confirmation for {course}' },
    { id: 'reset', name: 'Password Reset', subject: 'Reset your password' },
    { id: 'certificate', name: 'Certificate Ready', subject: 'Your certificate is ready!' },
  ]

  const [editingTemplate, setEditingTemplate] = useState<string | null>(null)
  const [templateSubjects, setTemplateSubjects] = useState<Record<string, string>>(
    Object.fromEntries(emailTemplates.map(t => [t.id, t.subject]))
  )

  useEffect(() => {
    async function fetchAuditLogs() {
      setAuditLoading(true)
      try {
        const res = await fetch('/api/admin?action=audit')
        if (res.ok) {
          const data = await res.json()
          setAuditLogs(data.logs || [])
        }
      } catch {
        // silently fail
      } finally {
        setAuditLoading(false)
      }
    }
    fetchAuditLogs()
  }, [])

  const handleSaveSettings = async () => {
    setSaving(true)
    setSaveMsg('')
    try {
      await fetch('/api/admin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: 'platform_settings',
          value: JSON.stringify({ currency, language, maintenanceMode }),
          category: 'platform',
        }),
      })
      setSaveMsg('Settings saved successfully!')
      setTimeout(() => setSaveMsg(''), 3000)
    } catch {
      setSaveMsg('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Platform Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-emerald-600" />
            Platform Settings
          </CardTitle>
          <CardDescription>Configure global platform settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Default Currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INR">INR (₹)</SelectItem>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Default Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="hi">Hindi</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Maintenance Mode</Label>
              <p className="text-xs text-muted-foreground">
                When enabled, only admins can access the platform
              </p>
            </div>
            <Switch checked={maintenanceMode} onCheckedChange={setMaintenanceMode} />
          </div>

          {maintenanceMode && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Maintenance mode is enabled. Regular users will see a maintenance page.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex items-center gap-3">
            <Button
              onClick={handleSaveSettings}
              disabled={saving}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Save Settings
            </Button>
            {saveMsg && (
              <span className={`text-sm ${saveMsg.includes('Failed') ? 'text-red-500' : 'text-emerald-600'} flex items-center gap-1`}>
                {saveMsg.includes('Failed') ? <XCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                {saveMsg}
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Email Templates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-teal-600" />
            Email Templates
          </CardTitle>
          <CardDescription>Manage email notification templates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {emailTemplates.map((template) => (
              <div
                key={template.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-medium text-sm">{template.name}</p>
                  {editingTemplate === template.id ? (
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        value={templateSubjects[template.id] || ''}
                        onChange={(e) =>
                          setTemplateSubjects(prev => ({ ...prev, [template.id]: e.target.value }))
                        }
                        className="h-8 text-sm"
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingTemplate(null)}
                      >
                        <CheckCircle className="h-4 w-4 text-emerald-600" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingTemplate(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">{templateSubjects[template.id]}</p>
                  )}
                </div>
                {editingTemplate !== template.id && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingTemplate(template.id)}
                  >
                    Edit
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Audit Log */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-600" />
            Audit Log
          </CardTitle>
          <CardDescription>Recent administrative actions</CardDescription>
        </CardHeader>
        <CardContent>
          {auditLoading ? (
            <TableSkeleton rows={5} />
          ) : auditLogs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Shield className="h-12 w-12 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No audit logs found</p>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">{log.action}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{log.entity}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-48 truncate">
                        {log.details || '-'}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(log.createdAt).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* SaaS Management Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-emerald-600" />
            SaaS Management
          </CardTitle>
          <CardDescription>Manage subscription plans and commission settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Subscription Plans Table */}
          <div>
            <h3 className="text-sm font-medium mb-3">Subscription Plans</h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Max Students</TableHead>
                    <TableHead>Max Teachers</TableHead>
                    <TableHead>Features</TableHead>
                    <TableHead>Active</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { name: 'Free', price: 0, maxStudents: 100, maxTeachers: 10, features: 'Basic analytics, Email support', active: true },
                    { name: 'Starter', price: 29, maxStudents: 500, maxTeachers: 25, features: 'Advanced analytics, Priority support, Custom branding', active: true },
                    { name: 'Professional', price: 99, maxStudents: 2000, maxTeachers: 100, features: 'Full analytics suite, 24/7 support, API access, Custom domain', active: true },
                    { name: 'Enterprise', price: 299, maxStudents: -1, maxTeachers: -1, features: 'White-label, Dedicated AM, SLA, Custom integrations', active: true },
                  ].map((plan, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{plan.name}</TableCell>
                      <TableCell>${plan.price}/mo</TableCell>
                      <TableCell>{plan.maxStudents === -1 ? '∞' : plan.maxStudents}</TableCell>
                      <TableCell>{plan.maxTeachers === -1 ? '∞' : plan.maxTeachers}</TableCell>
                      <TableCell className="max-w-48 truncate text-xs text-muted-foreground">{plan.features}</TableCell>
                      <TableCell>
                        <Switch checked={plan.active} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          <Separator />

          {/* Commission Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Platform Commission Rate (%)</Label>
              <Input type="number" defaultValue="15" min={0} max={50} />
              <p className="text-xs text-muted-foreground">Default: 15% of each transaction</p>
            </div>
            <div className="space-y-2">
              <Label>Tax Rate (%)</Label>
              <Input type="number" defaultValue="18" min={0} max={50} />
              <p className="text-xs text-muted-foreground">GST/VAT applicable on transactions</p>
            </div>
          </div>

          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Save className="h-4 w-4 mr-2" /> Save SaaS Settings
          </Button>
        </CardContent>
      </Card>

      {/* Financial Control Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-emerald-600" />
            Financial Control
          </CardTitle>
          <CardDescription>Commission earnings, payouts, and refund management</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Commission Earnings Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Total Commission</p>
              <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">$12,450</p>
            </div>
            <div className="p-4 bg-amber-50 dark:bg-amber-950/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Pending Payouts</p>
              <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">$3,200</p>
            </div>
            <div className="p-4 bg-rose-50 dark:bg-rose-950/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Refunds Pending</p>
              <p className="text-2xl font-bold text-rose-700 dark:text-rose-300">$450</p>
            </div>
          </div>

          {/* Pending Payouts Table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium">Pending Payouts</h3>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1">
                <DollarSign className="h-3 w-3" /> Process Payouts
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Payee</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { payee: 'Prof. Sharma', amount: '$1,200', period: 'Feb 2025', status: 'pending' },
                    { payee: 'Dr. Patel', amount: '$800', period: 'Feb 2025', status: 'pending' },
                    { payee: 'ABC Institute', amount: '$1,200', period: 'Feb 2025', status: 'pending' },
                  ].map((payout, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{payout.payee}</TableCell>
                      <TableCell>{payout.amount}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{payout.period}</TableCell>
                      <TableCell><Badge className="bg-amber-500">Pending</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          <Separator />

          {/* Refund Requests Table */}
          <div>
            <h3 className="text-sm font-medium mb-3">Refund Requests</h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { id: '1', user: 'John Doe', amount: '$49', reason: 'Course not as described', date: '2025-02-15', status: 'pending' },
                    { id: '2', user: 'Jane Smith', amount: '$99', reason: 'Technical issues', date: '2025-02-14', status: 'pending' },
                  ].map((refund) => (
                    <TableRow key={refund.id}>
                      <TableCell className="font-medium">{refund.user}</TableCell>
                      <TableCell>{refund.amount}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-48 truncate">{refund.reason}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{refund.date}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button size="sm" variant="outline" className="gap-1 text-emerald-600">
                            <CheckCircle className="h-3 w-3" /> Approve
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1 text-rose-600">
                            <XCircle className="h-3 w-3" /> Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── Verification Tab ─────────────────────────────────────────────────────────

function VerificationTab() {
  const [activeSection, setActiveSection] = useState<'teachers' | 'institutes'>('teachers')
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [reviewingRecord, setReviewingRecord] = useState<VerificationRecord | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)

  const teacherVerifications: VerificationRecord[] = [
    { id: '1', userId: 't1', userName: 'Prof. Sharma', userEmail: 'sharma@email.com', userRole: 'teacher', status: 'pending', documents: [{ type: 'Aadhaar', status: 'pending' }, { type: 'PAN', status: 'pending' }, { type: 'Bank', status: 'verified' }], submittedAt: '2025-02-15' },
    { id: '2', userId: 't2', userName: 'Dr. Patel', userEmail: 'patel@email.com', userRole: 'teacher', status: 'pending', documents: [{ type: 'Aadhaar', status: 'pending' }, { type: 'PAN', status: 'pending' }], submittedAt: '2025-02-14' },
    { id: '3', userId: 't3', userName: 'Ms. Gupta', userEmail: 'gupta@email.com', userRole: 'teacher', status: 'rejected', documents: [{ type: 'Aadhaar', status: 'rejected' }], submittedAt: '2025-02-10', rejectionReason: 'Document is not clear' },
  ]

  const instituteVerifications: VerificationRecord[] = [
    { id: '4', userId: 'i1', userName: 'ABC Institute', userEmail: 'admin@abc.edu', userRole: 'institute', status: 'pending', documents: [{ type: 'Registration Cert', status: 'pending' }, { type: 'Tax Document', status: 'pending' }], submittedAt: '2025-02-13' },
    { id: '5', userId: 'i2', userName: 'XYZ Academy', userEmail: 'info@xyz.edu', userRole: 'institute', status: 'pending', documents: [{ type: 'Registration Cert', status: 'verified' }, { type: 'Tax Document', status: 'pending' }], submittedAt: '2025-02-12' },
  ]

  const handleReviewAction = async (action: 'approve' | 'reject') => {
    if (!reviewingRecord) return
    if (action === 'reject' && !rejectionReason.trim()) return
    setReviewLoading(true)
    try {
      await fetch('/api/teacher-verification', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: reviewingRecord.userId,
          status: action === 'approve' ? 'verified' : 'rejected',
          rejectionReason: action === 'reject' ? rejectionReason : undefined,
        }),
      })
    } catch { /* silent */ }
    setReviewLoading(false)
    setReviewDialogOpen(false)
    setReviewingRecord(null)
    setRejectionReason('')
  }

  const records = activeSection === 'teachers' ? teacherVerifications : instituteVerifications
  const pendingCount = records.filter(r => r.status === 'pending').length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Verification Management</h2>
        <p className="text-muted-foreground mt-1">Review and manage teacher and institute verifications</p>
      </div>

      {/* Section Toggle */}
      <div className="flex items-center gap-2">
        <Button
          variant={activeSection === 'teachers' ? 'default' : 'outline'}
          className={activeSection === 'teachers' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
          onClick={() => setActiveSection('teachers')}
        >
          <GraduationCap className="h-4 w-4 mr-2" />
          Teachers
          <Badge variant="secondary" className="ml-2">{teacherVerifications.filter(r => r.status === 'pending').length}</Badge>
        </Button>
        <Button
          variant={activeSection === 'institutes' ? 'default' : 'outline'}
          className={activeSection === 'institutes' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
          onClick={() => setActiveSection('institutes')}
        >
          <Building className="h-4 w-4 mr-2" />
          Institutes
          <Badge variant="secondary" className="ml-2">{instituteVerifications.filter(r => r.status === 'pending').length}</Badge>
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-amber-200 dark:border-amber-900">
          <CardContent className="p-4 flex items-center gap-3">
            <Clock className="h-8 w-8 text-amber-600" />
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-xl font-bold text-amber-600">{pendingCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-emerald-200 dark:border-emerald-900">
          <CardContent className="p-4 flex items-center gap-3">
            <CheckCircle className="h-8 w-8 text-emerald-600" />
            <div>
              <p className="text-sm text-muted-foreground">Verified</p>
              <p className="text-xl font-bold text-emerald-600">{records.filter(r => r.status === 'verified').length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-rose-200 dark:border-rose-900">
          <CardContent className="p-4 flex items-center gap-3">
            <XCircle className="h-8 w-8 text-rose-600" />
            <div>
              <p className="text-sm text-muted-foreground">Rejected</p>
              <p className="text-xl font-bold text-rose-600">{records.filter(r => r.status === 'rejected').length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Verifications Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No verification requests found
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.userName}</TableCell>
                      <TableCell className="text-sm">{record.userEmail}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {record.documents.map((doc, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {doc.type}: {doc.status}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={
                          record.status === 'verified' ? 'bg-emerald-600' :
                          record.status === 'rejected' ? 'bg-rose-600' :
                          'bg-amber-500'
                        }>
                          {record.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(record.submittedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1"
                          onClick={() => { setReviewingRecord(record); setReviewDialogOpen(true) }}
                        >
                          <Eye className="h-3 w-3" /> Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Verification</DialogTitle>
          </DialogHeader>
          {reviewingRecord && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">
                  <AvatarFallback className="text-lg bg-emerald-100 text-emerald-700">
                    {reviewingRecord.userName?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{reviewingRecord.userName}</h3>
                  <p className="text-sm text-muted-foreground">{reviewingRecord.userEmail}</p>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-sm font-medium mb-2">Submitted Documents</p>
                <div className="space-y-2">
                  {reviewingRecord.documents.map((doc, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{doc.type}</span>
                      </div>
                      <Badge className={
                        doc.status === 'verified' ? 'bg-emerald-600' :
                        doc.status === 'rejected' ? 'bg-rose-600' :
                        'bg-amber-500'
                      }>
                        {doc.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
              {reviewingRecord.rejectionReason && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>Previous rejection: {reviewingRecord.rejectionReason}</AlertDescription>
                </Alert>
              )}
              <Separator />
              <div className="space-y-2">
                <Label>Rejection Reason (required if rejecting)</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  rows={3}
                />
              </div>
              <div className="flex items-center gap-3">
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  disabled={reviewLoading}
                  onClick={() => handleReviewAction('approve')}
                >
                  {reviewLoading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <CheckCircle className="h-4 w-4 mr-1" />}
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  disabled={reviewLoading || !rejectionReason.trim()}
                  onClick={() => handleReviewAction('reject')}
                >
                  {reviewLoading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <XCircle className="h-4 w-4 mr-1" />}
                  Reject
                </Button>
                <Button variant="outline" onClick={() => { setReviewDialogOpen(false); setReviewingRecord(null); setRejectionReason('') }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function AdminPortal() {
  const { currentTab } = useAppStore()

  const renderTab = () => {
    switch (currentTab) {
      case 'dashboard': return <DashboardTab />
      case 'users': return <UsersTab />
      case 'verification': return <VerificationTab />
      case 'courses': return <CoursesTab />
      case 'integrations': return <IntegrationsTab />
      case 'reports': return <ReportsTab />
      case 'settings': return <SettingsTab />
      default: return <DashboardTab />
    }
  }

  return (
    <div className="transition-opacity duration-200 ease-in-out">
      {renderTab()}
    </div>
  )
}
