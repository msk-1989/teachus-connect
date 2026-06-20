'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/hooks/use-toast'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from '@/components/ui/input-otp'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Switch } from '@/components/ui/switch'
import {
  WifiOff,
  Server,
  Wrench,
  Lock,
  Ban,
  AlertTriangle,
  Clock,
  Shield,
  ArrowLeft,
  Mail,
  Phone,
  CheckCircle,
  RefreshCw,
  FileText,
  Info,
  Heart,
  Eye,
  EyeOff,
  BookOpen,
  GraduationCap,
  Users,
  Globe,
  GraduationCapIcon,
  Loader2,
  ChevronRight,
  Sparkles,
  Target,
  Lightbulb,
  Handshake,
  Award,
  Building,
  MessageSquare,
  Bell,
  MessageCircle,
} from 'lucide-react'

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

/* ───────────────────────────── OTP VERIFICATION ───────────────────────────── */

function OTPVerificationScreen() {
  const { navigate, isLoading, setIsLoading } = useAppStore()
  const { toast } = useToast()
  const [otp, setOtp] = useState('')
  const [countdown, setCountdown] = useState(60)

  const canResend = countdown === 0

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  const handleVerify = () => {
    if (otp.length !== 6) {
      toast({ title: 'Invalid OTP', description: 'Please enter a 6-digit code.', variant: 'destructive' })
      return
    }
    setIsLoading(true)
    // Mock: any 6-digit code works
    setTimeout(() => {
      setIsLoading(false)
      toast({ title: 'Verified!', description: 'Your account has been verified successfully.' })
      navigate('login')
    }, 1500)
  }

  const handleResend = () => {
    if (!canResend) return
    setCountdown(60)
    setOtp('')
    toast({ title: 'OTP Resent', description: 'A new verification code has been sent.' })
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-background" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-200/30 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-200/30 rounded-full blur-3xl" />

      <div className="relative z-10 p-4 sm:p-6">
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => navigate('login')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Login
        </Button>
      </div>

      <div className="relative z-10 flex-1 flex items-start justify-center px-4 pb-8 sm:pb-16">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="w-full max-w-md"
        >
          <div className="text-center mb-6">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/40 mx-auto mb-4">
              <Shield className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Verify Your Account</h1>
            <p className="text-sm text-muted-foreground">
              We&apos;ve sent a 6-digit verification code to your email/phone. Enter it below to continue.
            </p>
          </div>

          <Card className="border shadow-lg">
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div className="flex flex-col items-center gap-4">
                  <Label className="text-sm font-medium">Enter Verification Code</Label>
                  <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                    </InputOTPGroup>
                    <InputOTPSeparator />
                    <InputOTPGroup>
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                  <p className="text-xs text-muted-foreground">Didn&apos;t receive the code?</p>
                </div>

                {canResend ? (
                  <button
                    onClick={handleResend}
                    className="w-full text-center text-sm text-emerald-600 hover:underline font-medium"
                  >
                    Resend OTP
                  </button>
                ) : (
                  <p className="w-full text-center text-sm text-muted-foreground">
                    Resend OTP in <span className="font-semibold text-foreground">{countdown}s</span>
                  </p>
                )}

                <Button
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={handleVerify}
                  disabled={isLoading || otp.length !== 6}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Verify Code
                    </>
                  )}
                </Button>

                <div className="text-center">
                  <button
                    className="text-sm text-muted-foreground hover:text-emerald-600 transition-colors"
                    onClick={() => navigate('login')}
                  >
                    Back to Login
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

/* ───────────────────────────── FORGOT PASSWORD ───────────────────────────── */

function ForgotPasswordScreen() {
  const { navigate, setIsLoading } = useAppStore()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const handleSendReset = () => {
    if (!email.trim()) {
      toast({ title: 'Missing Email', description: 'Please enter your email address.', variant: 'destructive' })
      return
    }
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      setSent(true)
      toast({ title: 'Reset Link Sent', description: 'Check your email for the reset link.' })
    }, 1200)
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-background" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-200/30 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-200/30 rounded-full blur-3xl" />

      <div className="relative z-10 p-4 sm:p-6">
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => navigate('login')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Login
        </Button>
      </div>

      <div className="relative z-10 flex-1 flex items-start justify-center px-4 pb-8 sm:pb-16">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="w-full max-w-md"
        >
          <div className="text-center mb-6">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/40 mx-auto mb-4">
              <Lock className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Forgot Password?</h1>
            <p className="text-sm text-muted-foreground">
              No worries! Enter your email address and we&apos;ll send you a link to reset your password.
            </p>
          </div>

          <Card className="border shadow-lg">
            <CardContent className="pt-6">
              {sent ? (
                <div className="text-center space-y-4 py-4">
                  <div className="flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/40 mx-auto">
                    <Mail className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-semibold">Check Your Email</h3>
                  <p className="text-sm text-muted-foreground">
                    We&apos;ve sent a password reset link to <span className="font-medium text-foreground">{email}</span>
                  </p>
                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white mt-4"
                    onClick={() => navigate('login')}
                  >
                    Back to Login
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="forgot-email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="forgot-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={handleSendReset}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Send Reset Link
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <p className="text-center text-sm text-muted-foreground mt-4">
            Remember your password?{' '}
            <button
              className="text-emerald-600 hover:underline font-medium"
              onClick={() => navigate('login')}
            >
              Sign In
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  )
}

