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
} from 'lucide-react'

type AuthMode = 'login' | 'register'
type UserRole = 'student' | 'teacher' | 'parent' | 'institute'

const roleOptions: { value: UserRole; label: string; icon: typeof BookOpen }[] = [
  { value: 'student', label: 'Student', icon: BookOpen },
  { value: 'teacher', label: 'Teacher', icon: GraduationCap },
  { value: 'parent', label: 'Parent', icon: Users },
  { value: 'institute', label: 'Institute', icon: Building },
]

const demoAccounts = [
  { role: 'Admin', email: 'admin@teachus.com', password: 'admin123', icon: User },
  { role: 'Student', email: 'student@teachus.com', password: 'student123', icon: BookOpen },
  { role: 'Teacher', email: 'teacher@teachus.com', password: 'teacher123', icon: GraduationCap },
  { role: 'Parent', email: 'parent@teachus.com', password: 'parent123', icon: Users },
  { role: 'Institute', email: 'institute@teachus.com', password: 'institute123', icon: Building },
]

export function AuthForm() {
  const { currentView, setCurrentView, login, register, isLoading, setIsLoading } = useAppStore()
  const { toast } = useToast()

  const [mode, setMode] = useState<AuthMode>(currentView === 'register' ? 'register' : 'login')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [selectedRole, setSelectedRole] = useState<UserRole>('student')

  // Login form state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Register form state
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regConfirmPassword, setRegConfirmPassword] = useState('')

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

    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      toast({ title: 'Missing Fields', description: 'Please fill in all required fields.', variant: 'destructive' })
      return
    }

    if (regPassword !== regConfirmPassword) {
      toast({ title: 'Password Mismatch', description: 'Passwords do not match. Please try again.', variant: 'destructive' })
      return
    }

    if (regPassword.length < 6) {
      toast({ title: 'Weak Password', description: 'Password must be at least 6 characters long.', variant: 'destructive' })
      return
    }

    setIsLoading(true)
    const success = await register({
      name: regName.trim(),
      email: regEmail.trim(),
      phone: regPhone.trim(),
      password: regPassword,
      role: selectedRole,
      country: 'US',
      currency: 'USD',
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
          onClick={() => setCurrentView('landing')}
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
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="text-center mb-6">
            <div
              className="flex items-center justify-center gap-2 cursor-pointer mb-2"
              onClick={() => setCurrentView('landing')}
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

                  <div className="space-y-2">
                    <Label htmlFor="reg-name">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="reg-name"
                        type="text"
                        placeholder="John Doe"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reg-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="you@example.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="pl-10"
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reg-phone">Phone (Optional)</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="reg-phone"
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        className="pl-10"
                        autoComplete="tel"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reg-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="At least 6 characters"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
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
                    <Label htmlFor="reg-confirm-password">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="reg-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Re-enter your password"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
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
        </motion.div>
      </div>
    </div>
  )
}
