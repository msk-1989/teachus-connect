'use client'

import { useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/hooks/use-toast'

import {
  Users, BookOpen, DollarSign, BarChart3, TrendingUp,
  Shield, Eye, Search, CheckCircle, XCircle, AlertTriangle,
  Download, Activity, Server, ArrowLeft, Mail,
  CreditCard, GraduationCap, Star, Plus, Pencil, Clock, Award,
  FileText, Building, ToggleLeft, Crown, Percent, Receipt,
  Wrench, Plug, RefreshCw, Send, Ban, UserCheck, Save,
  Sparkles, Video, Languages, Moon, ShieldCheck,
  CloudUpload, DownloadCloud, UploadCloud,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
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

const initialUsers = [
  { id: 'u1', name: 'Aarav Sharma', email: 'aarav.sharma@email.com', role: 'student', status: 'active', verified: true, joined: '2025-01-15', phone: '+91-98765-43210' },
  { id: 'u2', name: 'Dr. Meera Joshi', email: 'meera.joshi@email.com', role: 'teacher', status: 'active', verified: true, joined: '2024-12-10', phone: '+91-87654-32109' },
  { id: 'u3', name: 'Rajesh Kumar', email: 'rajesh.k@email.com', role: 'parent', status: 'active', verified: true, joined: '2025-02-01', phone: '+91-76543-21098' },
  { id: 'u4', name: 'ABC Academy', email: 'info@abcacademy.in', role: 'institute', status: 'active', verified: false, joined: '2025-03-01', phone: '+91-65432-10987' },
  { id: 'u5', name: 'Priya Patel', email: 'priya.patel@email.com', role: 'teacher', status: 'suspended', verified: false, joined: '2025-01-20', phone: '+91-54321-09876' },
  { id: 'u6', name: 'XYZ School', email: 'admin@xyzschool.in', role: 'institute', status: 'active', verified: true, joined: '2024-11-05', phone: '+91-43210-98765' },
  { id: 'u7', name: 'Neha Gupta', email: 'neha.gupta@email.com', role: 'student', status: 'active', verified: true, joined: '2025-02-14', phone: '+91-32109-87654' },
  { id: 'u8', name: 'Prof. Suresh Rao', email: 'suresh.rao@email.com', role: 'teacher', status: 'active', verified: false, joined: '2025-03-05', phone: '+91-21098-76543' },
  { id: 'u9', name: 'Vikram Singh', email: 'vikram.s@email.com', role: 'parent', status: 'active', verified: true, joined: '2025-01-08', phone: '+91-10987-65432' },
  { id: 'u10', name: 'Delhi Public School', email: 'admin@dpsdelhi.in', role: 'institute', status: 'suspended', verified: false, joined: '2024-10-20', phone: '+91-09876-54321' },
]

const initialVerificationItems = [
  { id: 'v1', name: 'Dr. Meera Joshi', type: 'teacher', submittedAt: '2025-03-08', status: 'pending', documents: ['Aadhaar Card', 'PAN Card', 'M.Ed Degree Certificate', 'Experience Letter'] },
  { id: 'v2', name: 'ABC Academy', type: 'institute', submittedAt: '2025-03-07', status: 'pending', documents: ['Registration Certificate', 'GST Document', 'Address Proof'] },
  { id: 'v3', name: 'Prof. Suresh Rao', type: 'teacher', submittedAt: '2025-03-06', status: 'pending', documents: ['Aadhaar Card', 'PAN Card', 'PhD Certificate'] },
  { id: 'v4', name: 'Pune Institute of Technology', type: 'institute', submittedAt: '2025-03-05', status: 'pending', documents: ['Incorporation Certificate', 'Tax Document', 'Board Resolution'] },
  { id: 'v5', name: 'Mrs. Kavita Nair', type: 'teacher', submittedAt: '2025-03-04', status: 'pending', documents: ['Aadhaar Card', 'B.Ed Certificate', 'Address Proof'] },
]

const verificationHistory = [
  { id: 'vh1', name: 'Dr. Rajeev Singh', type: 'teacher', decidedAt: '2025-03-03', decision: 'approved', by: 'Admin' },
  { id: 'vh2', name: 'LearnWell Academy', type: 'institute', decidedAt: '2025-03-02', decision: 'rejected', by: 'Admin', reason: 'Incomplete documentation' },
  { id: 'vh3', name: 'Prof. Anita Das', type: 'teacher', decidedAt: '2025-03-01', decision: 'approved', by: 'Admin' },
]

const initialCourses = [
  { id: 'c1', title: 'Advanced Mathematics for JEE', teacher: 'Dr. Meera Joshi', students: 352, rating: 4.8, status: 'published', featured: true, category: 'Mathematics', reports: 0 },
  { id: 'c2', title: 'English Literature & Grammar', teacher: 'Prof. Amit Verma', students: 128, rating: 4.5, status: 'published', featured: false, category: 'English', reports: 1 },
  { id: 'c3', title: 'Organic Chemistry Mastery', teacher: 'Mrs. Kavita Nair', students: 0, rating: 0, status: 'pending', featured: false, category: 'Chemistry', reports: 0 },
  { id: 'c4', title: 'Modern Physics for NEET', teacher: 'Dr. Rajeev Singh', students: 215, rating: 4.3, status: 'published', featured: true, category: 'Physics', reports: 0 },
  { id: 'c5', title: 'World History: Ancient to Modern', teacher: 'Prof. Anita Das', students: 89, rating: 4.1, status: 'rejected', featured: false, category: 'History', reports: 3 },
  { id: 'c6', title: 'Computer Science 101', teacher: 'Prof. Suresh Rao', students: 445, rating: 4.7, status: 'published', featured: false, category: 'Computer Science', reports: 0 },
  { id: 'c7', title: 'Biology Fundamentals', teacher: 'Dr. Meera Joshi', students: 0, rating: 0, status: 'pending', featured: false, category: 'Biology', reports: 0 },
  { id: 'c8', title: 'Hindi Sahitya (Literature)', teacher: 'Prof. Amit Verma', students: 67, rating: 4.4, status: 'published', featured: false, category: 'Hindi', reports: 2 },
]

const courseCategories = ['Mathematics', 'Science', 'English', 'Hindi', 'History', 'Computer Science', 'Physics', 'Chemistry', 'Biology']

const initialIntegrations = [
  { key: 'razorpay', name: 'Razorpay', category: 'Payment Gateway', enabled: true, description: 'Indian payment gateway for UPI, cards & wallets', fields: [{ label: 'Key ID', value: 'rzp_live_xxxxx' }, { label: 'Key Secret', value: '••••••••' }] },
  { key: 'stripe', name: 'Stripe', category: 'Payment Gateway', enabled: false, description: 'International payment processing', fields: [{ label: 'Publishable Key', value: '' }, { label: 'Secret Key', value: '' }] },
  { key: 'google-classroom', name: 'Google Classroom', category: 'Education', enabled: true, description: 'Sync courses, assignments & grades with Google Classroom', fields: [{ label: 'Client ID', value: '••••••••.apps.googleusercontent.com' }, { label: 'Client Secret', value: '••••••••' }] },
  { key: 'openai', name: 'OpenAI', category: 'AI Service', enabled: true, description: 'AI-powered content generation & chat', fields: [{ label: 'API Key', value: 'sk-••••••••' }, { label: 'Model', value: 'gpt-4' }] },
  { key: 'googleai', name: 'Google AI', category: 'AI Service', enabled: false, description: 'Gemini AI for recommendations', fields: [{ label: 'API Key', value: '' }] },
  { key: 'twilio', name: 'Twilio', category: 'SMS Provider', enabled: true, description: 'SMS & WhatsApp notifications via Twilio', fields: [{ label: 'Account SID', value: 'AC••••••••' }, { label: 'Auth Token', value: '••••••••' }, { label: 'Phone Number', value: '+1 234 567 8900' }] },
  { key: 'msg247', name: 'MSG247', category: 'SMS Provider', enabled: false, description: 'Bulk SMS notifications for India', fields: [{ label: 'API Key', value: '' }, { label: 'Sender ID', value: '' }] },
  { key: 'sendgrid', name: 'SendGrid', category: 'Email Provider', enabled: true, description: 'Transactional & marketing emails', fields: [{ label: 'API Key', value: 'SG.••••••••' }] },
  { key: 'aws-s3', name: 'AWS S3', category: 'Cloud Storage', enabled: true, description: 'Cloud file storage for course materials', fields: [{ label: 'Bucket', value: 'teachus-uploads' }, { label: 'Region', value: 'ap-south-1' }, { label: 'Access Key', value: 'AKIA••••••••' }] },
]

const initialPlans = [
  { id: 'p1', name: 'Free', price: 0, period: 'forever', activeSubs: 350, features: ['Up to 50 students', 'Up to 5 teachers', '2 courses', 'Basic analytics', 'Email support'], color: 'border-gray-300' },
  { id: 'p2', name: 'Pro', price: 2999, period: 'month', activeSubs: 180, features: ['Up to 500 students', 'Up to 25 teachers', 'Unlimited courses', 'Advanced analytics', 'Priority support', 'Custom branding', 'AI recommendations'], color: 'border-emerald-400' },
  { id: 'p3', name: 'Enterprise', price: 9999, period: 'month', activeSubs: 25, features: ['Unlimited students', 'Unlimited teachers', 'Unlimited courses', 'Full analytics suite', '24/7 dedicated support', 'Custom domain', 'White-label', 'API access', 'SLA guarantee'], color: 'border-teal-400' },
]

const mockTransactions = [
  { id: 't1', user: 'Aarav Sharma', type: 'Course Purchase', amount: 12000, status: 'completed', date: '2025-03-10', method: 'Razorpay' },
  { id: 't2', user: 'ABC Academy', type: 'Subscription', amount: 2999, status: 'completed', date: '2025-03-09', method: 'Razorpay' },
  { id: 't3', user: 'Priya Patel', type: 'Course Purchase', amount: 5000, status: 'completed', date: '2025-03-08', method: 'UPI' },
  { id: 't4', user: 'XYZ School', type: 'Payout', amount: -32000, status: 'processing', date: '2025-03-08', method: 'Bank Transfer' },
  { id: 't5', user: 'Neha Gupta', type: 'Course Purchase', amount: 8500, status: 'completed', date: '2025-03-07', method: 'Razorpay' },
  { id: 't6', user: 'Rajesh Kumar', type: 'Refund', amount: -12000, status: 'pending', date: '2025-03-07', method: 'Razorpay' },
  { id: 't7', user: 'Delhi Public School', type: 'Subscription', amount: 9999, status: 'completed', date: '2025-03-06', method: 'Bank Transfer' },
  { id: 't8', user: 'Prof. Suresh Rao', type: 'Course Purchase', amount: 15000, status: 'failed', date: '2025-03-05', method: 'Card' },
  { id: 't9', user: 'ABC Academy', type: 'Payout', amount: -45000, status: 'pending', date: '2025-03-05', method: 'Bank Transfer' },
  { id: 't10', user: 'Vikram Singh', type: 'Course Purchase', amount: 6500, status: 'completed', date: '2025-03-04', method: 'UPI' },
]

const mockPayouts = [
  { id: 'po1', institute: 'ABC Academy', amount: 45000, status: 'pending', requestedAt: '2025-03-10' },
  { id: 'po2', institute: 'XYZ School', amount: 32000, status: 'processing', requestedAt: '2025-03-08' },
  { id: 'po3', institute: 'LearnWell Academy', amount: 28000, status: 'completed', requestedAt: '2025-03-05' },
  { id: 'po4', institute: 'Pune Institute', amount: 18500, status: 'pending', requestedAt: '2025-03-04' },
]

const initialFeatureFlags = [
  { key: 'ai_recommendations', name: 'AI-Powered Recommendations', description: 'Smart course and content suggestions', enabled: true, icon: Sparkles },
  { key: 'video_calling', name: 'Live Video Classes', description: 'Real-time video calling via Agora', enabled: true, icon: Video },
  { key: 'parent_dashboard', name: 'Parent Dashboard', description: 'Progress tracking for parents', enabled: true, icon: Users },
  { key: 'multi_language', name: 'Multi-Language Support', description: 'Hindi, Tamil, Telugu & more', enabled: false, icon: Languages },
  { key: 'dark_mode', name: 'Dark Mode', description: 'System-wide dark theme support', enabled: false, icon: Moon },
]

const auditLogs = [
  { id: 'al1', action: 'User suspended: priya.patel@email.com', by: 'Admin', time: '2h ago', type: 'user' },
  { id: 'al2', action: 'Course approved: Organic Chemistry Mastery', by: 'Admin', time: '4h ago', type: 'course' },
  { id: 'al3', action: 'Payout processed: ₹32,000 to XYZ School', by: 'System', time: '5h ago', type: 'finance' },
  { id: 'al4', action: 'Maintenance mode disabled', by: 'Admin', time: '1d ago', type: 'system' },
  { id: 'al5', action: 'Feature flag toggled: Multi-Language Support', by: 'Admin', time: '1d ago', type: 'system' },
  { id: 'al6', action: 'Integration updated: Razorpay API key changed', by: 'Admin', time: '2d ago', type: 'integration' },
  { id: 'al7', action: 'New plan created: Enterprise ₹9,999/mo', by: 'Admin', time: '3d ago', type: 'saas' },
  { id: 'al8', action: 'Bulk email sent: 2,450 users notified', by: 'Admin', time: '4d ago', type: 'communication' },
]

const statusColor: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700', suspended: 'bg-red-100 text-red-700',
  pending: 'bg-amber-100 text-amber-700', published: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700', completed: 'bg-emerald-100 text-emerald-700',
  processing: 'bg-teal-100 text-teal-700', approved: 'bg-emerald-100 text-emerald-700',
  failed: 'bg-red-100 text-red-700',
}

const roleColor: Record<string, string> = {
  student: 'bg-emerald-100 text-emerald-700', teacher: 'bg-teal-100 text-teal-700',
  parent: 'bg-amber-100 text-amber-700', institute: 'bg-purple-100 text-purple-700',
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
function fmtINR(n: number) { return '₹' + Math.abs(n).toLocaleString('en-IN') }

// ─── Admin Portal ─────────────────────────────────────────────────────────────

export function AdminPortal() {
  const { currentTab, currentScreen, screenParams, setCurrentScreen } = useAppStore()
  const nav = (screen: string, params?: Record<string, any>) => setCurrentScreen(screen, params)
  const { toast } = useToast()

  // State
  const [userSearch, setUserSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [users, setUsers] = useState(initialUsers)
  const [verificationItems, setVerificationItems] = useState(initialVerificationItems)
  const [verifTab, setVerifTab] = useState('pending')
  const [courses, setCourses] = useState(initialCourses)
  const [integrationStates, setIntegrationStates] = useState<Record<string, boolean>>(
    Object.fromEntries(initialIntegrations.map(i => [i.key, i.enabled]))
  )
  const [plans, setPlans] = useState(initialPlans)
  const [featureFlags, setFeatureFlags] = useState(initialFeatureFlags)
  const [maintenanceMode, setMaintenanceMode] = useState(false)

  // Dialogs
  const [verifDialog, setVerifDialog] = useState<{ open: boolean; type: 'approve' | 'reject'; itemId: string; reason: string }>({ open: false, type: 'approve', itemId: '', reason: '' })
  const [notifyDialog, setNotifyDialog] = useState<{ open: boolean; userId: string; message: string }>({ open: false, userId: '', message: '' })
  const [roleDialog, setRoleDialog] = useState<{ open: boolean; userId: string; newRole: string }>({ open: false, userId: '', newRole: '' })
  const [planDialog, setPlanDialog] = useState<{ open: boolean; plan: any }>({ open: false, plan: null })
  const [courseActionDialog, setCourseActionDialog] = useState<{ open: boolean; type: 'approve' | 'reject'; courseId: string; reason: string }>({ open: false, type: 'approve', courseId: '', reason: '' })

  // ─── Tab: Dashboard ─────────────────────────────────────────────────────────
  if (currentTab === 'dashboard') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Platform Dashboard</h2>
          <p className="text-muted-foreground mt-1">Overview of TeachUs Connect platform</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Users', value: platformStats.totalUsers.toLocaleString('en-IN'), icon: <Users className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50', change: '+8.2%' },
            { label: 'Revenue', value: '₹24.5L', icon: <DollarSign className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50', change: '+12.5%' },
            { label: 'Courses', value: platformStats.totalCourses.toLocaleString('en-IN'), icon: <BookOpen className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50', change: '+15' },
            { label: 'Institutes', value: platformStats.totalInstitutes.toLocaleString('en-IN'), icon: <Building className="h-5 w-5" />, color: 'text-purple-600 bg-purple-50', change: '+8' },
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

        <div className="grid lg:grid-cols-2 gap-4">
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
                        <span className="text-muted-foreground">{role.value.toLocaleString('en-IN')}</span>
                        <Badge variant="secondary" className="text-xs">{pct}%</Badge>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: role.color }} />
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Enrollment Trend</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-end gap-3 h-48">
                {enrollmentTrend.map(d => {
                  const maxU = Math.max(...enrollmentTrend.map(e => e.users))
                  return (
                    <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-xs font-medium text-emerald-700">{(d.users / 1000).toFixed(1)}k</span>
                      <div className="w-full bg-gray-100 rounded-t-md relative" style={{ height: `${(d.users / maxU) * 100}%` }}>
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

        <Card>
          <CardHeader><CardTitle className="text-base">Revenue Trend (₹)</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {revenueTrend.map((d, i) => (
                <div key={d.month} className="p-3 rounded-lg bg-muted/50 text-center">
                  <p className="text-xs text-muted-foreground">{d.month}</p>
                  <p className="text-lg font-bold text-teal-700">₹{(d.revenue / 1000).toFixed(0)}K</p>
                  {i > 0 && <div className="flex items-center justify-center gap-1 mt-1">
                    <TrendingUp className="h-3 w-3 text-emerald-500" />
                    <span className="text-xs text-emerald-600">+{Math.round(((d.revenue - revenueTrend[i - 1].revenue) / revenueTrend[i - 1].revenue) * 100)}%</span>
                  </div>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Pending Actions</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'Verifications Pending', value: verificationItems.filter(v => v.status === 'pending').length, action: 'Review', tab: 'verification', icon: ShieldCheck, color: 'text-amber-600' },
                { label: 'Courses Awaiting Approval', value: courses.filter(c => c.status === 'pending').length, action: 'Review', tab: 'courses', icon: BookOpen, color: 'text-teal-600' },
                { label: 'Payouts to Process', value: mockPayouts.filter(p => p.status === 'pending').length, action: 'Process', tab: 'finance', icon: CreditCard, color: 'text-emerald-600' },
                { label: 'Reported Courses', value: courses.filter(c => c.reports > 0).length, action: 'Review', tab: 'courses', icon: AlertTriangle, color: 'text-red-600' },
              ].map(a => (
                <div key={a.label} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <a.icon className={`h-5 w-5 ${a.color}`} />
                    <div><p className="text-sm font-medium">{a.label}</p><p className="text-xs text-muted-foreground">{a.value} item{a.value !== 1 ? 's' : ''}</p></div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => useAppStore.getState().setCurrentTab(a.tab)}>{a.action}</Button>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">System Health</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'API Response Time', value: '45ms', ok: true },
                { label: 'Uptime', value: '99.98%', ok: true },
                { label: 'Active Connections', value: '1,240', ok: true },
                { label: 'Error Rate', value: '0.02%', ok: true },
                { label: 'Database Size', value: '2.4 GB', ok: true },
                { label: 'CDN Cache Hit', value: '94.5%', ok: true },
              ].map(h => (
                <div key={h.label} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                  <span className="text-sm">{h.label}</span>
                  <div className="flex items-center gap-2"><span className="text-sm font-medium">{h.value}</span><div className={`h-2 w-2 rounded-full ${h.ok ? 'bg-emerald-500' : 'bg-red-500'}`} /></div>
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
      const user = users.find(u => u.id === screenParams?.userId) || users[0]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => nav('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">User Details</h2>
          </div>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <Avatar className="h-16 w-16"><AvatarFallback className={`${roleColor[user.role]?.split(' ')[0] || 'bg-gray-100'} ${(roleColor[user.role]?.split(' ')[1] || 'text-gray-700')} text-2xl`}>{user.name.charAt(0)}</AvatarFallback></Avatar>
                <div className="flex-1">
                  <p className="text-xl font-bold">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <p className="text-sm text-muted-foreground">{user.phone}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <Badge className={`${roleColor[user.role] || ''} capitalize`}>{user.role}</Badge>
                    <Badge className={`${statusColor[user.status] || ''} capitalize`}>{user.status}</Badge>
                    {user.verified && <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle className="h-3 w-3 mr-1" />Verified</Badge>}
                  </div>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="grid md:grid-cols-2 gap-3 text-sm">
                <div className="flex justify-between p-2 bg-muted/50 rounded"><span className="text-muted-foreground">User ID</span><span className="font-mono text-xs">{user.id}</span></div>
                <div className="flex justify-between p-2 bg-muted/50 rounded"><span className="text-muted-foreground">Joined</span><span>{fmtDate(user.joined)}</span></div>
                <div className="flex justify-between p-2 bg-muted/50 rounded"><span className="text-muted-foreground">Email</span><span>{user.email}</span></div>
                <div className="flex justify-between p-2 bg-muted/50 rounded"><span className="text-muted-foreground">Phone</span><span>{user.phone}</span></div>
              </div>
              <Separator className="my-4" />
              <div className="flex flex-wrap gap-3">
                {user.status === 'active' ? (
                  <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => {
                    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'suspended' } : u))
                    toast({ title: 'User Suspended', description: `${user.name} has been suspended.`, variant: 'destructive' })
                  }}><Ban className="h-4 w-4 mr-2" />Suspend</Button>
                ) : (
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => {
                    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'active' } : u))
                    toast({ title: 'User Activated', description: `${user.name} has been activated.` })
                  }}><UserCheck className="h-4 w-4 mr-2" />Activate</Button>
                )}
                <Button variant="outline" onClick={() => setRoleDialog({ open: true, userId: user.id, newRole: user.role })}><Pencil className="h-4 w-4 mr-2" />Edit Role</Button>
                <Button variant="outline" onClick={() => setNotifyDialog({ open: true, userId: user.id, message: '' })}><Send className="h-4 w-4 mr-2" />Send Notification</Button>
              </div>
            </CardContent>
          </Card>

          <Dialog open={roleDialog.open} onOpenChange={o => setRoleDialog(p => ({ ...p, open: o }))}>
            <DialogContent>
              <DialogHeader><DialogTitle>Change User Role</DialogTitle></DialogHeader>
              <div className="space-y-4 py-2">
                <p className="text-sm text-muted-foreground">Change role for <strong>{user.name}</strong></p>
                <Select value={roleDialog.newRole} onValueChange={v => setRoleDialog(p => ({ ...p, newRole: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem><SelectItem value="teacher">Teacher</SelectItem>
                    <SelectItem value="parent">Parent</SelectItem><SelectItem value="institute">Institute</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setRoleDialog(p => ({ ...p, open: false }))}>Cancel</Button>
                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => {
                  setUsers(prev => prev.map(u => u.id === roleDialog.userId ? { ...u, role: roleDialog.newRole } : u))
                  setRoleDialog(p => ({ ...p, open: false }))
                  toast({ title: 'Role Updated', description: `${user.name}'s role changed to ${roleDialog.newRole}.` })
                }}>Update Role</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={notifyDialog.open} onOpenChange={o => setNotifyDialog(p => ({ ...p, open: o }))}>
            <DialogContent>
              <DialogHeader><DialogTitle>Send Notification</DialogTitle></DialogHeader>
              <div className="space-y-4 py-2">
                <p className="text-sm text-muted-foreground">Send notification to <strong>{user.name}</strong></p>
                <Textarea placeholder="Type your message..." value={notifyDialog.message} onChange={e => setNotifyDialog(p => ({ ...p, message: e.target.value }))} />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setNotifyDialog(p => ({ ...p, open: false }))}>Cancel</Button>
                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => {
                  setNotifyDialog(p => ({ ...p, open: false }))
                  toast({ title: 'Notification Sent', description: `Message sent to ${user.name}.` })
                }}><Send className="h-4 w-4 mr-2" />Send</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )
    }

    const filteredUsers = users.filter(u => {
      const ms = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase())
      const mr = roleFilter === 'all' || u.role === roleFilter
      return ms && mr
    })

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Users</h2>
          <Badge variant="secondary">{users.length} total</Badge>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name or email..." className="pl-8" value={userSearch} onChange={e => setUserSearch(e.target.value)} />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Filter by role" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem><SelectItem value="student">Student</SelectItem>
              <SelectItem value="teacher">Teacher</SelectItem><SelectItem value="parent">Parent</SelectItem>
              <SelectItem value="institute">Institute</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Verified</TableHead><TableHead>Joined</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {filteredUsers.map(u => (
                    <TableRow key={u.id}>
                      <TableCell><div className="flex items-center gap-2"><Avatar className="h-7 w-7"><AvatarFallback className="text-xs">{u.name.charAt(0)}</AvatarFallback></Avatar><span className="font-medium whitespace-nowrap">{u.name}</span></div></TableCell>
                      <TableCell className="text-muted-foreground text-sm">{u.email}</TableCell>
                      <TableCell><Badge className={`${roleColor[u.role] || ''} capitalize text-xs`}>{u.role}</Badge></TableCell>
                      <TableCell><Badge className={`${statusColor[u.status] || ''} capitalize text-xs`}>{u.status}</Badge></TableCell>
                      <TableCell>{u.verified ? <CheckCircle className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-red-400" />}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{fmtDate(u.joined)}</TableCell>
                      <TableCell><Button size="sm" variant="ghost" onClick={() => nav('detail', { userId: u.id })}><Eye className="h-4 w-4" /></Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Tab: Verification ──────────────────────────────────────────────────────
  if (currentTab === 'verification') {
    if (currentScreen === 'review') {
      const item = verificationItems.find(v => v.id === screenParams?.verificationId) || verificationItems[0]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => nav('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Review: {item.name}</h2>
          </div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <Badge className={`${item.type === 'teacher' ? 'bg-teal-100 text-teal-700' : 'bg-purple-100 text-purple-700'} capitalize`}>{item.type}</Badge>
                <span className="text-sm text-muted-foreground">Submitted {fmtDate(item.submittedAt)}</span>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Documents ({item.documents.length}):</p>
                {item.documents.map((doc, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" /><span className="text-sm">{doc}</span></div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => toast({ title: 'Document Preview', description: `Previewing ${doc}...` })}><Eye className="h-4 w-4 mr-1" />View</Button>
                      <Button size="sm" variant="outline" onClick={() => toast({ title: 'Downloaded', description: `${doc} downloaded.` })}><Download className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={() => setVerifDialog({ open: true, type: 'approve', itemId: item.id, reason: '' })}><CheckCircle className="h-4 w-4 mr-2" />Approve</Button>
                <Button variant="outline" className="flex-1 text-red-600 border-red-200 hover:bg-red-50" onClick={() => setVerifDialog({ open: true, type: 'reject', itemId: item.id, reason: '' })}><XCircle className="h-4 w-4 mr-2" />Reject</Button>
              </div>
            </CardContent>
          </Card>

          <Dialog open={verifDialog.open} onOpenChange={o => setVerifDialog(p => ({ ...p, open: o }))}>
            <DialogContent>
              <DialogHeader><DialogTitle>{verifDialog.type === 'approve' ? 'Approve Verification' : 'Reject Verification'}</DialogTitle></DialogHeader>
              <div className="space-y-4 py-2">
                <p className="text-sm text-muted-foreground">{verifDialog.type === 'approve' ? 'Confirm approval of this verification request.' : 'Please provide a reason for rejection.'}</p>
                <Textarea placeholder={verifDialog.type === 'approve' ? 'Optional notes...' : 'Reason for rejection (required)...'} value={verifDialog.reason} onChange={e => setVerifDialog(p => ({ ...p, reason: e.target.value }))} />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setVerifDialog(p => ({ ...p, open: false }))}>Cancel</Button>
                <Button className={verifDialog.type === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'} onClick={() => {
                  if (verifDialog.type === 'reject' && !verifDialog.reason.trim()) {
                    toast({ title: 'Reason Required', description: 'Please provide a reason for rejection.', variant: 'destructive' })
                    return
                  }
                  setVerificationItems(prev => prev.filter(v => v.id !== verifDialog.itemId))
                  setVerifDialog(p => ({ ...p, open: false }))
                  toast({ title: verifDialog.type === 'approve' ? 'Approved' : 'Rejected', description: `Verification ${verifDialog.type === 'approve' ? 'approved' : 'rejected'} successfully.` })
                }}>{verifDialog.type === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )
    }

    const pendingItems = verificationItems.filter(v => v.status === 'pending')
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Verification</h2>
        <Tabs value={verifTab} onValueChange={setVerifTab}>
          <TabsList><TabsTrigger value="pending">Pending ({pendingItems.length})</TabsTrigger><TabsTrigger value="history">History</TabsTrigger></TabsList>
          <TabsContent value="pending" className="mt-4 space-y-3">
            {pendingItems.length === 0 ? (
              <Card><CardContent className="p-8 text-center"><CheckCircle className="h-10 w-10 mx-auto text-emerald-500 mb-3" /><p className="text-muted-foreground">No pending verifications</p></CardContent></Card>
            ) : pendingItems.map(v => (
              <Card key={v.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10"><AvatarFallback className={v.type === 'teacher' ? 'bg-teal-100 text-teal-700' : 'bg-purple-100 text-purple-700'}>{v.name.charAt(0)}</AvatarFallback></Avatar>
                    <div>
                      <p className="font-semibold">{v.name}</p>
                      <p className="text-sm text-muted-foreground">{fmtDate(v.submittedAt)} · {v.documents.length} documents</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50" onClick={() => { setVerificationItems(prev => prev.filter(x => x.id !== v.id)); toast({ title: 'Approved', description: `${v.name} verified.` }) }}><CheckCircle className="h-4 w-4 mr-1" />Approve</Button>
                    <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => setVerifDialog({ open: true, type: 'reject', itemId: v.id, reason: '' })}><XCircle className="h-4 w-4 mr-1" />Reject</Button>
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => nav('review', { verificationId: v.id })}>Review</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
          <TabsContent value="history" className="mt-4 space-y-3">
            {verificationHistory.map(v => (
              <Card key={v.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${v.decision === 'approved' ? 'bg-emerald-100' : 'bg-red-100'}`}>
                      {v.decision === 'approved' ? <CheckCircle className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-red-600" />}
                    </div>
                    <div>
                      <p className="font-medium">{v.name}</p>
                      <p className="text-xs text-muted-foreground">{v.type} · {fmtDate(v.decidedAt)} · by {v.by}{v.reason ? ` · Reason: ${v.reason}` : ''}</p>
                    </div>
                  </div>
                  <Badge className={v.decision === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>{v.decision}</Badge>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>

        <Dialog open={verifDialog.open} onOpenChange={o => setVerifDialog(p => ({ ...p, open: o }))}>
          <DialogContent>
            <DialogHeader><DialogTitle>Reject Verification</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">Please provide a reason for rejection.</p>
              <Textarea placeholder="Reason for rejection (required)..." value={verifDialog.reason} onChange={e => setVerifDialog(p => ({ ...p, reason: e.target.value }))} />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setVerifDialog(p => ({ ...p, open: false }))}>Cancel</Button>
              <Button className="bg-red-600 hover:bg-red-700" onClick={() => {
                if (!verifDialog.reason.trim()) { toast({ title: 'Reason Required', variant: 'destructive' }); return }
                setVerificationItems(prev => prev.filter(v => v.id !== verifDialog.itemId))
                setVerifDialog(p => ({ ...p, open: false }))
                toast({ title: 'Rejected', description: 'Verification rejected.' })
              }}>Confirm Rejection</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // ─── Tab: Courses ───────────────────────────────────────────────────────────
  if (currentTab === 'courses') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Course Management</h2>
          <Badge variant="secondary">{courses.length} courses</Badge>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Published', value: courses.filter(c => c.status === 'published').length, color: 'text-emerald-600' },
            { label: 'Pending', value: courses.filter(c => c.status === 'pending').length, color: 'text-amber-600' },
            { label: 'Rejected', value: courses.filter(c => c.status === 'rejected').length, color: 'text-red-600' },
            { label: 'Featured', value: courses.filter(c => c.featured).length, color: 'text-teal-600' },
          ].map(s => (
            <Card key={s.label}><CardContent className="p-4 text-center"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></CardContent></Card>
          ))}
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Teacher</TableHead><TableHead>Category</TableHead><TableHead>Students</TableHead><TableHead>Rating</TableHead><TableHead>Status</TableHead><TableHead>Featured</TableHead><TableHead>Reports</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {courses.map(c => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium max-w-[200px] truncate">{c.title}</TableCell>
                      <TableCell className="text-sm">{c.teacher}</TableCell>
                      <TableCell><Badge variant="outline" className="text-xs">{c.category}</Badge></TableCell>
                      <TableCell>{c.students}</TableCell>
                      <TableCell>{c.rating > 0 ? <div className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />{c.rating}</div> : '-'}</TableCell>
                      <TableCell><Badge className={`${statusColor[c.status] || ''} capitalize text-xs`}>{c.status}</Badge></TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost" onClick={() => {
                          setCourses(prev => prev.map(x => x.id === c.id ? { ...x, featured: !x.featured } : x))
                          toast({ title: c.featured ? 'Unfeatured' : 'Featured', description: `${c.title} ${c.featured ? 'removed from' : 'added to'} featured.` })
                        }}>
                          <Star className={`h-4 w-4 ${c.featured ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                        </Button>
                      </TableCell>
                      <TableCell>{c.reports > 0 ? <Badge className="bg-red-100 text-red-700">{c.reports}</Badge> : <span className="text-xs text-muted-foreground">0</span>}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {c.status === 'pending' && (
                            <>
                              <Button size="sm" variant="ghost" className="text-emerald-600" onClick={() => setCourseActionDialog({ open: true, type: 'approve', courseId: c.id, reason: '' })}><CheckCircle className="h-4 w-4" /></Button>
                              <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setCourseActionDialog({ open: true, type: 'reject', courseId: c.id, reason: '' })}><XCircle className="h-4 w-4" /></Button>
                            </>
                          )}
                          {c.reports > 0 && <Button size="sm" variant="ghost" className="text-amber-600" onClick={() => toast({ title: 'Reports', description: `${c.reports} reports for "${c.title}"` })}><AlertTriangle className="h-4 w-4" /></Button>}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Course Categories</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {courseCategories.map(cat => {
                const count = courses.filter(c => c.category === cat).length
                return <Badge key={cat} variant="outline" className="text-sm py-1 px-3">{cat} ({count})</Badge>
              })}
            </div>
          </CardContent>
        </Card>

        <Dialog open={courseActionDialog.open} onOpenChange={o => setCourseActionDialog(p => ({ ...p, open: o }))}>
          <DialogContent>
            <DialogHeader><DialogTitle>{courseActionDialog.type === 'approve' ? 'Approve Course' : 'Reject Course'}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">{courseActionDialog.type === 'approve' ? 'Confirm approval of this course.' : 'Please provide a reason for rejection.'}</p>
              {courseActionDialog.type === 'reject' && <Textarea placeholder="Reason for rejection..." value={courseActionDialog.reason} onChange={e => setCourseActionDialog(p => ({ ...p, reason: e.target.value }))} />}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCourseActionDialog(p => ({ ...p, open: false }))}>Cancel</Button>
              <Button className={courseActionDialog.type === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'} onClick={() => {
                if (courseActionDialog.type === 'reject' && !courseActionDialog.reason.trim()) { toast({ title: 'Reason Required', variant: 'destructive' }); return }
                setCourses(prev => prev.map(c => c.id === courseActionDialog.courseId ? { ...c, status: courseActionDialog.type === 'approve' ? 'published' : 'rejected' } : c))
                setCourseActionDialog(p => ({ ...p, open: false }))
                toast({ title: courseActionDialog.type === 'approve' ? 'Course Approved' : 'Course Rejected' })
              }}>Confirm</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // ─── Tab: Integrations ──────────────────────────────────────────────────────
  if (currentTab === 'integrations') {
    const categories = [...new Set(initialIntegrations.filter(i => i.key !== 'google-classroom').map(i => i.category))]
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Integrations</h2>

        {/* Google Classroom - Featured Integration */}
        <Card className="border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/10 dark:to-teal-950/10">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-emerald-600" />
              Google Classroom
              <Badge className="bg-emerald-100 text-emerald-700 border-0 ml-1">Connected</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Sync courses, assignments, and grades bidirectionally with Google Classroom.</p>

            {/* Sync Status */}
            <div className="flex items-center gap-4 p-3 bg-white/60 dark:bg-background/60 rounded-lg border">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-sm font-medium">Sync Active</span>
              </div>
              <span className="text-xs text-muted-foreground">Last synced: {new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </div>

            {/* Google Classroom Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button
                className="bg-emerald-600 hover:bg-emerald-700 h-auto py-3 flex-col gap-1"
                onClick={() => {
                  toast({ title: 'Sync Started', description: 'Syncing courses with Google Classroom...' })
                  setTimeout(() => toast({ title: 'Sync Complete', description: '12 courses synced successfully' }), 2000)
                }}
              >
                <RefreshCw className="h-4 w-4" />
                <span className="text-xs">Sync Now</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-3 flex-col gap-1 hover:bg-emerald-50 hover:border-emerald-200"
                onClick={() => toast({ title: 'Import Started', description: 'Importing 8 classes from Google Classroom...' })}
              >
                <DownloadCloud className="h-4 w-4" />
                <span className="text-xs">Import Classes</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-3 flex-col gap-1 hover:bg-emerald-50 hover:border-emerald-200"
                onClick={() => toast({ title: 'Export Started', description: 'Exporting grades to Google Classroom...' })}
              >
                <UploadCloud className="h-4 w-4" />
                <span className="text-xs">Export Grades</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-3 flex-col gap-1 hover:bg-emerald-50 hover:border-emerald-200"
                onClick={() => toast({ title: 'Settings', description: 'Google Classroom sync settings' })}
              >
                <Sparkles className="h-4 w-4" />
                <span className="text-xs">Configure</span>
              </Button>
            </div>

            {/* Sync Statistics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-2 rounded-lg bg-white/50 dark:bg-background/50">
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">12</p>
                <p className="text-xs text-muted-foreground">Courses Synced</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-white/50 dark:bg-background/50">
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">48</p>
                <p className="text-xs text-muted-foreground">Assignments</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-white/50 dark:bg-background/50">
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">352</p>
                <p className="text-xs text-muted-foreground">Grades Exported</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Other Integrations by Category */}
        {categories.map(cat => (
          <div key={cat}>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
              <Plug className="h-4 w-4" />{cat}
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {initialIntegrations.filter(i => i.category === cat && i.key !== 'google-classroom').map(integ => (
                <Card key={integ.key}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-semibold text-sm">{integ.name}</p>
                        <p className="text-xs text-muted-foreground">{integ.description}</p>
                      </div>
                      <Switch checked={integrationStates[integ.key]} onCheckedChange={v => {
                        setIntegrationStates(p => ({ ...p, [integ.key]: v }))
                        toast({ title: `${integ.name} ${v ? 'Enabled' : 'Disabled'}` })
                      }} />
                    </div>
                    {integrationStates[integ.key] && (
                      <div className="mt-3 pt-3 border-t space-y-2">
                        {integ.fields.map(f => (
                          <div key={f.label} className="space-y-1">
                            <Label className="text-xs">{f.label}</Label>
                            <Input placeholder={f.label} defaultValue={f.value} className="h-8 text-xs" />
                          </div>
                        ))}
                        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 mt-2" onClick={() => toast({ title: 'Saved', description: `${integ.name} configuration saved.` })}>Save Configuration</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  // ─── Tab: SaaS ──────────────────────────────────────────────────────────────
  if (currentTab === 'saas') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">SaaS Management</h2>
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setPlanDialog({ open: true, plan: { id: '', name: '', price: 0, period: 'month', activeSubs: 0, features: [], color: 'border-gray-300' } })}><Plus className="h-4 w-4 mr-1" />Add Plan</Button>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {plans.map(plan => (
            <Card key={plan.id} className={`${plan.color} border-2`}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  {plan.name === 'Pro' && <Badge className="bg-emerald-100 text-emerald-700">Popular</Badge>}
                  {plan.name === 'Enterprise' && <Crown className="h-5 w-5 text-amber-500" />}
                </div>
                <div className="mt-2">
                  <span className="text-3xl font-bold">{plan.price === 0 ? 'Free' : `₹${plan.price.toLocaleString('en-IN')}`}</span>
                  {plan.price > 0 && <span className="text-sm text-muted-foreground">/{plan.period}</span>}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">{plan.activeSubs} active subscribers</p>
                <Separator />
                <div className="space-y-2">
                  {plan.features.map((f: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <Button variant="outline" className="w-full mt-3" onClick={() => setPlanDialog({ open: true, plan })}><Pencil className="h-4 w-4 mr-2" />Edit Plan</Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base"><Percent className="h-4 w-4 inline mr-2" />Commission Settings</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2"><Label>Platform Commission (%)</Label><Input type="number" defaultValue="15" /></div>
              <div className="space-y-2"><Label>Teacher Revenue Share (%)</Label><Input type="number" defaultValue="70" /></div>
              <div className="space-y-2"><Label>Institute Revenue Share (%)</Label><Input type="number" defaultValue="60" /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Commission Settings Saved' })}>Save Commission</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base"><Receipt className="h-4 w-4 inline mr-2" />Tax Settings</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2"><Label>GST Rate (%)</Label><Input type="number" defaultValue="18" /></div>
              <div className="space-y-2"><Label>GST Number</Label><Input placeholder="e.g. 27AABCU9603R1ZM" /></div>
              <div className="flex items-center justify-between"><Label>Tax Inclusive Pricing</Label><Switch defaultChecked /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Tax Settings Saved' })}>Save Tax Settings</Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Tenant Overview</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Institute</TableHead><TableHead>Plan</TableHead><TableHead>Students</TableHead><TableHead>Teachers</TableHead><TableHead>Courses</TableHead><TableHead>Revenue</TableHead></TableRow></TableHeader>
              <TableBody>
                {[
                  { name: 'ABC Academy', plan: 'Pro', students: 180, teachers: 12, courses: 8, revenue: 45000 },
                  { name: 'XYZ School', plan: 'Enterprise', students: 520, teachers: 35, courses: 22, revenue: 125000 },
                  { name: 'Delhi Public School', plan: 'Pro', students: 350, teachers: 22, courses: 15, revenue: 82000 },
                  { name: 'Pune Institute', plan: 'Free', students: 32, teachers: 3, courses: 1, revenue: 5000 },
                ].map(t => (
                  <TableRow key={t.name}>
                    <TableCell className="font-medium">{t.name}</TableCell>
                    <TableCell><Badge className={t.plan === 'Enterprise' ? 'bg-teal-100 text-teal-700' : t.plan === 'Pro' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>{t.plan}</Badge></TableCell>
                    <TableCell>{t.students}</TableCell><TableCell>{t.teachers}</TableCell><TableCell>{t.courses}</TableCell>
                    <TableCell className="text-emerald-600 font-medium">{fmtINR(t.revenue)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog open={planDialog.open} onOpenChange={o => setPlanDialog(p => ({ ...p, open: o }))}>
          <DialogContent>
            <DialogHeader><DialogTitle>{planDialog.plan?.id ? 'Edit Plan' : 'Create Plan'}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2"><Label>Plan Name</Label><Input defaultValue={planDialog.plan?.name || ''} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Price (₹)</Label><Input type="number" defaultValue={planDialog.plan?.price || 0} /></div>
                <div className="space-y-2"><Label>Billing Period</Label>
                  <Select defaultValue={planDialog.plan?.period || 'month'}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="month">Monthly</SelectItem><SelectItem value="year">Yearly</SelectItem></SelectContent></Select>
                </div>
              </div>
              <div className="space-y-2"><Label>Features (one per line)</Label><Textarea rows={5} defaultValue={planDialog.plan?.features?.join('\n') || ''} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setPlanDialog(p => ({ ...p, open: false }))}>Cancel</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setPlanDialog(p => ({ ...p, open: false })); toast({ title: planDialog.plan?.id ? 'Plan Updated' : 'Plan Created' }) }}>{planDialog.plan?.id ? 'Update' : 'Create'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // ─── Tab: Finance ───────────────────────────────────────────────────────────
  if (currentTab === 'finance') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Finance</h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Revenue', value: '₹24.5L', icon: <DollarSign className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Pending Payouts', value: '₹63.5K', icon: <CreditCard className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50' },
            { label: 'Refund Requests', value: '1', icon: <RefreshCw className="h-5 w-5" />, color: 'text-red-600 bg-red-50' },
            { label: 'Commission Earned', value: '₹3.7L', icon: <Percent className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50' },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${s.color}`}>{s.icon}</div>
                <div><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Payout Management</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Institute</TableHead><TableHead>Amount</TableHead><TableHead>Requested</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {mockPayouts.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.institute}</TableCell>
                    <TableCell className="font-medium">{fmtINR(p.amount)}</TableCell>
                    <TableCell className="text-sm">{fmtDate(p.requestedAt)}</TableCell>
                    <TableCell><Badge className={`${statusColor[p.status] || ''} capitalize text-xs`}>{p.status}</Badge></TableCell>
                    <TableCell>
                      {p.status === 'pending' && <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Payout Processing', description: `${fmtINR(p.amount)} payout initiated for ${p.institute}.` })}>Process</Button>}
                      {p.status === 'processing' && <Button size="sm" variant="outline" onClick={() => toast({ title: 'Payout Completed', description: `Payout to ${p.institute} completed.` })}>Complete</Button>}
                      {p.status === 'completed' && <span className="text-xs text-muted-foreground">Done</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Transaction History</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>User/Institute</TableHead><TableHead>Type</TableHead><TableHead>Amount</TableHead><TableHead>Method</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
                <TableBody>
                  {mockTransactions.map(t => (
                    <TableRow key={t.id}>
                      <TableCell className="font-medium">{t.user}</TableCell>
                      <TableCell className="text-sm">{t.type}</TableCell>
                      <TableCell className={t.amount < 0 ? 'text-red-600 font-medium' : 'text-emerald-600 font-medium'}>{t.amount < 0 ? '-' : ''}{fmtINR(t.amount)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{t.method}</TableCell>
                      <TableCell><Badge className={`${statusColor[t.status] || ''} capitalize text-xs`}>{t.status}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{fmtDate(t.date)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Commission Settings</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Platform Commission (%)</Label><Input type="number" defaultValue="15" /></div>
              <div className="space-y-2"><Label>Teacher Share (%)</Label><Input type="number" defaultValue="70" /></div>
              <div className="space-y-2"><Label>Institute Share (%)</Label><Input type="number" defaultValue="60" /></div>
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Commission Settings Saved' })}><Save className="h-4 w-4 mr-2" />Save Commission</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Tab: Reports ───────────────────────────────────────────────────────────
  if (currentTab === 'reports') {
    const coursePopularity = [
      { name: 'Mathematics', enrolled: 340 }, { name: 'Computer Science', enrolled: 445 },
      { name: 'Physics', enrolled: 215 }, { name: 'Chemistry', enrolled: 280 },
      { name: 'English', enrolled: 128 }, { name: 'Biology', enrolled: 195 },
    ]
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Reports & Analytics</h2>
          <Button variant="outline" onClick={() => toast({ title: 'Report Exported', description: 'CSV file downloaded.' })}><Download className="h-4 w-4 mr-2" />Export Report</Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'User Growth', value: '+8.2%', icon: <TrendingUp className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Monthly Revenue', value: '₹4.2L', icon: <DollarSign className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50' },
            { label: 'Avg Rating', value: '4.6', icon: <Award className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50' },
            { label: 'Completion Rate', value: '72%', icon: <BarChart3 className="h-5 w-5" />, color: 'text-purple-600 bg-purple-50' },
          ].map(s => (
            <Card key={s.label}><CardContent className="p-4 flex items-center gap-3"><div className={`h-10 w-10 rounded-lg flex items-center justify-center ${s.color}`}>{s.icon}</div><div><p className="text-xl font-bold">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div></CardContent></Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Course Popularity</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {coursePopularity.map(c => {
                const maxE = Math.max(...coursePopularity.map(e => e.enrolled))
                return (
                  <div key={c.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm"><span className="font-medium">{c.name}</span><span className="text-muted-foreground">{c.enrolled} enrolled</span></div>
                    <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${Math.round((c.enrolled / maxE) * 100)}%` }} /></div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Teacher Performance</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { name: 'Dr. Meera Joshi', rating: 4.8, students: 45, courses: 3 },
                { name: 'Prof. Suresh Rao', rating: 4.5, students: 38, courses: 2 },
                { name: 'Mrs. Kavita Nair', rating: 4.7, students: 42, courses: 2 },
                { name: 'Dr. Rajeev Singh', rating: 4.3, students: 35, courses: 1 },
              ].map(t => (
                <div key={t.name} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div><p className="text-sm font-medium">{t.name}</p><p className="text-xs text-muted-foreground">{t.students} students · {t.courses} courses</p></div>
                  <div className="flex items-center gap-1"><Star className="h-4 w-4 text-amber-500 fill-amber-400" /><span className="font-medium">{t.rating}</span></div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Generate Reports</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { title: 'User Growth Report', desc: 'Monthly user registration trends', icon: <Users className="h-5 w-5 text-emerald-600" /> },
                { title: 'Revenue Report', desc: 'Revenue breakdown by source', icon: <DollarSign className="h-5 w-5 text-amber-600" /> },
                { title: 'Course Popularity', desc: 'Enrollment and completion stats', icon: <BookOpen className="h-5 w-5 text-teal-600" /> },
                { title: 'Engagement Report', desc: 'User activity and session data', icon: <Activity className="h-5 w-5 text-purple-600" /> },
                { title: 'Financial Summary', desc: 'P&L, commissions, payouts', icon: <Receipt className="h-5 w-5 text-red-600" /> },
                { title: 'Teacher Analytics', desc: 'Performance and rating metrics', icon: <GraduationCap className="h-5 w-5 text-blue-600" /> },
              ].map(r => (
                <div key={r.title} className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer" onClick={() => toast({ title: 'Report Generated', description: `${r.title} is being prepared for download.` })}>
                  <div className="flex items-center gap-3 mb-2">{r.icon}<p className="font-medium text-sm">{r.title}</p></div>
                  <p className="text-xs text-muted-foreground">{r.desc}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Scheduled Reports</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { name: 'Weekly User Summary', frequency: 'Every Monday', format: 'CSV', enabled: true },
              { name: 'Monthly Revenue Report', frequency: '1st of each month', format: 'PDF', enabled: true },
              { name: 'Daily Engagement Stats', frequency: 'Every day at 9 AM', format: 'CSV', enabled: false },
            ].map(sr => (
              <div key={sr.name} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div><p className="text-sm font-medium">{sr.name}</p><p className="text-xs text-muted-foreground">{sr.frequency} · {sr.format}</p></div>
                <Switch defaultChecked={sr.enabled} onCheckedChange={() => toast({ title: `Report ${sr.enabled ? 'Disabled' : 'Enabled'}` })} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Tab: Settings ──────────────────────────────────────────────────────────
  if (currentTab === 'settings') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Platform Settings</h2>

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
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Settings Saved', description: 'Platform settings updated.' })}>Save Settings</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base"><Wrench className="h-4 w-4 inline mr-2" />Maintenance Mode</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-medium">Enable Maintenance Mode</p><p className="text-xs text-muted-foreground">Temporarily disable access for all users except admins</p></div>
              <Switch checked={maintenanceMode} onCheckedChange={v => { setMaintenanceMode(v); toast({ title: v ? 'Maintenance Mode Enabled' : 'Maintenance Mode Disabled', variant: v ? 'destructive' : 'default' }) }} />
            </div>
            {maintenanceMode && (
              <Alert className="mt-3 border-amber-200 bg-amber-50"><AlertTriangle className="h-4 w-4 text-amber-600" /><AlertDescription className="text-amber-800">Maintenance mode is active. Only admins can access the platform.</AlertDescription></Alert>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base"><ToggleLeft className="h-4 w-4 inline mr-2" />Feature Flags</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {featureFlags.map(flag => {
              const Icon = flag.icon
              return (
                <div key={flag.key} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${flag.enabled ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-400'}`}><Icon className="h-4 w-4" /></div>
                    <div><p className="text-sm font-medium">{flag.name}</p><p className="text-xs text-muted-foreground">{flag.description}</p></div>
                  </div>
                  <Switch checked={flag.enabled} onCheckedChange={v => {
                    setFeatureFlags(prev => prev.map(f => f.key === flag.key ? { ...f, enabled: v } : f))
                    toast({ title: `${flag.name} ${v ? 'Enabled' : 'Disabled'}` })
                  }} />
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base"><Mail className="h-4 w-4 inline mr-2" />Email Templates</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {['Welcome Email', 'Verification Approved', 'Fee Payment Confirmation', 'Fee Reminder', 'Password Reset', 'Course Enrollment'].map(t => (
              <div key={t} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" /><span className="text-sm font-medium">{t}</span></div>
                <Button size="sm" variant="outline" onClick={() => toast({ title: `Editing: ${t}`, description: 'Template editor would open here.' })}><Pencil className="h-4 w-4 mr-1" />Edit</Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base"><FileText className="h-4 w-4 inline mr-2" />Audit Log</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {auditLogs.map(log => (
              <div key={log.id} className="flex items-center justify-between p-2 bg-muted/50 rounded text-sm">
                <div className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" /><span className="truncate">{log.action}</span></div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground flex-shrink-0"><span>by {log.by}</span><span>{log.time}</span></div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base"><Server className="h-4 w-4 inline mr-2" />System Health</CardTitle></CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { label: 'Server Status', value: 'Running', ok: true },
                { label: 'Database', value: 'Connected', ok: true },
                { label: 'Cache', value: 'Active', ok: true },
                { label: 'Queue Workers', value: '3/3 Active', ok: true },
                { label: 'Storage Used', value: '42%', ok: true },
                { label: 'SSL Certificate', value: 'Valid (expires Dec 2026)', ok: true },
              ].map(h => (
                <div key={h.label} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span className="text-sm">{h.label}</span>
                  <div className="flex items-center gap-2"><span className="text-sm font-medium">{h.value}</span><div className={`h-2 w-2 rounded-full ${h.ok ? 'bg-emerald-500' : 'bg-red-500'}`} /></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Fallback
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-center"><Shield className="h-12 w-12 mx-auto text-muted-foreground mb-3" /><p className="text-muted-foreground">Select a tab to get started</p></div>
    </div>
  )
}
