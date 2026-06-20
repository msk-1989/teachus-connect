'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/hooks/use-toast'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import {
  GraduationCap,
  Mail,
  Lock,
  Phone,
  User,
  Building,
  BookOpen,
  Users,
  ArrowLeft,
  Loader2,
  Eye,
  EyeOff,
  Globe,
  Sparkles,
  AlertCircle,
  Shield,
  CheckCircle,
  FileText,
  Wifi,
  Zap,
  TrendingUp,
  BarChart3,
  Wallet,
} from 'lucide-react'

type AuthMode = 'login' | 'register' | 'otp'
type UserRole = 'student' | 'teacher' | 'parent' | 'institute'

const roleOptions: { value: UserRole; label: string; icon: typeof BookOpen }[] = [
  { value: 'student', label: 'Student', icon: BookOpen },
  { value: 'teacher', label: 'Teacher', icon: GraduationCap },
  { value: 'parent', label: 'Parent', icon: Users },
  { value: 'institute', label: 'Institute', icon: Building },
]

const countries = [
  { value: 'IN', label: 'India', currency: 'INR' },
  { value: 'US', label: 'USA', currency: 'USD' },
  { value: 'GB', label: 'UK', currency: 'GBP' },
  { value: 'AE', label: 'UAE', currency: 'AED' },
  { value: 'SA', label: 'Saudi Arabia', currency: 'SAR' },
  { value: 'QA', label: 'Qatar', currency: 'QAR' },
  { value: 'AU', label: 'Australia', currency: 'AUD' },
  { value: 'CA', label: 'Canada', currency: 'CAD' },
  { value: 'SG', label: 'Singapore', currency: 'SGD' },
  { value: 'DE', label: 'Germany', currency: 'EUR' },
]

const demoAccounts = [
  { role: 'Admin', email: 'admin@teachus.com', password: 'admin123', icon: User },
  { role: 'Student', email: 'student@teachus.com', password: 'student123', icon: BookOpen },
  { role: 'Teacher', email: 'teacher@teachus.com', password: 'teacher123', icon: GraduationCap },
  { role: 'Parent', email: 'parent@teachus.com', password: 'parent123', icon: Users },
  { role: 'Institute', email: 'institute@teachus.com', password: 'institute123', icon: Building },
]

const roleBenefits: Record<UserRole, { title: string; description: string; perks: { icon: typeof BookOpen; text: string }[] }> = {
  student: {
    title: 'Unlock Your Potential',
    description: 'Access 10,000+ courses from expert teachers worldwide',
    perks: [
      { icon: BookOpen, text: '10,000+ courses across subjects' },
      { icon: Zap, text: 'AI-powered personalized learning' },
      { icon: Shield, text: 'Safe & verified learning environment' },
      { icon: Wallet, text: 'Affordable pricing & free courses' },
    ],
  },
  teacher: {
    title: 'Share Your Expertise',
    description: 'Teach millions of students & earn from anywhere',
    perks: [
      { icon: TrendingUp, text: 'Reach millions of students globally' },
      { icon: Wallet, text: 'Earn competitive revenue share' },
      { icon: BarChart3, text: 'Detailed analytics & insights' },
      { icon: Shield, text: 'Verified teacher badge & profile' },
    ],
  },
  parent: {
    title: 'Stay Connected',
    description: "Monitor your child's learning progress in real-time",
    perks: [
      { icon: BarChart3, text: 'Real-time progress tracking' },
      { icon: Shield, text: 'Safe & monitored environment' },
      { icon: Users, text: 'Direct teacher communication' },
      { icon: CheckCircle, text: 'Attendance & grade reports' },
    ],
  },
  institute: {
    title: 'Go Digital',
    description: 'Manage your entire institution digitally',
    perks: [
      { icon: Building, text: 'Complete institution management' },
      { icon: Users, text: 'Manage teachers & students' },
      { icon: BarChart3, text: 'Advanced analytics dashboard' },
      { icon: Wallet, text: 'Flexible subscription plans' },
    ],
  },
}

