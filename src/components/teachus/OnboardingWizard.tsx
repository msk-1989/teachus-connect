'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/hooks/use-toast'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Camera,
  Upload,
  Sparkles,
  GraduationCap,
  BookOpen,
  Users,
  Building,
  User,
  MapPin,
  Globe,
  Loader2,
} from 'lucide-react'

const interestOptions = [
  'Programming', 'Mathematics', 'Science', 'Languages', 'Business',
  'Arts', 'Music', 'Sports', 'AI & ML', 'Web Development',
  'Mobile Development', 'Data Science', 'Cybersecurity', 'Cloud Computing',
  'Digital Marketing', 'Finance', 'Photography', 'Writing',
]

const languageOptions = ['English', 'Hindi', 'Arabic', 'Spanish', 'French', 'German', 'Mandarin', 'Japanese']

const educationLevels = ['High School', 'Undergraduate', 'Postgraduate', 'Doctoral', 'Other']
const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say']
const qualificationOptions = ['Bachelor\'s', 'Master\'s', 'PhD', 'Diploma', 'Certification', 'Other']
const experienceOptions = ['0-1 years', '1-3 years', '3-5 years', '5-10 years', '10+ years']
const specializationOptions = [
  'Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Biology',
  'English', 'Business', 'Economics', 'History', 'Art & Design',
  'Music', 'Physical Education', 'Medicine', 'Law', 'Engineering',
]