/* ───────────────────────────── RESET PASSWORD ───────────────────────────── */

function ResetPasswordScreen() {
  const { navigate } = useAppStore()
  const { toast } = useToast()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const getPasswordStrength = (password: string): { label: string; color: string; percent: number } => {
    if (!password) return { label: '', color: '', percent: 0 }
    let strength = 0
    if (password.length >= 6) strength++
    if (password.length >= 10) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++

    if (strength <= 1) return { label: 'Weak', color: 'bg-red-500', percent: 20 }
    if (strength === 2) return { label: 'Fair', color: 'bg-orange-500', percent: 40 }
    if (strength === 3) return { label: 'Good', color: 'bg-yellow-500', percent: 60 }
    if (strength === 4) return { label: 'Strong', color: 'bg-emerald-500', percent: 80 }
    return { label: 'Very Strong', color: 'bg-emerald-600', percent: 100 }
  }

  const strength = getPasswordStrength(newPassword)

  const handleReset = () => {
    if (!newPassword || !confirmPassword) {
      toast({ title: 'Missing Fields', description: 'Please fill in all fields.', variant: 'destructive' })
      return
    }
    if (newPassword.length < 6) {
      toast({ title: 'Weak Password', description: 'Password must be at least 6 characters.', variant: 'destructive' })
      return
    }
    if (newPassword !== confirmPassword) {
      toast({ title: 'Password Mismatch', description: 'Passwords do not match.', variant: 'destructive' })
      return
    }
    toast({ title: 'Password Reset!', description: 'Your password has been reset successfully.' })
    navigate('login')
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-background" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-200/30 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-200/30 rounded-full blur-3xl" />

      <div className="relative z-10 p-4 sm:p-6">
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => navigate('login')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Login
        </Button>
      </div>

      <div className="relative z-10 flex-1 flex items-start justify-center px-4 pb-8 sm:pb-16">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="w-full max-w-md"
        >
          <div className="text-center mb-6">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/40 mx-auto mb-4">
              <Shield className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Reset Password</h1>
            <p className="text-sm text-muted-foreground">
              Create a new password for your account.
            </p>
          </div>

          <Card className="border shadow-lg">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="At least 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {newPassword && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Password Strength</span>
                        <span className={`font-medium ${strength.percent >= 60 ? 'text-emerald-600' : strength.percent >= 40 ? 'text-orange-500' : 'text-red-500'}`}>
                          {strength.label}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                          style={{ width: `${strength.percent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirmPassword && confirmPassword !== newPassword && (
                    <p className="text-xs text-red-500">Passwords do not match</p>
                  )}
                  {confirmPassword && confirmPassword === newPassword && (
                    <p className="text-xs text-emerald-600 flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" /> Passwords match
                    </p>
                  )}
                </div>

                <Button
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={handleReset}
                  disabled={!newPassword || !confirmPassword || newPassword !== confirmPassword}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Reset Password
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

/* ───────────────────────────── SCROLLABLE CONTENT LAYOUT ───────────────────────────── */

function ScrollableContentScreen({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: typeof FileText
  children: React.ReactNode
}) {
  const { navigate } = useAppStore()

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => navigate('landing')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Icon className="h-5 w-5 text-emerald-600" />
              <h1 className="text-lg font-semibold">{title}</h1>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="max-w-3xl mx-auto"
          >
            <Card>
              <CardContent className="p-6 sm:p-8">
                <div className="max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                  {children}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  )
}

/* ───────────────────────────── TERMS & CONDITIONS ───────────────────────────── */

function TermsScreen() {
  const { navigate } = useAppStore()
  const [agreed, setAgreed] = useState(false)

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => navigate('landing')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-600" />
              <h1 className="text-lg font-semibold">Terms & Conditions</h1>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="max-w-3xl mx-auto"
          >
            <Card>
              <CardContent className="p-6 sm:p-8">
                <div className="max-h-[60vh] overflow-y-auto pr-2 space-y-6 text-sm text-muted-foreground leading-relaxed custom-scrollbar">
                  <p className="text-foreground font-semibold">Last updated: March 1, 2025</p>

                  <section>
                    <h3 className="text-foreground font-semibold text-base mb-2">1. Acceptance of Terms</h3>
                    <p>By accessing and using TeachUs Connect (&quot;the Platform&quot;), you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use the Platform. These terms apply to all users including students, teachers, parents, and institutes.</p>
                  </section>

                  <section>
                    <h3 className="text-foreground font-semibold text-base mb-2">2. User Accounts & Registration</h3>
                    <p>To use certain features, you must register for an account. You agree to provide accurate, current, and complete information during registration. You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account. You must be at least 13 years old to create an account. Users under 18 require parental consent.</p>
                  </section>

                  <section>
                    <h3 className="text-foreground font-semibold text-base mb-2">3. User Roles & Responsibilities</h3>
                    <p><strong>Students:</strong> You agree to engage in learning activities honestly, not share course content without permission, and respect intellectual property rights.</p>
                    <p className="mt-2"><strong>Teachers:</strong> You agree to deliver quality educational content, maintain professional standards, respond to student queries within reasonable timeframes, and ensure all course materials are original or properly licensed.</p>
                    <p className="mt-2"><strong>Parents:</strong> You agree to monitor your child&apos;s activities appropriately and ensure compliance with age restrictions.</p>
                    <p className="mt-2"><strong>Institutes:</strong> You agree to manage your institution&apos;s account responsibly, ensure teacher verification, and maintain accurate institutional information.</p>
                  </section>

                  <section>
                    <h3 className="text-foreground font-semibold text-base mb-2">4. Intellectual Property</h3>
                    <p>All content on the Platform, including text, graphics, logos, and software, is the property of TeachUs Connect or its content creators. Course content created by teachers remains the intellectual property of the teacher, with TeachUs Connect granted a license to host and distribute it through the Platform.</p>
                  </section>

                  <section>
                    <h3 className="text-foreground font-semibold text-base mb-2">5. Payments & Refunds</h3>
                    <p>Course fees are displayed in the applicable currency. Payments are processed through secure third-party payment processors. Refund requests must be made within 7 days of purchase for courses with less than 25% completion. Please refer to our Refund Policy for complete details.</p>
                  </section>

                  <section>
                    <h3 className="text-foreground font-semibold text-base mb-2">6. Prohibited Conduct</h3>
                    <p>Users must not: (a) share account credentials, (b) upload malicious software, (c) harass or impersonate others, (d) use the Platform for unauthorized commercial purposes, (e) attempt to circumvent security measures, (f) provide false information during verification, or (g) violate any applicable laws.</p>
                  </section>

                  <section>
                    <h3 className="text-foreground font-semibold text-base mb-2">7. Account Suspension & Termination</h3>
                    <p>TeachUs Connect reserves the right to suspend or terminate accounts that violate these terms. Users may delete their accounts at any time through account settings. Upon termination, certain data may be retained as required by law or for legitimate business purposes.</p>
                  </section>

                  <section>
                    <h3 className="text-foreground font-semibold text-base mb-2">8. Limitation of Liability</h3>
                    <p>TeachUs Connect provides the Platform &quot;as is&quot; without warranties of any kind. We are not liable for any indirect, incidental, or consequential damages arising from your use of the Platform. Our total liability shall not exceed the amount paid by you in the 12 months preceding the claim.</p>
                  </section>

                  <section>
                    <h3 className="text-foreground font-semibold text-base mb-2">9. Modifications</h3>
                    <p>We reserve the right to modify these terms at any time. Material changes will be notified via email or Platform notification at least 30 days before taking effect. Continued use of the Platform after changes constitutes acceptance of the modified terms.</p>
                  </section>

                  <section>
                    <h3 className="text-foreground font-semibold text-base mb-2">10. Contact</h3>
                    <p>For questions regarding these Terms, contact us at legal@teachusconnect.com or through our Help Center.</p>
                  </section>
                </div>

                <Separator className="my-6" />

                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="agree-terms"
                      checked={agreed}
                      onCheckedChange={(checked) => setAgreed(checked === true)}
                      className="mt-0.5"
                    />
                    <label htmlFor="agree-terms" className="text-sm leading-relaxed cursor-pointer">
                      I have read and agree to the{' '}
                      <span className="font-medium">Terms & Conditions</span> and{' '}
                      <button
                        className="text-emerald-600 hover:underline"
                        onClick={() => navigate('privacy')}
                      >
                        Privacy Policy
                      </button>
                    </label>
                  </div>

                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={!agreed}
                    onClick={() => {
                      navigate('register')
                    }}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Continue to Registration
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  )
}

/* ───────────────────────────── PRIVACY POLICY ───────────────────────────── */

function PrivacyScreen() {
  return (
    <ScrollableContentScreen title="Privacy Policy" icon={Shield}>
      <div className="space-y-6 text-sm text-muted-foreground leading-relaxed">
        <p className="text-foreground font-semibold">Last updated: March 1, 2025</p>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">1. Information We Collect</h3>
          <p>We collect information you provide directly: name, email, phone number, country, payment information, and profile details. We also collect usage data including course progress, interaction patterns, device information, and log data automatically when you use the Platform.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">2. How We Use Your Information</h3>
          <p>Your information is used to: provide and improve our services, process transactions, send notifications and updates, personalize your learning experience, ensure platform security, and comply with legal obligations. We use AI and analytics to enhance your experience while maintaining privacy standards.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">3. Data Sharing</h3>
          <p>We do not sell your personal data. We share information with: teachers (enrollment data), parents (child progress data with consent), payment processors (transaction data), and law enforcement when required. Institute administrators have access to data relevant to their institution.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">4. Data Security</h3>
          <p>We implement industry-standard security measures including encryption, secure servers, regular security audits, and access controls. While we strive to protect your data, no method of transmission over the Internet is 100% secure.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">5. Data Retention</h3>
          <p>We retain your personal data for as long as your account is active or as needed to provide services. You may request deletion of your data, subject to legal retention requirements. Course completion data may be retained for certificate verification purposes.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">6. Your Rights</h3>
          <p>Depending on your jurisdiction, you have the right to: access your data, correct inaccuracies, delete your data, restrict processing, data portability, and object to processing. Contact privacy@teachusconnect.com to exercise these rights.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">7. Cookies</h3>
          <p>We use essential cookies for platform functionality and optional analytics cookies to improve our services. You can manage cookie preferences through your browser settings. Disabling essential cookies may affect platform functionality.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">8. Children&apos;s Privacy</h3>
          <p>For users under 18, we collect only the information necessary to provide our educational services. Parental consent is required for account creation. Parents can review and manage their child&apos;s data through the parent dashboard.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">9. Changes to This Policy</h3>
          <p>We may update this Privacy Policy periodically. Material changes will be communicated via email or Platform notification at least 15 days before taking effect.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">10. Contact</h3>
          <p>For privacy-related inquiries, contact our Data Protection Officer at privacy@teachusconnect.com.</p>
        </section>
      </div>
    </ScrollableContentScreen>
  )
}

/* ───────────────────────────── REFUND POLICY ───────────────────────────── */

function RefundPolicyScreen() {
  return (
    <ScrollableContentScreen title="Refund Policy" icon={RefreshCw}>
      <div className="space-y-6 text-sm text-muted-foreground leading-relaxed">
        <p className="text-foreground font-semibold">Last updated: March 1, 2025</p>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">1. Course Refund Eligibility</h3>
          <p>You may request a full refund within 7 days of purchase if you have completed less than 25% of the course content. After 7 days or 25% completion, refunds are evaluated on a case-by-case basis. Free courses and promotional offers are not eligible for refunds.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">2. Subscription Refunds</h3>
          <p>Monthly subscriptions can be cancelled at any time. You will retain access until the end of your current billing period. Annual subscriptions are eligible for a prorated refund within 14 days of purchase if less than 25% of included content has been accessed.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">3. Live Class Refunds</h3>
          <p>Refund requests for live classes must be made at least 24 hours before the scheduled session. No-shows are not eligible for refunds. If a teacher cancels a class, you will receive a full refund or the option to reschedule.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">4. How to Request a Refund</h3>
          <p>To request a refund, go to your Purchase History, select the item, and click &quot;Request Refund.&quot; Alternatively, contact support@teachusconnect.com with your order ID and reason for the request. Refunds are typically processed within 5-10 business days.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">5. Refund Methods</h3>
          <p>Refunds will be issued to the original payment method. In some cases, platform credit may be offered as an alternative. Platform credits are non-refundable and expire 12 months from the date of issuance.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">6. Non-Refundable Items</h3>
          <p>The following are not eligible for refunds: Certificate fees, donation contributions, platform credits, courses accessed through free trials, and content that has been fully downloaded or completed beyond 50%.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">7. Teacher Payouts</h3>
          <p>Teacher earnings are subject to a 14-day holding period to accommodate potential refunds. After this period, earnings are available for withdrawal. Teacher payouts are processed on the 1st and 15th of each month.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">8. Disputes</h3>
          <p>If you disagree with a refund decision, you may appeal by contacting our disputes team at disputes@teachusconnect.com within 30 days of the decision. We will review your case and respond within 10 business days.</p>
        </section>
      </div>
    </ScrollableContentScreen>
  )
}

/* ───────────────────────────── COMMUNITY GUIDELINES ───────────────────────────── */

function CommunityGuidelinesScreen() {
  return (
    <ScrollableContentScreen title="Community Guidelines" icon={Users}>
      <div className="space-y-6 text-sm text-muted-foreground leading-relaxed">
        <p className="text-foreground font-semibold">Last updated: March 1, 2025</p>

        <Alert className="border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800">
          <Heart className="h-4 w-4 text-emerald-600" />
          <AlertDescription className="text-emerald-800 dark:text-emerald-300">
            Our community thrives on respect, learning, and collaboration. These guidelines help ensure a positive experience for everyone.
          </AlertDescription>
        </Alert>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">1. Be Respectful</h3>
          <p>Treat all community members with respect and courtesy. Discrimination, harassment, hate speech, and bullying are strictly prohibited. Constructive feedback is welcome; personal attacks are not.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">2. Maintain Academic Integrity</h3>
          <p>Do not share answers, cheat on assessments, or misrepresent your work. Teachers should create original content and properly attribute sources. Plagiarism will result in content removal and potential account suspension.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">3. Keep Content Appropriate</h3>
          <p>All content must be educational and appropriate for the stated audience. No explicit, violent, or illegal content. Keep discussions on-topic and relevant to the course or community forum.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">4. Protect Privacy</h3>
          <p>Do not share personal information of others without consent. This includes contact details, grades, or private communications. Report any privacy violations to our moderation team.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">5. No Spam or Misleading Content</h3>
          <p>Do not post spam, unsolicited advertisements, or misleading information. All promotional content must be clearly identified. Fake reviews or ratings manipulation is prohibited.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">6. Report Violations</h3>
          <p>Help us maintain a safe community by reporting violations using the &quot;Report&quot; button or by contacting moderation@teachusconnect.com. All reports are handled confidentially.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">7. Consequences of Violations</h3>
          <p>Violations may result in: content removal, temporary suspension, permanent account ban, or legal action for serious offenses. We follow a progressive discipline approach, but severe violations may result in immediate account termination.</p>
        </section>

        <section>
          <h3 className="text-foreground font-semibold text-base mb-2">8. Appeals</h3>
          <p>If you believe a moderation action was taken in error, you may appeal within 30 days by contacting appeals@teachusconnect.com with relevant details.</p>
        </section>
      </div>
    </ScrollableContentScreen>
  )
}

/* ───────────────────────────── ABOUT SCREEN ───────────────────────────── */

function AboutScreen() {
  const { navigate } = useAppStore()

  const values = [
    { icon: Heart, title: 'Accessible Education', description: 'Breaking barriers to quality education for learners worldwide regardless of geography or economic status.' },
    { icon: Shield, title: 'Trust & Safety', description: 'Maintaining the highest standards of safety and verification to protect our community.' },
    { icon: Sparkles, title: 'Innovation', description: 'Leveraging cutting-edge AI and technology to create personalized, effective learning experiences.' },
    { icon: Handshake, title: 'Community', description: 'Fostering a supportive global community of learners, educators, and institutions.' },
  ]

  const team = [
    { name: 'Dr. Aisha Patel', role: 'CEO & Co-Founder', initials: 'AP' },
    { name: 'James Chen', role: 'CTO & Co-Founder', initials: 'JC' },
    { name: 'Fatima Al-Rashid', role: 'VP of Education', initials: 'FR' },
    { name: 'Michael Torres', role: 'Head of Product', initials: 'MT' },
    { name: 'Priya Sharma', role: 'Head of Community', initials: 'PS' },
    { name: 'David Kim', role: 'Head of AI Research', initials: 'DK' },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => navigate('landing')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <Info className="h-5 w-5 text-emerald-600" />
              <h1 className="text-lg font-semibold">About</h1>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="max-w-4xl mx-auto space-y-8"
          >
            {/* Hero */}
            <Card className="border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-background">
              <CardContent className="p-6 sm:p-8 text-center">
                <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-emerald-600 mx-auto mb-4">
                  <GraduationCap className="h-9 w-9 text-white" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold mb-3">
                  Teach<span className="text-emerald-600">Us</span> Connect
                </h2>
                <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
                  The world&apos;s most comprehensive EdTech marketplace connecting students, teachers, parents, and institutions across 150+ countries with AI-powered, personalized learning experiences.
                </p>
                <div className="flex items-center justify-center gap-6 mt-6">
                  {[
                    { value: '50K+', label: 'Students' },
                    { value: '5K+', label: 'Teachers' },
                    { value: '1K+', label: 'Institutes' },
                    { value: '150+', label: 'Countries' },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center">
                      <div className="text-xl font-bold text-emerald-600">{stat.value}</div>
                      <div className="text-xs text-muted-foreground">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Mission */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-emerald-600" />
                  Our Mission
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  To democratize education by making high-quality learning accessible to everyone, everywhere. We believe that every individual deserves the opportunity to learn, grow, and succeed — regardless of their background, location, or financial circumstances. Through technology and community, we&apos;re building a future where education has no borders.
                </p>
              </CardContent>
            </Card>

            {/* Values */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-emerald-600" />
                  Our Values
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {values.map((value) => {
                    const Icon = value.icon
                    return (
                      <div key={value.title} className="flex items-start gap-3 p-3 rounded-lg border hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors">
                        <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
                          <Icon className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-1">{value.title}</h4>
                          <p className="text-xs text-muted-foreground leading-relaxed">{value.description}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Hidayah Connect */}
            <Card className="border-teal-200 dark:border-teal-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-teal-600" />
                  About Hidayah Connect
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-muted-foreground leading-relaxed">
                    Hidayah Connect is our specialized Islamic education platform, integrated within the TeachUs Connect ecosystem. It provides authentic, scholar-verified Islamic studies courses in multiple languages, serving Muslim communities worldwide.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { icon: BookOpen, label: 'Quran & Tajweed Courses' },
                      { icon: Globe, label: 'Multi-language Support' },
                      { icon: Award, label: 'Scholar-Verified Content' },
                    ].map((item) => {
                      const Icon = item.icon
                      return (
                        <div key={item.label} className="flex items-center gap-2 p-2 rounded-lg bg-teal-50 dark:bg-teal-950/30">
                          <Icon className="h-4 w-4 text-teal-600 shrink-0" />
                          <span className="text-xs font-medium">{item.label}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Team */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-emerald-600" />
                  Our Team
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {team.map((member) => (
                    <div key={member.name} className="text-center p-3">
                      <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mx-auto mb-2">
                        <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">{member.initials}</span>
                      </div>
                      <p className="font-semibold text-sm">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.role}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  )
}

/* ───────────────────────────── ERROR STATES ───────────────────────────── */

function ErrorScreen() {
  const { errorType, navigate } = useAppStore()

  const errorConfigs: Record<string, {
    icon: typeof WifiOff
    title: string
    description: string
    actionLabel: string
    action: () => void
    color: string
  }> = {
    'no-internet': {
      icon: WifiOff,
      title: 'No Internet Connection',
      description: 'Please check your internet connection and try again. Make sure Wi-Fi or mobile data is turned on.',
      actionLabel: 'Retry',
      action: () => window.location.reload(),
      color: 'text-orange-500',
    },
    'server-error': {
      icon: Server,
      title: 'Something Went Wrong',
      description: 'We encountered an unexpected error. Our team has been notified and is working on a fix. Please try again later.',
      actionLabel: 'Retry',
      action: () => window.location.reload(),
      color: 'text-red-500',
    },
    'maintenance': {
      icon: Wrench,
      title: 'Under Maintenance',
      description: 'We\'re performing scheduled maintenance to improve your experience. We\'ll be back shortly. Estimated time: 30 minutes.',
      actionLabel: 'Refresh',
      action: () => window.location.reload(),
      color: 'text-amber-500',
    },
    'session-expired': {
      icon: Lock,
      title: 'Session Expired',
      description: 'Your session has expired due to inactivity. Please sign in again to continue.',
      actionLabel: 'Sign In',
      action: () => navigate('login'),
      color: 'text-purple-500',
    },
    'blocked': {
      icon: Ban,
      title: 'Account Blocked',
      description: 'Your account has been blocked due to a violation of our Terms of Service. Please contact support for more information.',
      actionLabel: 'Contact Support',
      action: () => navigate('landing'),
      color: 'text-red-600',
    },
    'suspended': {
      icon: AlertTriangle,
      title: 'Account Suspended',
      description: 'Your account has been temporarily suspended. You can submit an appeal for review. Check your email for details.',
      actionLabel: 'Submit Appeal',
      action: () => navigate('landing'),
      color: 'text-amber-500',
    },
    'under-review': {
      icon: Clock,
      title: 'Account Under Review',
      description: 'Your account is currently under review. This process typically takes 1-3 business days. You\'ll receive an email notification once the review is complete.',
      actionLabel: 'Back to Home',
      action: () => navigate('landing'),
      color: 'text-teal-500',
    },
  }

  const config = errorConfigs[errorType] || errorConfigs['server-error']
  const Icon = config.icon

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="max-w-md w-full text-center"
      >
        <div className={`w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6`}>
          <Icon className={`h-10 w-10 ${config.color}`} />
        </div>

        <h1 className="text-2xl font-bold mb-3">{config.title}</h1>
        <p className="text-muted-foreground leading-relaxed mb-8">{config.description}</p>

        <Button
          className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[160px]"
          onClick={config.action}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          {config.actionLabel}
        </Button>

        <div className="mt-6">
          <button
            className="text-sm text-muted-foreground hover:text-emerald-600 transition-colors"
            onClick={() => navigate('landing')}
          >
            Go to Home Page
          </button>
        </div>
      </motion.div>
    </div>
  )
}

/* ───────────────────────────── PHONE VERIFICATION (Twilio) ───────────────────────────── */

function PhoneVerificationScreen() {
  const { navigate } = useAppStore()
  const { toast } = useToast()
  const [phoneStep, setPhoneStep] = useState<'input' | 'otp' | 'verified'>('input')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [countryCode, setCountryCode] = useState('+91')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [whatsappOptIn, setWhatsappOptIn] = useState(false)
  const [smsPrefs, setSmsPrefs] = useState({
    transactional: true,
    promotional: false,
    reminders: true,
  })

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  const handleSendOtp = async () => {
    if (!phoneNumber || phoneNumber.length < 10) {
      toast({ title: 'Invalid Phone', description: 'Please enter a valid 10-digit phone number.', variant: 'destructive' })
      return
    }
    setSending(true)
    try {
      const res = await fetch('/api/sms/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: `${countryCode}${phoneNumber}`, purpose: 'verification' }),
      })
      if (res.ok) {
        setOtpSent(true)
        setPhoneStep('otp')
        setCountdown(30)
        toast({ title: 'OTP Sent', description: `Verification code sent to ${countryCode} ${phoneNumber}` })
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to send OTP. Please try again.', variant: 'destructive' })
    } finally {
      setSending(false)
    }
  }

  const handleVerifyOtp = () => {
    if (otp.length !== 6) {
      toast({ title: 'Invalid OTP', description: 'Please enter a 6-digit code.', variant: 'destructive' })
      return
    }
    setVerifying(true)
    // Mock: any 6-digit code works
    setTimeout(() => {
      setVerifying(false)
      setPhoneStep('verified')
      toast({ title: 'Phone Verified!', description: 'Your phone number has been verified successfully.' })
    }, 1500)
  }

  const handleResendOtp = async () => {
    if (countdown > 0) return
    try {
      await fetch('/api/sms/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: `${countryCode}${phoneNumber}`, purpose: 'resend' }),
      })
      setCountdown(30)
      toast({ title: 'OTP Resent', description: 'A new verification code has been sent.' })
    } catch {
      toast({ title: 'Error', description: 'Failed to resend OTP.', variant: 'destructive' })
    }
  }

  const countryCodes = [
    { code: '+91', flag: '🇮🇳', name: 'India' },
    { code: '+1', flag: '🇺🇸', name: 'USA' },
    { code: '+44', flag: '🇬🇧', name: 'UK' },
    { code: '+971', flag: '🇦🇪', name: 'UAE' },
    { code: '+65', flag: '🇸🇬', name: 'Singapore' },
    { code: '+61', flag: '🇦🇺', name: 'Australia' },
  ]

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-background" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-200/30 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-200/30 rounded-full blur-3xl" />

      <div className="relative z-10 p-4 sm:p-6">
        <Button
          variant="ghost"
          onClick={() => navigate('login')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Login
        </Button>

        <div className="flex items-center justify-center min-h-[80vh]">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="max-w-md w-full"
          >
            <div className="text-center mb-8">
              <div className="h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mx-auto mb-4">
                {phoneStep === 'verified' ? (
                  <CheckCircle className="h-8 w-8 text-emerald-600" />
                ) : (
                  <Phone className="h-8 w-8 text-emerald-600" />
                )}
              </div>
              <h1 className="text-2xl font-bold">
                {phoneStep === 'input' && 'Verify Your Phone'}
                {phoneStep === 'otp' && 'Enter OTP'}
                {phoneStep === 'verified' && 'Phone Verified!'}
              </h1>
              <p className="text-muted-foreground mt-2 text-sm">
                {phoneStep === 'input' && 'We\'ll send you a verification code via SMS (powered by Twilio)'}
                {phoneStep === 'otp' && `Enter the 6-digit code sent to ${countryCode} ${phoneNumber}`}
                {phoneStep === 'verified' && 'Your phone number has been successfully verified'}
              </p>
            </div>

            <Card className="border-emerald-200 dark:border-emerald-800">
              <CardContent className="p-6">
                {phoneStep === 'input' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Phone Number</Label>
                      <div className="flex gap-2">
                        <select
                          value={countryCode}
                          onChange={e => setCountryCode(e.target.value)}
                          className="h-9 rounded-md border border-input bg-transparent px-2 text-sm w-24"
                        >
                          {countryCodes.map(cc => (
                            <option key={cc.code} value={cc.code}>
                              {cc.flag} {cc.code}
                            </option>
                          ))}
                        </select>
                        <Input
                          placeholder="Enter phone number"
                          value={phoneNumber}
                          onChange={e => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          className="flex-1 font-mono"
                          type="tel"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {countryCode === '+91' ? '10-digit mobile number (India)' : 'Enter your phone number'}
                      </p>
                    </div>

                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                      onClick={handleSendOtp}
                      disabled={sending || phoneNumber.length < 10}
                    >
                      {sending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <MessageSquare className="h-4 w-4 mr-2" />}
                      Send OTP via SMS
                    </Button>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center">
                      <Shield className="h-3 w-3" />
                      <span>Powered by Twilio • Your number is secure</span>
                    </div>
                  </div>
                )}

                {phoneStep === 'otp' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-center block">Verification Code</Label>
                      <div className="flex justify-center">
                        <InputOTP value={otp} onChange={setOtp} maxLength={6}>
                          <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                          </InputOTPGroup>
                          <InputOTPSeparator />
                          <InputOTPGroup>
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                          </InputOTPGroup>
                        </InputOTP>
                      </div>
                    </div>

                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                      onClick={handleVerifyOtp}
                      disabled={verifying || otp.length !== 6}
                    >
                      {verifying ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Shield className="h-4 w-4 mr-2" />}
                      Verify OTP
                    </Button>

                    <div className="text-center">
                      {countdown > 0 ? (
                        <p className="text-xs text-muted-foreground">
                          Resend OTP in <span className="font-semibold text-emerald-600">{countdown}s</span>
                        </p>
                      ) : (
                        <Button variant="link" className="text-emerald-600 text-xs p-0 h-auto" onClick={handleResendOtp}>
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Resend OTP
                        </Button>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      className="w-full text-xs"
                      onClick={() => setPhoneStep('input')}
                    >
                      <ArrowLeft className="h-3 w-3 mr-1" />
                      Change Phone Number
                    </Button>
                  </div>
                )}

                {phoneStep === 'verified' && (
                  <div className="space-y-5">
                    <div className="text-center space-y-2">
                      <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mx-auto">
                        <CheckCircle className="h-6 w-6 text-emerald-600" />
                      </div>
                      <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                        {countryCode} {phoneNumber}
                      </p>
                    </div>

                    <Separator />

                    {/* WhatsApp Opt-in */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MessageCircle className="h-4 w-4 text-emerald-600" />
                          <div>
                            <p className="text-sm font-medium">WhatsApp Notifications</p>
                            <p className="text-xs text-muted-foreground">Receive updates on WhatsApp</p>
                          </div>
                        </div>
                        <Switch checked={whatsappOptIn} onCheckedChange={setWhatsappOptIn} />
                      </div>

                      {whatsappOptIn && (
                        <Alert className="bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800">
                          <AlertDescription className="text-xs text-emerald-700 dark:text-emerald-400">
                            WhatsApp messages will be sent via Twilio WhatsApp Business API. Standard messaging rates may apply.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>

                    <Separator />

                    {/* SMS Preferences */}
                    <div className="space-y-3">
                      <p className="text-sm font-medium flex items-center gap-2">
                        <Bell className="h-4 w-4 text-muted-foreground" />
                        SMS Preferences
                      </p>
                      {[
                        { key: 'transactional' as const, label: 'Transactional SMS', desc: 'Payment confirmations, enrollment receipts' },
                        { key: 'promotional' as const, label: 'Promotional SMS', desc: 'New courses, offers, discounts' },
                        { key: 'reminders' as const, label: 'Reminders', desc: 'Class schedules, assignment deadlines' },
                      ].map(pref => (
                        <div key={pref.key} className="flex items-center justify-between">
                          <div>
                            <p className="text-sm">{pref.label}</p>
                            <p className="text-xs text-muted-foreground">{pref.desc}</p>
                          </div>
                          <Checkbox
                            checked={smsPrefs[pref.key]}
                            onCheckedChange={v => setSmsPrefs(p => ({ ...p, [pref.key]: !!v }))}
                          />
                        </div>
                      ))}
                    </div>

                    <Button
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => navigate('login')}
                    >
                      Continue to Login
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────────── MAIN EXPORT ───────────────────────────── */

export function CommonScreens() {
  const { currentView } = useAppStore()

  switch (currentView) {
    case 'otp':
      return <OTPVerificationScreen />
    case 'phone-verification':
      return <PhoneVerificationScreen />
    case 'forgot-password':
      return <ForgotPasswordScreen />
    case 'reset-password':
      return <ResetPasswordScreen />
    case 'terms':
      return <TermsScreen />
    case 'privacy':
      return <PrivacyScreen />
    case 'refund-policy':
      return <RefundPolicyScreen />
    case 'community-guidelines':
      return <CommunityGuidelinesScreen />
    case 'about':
      return <AboutScreen />
    case 'error':
      return <ErrorScreen />
    default:
      return null
  }
}
