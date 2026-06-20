'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAppStore } from '@/store/useAppStore'

import {
  Users, BookOpen, DollarSign, Settings, BarChart3, TrendingUp,
  Shield, Key, Eye, EyeOff, Search, Filter, Trash2, CheckCircle,
  XCircle, AlertTriangle, Download, RefreshCw, Activity, Globe,
  Server, Lock, ChevronLeft, ChevronRight, Save, X, Loader2,
  FileText, Clock, Award, CreditCard, Building, GraduationCap,
  ArrowLeft, Bell, AlertCircle, Mail, Megaphone, Database,
  Palette, Wallet, HandCoins, RotateCcw, Wrench, ToggleLeft,
  ServerCog, Plug, Crown, Percent, Receipt, LineChart as LineChartIcon,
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
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// ─── Mock Data ────────────────────────────────────────────────────────────────

const platformStats = { totalUsers: 12450, totalStudents: 8900, totalTeachers: 2100, totalInstitutes: 450, totalCourses: 1850, totalRevenue: 2450000, activeUsers: 8200, pendingVerifications: 23 }

const userRoleData = [
  { name: 'Students', value: 8900, color: '#10b981' },
  { name: 'Teachers', value: 2100, color: '#14b8a6' },
  { name: 'Parents', value: 1200, color: '#f59e0b' },
  { name: 'Institutes', value: 250, color: '#8b5cf6' },
]

const enrollmentTrend = [
  { month: 'Jul', users: 9200 }, { month: 'Aug', users: 9800 }, { month: 'Sep', users: 10200 },
  { month: 'Oct', users: 10800 }, { month: 'Nov', users: 11500 }, { month: 'Dec', users: 12450 },
]

const revenueTrend = [
  { month: 'Jul', revenue: 180000 }, { month: 'Aug', revenue: 195000 }, { month: 'Sep', revenue: 210000 },
  { month: 'Oct', revenue: 225000 }, { month: 'Nov', revenue: 235000 }, { month: 'Dec', revenue: 245000 },
]

const mockUsers = [
  { id: 'u1', name: 'Aarav Sharma', email: 'aarav@email.com', role: 'student', status: 'active', verified: true, joined: '2025-01-15' },
  { id: 'u2', name: 'Dr. Meera Joshi', email: 'meera@email.com', role: 'teacher', status: 'active', verified: true, joined: '2024-12-10' },
  { id: 'u3', name: 'Rajesh Kumar', email: 'rajesh@email.com', role: 'parent', status: 'active', verified: true, joined: '2025-02-01' },
  { id: 'u4', name: 'ABC Academy', email: 'info@abc.com', role: 'institute', status: 'active', verified: false, joined: '2025-03-01' },
  { id: 'u5', name: 'Priya Patel', email: 'priya@email.com', role: 'teacher', status: 'suspended', verified: false, joined: '2025-01-20' },
  { id: 'u6', name: 'XYZ School', email: 'admin@xyz.com', role: 'institute', status: 'active', verified: true, joined: '2024-11-05' },
]

const mockVerificationItems = [
  { id: 'v1', name: 'Dr. Meera Joshi', type: 'teacher', submittedAt: '2025-03-08', status: 'pending', documents: ['Aadhaar', 'PAN', 'Degree Certificate'] },
  { id: 'v2', name: 'ABC Academy', type: 'institute', submittedAt: '2025-03-07', status: 'pending', documents: ['Registration Cert', 'Tax Document'] },
  { id: 'v3', name: 'Prof. Suresh Rao', type: 'teacher', submittedAt: '2025-03-06', status: 'pending', documents: ['Aadhaar', 'PAN', 'Address Proof'] },
]

const mockCourses = [
  { id: 'c1', title: 'Advanced Mathematics', teacher: 'Dr. Meera Joshi', students: 35, rating: 4.8, status: 'published', featured: true },
  { id: 'c2', title: 'English Literature', teacher: 'Prof. Amit Verma', students: 28, rating: 4.5, status: 'published', featured: false },
  { id: 'c3', title: 'Organic Chemistry', teacher: 'Mrs. Kavita Nair', students: 22, rating: 4.7, status: 'pending', featured: false },
  { id: 'c4', title: 'Modern Physics', teacher: 'Dr. Rajeev Singh', students: 30, rating: 4.3, status: 'published', featured: true },
  { id: 'c5', title: 'World History', teacher: 'Prof. Anita Das', students: 18, rating: 4.1, status: 'rejected', featured: false },
]

const mockIntegrations = [
  { key: 'agora', name: 'Agora (Video)', enabled: true, description: 'Live video classes and screen sharing' },
  { key: 'msg247', name: 'MSG247 (SMS)', enabled: true, description: 'Bulk SMS notifications' },
  { key: 'sandbox', name: 'Sandbox (Testing)', enabled: false, description: 'Test mode for development' },
  { key: 'firebase', name: 'Firebase (Push)', enabled: true, description: 'Push notifications via FCM' },
  { key: 'stripe', name: 'Stripe (Payments)', enabled: true, description: 'International payment processing' },
  { key: 'paypal', name: 'PayPal (Payments)', enabled: false, description: 'PayPal payment gateway' },
  { key: 'razorpay', name: 'Razorpay (Payments)', enabled: true, description: 'Indian payment gateway' },
]

const mockSubscriptionPlans = [
  { id: 'sp1', name: 'Free', price: 0, students: 50, teachers: 5, courses: 2, activeSubs: 350 },
  { id: 'sp2', name: 'Starter', price: 29, students: 200, teachers: 15, courses: 10, activeSubs: 180 },
  { id: 'sp3', name: 'Professional', price: 99, students: -1, teachers: -1, courses: -1, activeSubs: 95 },
  { id: 'sp4', name: 'Enterprise', price: 299, students: -1, teachers: -1, courses: -1, activeSubs: 25 },
]

const mockPayouts = [
  { id: 'p1', institute: 'ABC Academy', amount: 45000, status: 'pending', requestedAt: '2025-03-10' },
  { id: 'p2', institute: 'XYZ School', amount: 32000, status: 'processing', requestedAt: '2025-03-08' },
  { id: 'p3', institute: 'LearnWell', amount: 28000, status: 'completed', requestedAt: '2025-03-05' },
]

const mockRefundRequests = [
  { id: 'r1', user: 'Rajesh Kumar', fee: 'Tuition Fee', amount: 12000, status: 'pending', reason: 'Student transferred', requestedAt: '2025-03-09' },
  { id: 'r2', user: 'Meena Devi', fee: 'Lab Fee', amount: 2500, status: 'approved', reason: 'Course cancelled', requestedAt: '2025-03-06' },
]

const mockTransactions = [
  { id: 't1', user: 'Aarav Sharma', type: 'Fee Payment', amount: 12000, status: 'completed', date: '2025-03-10' },
  { id: 't2', user: 'ABC Academy', type: 'Subscription', amount: 2900, status: 'completed', date: '2025-03-09' },
  { id: 't3', user: 'Priya Patel', type: 'Fee Payment', amount: 5000, status: 'completed', date: '2025-03-08' },
  { id: 't4', user: 'XYZ School', type: 'Payout', amount: -32000, status: 'processing', date: '2025-03-08' },
]

const statusColor: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700', suspended: 'bg-red-100 text-red-700',
  pending: 'bg-amber-100 text-amber-700', published: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700', completed: 'bg-emerald-100 text-emerald-700',
  processing: 'bg-teal-100 text-teal-700', approved: 'bg-emerald-100 text-emerald-700',
}

