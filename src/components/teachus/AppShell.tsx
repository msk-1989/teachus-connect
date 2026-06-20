'use client'

import { useAppStore } from '@/store/useAppStore'
import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import {
  GraduationCap,
  Search,
  Bell,
  BellRing,
  Menu,
  LogOut,
  Settings,
  User,
  LayoutDashboard,
  BookOpen,
  Video,
  FileText,
  MessageSquare,
  Users,
  Wallet,
  TrendingUp,
  Calendar,
  CreditCard,
  BarChart3,
  Puzzle,
  ChevronRight,
  Shield,
  Award,
  Star,
  Layers,
  ClipboardList,
  Heart,
  Crown,
  DollarSign,
  Check,
  CheckCheck,
  X,
  Volume2,
  VolumeX,
  Clock,
  AlertCircle,
  Send,
  Megaphone,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface NavItem {
  id: string
  label: string
  icon: React.ReactNode
}

const navConfig: Record<string, NavItem[]> = {
  student: [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'browse-courses', label: 'Browse Courses', icon: <Search className="h-4 w-4" /> },
    { id: 'my-courses', label: 'My Courses', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'live-classes', label: 'Live Classes', icon: <Video className="h-4 w-4" /> },
    { id: 'assessments', label: 'Assessments', icon: <FileText className="h-4 w-4" /> },
    { id: 'certificates', label: 'Certificates', icon: <Award className="h-4 w-4" /> },
    { id: 'wallet', label: 'Wallet', icon: <Wallet className="h-4 w-4" /> },
    { id: 'reviews', label: 'Reviews', icon: <Star className="h-4 w-4" /> },
    { id: 'safety', label: 'Safety', icon: <Shield className="h-4 w-4" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
  ],
  teacher: [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'courses', label: 'Courses', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'curriculum', label: 'Curriculum', icon: <Layers className="h-4 w-4" /> },
    { id: 'live-classes', label: 'Live Classes', icon: <Video className="h-4 w-4" /> },
    { id: 'assessments', label: 'Assessments', icon: <ClipboardList className="h-4 w-4" /> },
    { id: 'students', label: 'Students', icon: <Users className="h-4 w-4" /> },
    { id: 'wallet', label: 'Wallet', icon: <Wallet className="h-4 w-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
  ],
  parent: [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'progress', label: 'Progress', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'attendance', label: 'Attendance', icon: <Calendar className="h-4 w-4" /> },
    { id: 'fees', label: 'Fees', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'safety', label: 'Safety', icon: <Heart className="h-4 w-4" /> },
    { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
  ],
  institute: [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'students', label: 'Students', icon: <GraduationCap className="h-4 w-4" /> },
    { id: 'teachers', label: 'Teachers', icon: <Users className="h-4 w-4" /> },
    { id: 'academic', label: 'Academic', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'fees', label: 'Fees', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'verification', label: 'Verification', icon: <Shield className="h-4 w-4" /> },
    { id: 'subscription', label: 'Subscription', icon: <Crown className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ],
  admin: [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'users', label: 'Users', icon: <Users className="h-4 w-4" /> },
    { id: 'verification', label: 'Verification', icon: <Shield className="h-4 w-4" /> },
    { id: 'courses', label: 'Courses', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'integrations', label: 'Integrations', icon: <Puzzle className="h-4 w-4" /> },
    { id: 'saas', label: 'SaaS', icon: <Crown className="h-4 w-4" /> },
    { id: 'finance', label: 'Finance', icon: <DollarSign className="h-4 w-4" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ],
}

const roleColors: Record<string, string> = {
  student: 'bg-emerald-100 text-emerald-700',
  teacher: 'bg-amber-100 text-amber-700',
  parent: 'bg-purple-100 text-purple-700',
  institute: 'bg-cyan-100 text-cyan-700',
  admin: 'bg-rose-100 text-rose-700',
}

const portalNames: Record<string, string> = {
  student: 'Student Portal',
  teacher: 'Teacher Portal',
  parent: 'Parent Portal',
  institute: 'Institute Portal',
  admin: 'Admin Portal',
}

// ── Mock Notifications ──────────────────────────────────────────────────────────
interface MockNotification {
  id: string
  type: 'academic' | 'payment' | 'system' | 'social' | 'reminder'
  title: string
  message: string
  isRead: boolean
  createdAt: Date
}

const mockNotifications: MockNotification[] = [
  { id: 'n1', type: 'academic', title: 'New Assignment', message: 'Dr. Vikram Singh posted a new assignment in Mathematics', isRead: false, createdAt: new Date(Date.now() - 300000) },
  { id: 'n2', type: 'payment', title: 'Payment Received', message: '₹2,499 received for CBSE Math Course enrollment', isRead: false, createdAt: new Date(Date.now() - 1800000) },
  { id: 'n3', type: 'social', title: 'New Message', message: 'Prof. Ananya Sharma sent you a message', isRead: true, createdAt: new Date(Date.now() - 7200000) },
  { id: 'n4', type: 'reminder', title: 'Live Class in 30 min', message: 'NEET Biology class starts at 4:00 PM', isRead: false, createdAt: new Date(Date.now() - 3600000) },
  { id: 'n5', type: 'system', title: 'Certificate Ready', message: 'Your Python Programming certificate is ready to download', isRead: true, createdAt: new Date(Date.now() - 86400000) },
  { id: 'n6', type: 'academic', title: 'Assessment Result', message: 'You scored 92% in Python Fundamentals Quiz', isRead: false, createdAt: new Date(Date.now() - 5400000) },
  { id: 'n7', type: 'payment', title: 'Fee Reminder', message: 'Term 2 fee of ₹12,000 is due by March 25', isRead: false, createdAt: new Date(Date.now() - 14400000) },
  { id: 'n8', type: 'social', title: 'New Follower', message: 'Rahul Mehra started following you', isRead: true, createdAt: new Date(Date.now() - 172800000) },
]

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function getNotificationIcon(type: string) {
  switch (type) {
    case 'academic': return <BookOpen className="h-4 w-4" />
    case 'payment': return <CreditCard className="h-4 w-4" />
    case 'social': return <Users className="h-4 w-4" />
    case 'reminder': return <Clock className="h-4 w-4" />
    case 'system': return <AlertCircle className="h-4 w-4" />
    default: return <Bell className="h-4 w-4" />
  }
}

const notificationTypeColors: Record<string, string> = {
  academic: 'bg-emerald-100 text-emerald-600',
  payment: 'bg-amber-100 text-amber-600',
  social: 'bg-purple-100 text-purple-600',
  reminder: 'bg-cyan-100 text-cyan-600',
  system: 'bg-gray-100 text-gray-600',
}

// ── Browser Notification Popup ──────────────────────────────────────────────────
function BrowserNotificationPopup({ notification, onDismiss }: { notification: MockNotification; onDismiss: () => void }) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const showTimer = setTimeout(() => setIsVisible(true), 50)
    const dismissTimer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onDismiss, 300)
    }, 5000)
    return () => { clearTimeout(showTimer); clearTimeout(dismissTimer) }
  }, [onDismiss])

  return (
    <div
      className={`fixed top-16 right-4 z-[100] w-80 bg-white rounded-lg shadow-xl border transition-all duration-300 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
      }`}
    >
      <div className="flex items-start gap-3 p-3">
        <div className={`mt-0.5 p-2 rounded-full ${notificationTypeColors[notification.type] || 'bg-gray-100 text-gray-600'}`}>
          {getNotificationIcon(notification.type)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{notification.title}</p>
          <p className="text-xs text-muted-foreground line-clamp-2">{notification.message}</p>
          <Button variant="link" size="sm" className="h-auto p-0 mt-1 text-emerald-600 text-xs">
            View Details
          </Button>
        </div>
        <button onClick={() => { setIsVisible(false); setTimeout(onDismiss, 300) }} className="text-muted-foreground hover:text-foreground">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

// ── Notification Panel ──────────────────────────────────────────────────────────
function NotificationPanel() {
  const [notifications, setNotifications] = useState<MockNotification[]>(mockNotifications)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [fcmDialogOpen, setFcmDialogOpen] = useState(false)
  const [fcmRegistered, setFcmRegistered] = useState(false)
  const [fcmRegistering, setFcmRegistering] = useState(false)
  const [browserPopup, setBrowserPopup] = useState<MockNotification | null>(null)
  const { toast } = useToast()

  const unreadCount = notifications.filter(n => !n.isRead).length

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
  }, [])

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
    toast({ title: 'All notifications marked as read' })
  }, [toast])

  const registerFCM = useCallback(async () => {
    setFcmRegistering(true)
    // Simulate generating an FCM token
    const mockToken = `fcm_${Math.random().toString(36).substring(2, 15)}_${Date.now().toString(36)}`
    try {
      const res = await fetch('/api/notifications/register-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'current', token: mockToken, platform: 'web' }),
      })
      if (res.ok) {
        localStorage.setItem('fcm_token', mockToken)
        setFcmRegistered(true)
        setFcmDialogOpen(false)
        toast({ title: 'Push notifications enabled!', description: 'You will now receive real-time notifications.' })
        // Simulate a test push notification after 2 seconds
        setTimeout(() => {
          const testNotif: MockNotification = {
            id: 'test_push',
            type: 'system',
            title: 'Push Enabled!',
            message: 'You will now receive push notifications for important updates.',
            isRead: false,
            createdAt: new Date(),
          }
          setNotifications(prev => [testNotif, ...prev])
          setBrowserPopup(testNotif)
        }, 2000)
      }
    } catch {
      toast({ title: 'Failed to register', description: 'Please try again later.', variant: 'destructive' })
    } finally {
      setFcmRegistering(false)
    }
  }, [toast])

  // Check if FCM was previously registered
  useEffect(() => {
    const token = localStorage.getItem('fcm_token')
    if (token) setFcmRegistered(true)
  }, [])

  // Simulate a new incoming notification after 15 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      const incomingNotif: MockNotification = {
        id: 'n_incoming',
        type: 'reminder',
        title: 'Assignment Due Tomorrow',
        message: 'Physics Lab Report is due tomorrow at 11:59 PM',
        isRead: false,
        createdAt: new Date(),
      }
      setNotifications(prev => [incomingNotif, ...prev])
      if (soundEnabled) setBrowserPopup(incomingNotif)
    }, 15000)
    return () => clearTimeout(timer)
  }, [soundEnabled])

  const dismissBrowserPopup = useCallback(() => {
    setBrowserPopup(null)
  }, [])

  return (
    <>
      {/* Browser Notification Popup */}
      {browserPopup && (
        <BrowserNotificationPopup notification={browserPopup} onDismiss={dismissBrowserPopup} />
      )}

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="relative">
            {unreadCount > 0 ? (
              <BellRing className="h-5 w-5 text-emerald-600" />
            ) : (
              <Bell className="h-5 w-5" />
            )}
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-0.5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 sm:w-96 p-0" sideOffset={8}>
          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm">Notifications</h3>
              {unreadCount > 0 && (
                <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 text-xs h-5">
                  {unreadCount} new
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              {/* Sound toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setSoundEnabled(!soundEnabled)}
                title={soundEnabled ? 'Mute notifications' : 'Unmute notifications'}
              >
                {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />}
              </Button>
              {/* Mark all read */}
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={markAllAsRead}
                  title="Mark all as read"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>

          {/* Notification List */}
          <ScrollArea className="max-h-96">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <Bell className="h-8 w-8 mb-2 opacity-40" />
                <p className="text-sm">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`flex items-start gap-3 p-3 hover:bg-muted/50 cursor-pointer transition-colors ${
                      !notif.isRead ? 'bg-emerald-50/50' : ''
                    }`}
                    onClick={() => markAsRead(notif.id)}
                  >
                    {/* Icon */}
                    <div className={`mt-0.5 p-2 rounded-full shrink-0 ${notificationTypeColors[notif.type] || 'bg-gray-100 text-gray-600'}`}>
                      {getNotificationIcon(notif.type)}
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm leading-tight ${!notif.isRead ? 'font-semibold' : 'font-medium'}`}>
                          {notif.title}
                        </p>
                        {!notif.isRead && (
                          <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {notif.message}
                      </p>
                      <p className="text-[11px] text-muted-foreground/70 mt-1">
                        {timeAgo(notif.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Footer with Push Notification Button */}
          <div className="border-t p-3">
            {fcmRegistered ? (
              <div className="flex items-center gap-2 text-xs text-emerald-600">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Push notifications active</span>
              </div>
            ) : (
              <Dialog open={fcmDialogOpen} onOpenChange={setFcmDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="w-full text-emerald-600 border-emerald-200 hover:bg-emerald-50">
                    <Send className="h-3.5 w-3.5 mr-1.5" />
                    Enable Push Notifications
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <BellRing className="h-5 w-5 text-emerald-600" />
                      Enable Push Notifications
                    </DialogTitle>
                    <DialogDescription>
                      Stay updated with real-time notifications. Here&apos;s what you&apos;ll receive:
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 py-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-emerald-100 text-emerald-600"><BookOpen className="h-4 w-4" /></div>
                      <div><p className="text-sm font-medium">Academic Updates</p><p className="text-xs text-muted-foreground">New assignments, grades, and assessment results</p></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-amber-100 text-amber-600"><CreditCard className="h-4 w-4" /></div>
                      <div><p className="text-sm font-medium">Payment Alerts</p><p className="text-xs text-muted-foreground">Fee reminders and payment confirmations</p></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-cyan-100 text-cyan-600"><Clock className="h-4 w-4" /></div>
                      <div><p className="text-sm font-medium">Class Reminders</p><p className="text-xs text-muted-foreground">Live class starting and schedule changes</p></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-purple-100 text-purple-600"><Users className="h-4 w-4" /></div>
                      <div><p className="text-sm font-medium">Social</p><p className="text-xs text-muted-foreground">Messages, follows, and mentions</p></div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-gray-100 text-gray-600"><AlertCircle className="h-4 w-4" /></div>
                      <div><p className="text-sm font-medium">System</p><p className="text-xs text-muted-foreground">Maintenance, updates, and security alerts</p></div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setFcmDialogOpen(false)}>Cancel</Button>
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700"
                      onClick={registerFCM}
                      disabled={fcmRegistering}
                    >
                      {fcmRegistering ? 'Registering...' : 'Enable Notifications'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </>
  )
}

interface SidebarContentProps {
  role: string
  navItems: NavItem[]
  currentTab: string
  userName: string
  userAvatar?: string
  onTabChange: (tab: string) => void
}

function SidebarContent({ role, navItems, currentTab, userName, userAvatar, onTabChange }: SidebarContentProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo & Portal Name */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-sm leading-tight">TeachUs Connect</h2>
            <p className="text-xs text-muted-foreground">{portalNames[role]}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                currentTab === item.id
                  ? 'bg-emerald-50 text-emerald-700 shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {item.icon}
              {item.label}
              {currentTab === item.id && (
                <ChevronRight className="h-4 w-4 ml-auto" />
              )}
            </button>
          ))}
        </nav>
      </ScrollArea>

      {/* User info at bottom */}
      <div className="p-4 border-t border-border/50">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarImage src={userAvatar} />
            <AvatarFallback className="bg-emerald-100 text-emerald-700 text-sm font-semibold">
              {userName?.charAt(0)?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{userName}</p>
            <Badge variant="secondary" className={`text-xs ${roleColors[role]}`}>
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { currentUser, currentTab, setCurrentTab, notifications, logout } = useAppStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (!currentUser) return null

  const role = currentUser.role
  const verificationStatus = currentUser?.teacherProfile?.verificationStatus || 'pending'
  const isTeacherVerified = role === 'teacher' ? verificationStatus === 'verified' : true

  // For unverified teachers, show onboarding tab instead of full navigation
  let navItems = navConfig[role] || []
  if (role === 'teacher' && !isTeacherVerified) {
    navItems = [
      { id: 'onboarding', label: 'Onboarding', icon: <Shield className="h-4 w-4" /> },
      { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
      { id: 'profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
    ]
  }
  const unreadCount = notifications.filter(n => !n.isRead).length

  const handleTabChange = (tab: string) => {
    setCurrentTab(tab)
    setMobileOpen(false)
  }

  const sidebarProps = {
    role,
    navItems,
    currentTab,
    userName: currentUser.name,
    userAvatar: currentUser.avatar,
    onTabChange: handleTabChange,
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-border/50">
        <div className="flex items-center justify-between h-14 px-4">
          {/* Left: Mobile menu + Search */}
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <SidebarContent {...sidebarProps} />
              </SheetContent>
            </Sheet>

            {/* Desktop logo */}
            <div className="hidden md:flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-sm">TeachUs Connect</span>
              <Badge variant="secondary" className={`text-xs ${roleColors[role]}`}>
                {portalNames[role]}
              </Badge>
            </div>

            <Separator orientation="vertical" className="hidden md:block h-6 mx-2" />

            {/* Search */}
            <div className="relative hidden sm:block">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses, students..."
                className="pl-8 w-64 h-9 bg-muted/50"
              />
            </div>
          </div>

          {/* Right: Notifications + User */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <NotificationPanel />

            {/* User dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={currentUser.avatar} />
                    <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-semibold">
                      {currentUser.name?.charAt(0)?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium leading-tight">{currentUser.name}</p>
                    <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex items-center gap-2">
                    <span>{currentUser.name}</span>
                    <Badge variant="secondary" className={`text-xs ${roleColors[role]}`}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setCurrentTab('profile')}>
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setCurrentTab('settings')}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-red-600 focus:text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main layout: Sidebar + Content */}
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex md:w-64 lg:w-64 flex-col bg-white border-r border-border/50 min-h-0">
          <SidebarContent {...sidebarProps} />
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