export function OnboardingWizard() {
  const { currentUser, setShowOnboarding } = useAppStore()
  const { toast } = useToast()

  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  // Step 3 form data
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [gender, setGender] = useState('')
  const [educationLevel, setEducationLevel] = useState('')
  const [selectedInterests, setSelectedInterests] = useState<string[]>([])
  const [bio, setBio] = useState('')
  const [qualification, setQualification] = useState('')
  const [experience, setExperience] = useState('')
  const [specialization, setSpecialization] = useState('')
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([])
  const [occupation, setOccupation] = useState('')
  const [address, setAddress] = useState('')
  const [instituteDescription, setInstituteDescription] = useState('')
  const [instituteAddress, setInstituteAddress] = useState('')

  const role = currentUser?.role || 'student'
  const userName = currentUser?.name || 'there'

  const totalSteps = 4
  const progress = ((currentStep + 1) / totalSteps) * 100

  const getRoleIcon = () => {
    switch (role) {
      case 'student': return BookOpen
      case 'teacher': return GraduationCap
      case 'parent': return Users
      case 'institute': return Building
      default: return User
    }
  }

  const getRoleLabel = () => {
    switch (role) {
      case 'student': return 'Student'
      case 'teacher': return 'Teacher'
      case 'parent': return 'Parent'
      case 'institute': return 'Institute'
      default: return 'User'
    }
  }

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    )
  }

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages(prev =>
      prev.includes(lang)
        ? prev.filter(l => l !== lang)
        : [...prev, lang]
    )
  }

  const handlePhotoUpload = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setAvatarPreview(reader.result as string)
        }
        reader.readAsDataURL(file)
      }
    }
    input.click()
  }

  const handleComplete = async () => {
    setIsSubmitting(true)
    try {
      const profileData: Record<string, unknown> = {
        onboardingCompleted: true,
      }

      // Add role-specific data
      if (role === 'student') {
        if (dateOfBirth) profileData.dateOfBirth = dateOfBirth
        if (gender) profileData.gender = gender.toLowerCase()
        if (educationLevel) profileData.educationLevel = educationLevel.toLowerCase().replace(' ', '_')
        if (selectedInterests.length > 0) profileData.interests = selectedInterests.join(',')
      } else if (role === 'teacher') {
        if (bio) profileData.bio = bio
        if (qualification) profileData.qualification = qualification
        if (experience) profileData.experience = experience
        if (specialization) profileData.specialization = specialization
        if (selectedLanguages.length > 0) profileData.languages = selectedLanguages.join(',')
      } else if (role === 'parent') {
        if (occupation) profileData.occupation = occupation
        if (address) profileData.address = address
      } else if (role === 'institute') {
        if (instituteDescription) profileData.instituteDescription = instituteDescription
        if (instituteAddress) profileData.address = instituteAddress
      }

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id,
          ...profileData,
        }),
      })

      if (res.ok) {
        // Update the local user state
        const store = useAppStore.getState()
        if (store.currentUser) {
          store.setUser({
            ...store.currentUser,
            onboardingCompleted: true,
          })
        }
        toast({ title: 'Setup Complete!', description: 'Your profile has been set up successfully.' })
        setShowOnboarding(false)
      } else {
        toast({ title: 'Error', description: 'Failed to save profile. Please try again.', variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Error', description: 'Something went wrong. Please try again.', variant: 'destructive' })
    }
    setIsSubmitting(false)
  }

  const handleSkipToEnd = () => {
    handleComplete()
  }

  const renderStep0 = () => {
    const RoleIcon = getRoleIcon()
    return (
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        className="text-center space-y-6"
      >
        <div className="flex justify-center">
          <div className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
            <RoleIcon className="h-12 w-12 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            Welcome, {userName}! 🎉
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            We&apos;re thrilled to have you on TeachUs Connect as a {getRoleLabel()}. 
            Let&apos;s set up your profile to get the most out of the platform.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto">
          {[
            { value: '10K+', label: 'Courses' },
            { value: '5K+', label: 'Teachers' },
            { value: '50K+', label: 'Students' },
          ].map((stat) => (
            <div key={stat.label} className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-bold text-emerald-600">{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </motion.div>
    )
  }

  const renderStep1 = () => (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-xl font-bold mb-1">Add Your Photo</h2>
        <p className="text-sm text-muted-foreground">Help others recognize you on the platform</p>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div
          className="relative group cursor-pointer"
          onClick={handlePhotoUpload}
        >
          <Avatar className="w-32 h-32 border-4 border-muted">
            {avatarPreview ? (
              <AvatarImage src={avatarPreview} alt="Profile" />
            ) : null}
            <AvatarFallback className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 text-3xl">
              {userName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera className="h-8 w-8 text-white" />
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handlePhotoUpload}
          className="gap-2"
        >
          <Upload className="h-4 w-4" />
          Upload Photo
        </Button>

        <p className="text-xs text-muted-foreground">
          JPG, PNG or GIF. Max 5MB.
        </p>
      </div>

      <div className="flex justify-center">
        <button
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => setCurrentStep(2)}
        >
          Skip for now →
        </button>
      </div>
    </motion.div>
  )

  const renderStudentStep2 = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="dob">Date of Birth</Label>
        <Input
          id="dob"
          type="date"
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label>Gender</Label>
        <Select value={gender} onValueChange={setGender}>
          <SelectTrigger>
            <SelectValue placeholder="Select gender" />
          </SelectTrigger>
          <SelectContent>
            {genderOptions.map((g) => (
              <SelectItem key={g} value={g}>{g}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Education Level</Label>
        <Select value={educationLevel} onValueChange={setEducationLevel}>
          <SelectTrigger>
            <SelectValue placeholder="Select education level" />
          </SelectTrigger>
          <SelectContent>
            {educationLevels.map((e) => (
              <SelectItem key={e} value={e}>{e}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Interests (select all that apply)</Label>
        <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
          {interestOptions.map((interest) => (
            <Badge
              key={interest}
              variant={selectedInterests.includes(interest) ? 'default' : 'outline'}
              className={`cursor-pointer transition-all ${
                selectedInterests.includes(interest)
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'hover:border-emerald-300'
              }`}
              onClick={() => toggleInterest(interest)}
            >
              {interest}
              {selectedInterests.includes(interest) && <Check className="ml-1 h-3 w-3" />}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  )

  const renderTeacherStep2 = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          id="bio"
          placeholder="Tell students about yourself, your teaching style, and what makes your courses unique..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label>Qualification</Label>
        <Select value={qualification} onValueChange={setQualification}>
          <SelectTrigger>
            <SelectValue placeholder="Select qualification" />
          </SelectTrigger>
          <SelectContent>
            {qualificationOptions.map((q) => (
              <SelectItem key={q} value={q}>{q}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Experience</Label>
        <Select value={experience} onValueChange={setExperience}>
          <SelectTrigger>
            <SelectValue placeholder="Select experience" />
          </SelectTrigger>
          <SelectContent>
            {experienceOptions.map((e) => (
              <SelectItem key={e} value={e}>{e}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Specialization</Label>
        <Select value={specialization} onValueChange={setSpecialization}>
          <SelectTrigger>
            <SelectValue placeholder="Select specialization" />
          </SelectTrigger>
          <SelectContent>
            {specializationOptions.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Languages (select all that apply)</Label>
        <div className="flex flex-wrap gap-2">
          {languageOptions.map((lang) => (
            <Badge
              key={lang}
              variant={selectedLanguages.includes(lang) ? 'default' : 'outline'}
              className={`cursor-pointer transition-all ${
                selectedLanguages.includes(lang)
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'hover:border-emerald-300'
              }`}
              onClick={() => toggleLanguage(lang)}
            >
              {lang}
              {selectedLanguages.includes(lang) && <Check className="ml-1 h-3 w-3" />}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  )

  const renderParentStep2 = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="occupation">Occupation</Label>
        <Input
          id="occupation"
          type="text"
          placeholder="e.g., Software Engineer, Doctor, Teacher"
          value={occupation}
          onChange={(e) => setOccupation(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="parent-address">Address</Label>
        <Textarea
          id="parent-address"
          placeholder="Enter your address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          rows={3}
        />
      </div>

      <div className="rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800 p-4">
        <div className="flex items-start gap-2">
          <Sparkles className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
          <div>
            <p className="text-sm font-medium mb-1">Link Your Child&apos;s Account</p>
            <p className="text-xs text-muted-foreground">
              After completing setup, you can link your child&apos;s account from your dashboard using their Student ID or an invite code sent by their teacher.
            </p>
          </div>
        </div>
      </div>
    </div>
  )

  const renderInstituteStep2 = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="institute-desc">Institute Description</Label>
        <Textarea
          id="institute-desc"
          placeholder="Describe your institute, its mission, and what makes it special..."
          value={instituteDescription}
          onChange={(e) => setInstituteDescription(e.target.value)}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label>Institute Logo</Label>
        <div
          className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-colors"
          onClick={() => {
            toast({ title: 'Coming Soon', description: 'Logo upload will be available in your dashboard.' })
          }}
        >
          <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">Click to upload logo</p>
          <p className="text-xs text-muted-foreground">PNG, JPG up to 2MB</p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="institute-addr">Address</Label>
        <Textarea
          id="institute-addr"
          placeholder="Enter your institute's address"
          value={instituteAddress}
          onChange={(e) => setInstituteAddress(e.target.value)}
          rows={3}
        />
      </div>
    </div>
  )

  const renderStep2 = () => (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="space-y-4"
    >
      <div className="text-center mb-2">
        <h2 className="text-xl font-bold mb-1">Personal Details</h2>
        <p className="text-sm text-muted-foreground">
          Help us personalize your experience
        </p>
      </div>

      {role === 'student' && renderStudentStep2()}
      {role === 'teacher' && renderTeacherStep2()}
      {role === 'parent' && renderParentStep2()}
      {role === 'institute' && renderInstituteStep2()}
    </motion.div>
  )

  const renderStep3 = () => {
    const getActionButtons = () => {
      switch (role) {
        case 'student':
          return [
            { label: 'Browse Courses', icon: BookOpen, primary: true },
            { label: 'Complete Profile', icon: User, primary: false },
          ]
        case 'teacher':
          return [
            { label: 'Submit Verification', icon: Check, primary: true },
            { label: 'Create Course', icon: GraduationCap, primary: false },
          ]
        case 'parent':
          return [
            { label: 'Link Child Account', icon: Users, primary: true },
          ]
        case 'institute':
          return [
            { label: 'Choose Subscription Plan', icon: Sparkles, primary: true },
          ]
        default:
          return []
      }
    }

    const actions = getActionButtons()

    return (
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        className="text-center space-y-6"
      >
        <div className="flex justify-center">
          <div className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
            <Check className="h-12 w-12 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            You&apos;re All Set! 🎊
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Congratulations, {userName}! Your {getRoleLabel()} account is ready. 
            Start exploring everything TeachUs Connect has to offer.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
          {actions.map((action) => {
            const ActionIcon = action.icon
            return (
              <Button
                key={action.label}
                className={action.primary ? 'bg-emerald-600 hover:bg-emerald-700 text-white gap-2' : 'gap-2'}
                variant={action.primary ? 'default' : 'outline'}
                onClick={() => handleComplete()}
              >
                <ActionIcon className="h-4 w-4" />
                {action.label}
              </Button>
            )
          })}
        </div>

        <p className="text-xs text-muted-foreground">
          You can always update your profile details from your dashboard settings.
        </p>
      </motion.div>
    )
  }

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0: return renderStep0()
      case 1: return renderStep1()
      case 2: return renderStep2()
      case 3: return renderStep3()
      default: return null
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg bg-background rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header with progress */}
        <div className="p-6 pb-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-600">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-sm">
                Teach<span className="text-emerald-600">Us</span>
              </span>
            </div>
            <Badge variant="secondary" className="text-xs">
              Step {currentStep + 1} of {totalSteps}
            </Badge>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        {/* Content */}
        <div className="p-6 min-h-[400px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {renderCurrentStep()}
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="p-6 pt-0 flex items-center justify-between">
          <div>
            {currentStep > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                className="gap-1"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {currentStep < 3 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSkipToEnd}
                className="text-muted-foreground"
              >
                Skip Setup
              </Button>
            )}

            {currentStep < 3 && (
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                onClick={() => setCurrentStep(currentStep + 1)}
                disabled={isSubmitting}
              >
                {currentStep === 2 ? 'Complete' : 'Continue'}
                {currentStep === 2 ? (
                  isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
              </Button>
            )}

            {currentStep === 3 && (
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                onClick={handleComplete}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