const roleColor: Record<string, string> = {
  student: 'bg-emerald-100 text-emerald-700', teacher: 'bg-teal-100 text-teal-700',
  parent: 'bg-amber-100 text-amber-700', institute: 'bg-purple-100 text-purple-700',
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ─── Admin Portal ─────────────────────────────────────────────────────────────

export function AdminPortal() {
  const { currentTab, currentScreen, screenParams, setCurrentScreen, currentUser } = useAppStore()
  const navigate = (screen: string, params?: Record<string, any>) => setCurrentScreen(screen, params)

  const [userSearch, setUserSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [verificationTab, setVerificationTab] = useState('teacher')
  const [integrationStates, setIntegrationStates] = useState<Record<string, boolean>>(Object.fromEntries(mockIntegrations.map(i => [i.key, i.enabled])))
  const [maintenanceMode, setMaintenanceMode] = useState(false)

  // ─── Tab: Dashboard ─────────────────────────────────────────────────────────
  if (currentTab === 'dashboard') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Platform Dashboard</h2>
          <p className="text-muted-foreground mt-1">Overview of TeachUs Connect platform</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Users', value: platformStats.totalUsers.toLocaleString(), icon: <Users className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50', change: '+8.2%' },
            { label: 'Revenue', value: '₹24.5L', icon: <DollarSign className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50', change: '+12.5%' },
            { label: 'Courses', value: platformStats.totalCourses.toLocaleString(), icon: <BookOpen className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50', change: '+15' },
            { label: 'Pending Reviews', value: platformStats.pendingVerifications.toString(), icon: <Shield className="h-5 w-5" />, color: 'text-purple-600 bg-purple-50', change: '3 urgent' },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-1">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${s.color}`}>{s.icon}</div>
                  <p className="text-2xl font-bold">{s.value}</p>
                </div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xs text-emerald-600 font-medium">{s.change}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-4">
          {/* User Distribution */}
          <Card>
            <CardHeader><CardTitle className="text-base">User Distribution</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {userRoleData.map(role => {
                const total = userRoleData.reduce((s, r) => s + r.value, 0)
                const pct = Math.round((role.value / total) * 100)
                return (
                  <div key={role.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: role.color }} />
                        <span className="font-medium">{role.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">{role.value.toLocaleString()}</span>
                        <Badge variant="secondary" className="text-xs">{pct}%</Badge>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: role.color }} />
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {/* Enrollment Trend */}
          <Card>
            <CardHeader><CardTitle className="text-base">Enrollment Trend</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-end gap-3 h-48">
                {enrollmentTrend.map(d => {
                  const maxUsers = Math.max(...enrollmentTrend.map(e => e.users))
                  const heightPct = (d.users / maxUsers) * 100
                  return (
                    <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-xs font-medium text-emerald-700">{(d.users / 1000).toFixed(1)}k</span>
                      <div className="w-full bg-gray-100 rounded-t-md relative" style={{ height: `${heightPct}%` }}>
                        <div className="absolute inset-0 bg-emerald-500 rounded-t-md" />
                      </div>
                      <span className="text-xs text-muted-foreground">{d.month}</span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Trend */}
        <Card>
          <CardHeader><CardTitle className="text-base">Revenue Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {revenueTrend.map(d => (
                <div key={d.month} className="p-3 rounded-lg bg-muted/50 text-center">
                  <p className="text-xs text-muted-foreground">{d.month}</p>
                  <p className="text-lg font-bold text-teal-700">₹{(d.revenue / 1000).toFixed(0)}K</p>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <TrendingUp className="h-3 w-3 text-emerald-500" />
                    <span className="text-xs text-emerald-600">+{Math.round(((d.revenue - (revenueTrend[revenueTrend.indexOf(d) - 1]?.revenue || d.revenue)) / (revenueTrend[revenueTrend.indexOf(d) - 1]?.revenue || d.revenue)) * 100)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Platform Health & Recent Activity */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Platform Health</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'API Response Time', value: '45ms', status: 'healthy' },
                { label: 'Uptime', value: '99.98%', status: 'healthy' },
                { label: 'Active Connections', value: '1,240', status: 'healthy' },
                { label: 'Error Rate', value: '0.02%', status: 'healthy' },
              ].map(h => (
                <div key={h.label} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                  <span className="text-sm">{h.label}</span>
                  <div className="flex items-center gap-2"><span className="text-sm font-medium">{h.value}</span><div className="h-2 w-2 rounded-full bg-emerald-500" /></div>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { text: 'New institute registered: ABC Academy', time: '1h ago' },
                { text: 'Teacher verified: Dr. Meera Joshi', time: '3h ago' },
                { text: 'Payout processed: ₹32,000 to XYZ School', time: '5h ago' },
                { text: 'New course published: Advanced Math', time: '1d ago' },
              ].map((a, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 flex-shrink-0" />
                  <p className="text-sm flex-1 truncate">{a.text}</p>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{a.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ─── Tab: Users ─────────────────────────────────────────────────────────────
  if (currentTab === 'users') {
    if (currentScreen === 'detail') {
      const userId = screenParams?.userId
      const user = mockUsers.find(u => u.id === userId) || mockUsers[0]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">User Details</h2>
          </div>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <Avatar className="h-16 w-16"><AvatarFallback className={`${roleColor[user.role]?.split(' ')[0] || 'bg-gray-100'} ${(roleColor[user.role]?.split(' ')[1] || 'text-gray-700')} text-2xl`}>{user.name.charAt(0)}</AvatarFallback></Avatar>
                <div>
                  <p className="text-xl font-bold">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={`${roleColor[user.role] || ''} capitalize`}>{user.role}</Badge>
                    <Badge className={`${statusColor[user.status] || ''} capitalize`}>{user.status}</Badge>
                    {user.verified && <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle className="h-3 w-3 mr-1" />Verified</Badge>}
                  </div>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="grid md:grid-cols-2 gap-3 text-sm">
                <div className="flex justify-between p-2 bg-muted/50 rounded"><span className="text-muted-foreground">User ID</span><span className="font-mono text-xs">{user.id}</span></div>
                <div className="flex justify-between p-2 bg-muted/50 rounded"><span className="text-muted-foreground">Joined</span><span>{formatDate(user.joined)}</span></div>
                <div className="flex justify-between p-2 bg-muted/50 rounded"><span className="text-muted-foreground">Email</span><span>{user.email}</span></div>
                <div className="flex justify-between p-2 bg-muted/50 rounded"><span className="text-muted-foreground">Verification</span><span>{user.verified ? 'Verified' : 'Not Verified'}</span></div>
              </div>
              <div className="flex gap-3 mt-4">
                {user.status === 'active' ? (
                  <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"><XCircle className="h-4 w-4 mr-2" />Suspend</Button>
                ) : (
                  <Button className="bg-emerald-600 hover:bg-emerald-700"><CheckCircle className="h-4 w-4 mr-2" />Activate</Button>
                )}
                {!user.verified && (user.role === 'teacher' || user.role === 'institute') && (
                  <Button variant="outline" onClick={() => navigate('verify', { userId: user.id })}><Shield className="h-4 w-4 mr-2" />Review Verification</Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'verify') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Verification Review</h2>
          </div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <Alert><AlertDescription>Review the submitted documents and approve or reject the verification request.</AlertDescription></Alert>
              <div className="space-y-2">
                <p className="text-sm font-medium">Submitted Documents:</p>
                {['Government ID', 'Address Proof', 'Qualification Certificate'].map((doc, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" /><span className="text-sm">{doc}</span></div>
                    <Button size="sm" variant="outline"><Eye className="h-4 w-4 mr-1" />View</Button>
                  </div>
                ))}
              </div>
              <Textarea placeholder="Add review notes (optional)..." />
              <div className="flex gap-3">
                <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700"><CheckCircle className="h-4 w-4 mr-2" />Approve</Button>
                <Button variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50"><XCircle className="h-4 w-4 mr-2" />Reject</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default user list
    const filteredUsers = mockUsers.filter(u => {
      const matchSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase())
      const matchRole = roleFilter === 'all' || u.role === roleFilter
      return matchSearch && matchRole
    })

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Users</h2>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search users..." className="pl-8" value={userSearch} onChange={e => setUserSearch(e.target.value)} />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Filter by role" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="student">Student</SelectItem>
              <SelectItem value="teacher">Teacher</SelectItem>
              <SelectItem value="parent">Parent</SelectItem>
              <SelectItem value="institute">Institute</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Verified</TableHead><TableHead>Joined</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {filteredUsers.map(u => (
                  <TableRow key={u.id}>
                    <TableCell><div className="flex items-center gap-2"><Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{u.name.charAt(0)}</AvatarFallback></Avatar><span className="font-medium">{u.name}</span></div></TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell><Badge className={`${roleColor[u.role] || ''} capitalize text-xs`}>{u.role}</Badge></TableCell>
                    <TableCell><Badge className={`${statusColor[u.status] || ''} capitalize text-xs`}>{u.status}</Badge></TableCell>
                    <TableCell>{u.verified ? <CheckCircle className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-red-400" />}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(u.joined)}</TableCell>
                    <TableCell><Button size="sm" variant="ghost" onClick={() => navigate('detail', { userId: u.id })}><Eye className="h-4 w-4" /></Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Tab: Verification ──────────────────────────────────────────────────────
  if (currentTab === 'verification') {
    if (currentScreen === 'review') {
      const itemId = screenParams?.verificationId
      const item = mockVerificationItems.find(v => v.id === itemId) || mockVerificationItems[0]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Review: {item.name}</h2>
          </div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <Badge className={`${item.type === 'teacher' ? 'bg-teal-100 text-teal-700' : 'bg-purple-100 text-purple-700'} capitalize`}>{item.type}</Badge>
                <span className="text-sm text-muted-foreground">Submitted {formatDate(item.submittedAt)}</span>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Documents:</p>
                {item.documents.map((doc, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" /><span className="text-sm">{doc}</span></div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline"><Eye className="h-4 w-4 mr-1" />View</Button>
                      <Button size="sm" variant="outline"><Download className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
              <Textarea placeholder="Review comments..." />
              <div className="flex gap-3">
                <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700"><CheckCircle className="h-4 w-4 mr-2" />Approve</Button>
                <Button variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50"><XCircle className="h-4 w-4 mr-2" />Reject</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default verification
    const filteredItems = mockVerificationItems.filter(v => v.type === verificationTab)
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Verification</h2>

        <Tabs value={verificationTab} onValueChange={setVerificationTab}>
          <TabsList className="grid grid-cols-2 w-full max-w-xs">
            <TabsTrigger value="teacher">Teachers</TabsTrigger>
            <TabsTrigger value="institute">Institutes</TabsTrigger>
          </TabsList>

          {['teacher', 'institute'].map(tab => (
            <TabsContent key={tab} value={tab} className="mt-4 space-y-3">
              {filteredItems.length === 0 ? (
                <Card><CardContent className="p-8 text-center"><CheckCircle className="h-10 w-10 mx-auto text-emerald-500 mb-3" /><p className="text-muted-foreground">No pending {tab} verifications</p></CardContent></Card>
              ) : (
                filteredItems.map(v => (
                  <Card key={v.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{v.name}</p>
                        <p className="text-sm text-muted-foreground">Submitted {formatDate(v.submittedAt)} · {v.documents.length} documents</p>
                      </div>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('review', { verificationId: v.id })}>Review</Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    )
  }

  // ─── Tab: Courses ───────────────────────────────────────────────────────────
  if (currentTab === 'courses') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Course Management</h2>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Teacher</TableHead><TableHead>Students</TableHead><TableHead>Rating</TableHead><TableHead>Status</TableHead><TableHead>Featured</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {mockCourses.map(c => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.title}</TableCell>
                    <TableCell>{c.teacher}</TableCell>
                    <TableCell>{c.students}</TableCell>
                    <TableCell><div className="flex items-center gap-1"><Award className="h-3.5 w-3.5 text-amber-500" />{c.rating}</div></TableCell>
                    <TableCell><Badge className={`${statusColor[c.status] || ''} capitalize text-xs`}>{c.status}</Badge></TableCell>
                    <TableCell>
                      {c.featured ? (
                        <Button size="sm" variant="ghost" className="text-amber-600"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /></Button>
                      ) : (
                        <Button size="sm" variant="ghost"><Star className="h-4 w-4" /></Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {c.status === 'pending' && (
                          <>
                            <Button size="sm" variant="ghost" className="text-emerald-600"><CheckCircle className="h-4 w-4" /></Button>
                            <Button size="sm" variant="ghost" className="text-red-600"><XCircle className="h-4 w-4" /></Button>
                          </>
                        )}
                        {!c.featured && c.status === 'published' && (
                          <Button size="sm" variant="ghost" className="text-amber-600"><Star className="h-4 w-4" /></Button>
                        )}
                        {c.featured && (
                          <Button size="sm" variant="ghost"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /></Button>
                        )}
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

  // ─── Tab: Integrations ──────────────────────────────────────────────────────
  if (currentTab === 'integrations') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Integrations</h2>

        <div className="grid md:grid-cols-2 gap-4">
          {mockIntegrations.map(integ => (
            <Card key={integ.key}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold text-sm">{integ.name}</p>
                    <p className="text-xs text-muted-foreground">{integ.description}</p>
                  </div>
                  <Switch checked={integrationStates[integ.key]} onCheckedChange={v => setIntegrationStates(p => ({ ...p, [integ.key]: v }))} />
                </div>
                {integrationStates[integ.key] && (
                  <div className="mt-3 pt-3 border-t space-y-2">
                    {integ.key.includes('agora') && <><Label className="text-xs">App ID</Label><Input placeholder="Agora App ID" className="h-8 text-xs" /></>}
                    {integ.key.includes('msg247') && <><Label className="text-xs">API Key</Label><Input placeholder="MSG247 API Key" className="h-8 text-xs" /></>}
                    {integ.key.includes('firebase') && <><Label className="text-xs">Server Key</Label><Input placeholder="FCM Server Key" className="h-8 text-xs" /></>}
                    {integ.key.includes('stripe') && <><Label className="text-xs">Secret Key</Label><Input placeholder="Stripe Secret Key" className="h-8 text-xs" /></>}
                    {integ.key.includes('paypal') && <><Label className="text-xs">Client ID</Label><Input placeholder="PayPal Client ID" className="h-8 text-xs" /></>}
                    {integ.key.includes('razorpay') && <><Label className="text-xs">Key ID</Label><Input placeholder="Razorpay Key ID" className="h-8 text-xs" /></>}
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Save</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  // ─── Tab: SaaS ──────────────────────────────────────────────────────────────
  if (currentTab === 'saas') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">SaaS Management</h2>

        {/* Subscription Plans */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Subscription Plans</CardTitle>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4 mr-1" />Add Plan</Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Plan</TableHead><TableHead>Price</TableHead><TableHead>Students</TableHead><TableHead>Teachers</TableHead><TableHead>Active Subs</TableHead></TableRow></TableHeader>
              <TableBody>
                {mockSubscriptionPlans.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>₹{p.price}/mo</TableCell>
                    <TableCell>{p.students === -1 ? 'Unlimited' : p.students}</TableCell>
                    <TableCell>{p.teachers === -1 ? 'Unlimited' : p.teachers}</TableCell>
                    <TableCell>{p.activeSubs}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Commission & Tax */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base"><Percent className="h-4 w-4 inline mr-2" />Commission Settings</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2"><Label>Platform Commission (%)</Label><Input type="number" defaultValue="15" /></div>
              <div className="space-y-2"><Label>Teacher Commission (%)</Label><Input type="number" defaultValue="70" /></div>
              <div className="space-y-2"><Label>Institute Commission (%)</Label><Input type="number" defaultValue="60" /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Save Commission</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base"><Receipt className="h-4 w-4 inline mr-2" />Tax Settings</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2"><Label>GST Rate (%)</Label><Input type="number" defaultValue="18" /></div>
              <div className="space-y-2"><Label>GST Number</Label><Input placeholder="Enter GST number" /></div>
              <div className="flex items-center justify-between"><Label>Tax Inclusive Pricing</Label><Switch defaultChecked /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700">Save Tax Settings</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ─── Tab: Finance ───────────────────────────────────────────────────────────
  if (currentTab === 'finance') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Finance</h2>

        {/* Financial Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Revenue', value: '₹24.5L', color: 'text-emerald-600' },
            { label: 'Pending Payouts', value: '₹77K', color: 'text-amber-600' },
            { label: 'Refund Requests', value: '2', color: 'text-red-600' },
            { label: 'Commission Earned', value: '₹3.7L', color: 'text-teal-600' },
          ].map(s => (
            <Card key={s.label}><CardContent className="p-4 text-center"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></CardContent></Card>
          ))}
        </div>

        {/* Pending Payouts */}
        <Card>
          <CardHeader><CardTitle className="text-base">Pending Payouts</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Institute</TableHead><TableHead>Amount</TableHead><TableHead>Requested</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {mockPayouts.filter(p => p.status !== 'completed').map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.institute}</TableCell>
                    <TableCell>₹{p.amount.toLocaleString()}</TableCell>
                    <TableCell>{formatDate(p.requestedAt)}</TableCell>
                    <TableCell><Badge className={`${statusColor[p.status] || ''} capitalize text-xs`}>{p.status}</Badge></TableCell>
                    <TableCell>{p.status === 'pending' && <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Process</Button>}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Refund Requests */}
        <Card>
          <CardHeader><CardTitle className="text-base">Refund Requests</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>User</TableHead><TableHead>Fee</TableHead><TableHead>Amount</TableHead><TableHead>Reason</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {mockRefundRequests.map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.user}</TableCell>
                    <TableCell>{r.fee}</TableCell>
                    <TableCell>₹{r.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{r.reason}</TableCell>
                    <TableCell><Badge className={`${statusColor[r.status] || ''} capitalize text-xs`}>{r.status}</Badge></TableCell>
                    <TableCell>
                      {r.status === 'pending' ? (
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" className="text-emerald-600"><CheckCircle className="h-4 w-4" /></Button>
                          <Button size="sm" variant="ghost" className="text-red-600"><XCircle className="h-4 w-4" /></Button>
                        </div>
                      ) : <span className="text-xs text-muted-foreground">-</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card>
          <CardHeader><CardTitle className="text-base">Transaction History</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>User/Institute</TableHead><TableHead>Type</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
              <TableBody>
                {mockTransactions.map(t => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.user}</TableCell>
                    <TableCell>{t.type}</TableCell>
                    <TableCell className={t.amount < 0 ? 'text-red-600' : 'text-emerald-600'}>₹{Math.abs(t.amount).toLocaleString()}</TableCell>
                    <TableCell><Badge className={`${statusColor[t.status] || ''} capitalize text-xs`}>{t.status}</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(t.date)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Tab: Reports ───────────────────────────────────────────────────────────
  if (currentTab === 'reports') {
    const coursePopularity = [
      { name: 'Math', enrolled: 340 }, { name: 'Science', enrolled: 280 },
      { name: 'English', enrolled: 250 }, { name: 'History', enrolled: 180 },
      { name: 'Chemistry', enrolled: 160 }, { name: 'Physics', enrolled: 200 },
    ]
    const teacherPerformance = [
      { name: 'Dr. Joshi', rating: 4.8, students: 45 }, { name: 'Prof. Verma', rating: 4.5, students: 38 },
      { name: 'Mrs. Nair', rating: 4.7, students: 42 }, { name: 'Dr. Singh', rating: 4.3, students: 35 },
    ]

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Reports & Analytics</h2>
          <Button variant="outline"><Download className="h-4 w-4 mr-2" />Export Report</Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'User Growth', value: '+8.2%', icon: <TrendingUp className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Monthly Revenue', value: '₹4.2L', icon: <DollarSign className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50' },
            { label: 'Avg Rating', value: '4.6', icon: <Award className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50' },
            { label: 'Completion Rate', value: '72%', icon: <BarChart3 className="h-5 w-5" />, color: 'text-purple-600 bg-purple-50' },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${s.color}`}>{s.icon}</div>
                <div><p className="text-xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Course Popularity</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {coursePopularity.map(c => {
                const maxEnrolled = Math.max(...coursePopularity.map(e => e.enrolled))
                const pct = Math.round((c.enrolled / maxEnrolled) * 100)
                return (
                  <div key={c.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{c.name}</span>
                      <span className="text-muted-foreground">{c.enrolled} enrolled</span>
                    </div>
                    <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Teacher Performance</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {teacherPerformance.map(t => (
                  <div key={t.name} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div><p className="text-sm font-medium">{t.name}</p><p className="text-xs text-muted-foreground">{t.students} students</p></div>
                    <div className="flex items-center gap-1"><Award className="h-4 w-4 text-amber-500" /><span className="font-medium">{t.rating}</span></div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ─── Tab: Settings ──────────────────────────────────────────────────────────
  if (currentTab === 'settings') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Platform Settings</h2>

        {/* General Settings */}
        <Card>
          <CardHeader><CardTitle className="text-base">General Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Platform Name</Label><Input defaultValue="TeachUs Connect" /></div>
              <div className="space-y-2"><Label>Support Email</Label><Input defaultValue="support@teachus.com" /></div>
              <div className="space-y-2"><Label>Default Currency</Label>
                <Select defaultValue="INR"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="INR">INR (₹)</SelectItem><SelectItem value="USD">USD ($)</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-2"><Label>Default Language</Label>
                <Select defaultValue="en"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="hi">Hindi</SelectItem></SelectContent></Select>
              </div>
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700"><Save className="h-4 w-4 mr-2" />Save Settings</Button>
          </CardContent>
        </Card>

        {/* Email Templates */}
        <Card>
          <CardHeader><CardTitle className="text-base"><Mail className="h-4 w-4 inline mr-2" />Email Templates</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {['Welcome Email', 'Verification Approved', 'Fee Reminder', 'Password Reset'].map(t => (
              <div key={t} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium">{t}</span>
                <Button size="sm" variant="outline"><Edit className="h-4 w-4 mr-1" />Edit</Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Audit Logs */}
        <Card>
          <CardHeader><CardTitle className="text-base"><FileText className="h-4 w-4 inline mr-2" />Audit Logs</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {[
              { action: 'User suspended: priya@email.com', by: 'Admin', time: '2h ago' },
              { action: 'Course approved: Organic Chemistry', by: 'Admin', time: '4h ago' },
              { action: 'Payout processed: ₹32,000', by: 'System', time: '5h ago' },
              { action: 'Maintenance mode disabled', by: 'Admin', time: '1d ago' },
            ].map((log, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-muted/50 rounded text-sm">
                <div className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-muted-foreground" /><span>{log.action}</span></div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground"><span>by {log.by}</span><span>{log.time}</span></div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Maintenance Mode */}
        <Card>
          <CardHeader><CardTitle className="text-base"><Wrench className="h-4 w-4 inline mr-2" />Maintenance Mode</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Enable Maintenance Mode</p>
                <p className="text-xs text-muted-foreground">Temporarily disable access for all users except admins</p>
              </div>
              <Switch checked={maintenanceMode} onCheckedChange={setMaintenanceMode} />
            </div>
            {maintenanceMode && (
              <Alert className="mt-3 border-amber-200 bg-amber-50">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800">Maintenance mode is enabled. Only admins can access the platform.</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  // Fallback
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-center">
        <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-muted-foreground">Select a tab to get started</p>
      </div>
    </div>
  )
}

// Need Plus icon for SaaS tab
function Plus({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

// Need Star icon for courses tab
function Star({ className, fill }: { className?: string; fill?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill={fill || 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}

// Need Edit icon for settings
function Edit({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}
