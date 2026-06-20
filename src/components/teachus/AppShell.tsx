'use client'

import { useAppStore } from '@/store/useAppStore'
import { useState } from 'react'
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
  GraduationCap,
  Search,
  Bell,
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
} from 'lucide-react'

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
      <div className="p-4 border-b">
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
      <div className="p-4 border-t">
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
      <header className="sticky top-0 z-50 bg-white border-b shadow-sm">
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
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>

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
        <aside className="hidden md:flex md:w-64 lg:w-64 flex-col bg-white border-r min-h-0">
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
