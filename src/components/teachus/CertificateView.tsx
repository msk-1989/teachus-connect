'use client'

import { useAppStore } from '@/store/useAppStore'

// shadcn/ui components
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

// Icons
import { Download, Award, GraduationCap } from 'lucide-react'

interface CertificateViewProps {
  studentName: string
  courseName: string
  completedAt: string
  teacherName: string
  certificateNumber?: string
}

export function CertificateView({
  studentName,
  courseName,
  completedAt,
  teacherName,
  certificateNumber,
}: CertificateViewProps) {
  const certNumber = certificateNumber || `CERT-${Date.now().toString(36).toUpperCase()}`

  const formattedDate = new Date(completedAt).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="space-y-4">
      {/* Certificate Card */}
      <div className="relative overflow-hidden rounded-xl border-2 border-emerald-300 dark:border-emerald-700 bg-white dark:bg-gray-950">
        {/* Outer decorative border */}
        <div className="m-3 border-2 border-dashed border-amber-400/60 dark:border-amber-600/40 rounded-lg">
          {/* Gradient header bar */}
          <div className="h-3 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500" />

          <div className="p-6 sm:p-8 space-y-5">
            {/* Logo and Platform */}
            <div className="flex items-center justify-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <div className="text-center">
                <h3 className="font-bold text-sm text-emerald-700 dark:text-emerald-400">
                  TeachUs Connect
                </h3>
                <p className="text-xs text-muted-foreground">Online Learning Platform</p>
              </div>
            </div>

            {/* Certificate Heading */}
            <div className="text-center space-y-1">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="h-px flex-1 max-w-16 bg-gradient-to-r from-transparent to-amber-400" />
                <Award className="h-6 w-6 text-amber-500" />
                <div className="h-px flex-1 max-w-16 bg-gradient-to-l from-transparent to-amber-400" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-wide">
                Certificate of Completion
              </h2>
              <p className="text-xs text-muted-foreground uppercase tracking-widest">
                This is to certify that
              </p>
            </div>

            {/* Student Name */}
            <div className="text-center">
              <p className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400 py-2 border-b-2 border-emerald-300 dark:border-emerald-700 inline-block px-6">
                {studentName}
              </p>
            </div>

            {/* Course Name */}
            <div className="text-center space-y-1">
              <p className="text-sm text-muted-foreground">
                has successfully completed the course
              </p>
              <p className="text-lg sm:text-xl font-semibold text-foreground">
                &ldquo;{courseName}&rdquo;
              </p>
            </div>

            <Separator className="bg-emerald-200 dark:bg-emerald-800" />

            {/* Bottom Details */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                  Completion Date
                </p>
                <p className="text-sm font-medium">{formattedDate}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                  Certificate No.
                </p>
                <p className="text-sm font-medium font-mono">{certNumber}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                  Instructor
                </p>
                <p className="text-sm font-medium">{teacherName}</p>
              </div>
            </div>

            {/* Signature */}
            <div className="pt-2">
              <div className="flex items-center justify-between">
                <div className="text-center">
                  <div className="h-px w-32 bg-foreground/40 mb-1" />
                  <p className="text-xs text-muted-foreground">Teacher Signature</p>
                </div>
                <div className="text-center">
                  <div className="h-px w-32 bg-foreground/40 mb-1" />
                  <p className="text-xs text-muted-foreground">Platform Director</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom gradient bar */}
          <div className="h-3 bg-gradient-to-r from-amber-500 via-teal-400 to-emerald-500" />
        </div>

        {/* Corner decorations */}
        <div className="absolute top-0 left-0 h-8 w-8 border-t-2 border-l-2 border-amber-400/50 rounded-tl-lg m-1" />
        <div className="absolute top-0 right-0 h-8 w-8 border-t-2 border-r-2 border-amber-400/50 rounded-tr-lg m-1" />
        <div className="absolute bottom-0 left-0 h-8 w-8 border-b-2 border-l-2 border-amber-400/50 rounded-bl-lg m-1" />
        <div className="absolute bottom-0 right-0 h-8 w-8 border-b-2 border-r-2 border-amber-400/50 rounded-br-lg m-1" />
      </div>

      {/* Download Button */}
      <Button
        className="w-full bg-emerald-600 hover:bg-emerald-700"
        onClick={() => {
          // Mock download - just show an alert
          alert('Certificate download is a demo feature. In production, this would generate a PDF.')
        }}
      >
        <Download className="h-4 w-4 mr-2" />
        Download Certificate
      </Button>
    </div>
  )
}