export function AuthForm() {
  const { currentView, navigate, login, register, isLoading, setIsLoading } = useAppStore()
  const { toast } = useToast()

  const [mode, setMode] = useState<AuthMode>(currentView === 'register' ? 'register' : 'login')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [selectedRole, setSelectedRole] = useState<UserRole>('student')

  // Login form state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Student registration
  const [studentFirstName, setStudentFirstName] = useState('')
  const [studentLastName, setStudentLastName] = useState('')
  const [studentEmail, setStudentEmail] = useState('')
  const [studentPhone, setStudentPhone] = useState('')
  const [studentCountry, setStudentCountry] = useState('IN')
  const [studentPassword, setStudentPassword] = useState('')
  const [studentConfirmPassword, setStudentConfirmPassword] = useState('')

  // Teacher registration
  const [teacherFullName, setTeacherFullName] = useState('')
  const [teacherEmail, setTeacherEmail] = useState('')
  const [teacherPhone, setTeacherPhone] = useState('')
  const [teacherCountry, setTeacherCountry] = useState('IN')
  const [teacherPassword, setTeacherPassword] = useState('')
  const [teacherConfirmPassword, setTeacherConfirmPassword] = useState('')
  const [teacherAgreeVerification, setTeacherAgreeVerification] = useState(false)

  // Parent registration
  const [parentFullName, setParentFullName] = useState('')
  const [parentEmail, setParentEmail] = useState('')
  const [parentPhone, setParentPhone] = useState('')
  const [parentCountry, setParentCountry] = useState('IN')
  const [parentPassword, setParentPassword] = useState('')
  const [parentConfirmPassword, setParentConfirmPassword] = useState('')

  // Institute registration
  const [instituteName, setInstituteName] = useState('')
  const [instituteContactPerson, setInstituteContactPerson] = useState('')
  const [instituteEmail, setInstituteEmail] = useState('')
  const [institutePhone, setInstitutePhone] = useState('')
  const [instituteCountry, setInstituteCountry] = useState('IN')
  const [instituteWebsite, setInstituteWebsite] = useState('')
  const [institutePassword, setInstitutePassword] = useState('')
  const [instituteConfirmPassword, setInstituteConfirmPassword] = useState('')

  const getCurrencyForCountry = (countryCode: string) => {
    return countries.find(c => c.value === countryCode)?.currency || 'USD'
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!loginEmail.trim() || !loginPassword.trim()) {
      toast({ title: 'Missing Fields', description: 'Please enter both email and password.', variant: 'destructive' })
      return
    }

    setIsLoading(true)
    const success = await login(loginEmail.trim(), loginPassword)
    setIsLoading(false)

    if (success) {
      toast({ title: 'Welcome back!', description: 'You have logged in successfully.' })
    } else {
      toast({ title: 'Login Failed', description: 'Invalid email or password. Please try again.', variant: 'destructive' })
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    let name = ''
    let email = ''
    let phone = ''
    let password = ''
    let confirmPassword = ''
    let country = ''

    if (selectedRole === 'student') {
      name = `${studentFirstName.trim()} ${studentLastName.trim()}`.trim()
      email = studentEmail.trim()
      phone = studentPhone.trim()
      password = studentPassword
      confirmPassword = studentConfirmPassword
      country = studentCountry
      if (!studentFirstName.trim() || !studentLastName.trim() || !email || !password) {
        toast({ title: 'Missing Fields', description: 'Please fill in all required fields.', variant: 'destructive' })
        return
      }
    } else if (selectedRole === 'teacher') {
      name = teacherFullName.trim()
      email = teacherEmail.trim()
      phone = teacherPhone.trim()
      password = teacherPassword
      confirmPassword = teacherConfirmPassword
      country = teacherCountry
      if (!name || !email || !password) {
        toast({ title: 'Missing Fields', description: 'Please fill in all required fields.', variant: 'destructive' })
        return
      }
      if (!teacherAgreeVerification) {
        toast({ title: 'Verification Required', description: 'Please agree to submit identity verification documents.', variant: 'destructive' })
        return
      }
    } else if (selectedRole === 'parent') {
      name = parentFullName.trim()
      email = parentEmail.trim()
      phone = parentPhone.trim()
      password = parentPassword
      confirmPassword = parentConfirmPassword
      country = parentCountry
      if (!name || !email || !password) {
        toast({ title: 'Missing Fields', description: 'Please fill in all required fields.', variant: 'destructive' })
        return
      }
    } else if (selectedRole === 'institute') {
      name = instituteContactPerson.trim()
      email = instituteEmail.trim()
      phone = institutePhone.trim()
      password = institutePassword
      confirmPassword = instituteConfirmPassword
      country = instituteCountry
      if (!instituteName.trim() || !name || !email || !password) {
        toast({ title: 'Missing Fields', description: 'Please fill in all required fields.', variant: 'destructive' })
        return
      }
    }

    if (password !== confirmPassword) {
      toast({ title: 'Password Mismatch', description: 'Passwords do not match. Please try again.', variant: 'destructive' })
      return
    }

    if (password.length < 6) {
      toast({ title: 'Weak Password', description: 'Password must be at least 6 characters long.', variant: 'destructive' })
      return
    }

    setIsLoading(true)
    const success = await register({
      name,
      firstName: selectedRole === 'student' ? studentFirstName.trim() : name,
      lastName: selectedRole === 'student' ? studentLastName.trim() : '',
      email,
      phone,
      password,
      role: selectedRole,
      country,
      currency: getCurrencyForCountry(country),
      instituteName: selectedRole === 'institute' ? instituteName.trim() : undefined,
      website: selectedRole === 'institute' ? instituteWebsite.trim() : undefined,
    })
    setIsLoading(false)

    if (success) {
      toast({ title: 'Account Created!', description: 'Welcome to TeachUs Connect!' })
    } else {
      toast({ title: 'Registration Failed', description: 'Could not create account. Email may already be in use.', variant: 'destructive' })
    }
  }

  const handleDemoLogin = async (email: string, password: string) => {
    setIsLoading(true)
    const success = await login(email, password)
    setIsLoading(false)

    if (success) {
      toast({ title: 'Demo Login', description: 'Logged in with demo account!' })
    } else {
      toast({ title: 'Demo Login Failed', description: 'Could not log in with demo account. Please try seeding the database first.', variant: 'destructive' })
    }
  }

  const renderStudentForm = () => (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="student-first-name">First Name *</Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="student-first-name"
              type="text"
              placeholder="John"
              value={studentFirstName}
              onChange={(e) => setStudentFirstName(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="student-last-name">Last Name *</Label>
          <Input
            id="student-last-name"
            type="text"
            placeholder="Doe"
            value={studentLastName}
            onChange={(e) => setStudentLastName(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="student-email">Email *</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="student-email"
            type="email"
            placeholder="you@example.com"
            value={studentEmail}
            onChange={(e) => setStudentEmail(e.target.value)}
            className="pl-10"
            autoComplete="email"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="student-phone">Mobile *</Label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="student-phone"
            type="tel"
            placeholder="+91 98765 43210"
            value={studentPhone}
            onChange={(e) => setStudentPhone(e.target.value)}
            className="pl-10"
            autoComplete="tel"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="student-country">Country *</Label>
        <Select value={studentCountry} onValueChange={setStudentCountry}>
          <SelectTrigger className="pl-10 relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map((c) => (
              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  )

  const renderTeacherForm = () => (
    <>
      <div className="space-y-2">
        <Label htmlFor="teacher-name">Full Name *</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="teacher-name"
            type="text"
            placeholder="Dr. Jane Smith"
            value={teacherFullName}
            onChange={(e) => setTeacherFullName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="teacher-email">Email *</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="teacher-email"
            type="email"
            placeholder="you@example.com"
            value={teacherEmail}
            onChange={(e) => setTeacherEmail(e.target.value)}
            className="pl-10"
            autoComplete="email"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="teacher-phone">Mobile *</Label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="teacher-phone"
            type="tel"
            placeholder="+1 (555) 000-0000"
            value={teacherPhone}
            onChange={(e) => setTeacherPhone(e.target.value)}
            className="pl-10"
            autoComplete="tel"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="teacher-country">Country *</Label>
        <Select value={teacherCountry} onValueChange={setTeacherCountry}>
          <SelectTrigger className="pl-10 relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map((c) => (
              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-start space-x-3 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-3">
        <Checkbox
          id="teacher-verify"
          checked={teacherAgreeVerification}
          onCheckedChange={(checked) => setTeacherAgreeVerification(checked === true)}
          className="mt-0.5"
        />
        <div className="space-y-1 leading-none">
          <label htmlFor="teacher-verify" className="text-sm font-medium cursor-pointer">
            I agree to submit identity verification documents
          </label>
          <p className="text-xs text-muted-foreground flex items-start gap-1">
            <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-600" />
            After registration, you&apos;ll need to verify your identity before you can publish courses
          </p>
        </div>
      </div>
    </>
  )

  const renderParentForm = () => (
    <>
      <div className="space-y-2">
        <Label htmlFor="parent-name">Full Name *</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="parent-name"
            type="text"
            placeholder="Robert Johnson"
            value={parentFullName}
            onChange={(e) => setParentFullName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="parent-email">Email *</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="parent-email"
            type="email"
            placeholder="you@example.com"
            value={parentEmail}
            onChange={(e) => setParentEmail(e.target.value)}
            className="pl-10"
            autoComplete="email"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="parent-phone">Mobile *</Label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="parent-phone"
            type="tel"
            placeholder="+1 (555) 000-0000"
            value={parentPhone}
            onChange={(e) => setParentPhone(e.target.value)}
            className="pl-10"
            autoComplete="tel"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="parent-country">Country *</Label>
        <Select value={parentCountry} onValueChange={setParentCountry}>
          <SelectTrigger className="pl-10 relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map((c) => (
              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800 p-3">
        <div className="flex items-start gap-2">
          <Sparkles className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
          <p className="text-xs text-muted-foreground">
            After registration, you can link your child&apos;s account using their Student ID or Invite Code
          </p>
        </div>
      </div>
    </>
  )

  const renderInstituteForm = () => (
    <>
      <div className="space-y-2">
        <Label htmlFor="institute-name">Institute Name *</Label>
        <div className="relative">
          <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="institute-name"
            type="text"
            placeholder="Acme Education Institute"
            value={instituteName}
            onChange={(e) => setInstituteName(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="institute-contact">Contact Person *</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="institute-contact"
            type="text"
            placeholder="Jane Smith"
            value={instituteContactPerson}
            onChange={(e) => setInstituteContactPerson(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="institute-email">Email *</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="institute-email"
            type="email"
            placeholder="contact@institute.com"
            value={instituteEmail}
            onChange={(e) => setInstituteEmail(e.target.value)}
            className="pl-10"
            autoComplete="email"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="institute-phone">Mobile *</Label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="institute-phone"
            type="tel"
            placeholder="+1 (555) 000-0000"
            value={institutePhone}
            onChange={(e) => setInstitutePhone(e.target.value)}
            className="pl-10"
            autoComplete="tel"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="institute-country">Country *</Label>
        <Select value={instituteCountry} onValueChange={setInstituteCountry}>
          <SelectTrigger className="pl-10 relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <SelectValue placeholder="Select country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map((c) => (
              <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="institute-website">Website (Optional)</Label>
        <div className="relative">
          <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="institute-website"
            type="url"
            placeholder="https://www.institute.com"
            value={instituteWebsite}
            onChange={(e) => setInstituteWebsite(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-3">
        <div className="flex items-start gap-2">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600" />
          <p className="text-xs text-muted-foreground">
            After registration, your institute will need to be verified before full access
          </p>
        </div>
      </div>
    </>
  )

  const getPasswordFields = () => {
    const isStudent = selectedRole === 'student'
    const isTeacher = selectedRole === 'teacher'
    const isParent = selectedRole === 'parent'
    const isInstitute = selectedRole === 'institute'

    const passwordValue = isStudent ? studentPassword : isTeacher ? teacherPassword : isParent ? parentPassword : institutePassword
    const confirmPasswordValue = isStudent ? studentConfirmPassword : isTeacher ? teacherConfirmPassword : isParent ? parentConfirmPassword : instituteConfirmPassword
    const setPassword = isStudent ? setStudentPassword : isTeacher ? setTeacherPassword : isParent ? setParentPassword : setInstitutePassword
    const setConfirmPassword = isStudent ? setStudentConfirmPassword : isTeacher ? setTeacherConfirmPassword : isParent ? setParentConfirmPassword : setInstituteConfirmPassword

    return (
      <>
        <div className="space-y-2">
          <Label htmlFor="reg-password">Password *</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="At least 6 characters"
              value={passwordValue}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reg-confirm-password">Confirm Password *</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="reg-confirm-password"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={confirmPasswordValue}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="pl-10 pr-10"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </>
    )
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-background" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-200/30 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-200/30 rounded-full blur-3xl" />

      {/* Back button */}
      <div className="relative z-10 p-4 sm:p-6">
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => navigate('landing')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>
      </div>

      <div className="relative z-10 flex-1 flex items-start justify-center px-4 pb-8 sm:pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-5xl flex flex-col lg:flex-row gap-6 items-start"
        >
          {/* Role Benefits Panel (desktop) */}
          {mode === 'register' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="hidden lg:block w-[320px] shrink-0 sticky top-24"
            >
              <Card className="border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/80 to-teal-50/80 dark:from-emerald-950/30 dark:to-teal-950/20">
                <CardContent className="p-6">
                  {(() => {
                    const benefit = roleBenefits[selectedRole]
                    return (
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{benefit.title}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{benefit.description}</p>
                        </div>
                        <div className="space-y-3">
                          {benefit.perks.map((perk) => {
                            const Icon = perk.icon
                            return (
                              <div key={perk.text} className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center shrink-0">
                                  <Icon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <span className="text-sm font-medium">{perk.text}</span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })()}
                </CardContent>
              </Card>
            </motion.div>
          )
          }

          <div className="w-full lg:max-w-md">
          {/* Logo */}
          <div className="text-center mb-6">
            <div
              className="flex items-center justify-center gap-2 cursor-pointer mb-2"
              onClick={() => navigate('landing')}
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-600">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold">
                Teach<span className="text-emerald-600">Us</span> Connect
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {mode === 'login' ? 'Welcome back! Sign in to continue.' : 'Create your account and start learning.'}
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <Button
              variant={mode === 'login' ? 'default' : 'ghost'}
              size="sm"
              className={mode === 'login' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}
              onClick={() => setMode('login')}
            >
              Sign In
            </Button>
            <Button
              variant={mode === 'register' ? 'default' : 'ghost'}
              size="sm"
              className={mode === 'register' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}
              onClick={() => setMode('register')}
            >
              Register
            </Button>
          </div>

          <Card className="border shadow-lg">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl">
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </CardTitle>
              <CardDescription>
                {mode === 'login'
                  ? 'Enter your credentials to access your account'
                  : 'Fill in the details below to get started'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {mode === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email or Phone</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="login-email"
                        type="text"
                        placeholder="you@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="pl-10"
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="pl-10 pr-10"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      className="text-sm text-emerald-600 hover:underline font-medium"
                      onClick={() => navigate('phone-verification')}
                    >
                      Verify Phone
                    </button>
                    <button
                      type="button"
                      className="text-sm text-emerald-600 hover:underline font-medium"
                      onClick={() => navigate('forgot-password')}
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Signing In...
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  {/* Role Selector */}
                  <div className="space-y-2">
                    <Label>I am a...</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {roleOptions.map((role) => {
                        const Icon = role.icon
                        return (
                          <button
                            key={role.value}
                            type="button"
                            onClick={() => setSelectedRole(role.value)}
                            className={`flex items-center gap-2 p-3 rounded-lg border text-sm font-medium transition-all ${
                              selectedRole === role.value
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700'
                                : 'border-border hover:border-emerald-300 dark:hover:border-emerald-700'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            {role.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <Separator />

                  {/* Role-specific fields */}
                  {selectedRole === 'student' && renderStudentForm()}
                  {selectedRole === 'teacher' && renderTeacherForm()}
                  {selectedRole === 'parent' && renderParentForm()}
                  {selectedRole === 'institute' && renderInstituteForm()}

                  <Separator />

                  {/* Password fields (common) */}
                  {getPasswordFields()}

                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Demo Accounts */}
          <div className="mt-6">
            <Card className="border-dashed">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-sm font-semibold">Quick Demo Login</CardTitle>
                  <Badge variant="secondary" className="text-xs">Demo</Badge>
                </div>
                <CardDescription className="text-xs">
                  Try out the platform with pre-configured demo accounts
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {demoAccounts.map((account) => {
                    const Icon = account.icon
                    return (
                      <Button
                        key={account.role}
                        variant="outline"
                        size="sm"
                        className="text-xs h-auto py-2 px-2 flex items-center gap-1.5 justify-center"
                        onClick={() => handleDemoLogin(account.email, account.password)}
                        disabled={isLoading}
                      >
                        <Icon className="h-3.5 w-3.5 text-emerald-600" />
                        {account.role}
                      </Button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Toggle mode link */}
          <p className="text-center text-sm text-muted-foreground mt-4">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  className="text-emerald-600 hover:underline font-medium"
                  onClick={() => setMode('register')}
                >
                  Register
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  className="text-emerald-600 hover:underline font-medium"
                  onClick={() => setMode('login')}
                >
                  Sign In
                </button>
              </>
            )}
          </p>

          {/* Terms & Privacy */}
          <p className="text-center text-xs text-muted-foreground mt-3">
            By continuing, you agree to our{' '}
            <button
              className="text-emerald-600 hover:underline"
              onClick={() => navigate('terms')}
            >
              Terms & Conditions
            </button>{' '}
            and{' '}
            <button
              className="text-emerald-600 hover:underline"
              onClick={() => navigate('privacy')}
            >
              Privacy Policy
            </button>
          </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
