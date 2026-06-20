import { create } from 'zustand'

export type AppView = 'landing' | 'login' | 'register' | 'otp' | 'forgot-password' | 'reset-password' | 'terms' | 'privacy' | 'refund-policy' | 'community-guidelines' | 'about' | 'student' | 'teacher' | 'parent' | 'institute' | 'admin' | 'error' | 'maintenance' | 'phone-verification'

export interface User {
  id: string
  email: string
  phone?: string
  name: string
  firstName?: string
  lastName?: string
  avatar?: string
  role: string
  isActive: boolean
  isVerified: boolean
  country: string
  currency: string
  onboardingCompleted?: boolean
  gender?: string
  languagePreference?: string
  educationLevel?: string
  interests?: string
  profileCompletion?: number
  instituteId?: string
  studentProfile?: any
  teacherProfile?: any
  parentProfile?: any
  instituteProfile?: any
}

export interface Course {
  id: string
  title: string
  description?: string
  thumbnail?: string
  category?: string
  level: string
  language: string
  price: number
  currency: string
  isFree: boolean
  isPublished: boolean
  isFeatured: boolean
  teacherId: string
  instituteId?: string
  totalLessons: number
  totalDuration: number
  totalEnrolled: number
  rating: number
  totalReviews: number
  whatYouLearn?: string
  requirements?: string
  createdAt: string
  updatedAt: string
  teacher?: any
  subjects?: any[]
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: string
  category: string
  isRead: boolean
  link?: string
  createdAt: string
}

interface AppState {
  // Auth
  currentUser: User | null
  isAuthenticated: boolean
  
  // Navigation - Granular for 270 screens
  currentView: AppView
  currentTab: string
  currentScreen: string // Sub-screen within a tab (e.g., 'lesson-player', 'assessment-attempt')
  screenParams: Record<string, any> // Parameters for current screen (e.g., { courseId: 'xxx' })
  
  // Data
  courses: Course[]
  notifications: Notification[]
  
  // UI
  sidebarOpen: boolean
  isLoading: boolean
  showOnboarding: boolean
  errorType: string // 'no-internet', 'server-error', 'maintenance', 'session-expired', 'blocked', 'suspended', 'under-review'
  
  // Actions
  setUser: (user: User | null) => void
  setCurrentView: (view: AppView) => void
  setCurrentTab: (tab: string) => void
  setCurrentScreen: (screen: string, params?: Record<string, any>) => void
  setCourses: (courses: Course[]) => void
  setNotifications: (notifications: Notification[]) => void
  setSidebarOpen: (open: boolean) => void
  setIsLoading: (loading: boolean) => void
  setShowOnboarding: (show: boolean) => void
  setErrorType: (type: string) => void
  login: (email: string, password: string) => Promise<boolean>
  register: (data: any) => Promise<boolean>
  logout: () => void
  navigate: (view: AppView, tab?: string, screen?: string, params?: Record<string, any>) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  isAuthenticated: false,
  currentView: 'landing',
  currentTab: 'dashboard',
  currentScreen: '',
  screenParams: {},
  courses: [],
  notifications: [],
  sidebarOpen: false,
  isLoading: false,
  showOnboarding: false,
  errorType: '',

  setUser: (user) => set({ currentUser: user, isAuthenticated: !!user }),
  setCurrentView: (view) => set({ currentView: view, currentTab: 'dashboard', currentScreen: '', screenParams: {} }),
  setCurrentTab: (tab) => set({ currentTab: tab, currentScreen: '', screenParams: {} }),
  setCurrentScreen: (screen, params = {}) => set({ currentScreen: screen, screenParams: params }),
  setCourses: (courses) => set({ courses }),
  setNotifications: (notifications) => set({ notifications }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setShowOnboarding: (show) => set({ showOnboarding: show }),
  setErrorType: (type) => set({ errorType: type }),

  navigate: (view, tab, screen, params) => set({
    currentView: view,
    currentTab: tab || 'dashboard',
    currentScreen: screen || '',
    screenParams: params || {},
  }),

  login: async (email, password) => {
    set({ isLoading: true })
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (data.user) {
        const user = data.user as User
        set({ 
          currentUser: user, 
          isAuthenticated: true,
          currentView: user.role as AppView,
          currentTab: 'dashboard',
          currentScreen: '',
          isLoading: false,
          showOnboarding: !user.onboardingCompleted,
        })
        return true
      }
      set({ isLoading: false })
      return false
    } catch {
      set({ isLoading: false })
      return false
    }
  },

  register: async (data) => {
    set({ isLoading: true })
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      const result = await res.json()
      if (result.user) {
        const user = result.user as User
        set({ 
          currentUser: user, 
          isAuthenticated: true,
          currentView: user.role as AppView,
          currentTab: 'dashboard',
          currentScreen: '',
          isLoading: false,
          showOnboarding: !user.onboardingCompleted,
        })
        return true
      }
      set({ isLoading: false })
      return false
    } catch {
      set({ isLoading: false })
      return false
    }
  },

  logout: () => set({ 
    currentUser: null, 
    isAuthenticated: false, 
    currentView: 'landing',
    currentTab: 'dashboard',
    currentScreen: '',
    screenParams: {},
    sidebarOpen: false,
    showOnboarding: false,
  }),
}))
