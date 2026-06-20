'use client'

import { useAppStore } from '@/store/useAppStore'
import { useEffect, Suspense, lazy } from 'react'
import { LandingPage } from '@/components/teachus/LandingPage'
import { AuthForm } from '@/components/teachus/AuthForm'
import { AppShell } from '@/components/teachus/AppShell'
import { AIChatWidget } from '@/components/teachus/AIChatWidget'
import { CommonScreens } from '@/components/teachus/CommonScreens'
import { Toaster } from '@/components/ui/toaster'

// Lazy load heavy portal components to reduce initial bundle size
const StudentPortal = lazy(() => import('@/components/teachus/StudentPortal').then(m => ({ default: m.StudentPortal })))
const TeacherPortal = lazy(() => import('@/components/teachus/TeacherPortal').then(m => ({ default: m.TeacherPortal })))
const ParentPortal = lazy(() => import('@/components/teachus/ParentPortal').then(m => ({ default: m.ParentPortal })))
const InstitutePortal = lazy(() => import('@/components/teachus/InstitutePortal').then(m => ({ default: m.InstitutePortal })))
const AdminPortal = lazy(() => import('@/components/teachus/AdminPortal').then(m => ({ default: m.AdminPortal })))
const OnboardingWizard = lazy(() => import('@/components/teachus/OnboardingWizard').then(m => ({ default: m.OnboardingWizard })))

const commonViews = ['otp', 'phone-verification', 'forgot-password', 'reset-password', 'terms', 'privacy', 'refund-policy', 'community-guidelines', 'about', 'error']

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    </div>
  )
}

export default function TeachUsConnect() {
  const { currentView, isAuthenticated, currentUser, showOnboarding } = useAppStore()

  // Load notifications when authenticated
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      fetch(`/api/notifications?userId=${currentUser.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.notifications) {
            useAppStore.getState().setNotifications(data.notifications)
          }
        })
        .catch(() => {})
    }
  }, [isAuthenticated, currentUser?.id])

  const isCommonView = commonViews.includes(currentView)
  const isPortalView = ['student', 'teacher', 'parent', 'institute', 'admin'].includes(currentView)

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {currentView === 'landing' && <LandingPage />}
      {(currentView === 'login' || currentView === 'register') && <AuthForm />}
      {isCommonView && <CommonScreens />}
      {isAuthenticated && currentUser && isPortalView && (
        <AppShell>
          <Suspense fallback={<LoadingFallback />}>
            {currentView === 'student' && <StudentPortal />}
            {currentView === 'teacher' && <TeacherPortal />}
            {currentView === 'parent' && <ParentPortal />}
            {currentView === 'institute' && <InstitutePortal />}
            {currentView === 'admin' && <AdminPortal />}
          </Suspense>
        </AppShell>
      )}
      {/* Onboarding Wizard Overlay */}
      {showOnboarding && isAuthenticated && currentUser && (
        <Suspense fallback={<LoadingFallback />}>
          <OnboardingWizard />
        </Suspense>
      )}
      <AIChatWidget />
      <Toaster />
    </div>
  )
}
