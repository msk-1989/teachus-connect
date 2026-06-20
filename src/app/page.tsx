'use client'

import { useAppStore } from '@/store/useAppStore'
import { useEffect } from 'react'
import { LandingPage } from '@/components/teachus/LandingPage'
import { AuthForm } from '@/components/teachus/AuthForm'
import { AppShell } from '@/components/teachus/AppShell'
import { StudentPortal } from '@/components/teachus/StudentPortal'
import { TeacherPortal } from '@/components/teachus/TeacherPortal'
import { ParentPortal } from '@/components/teachus/ParentPortal'
import { InstitutePortal } from '@/components/teachus/InstitutePortal'
import { AdminPortal } from '@/components/teachus/AdminPortal'
import { AIChatWidget } from '@/components/teachus/AIChatWidget'
import { OnboardingWizard } from '@/components/teachus/OnboardingWizard'
import { Toaster } from '@/components/ui/toaster'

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

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {currentView === 'landing' && <LandingPage />}
      {(currentView === 'login' || currentView === 'register') && <AuthForm />}
      {isAuthenticated && currentUser && (
        <AppShell>
          {currentView === 'student' && <StudentPortal />}
          {currentView === 'teacher' && <TeacherPortal />}
          {currentView === 'parent' && <ParentPortal />}
          {currentView === 'institute' && <InstitutePortal />}
          {currentView === 'admin' && <AdminPortal />}
        </AppShell>
      )}
      {/* Onboarding Wizard Overlay */}
      {showOnboarding && isAuthenticated && currentUser && <OnboardingWizard />}
      <AIChatWidget />
      <Toaster />
    </div>
  )
}
