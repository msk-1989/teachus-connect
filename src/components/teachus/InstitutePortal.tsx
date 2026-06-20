'use client'

import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/hooks/use-toast'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import {
  GraduationCap, Users, Wallet, TrendingUp, BookOpen, Calendar, CreditCard,
  Plus, Search, Upload, Settings, DollarSign, BarChart3, Clock, CheckCircle,
  AlertCircle, Eye, Edit, Trash2, UserPlus, BookMarked, Layers, Bell,
  Shield, FileText, XCircle, AlertTriangle, Star, Loader2, ArrowLeft,
  ChevronRight, Building, Palette, Globe, Mail, Phone, HelpCircle,
  Crown, Zap, Database, MapPin, Download, ArrowUpRight, Receipt,
  Cloud, CloudUpload, HardDrive, X, Check, Image as ImageIcon, Video as VideoIcon,
} from 'lucide-react'
import { useState, useMemo } from 'react'

// ─── Mock Data ────────────────────────────────────────────────────────────────

const mockStudents = [
  { id: 's1', name: 'Aarav Sharma', email: 'aarav.sharma@delhiacademy.in', phone: '+91 98765 43210', grade: 'Grade 10', section: 'A', enrolled: 5, attendance: 92, fees: 'paid', joinDate: '2024-04-01', parentName: 'Suresh Sharma', address: '12, Rajouri Garden, New Delhi', rollNo: 'DA2024-001' },
  { id: 's2', name: 'Priya Patel', email: 'priya.patel@delhiacademy.in', phone: '+91 87654 32109', grade: 'Grade 7', section: 'B', enrolled: 4, attendance: 96, fees: 'pending', joinDate: '2024-04-01', parentName: 'Rajesh Patel', address: '45, Vasant Kunj, New Delhi', rollNo: 'DA2024-023' },
  { id: 's3', name: 'Rahul Kumar', email: 'rahul.kumar@delhiacademy.in', phone: '+91 76543 21098', grade: 'Grade 10', section: 'A', enrolled: 5, attendance: 88, fees: 'paid', joinDate: '2023-04-01', parentName: 'Manoj Kumar', address: '78, Dwarka Sec-12, New Delhi', rollNo: 'DA2023-015' },
  { id: 's4', name: 'Sneha Gupta', email: 'sneha.gupta@delhiacademy.in', phone: '+91 65432 10987', grade: 'Grade 8', section: 'A', enrolled: 4, attendance: 94, fees: 'overdue', joinDate: '2024-04-01', parentName: 'Anil Gupta', address: '23, Rohini Sec-7, New Delhi', rollNo: 'DA2024-045' },
  { id: 's5', name: 'Vikram Singh', email: 'vikram.singh@delhiacademy.in', phone: '+91 54321 09876', grade: 'Grade 9', section: 'A', enrolled: 3, attendance: 91, fees: 'paid', joinDate: '2023-04-01', parentName: 'Harjeet Singh', address: '56, Janakpuri, New Delhi', rollNo: 'DA2023-032' },
  { id: 's6', name: 'Ananya Iyer', email: 'ananya.iyer@delhiacademy.in', phone: '+91 43210 98765', grade: 'Grade 6', section: 'B', enrolled: 4, attendance: 98, fees: 'paid', joinDate: '2024-04-01', parentName: 'Ramesh Iyer', address: '89, Safdarjung Enclave, New Delhi', rollNo: 'DA2024-056' },
  { id: 's7', name: 'Arjun Reddy', email: 'arjun.reddy@delhiacademy.in', phone: '+91 32109 87654', grade: 'Grade 9', section: 'B', enrolled: 3, attendance: 85, fees: 'pending', joinDate: '2024-07-15', parentName: 'Srikanth Reddy', address: '34, Hauz Khas, New Delhi', rollNo: 'DA2024-067' },
  { id: 's8', name: 'Meera Nair', email: 'meera.nair@delhiacademy.in', phone: '+91 21098 76543', grade: 'Grade 8', section: 'A', enrolled: 5, attendance: 97, fees: 'paid', joinDate: '2023-04-01', parentName: 'Sunil Nair', address: '67, Greater Kailash, New Delhi', rollNo: 'DA2023-048' },
  { id: 's9', name: 'Kabir Joshi', email: 'kabir.joshi@delhiacademy.in', phone: '+91 10987 65432', grade: 'Grade 6', section: 'A', enrolled: 4, attendance: 89, fees: 'overdue', joinDate: '2024-04-01', parentName: 'Deepak Joshi', address: '90, Pitampura, New Delhi', rollNo: 'DA2024-078' },
  { id: 's10', name: 'Diya Verma', email: 'diya.verma@delhiacademy.in', phone: '+91 09876 54321', grade: 'Grade 7', section: 'A', enrolled: 3, attendance: 93, fees: 'paid', joinDate: '2024-07-15', parentName: 'Prakash Verma', address: '15, Lajpat Nagar, New Delhi', rollNo: 'DA2024-089' },
]

const mockTeachers = [
  { id: 't1', name: 'Dr. Meera Joshi', email: 'meera.joshi@delhiacademy.in', phone: '+91 99887 76655', subjects: ['Mathematics', 'Physics'], rating: 4.8, students: 45, courses: 3, qualification: 'M.Sc Mathematics, B.Ed, PhD', experience: '12 years', schedule: 'Mon-Fri 8:00-2:00' },
  { id: 't2', name: 'Prof. Amit Verma', email: 'amit.verma@delhiacademy.in', phone: '+91 88776 65544', subjects: ['English', 'History'], rating: 4.5, students: 38, courses: 2, qualification: 'M.A English, B.Ed', experience: '8 years', schedule: 'Mon-Fri 9:00-3:00' },
  { id: 't3', name: 'Mrs. Kavita Nair', email: 'kavita.nair@delhiacademy.in', phone: '+91 77665 54433', subjects: ['Chemistry', 'Biology'], rating: 4.7, students: 42, courses: 3, qualification: 'M.Sc Chemistry, B.Ed', experience: '10 years', schedule: 'Mon-Fri 8:00-2:00' },
  { id: 't4', name: 'Mr. Rajesh Sharma', email: 'rajesh.sharma@delhiacademy.in', phone: '+91 66554 43322', subjects: ['Hindi', 'Sanskrit'], rating: 4.3, students: 50, courses: 2, qualification: 'M.A Hindi, B.Ed', experience: '15 years', schedule: 'Mon-Sat 8:00-1:00' },
  { id: 't5', name: 'Ms. Pooja Kapoor', email: 'pooja.kapoor@delhiacademy.in', phone: '+91 55443 32211', subjects: ['Computer Science', 'Mathematics'], rating: 4.6, students: 35, courses: 2, qualification: 'B.Tech CS, M.Tech', experience: '6 years', schedule: 'Mon-Fri 10:00-4:00' },
]

const mockCourses = [
  { id: 'co1', title: 'Advanced Mathematics', teacher: 'Dr. Meera Joshi', teacherId: 't1', students: 35, lessons: 24, published: true, category: 'Science', level: 'Advanced', fee: 8000 },
  { id: 'co2', title: 'English Literature', teacher: 'Prof. Amit Verma', teacherId: 't2', students: 28, lessons: 18, published: true, category: 'Humanities', level: 'Intermediate', fee: 5000 },
  { id: 'co3', title: 'Organic Chemistry', teacher: 'Mrs. Kavita Nair', teacherId: 't3', students: 22, lessons: 20, published: false, category: 'Science', level: 'Advanced', fee: 7000 },
  { id: 'co4', title: 'Modern Physics', teacher: 'Dr. Meera Joshi', teacherId: 't1', students: 30, lessons: 22, published: true, category: 'Science', level: 'Advanced', fee: 7500 },
  { id: 'co5', title: 'Hindi Sahitya', teacher: 'Mr. Rajesh Sharma', teacherId: 't4', students: 40, lessons: 16, published: true, category: 'Languages', level: 'Intermediate', fee: 4000 },
  { id: 'co6', title: 'Python Programming', teacher: 'Ms. Pooja Kapoor', teacherId: 't5', students: 32, lessons: 28, published: true, category: 'Technology', level: 'Beginner', fee: 9000 },
]

const mockBatches = [
  { id: 'b1', name: 'Morning Batch A', students: 25, timing: '8:00 AM - 12:00 PM', courses: 3, days: 'Mon-Fri', grades: 'Grade 6-8' },
  { id: 'b2', name: 'Morning Batch B', students: 20, timing: '8:00 AM - 12:00 PM', courses: 2, days: 'Mon-Fri', grades: 'Grade 9-10' },
  { id: 'b3', name: 'Afternoon Batch', students: 30, timing: '1:00 PM - 5:00 PM', courses: 4, days: 'Mon-Sat', grades: 'Grade 6-10' },
]

const mockTimetable = [
  { day: 'Monday', slots: [{ time: '8:00-9:00', subject: 'Mathematics', teacher: 'Dr. Joshi', room: 'Room 101' }, { time: '9:00-10:00', subject: 'English', teacher: 'Prof. Verma', room: 'Room 203' }, { time: '10:15-11:15', subject: 'Physics', teacher: 'Dr. Joshi', room: 'Lab 1' }, { time: '11:15-12:15', subject: 'Chemistry', teacher: 'Mrs. Nair', room: 'Lab 2' }, { time: '1:00-2:00', subject: 'Hindi', teacher: 'Mr. Sharma', room: 'Room 105' }, { time: '2:00-3:00', subject: 'CS', teacher: 'Ms. Kapoor', room: 'Comp Lab' }] },
  { day: 'Tuesday', slots: [{ time: '8:00-9:00', subject: 'English', teacher: 'Prof. Verma', room: 'Room 203' }, { time: '9:00-10:00', subject: 'Mathematics', teacher: 'Dr. Joshi', room: 'Room 101' }, { time: '10:15-11:15', subject: 'Biology', teacher: 'Mrs. Nair', room: 'Lab 2' }, { time: '11:15-12:15', subject: 'History', teacher: 'Prof. Verma', room: 'Room 204' }, { time: '1:00-2:00', subject: 'Chemistry', teacher: 'Mrs. Nair', room: 'Lab 2' }, { time: '2:00-3:00', subject: 'CS', teacher: 'Ms. Kapoor', room: 'Comp Lab' }] },
  { day: 'Wednesday', slots: [{ time: '8:00-9:00', subject: 'Physics', teacher: 'Dr. Joshi', room: 'Lab 1' }, { time: '9:00-10:00', subject: 'Hindi', teacher: 'Mr. Sharma', room: 'Room 105' }, { time: '10:15-11:15', subject: 'Mathematics', teacher: 'Dr. Joshi', room: 'Room 101' }, { time: '11:15-12:15', subject: 'English', teacher: 'Prof. Verma', room: 'Room 203' }, { time: '1:00-2:00', subject: 'Biology', teacher: 'Mrs. Nair', room: 'Lab 2' }, { time: '2:00-3:00', subject: 'CS', teacher: 'Ms. Kapoor', room: 'Comp Lab' }] },
  { day: 'Thursday', slots: [{ time: '8:00-9:00', subject: 'Chemistry', teacher: 'Mrs. Nair', room: 'Lab 2' }, { time: '9:00-10:00', subject: 'Mathematics', teacher: 'Dr. Joshi', room: 'Room 101' }, { time: '10:15-11:15', subject: 'History', teacher: 'Prof. Verma', room: 'Room 204' }, { time: '11:15-12:15', subject: 'Physics', teacher: 'Dr. Joshi', room: 'Lab 1' }, { time: '1:00-2:00', subject: 'Hindi', teacher: 'Mr. Sharma', room: 'Room 105' }, { time: '2:00-3:00', subject: 'English', teacher: 'Prof. Verma', room: 'Room 203' }] },
  { day: 'Friday', slots: [{ time: '8:00-9:00', subject: 'CS', teacher: 'Ms. Kapoor', room: 'Comp Lab' }, { time: '9:00-10:00', subject: 'Biology', teacher: 'Mrs. Nair', room: 'Lab 2' }, { time: '10:15-11:15', subject: 'English', teacher: 'Prof. Verma', room: 'Room 203' }, { time: '11:15-12:15', subject: 'Mathematics', teacher: 'Dr. Joshi', room: 'Room 101' }, { time: '1:00-2:00', subject: 'Physics', teacher: 'Dr. Joshi', room: 'Lab 1' }, { time: '2:00-3:00', subject: 'Chemistry', teacher: 'Mrs. Nair', room: 'Lab 2' }] },
]

const mockFees = [
  { id: 'f1', title: 'Tuition Fee - Term 2', amount: 12000, totalStudents: 235, collected: 180, pending: 35, overdue: 20, status: 'active', dueDate: '2025-04-15', applicableClasses: 'All Grades' },
  { id: 'f2', title: 'Laboratory Fee', amount: 2500, totalStudents: 120, collected: 85, pending: 25, overdue: 10, status: 'active', dueDate: '2025-04-30', applicableClasses: 'Grade 9-10' },
  { id: 'f3', title: 'Sports & Activity Fee', amount: 1500, totalStudents: 235, collected: 235, pending: 0, overdue: 0, status: 'closed', dueDate: '2025-02-28', applicableClasses: 'All Grades' },
  { id: 'f4', title: 'Computer Lab Fee', amount: 3000, totalStudents: 80, collected: 55, pending: 15, overdue: 10, status: 'active', dueDate: '2025-05-15', applicableClasses: 'Grade 8-10' },
]

const mockFeeCollections = [
  { id: 'fc1', student: 'Aarav Sharma', fee: 'Tuition Fee - Term 2', amount: 12000, date: '2025-03-10', method: 'UPI', receiptNo: 'RCP-2025-001' },
  { id: 'fc2', student: 'Rahul Kumar', fee: 'Tuition Fee - Term 2', amount: 12000, date: '2025-03-09', method: 'Credit Card', receiptNo: 'RCP-2025-002' },
  { id: 'fc3', student: 'Vikram Singh', fee: 'Laboratory Fee', amount: 2500, date: '2025-03-08', method: 'Net Banking', receiptNo: 'RCP-2025-003' },
  { id: 'fc4', student: 'Ananya Iyer', fee: 'Sports & Activity Fee', amount: 1500, date: '2025-03-07', method: 'UPI', receiptNo: 'RCP-2025-004' },
  { id: 'fc5', student: 'Meera Nair', fee: 'Computer Lab Fee', amount: 3000, date: '2025-03-06', method: 'Cash', receiptNo: 'RCP-2025-005' },
  { id: 'fc6', student: 'Diya Verma', fee: 'Tuition Fee - Term 2', amount: 12000, date: '2025-03-05', method: 'UPI', receiptNo: 'RCP-2025-006' },
]

const mockEnrollmentData = [
  { month: 'Jan', students: 180 }, { month: 'Feb', students: 195 },
  { month: 'Mar', students: 210 }, { month: 'Apr', students: 225 },
  { month: 'May', students: 230 }, { month: 'Jun', students: 235 },
]

const mockBillingHistory = [
  { id: 'b1', date: '2025-03-01', amount: 2499, plan: 'Professional', status: 'paid', invoice: 'INV-2025-003' },
  { id: 'b2', date: '2025-02-01', amount: 2499, plan: 'Professional', status: 'paid', invoice: 'INV-2025-002' },
  { id: 'b3', date: '2025-01-01', amount: 2499, plan: 'Professional', status: 'paid', invoice: 'INV-2025-001' },
  { id: 'b4', date: '2024-12-01', amount: 999, plan: 'Starter', status: 'paid', invoice: 'INV-2024-012' },
  { id: 'b5', date: '2024-11-01', amount: 999, plan: 'Starter', status: 'paid', invoice: 'INV-2024-011' },
  { id: 'b6', date: '2024-10-01', amount: 999, plan: 'Starter', status: 'paid', invoice: 'INV-2024-010' },
]

const mockRecentActivities = [
  { text: 'New enrollment: Kabir Joshi joined Grade 6', time: '1h ago', icon: <UserPlus className="h-4 w-4 text-emerald-500" /> },
  { text: 'Fee collected: ₹12,000 from Aarav Sharma', time: '3h ago', icon: <DollarSign className="h-4 w-4 text-amber-500" /> },
  { text: 'Course published: Python Programming', time: '5h ago', icon: <BookOpen className="h-4 w-4 text-teal-500" /> },
  { text: 'Dr. Meera Joshi updated Math curriculum', time: '1d ago', icon: <Edit className="h-4 w-4 text-purple-500" /> },
  { text: '3 overdue fee reminders sent', time: '1d ago', icon: <Bell className="h-4 w-4 text-red-500" /> },
  { text: 'Batch promoted: Grade 9 → Grade 10', time: '2d ago', icon: <TrendingUp className="h-4 w-4 text-blue-500" /> },
]

const statusColor: Record<string, string> = {
  paid: 'bg-emerald-100 text-emerald-700', pending: 'bg-amber-100 text-amber-700',
  overdue: 'bg-red-100 text-red-700', active: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-gray-100 text-gray-700', verified: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700', submitted: 'bg-teal-100 text-teal-700',
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ═════════════════════════════════════════════════════════════════════════════
// INSTITUTE STORAGE SCREEN (AWS S3)
// ═════════════════════════════════════════════════════════════════════════════

interface S3File {
  id: string
  name: string
  size: number
  type: string
  uploadedBy: string
  uploadedAt: string
  url: string
}

const mockS3Files: S3File[] = [
  { id: 'f1', name: 'math-ch1-intro.mp4', size: 156000000, type: 'video/mp4', uploadedBy: 'Dr. Meera Joshi', uploadedAt: '2025-03-01', url: 'https://teachus.s3.amazonaws.com/uploads/1709280000_math-ch1-intro.mp4' },
  { id: 'f2', name: 'physics-notes.pdf', size: 2400000, type: 'application/pdf', uploadedBy: 'Dr. Rajeev Singh', uploadedAt: '2025-03-02', url: 'https://teachus.s3.amazonaws.com/uploads/1709366400_physics-notes.pdf' },
  { id: 'f3', name: 'chemistry-lab.jpg', size: 3500000, type: 'image/jpeg', uploadedBy: 'Mrs. Kavita Nair', uploadedAt: '2025-03-03', url: 'https://teachus.s3.amazonaws.com/uploads/1709452800_chemistry-lab.jpg' },
  { id: 'f4', name: 'english-grammar.pptx', size: 8900000, type: 'application/pptx', uploadedBy: 'Prof. Amit Verma', uploadedAt: '2025-03-04', url: 'https://teachus.s3.amazonaws.com/uploads/1709539200_english-grammar.pptx' },
  { id: 'f5', name: 'cs-python-basics.mp4', size: 210000000, type: 'video/mp4', uploadedBy: 'Ms. Pooja Kapoor', uploadedAt: '2025-03-05', url: 'https://teachus.s3.amazonaws.com/uploads/1709625600_cs-python-basics.mp4' },
  { id: 'f6', name: 'hindi-sahitya.pdf', size: 1800000, type: 'application/pdf', uploadedBy: 'Mr. Rajesh Sharma', uploadedAt: '2025-03-06', url: 'https://teachus.s3.amazonaws.com/uploads/1709712000_hindi-sahitya.pdf' },
  { id: 'f7', name: 'biology-diagrams.png', size: 5600000, type: 'image/png', uploadedBy: 'Mrs. Kavita Nair', uploadedAt: '2025-03-07', url: 'https://teachus.s3.amazonaws.com/uploads/1709798400_biology-diagrams.png' },
  { id: 'f8', name: 'history-timeline.pptx', size: 12000000, type: 'application/pptx', uploadedBy: 'Prof. Anita Das', uploadedAt: '2025-03-08', url: 'https://teachus.s3.amazonaws.com/uploads/1709884800_history-timeline.pptx' },
]

function InstituteStorageScreen({ onBack, toast }: { onBack: () => void; toast: (opts: any) => void }) {
  const [files, setFiles] = useState<S3File[]>(mockS3Files)
  const [searchQuery, setSearchQuery] = useState('')
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({})

  const totalStorage = 5 * 1024 * 1024 * 1024 // 5 GB
  const usedStorage = files.reduce((acc, f) => acc + f.size, 0)
  const usagePercent = (usedStorage / totalStorage) * 100

  const filteredFiles = files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
  }

  const formatStorageSize = (bytes: number) => {
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
  }

  const getFileIcon = (type: string) => {
    if (type.startsWith('video')) return <VideoIcon className="h-4 w-4 text-red-500" />
    if (type.includes('pdf')) return <FileText className="h-4 w-4 text-blue-500" />
    if (type.startsWith('image')) return <ImageIcon className="h-4 w-4 text-emerald-500" />
    if (type.includes('pptx') || type.includes('ppt')) return <BookOpen className="h-4 w-4 text-amber-500" />
    return <FileText className="h-4 w-4 text-gray-500" />
  }

  const simulateUpload = (fileName: string, fileSize: number, fileType: string) => {
    const fileId = `f_${Date.now()}`
    const newFile: S3File = {
      id: fileId,
      name: fileName,
      size: fileSize,
      type: fileType,
      uploadedBy: 'Admin',
      uploadedAt: new Date().toISOString().split('T')[0],
      url: `https://teachus.s3.amazonaws.com/uploads/${Date.now()}_${fileName}`,
    }

    // Simulate progress
    let progress = 0
    setUploadProgress(prev => ({ ...prev, [fileId]: 0 }))
    const interval = setInterval(() => {
      progress += Math.random() * 25 + 10
      if (progress >= 100) {
        clearInterval(interval)
        setUploadProgress(prev => {
          const next = { ...prev }
          delete next[fileId]
          return next
        })
        setFiles(prev => [...prev, newFile])
        toast({ title: 'Upload Complete', description: `${fileName} uploaded to S3` })
      } else {
        setUploadProgress(prev => ({ ...prev, [fileId]: Math.min(progress, 99) }))
      }
    }, 400)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileArr = e.target.files
    if (!fileArr) return
    Array.from(fileArr).forEach(file => simulateUpload(file.name, file.size, file.type))
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const fileArr = e.dataTransfer.files
    Array.from(fileArr).forEach(file => simulateUpload(file.name, file.size, file.type))
  }

  const handleDelete = (fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId))
    toast({ title: 'File Deleted', description: 'File has been removed from S3' })
  }

  const uploadingFileIds = Object.keys(uploadProgress)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}><ArrowLeft className="h-4 w-4" /></Button>
        <h2 className="text-2xl font-bold">Cloud Storage</h2>
        <Badge variant="secondary" className="ml-2">AWS S3</Badge>
      </div>

      {/* AWS S3 Configuration */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Cloud className="h-4 w-4 text-emerald-600" />AWS S3 Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs">Bucket Name</Label><Input defaultValue="teachus-uploads" className="h-8 text-sm" /></div>
            <div className="space-y-1"><Label className="text-xs">Region</Label><Input defaultValue="ap-south-1 (Mumbai)" className="h-8 text-sm" /></div>
            <div className="space-y-1"><Label className="text-xs">Access Key ID</Label><Input defaultValue="AKIA••••••••" className="h-8 text-sm font-mono" /></div>
            <div className="space-y-1"><Label className="text-xs">Secret Access Key</Label><Input type="password" defaultValue="••••••••" className="h-8 text-sm font-mono" /></div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-100 text-emerald-700 border-0"><CheckCircle className="h-3 w-3 mr-1" />Connected</Badge>
            <span className="text-xs text-muted-foreground">Last verified: 2 hours ago</span>
          </div>
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Configuration Saved', description: 'AWS S3 settings updated' })}>Save Configuration</Button>
        </CardContent>
      </Card>

      {/* Storage Usage */}
      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><HardDrive className="h-4 w-4 text-emerald-600" />Storage Usage</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{formatStorageSize(usedStorage)} used</span>
            <span className="text-muted-foreground">of {formatStorageSize(totalStorage)}</span>
          </div>
          <div className="relative h-4 bg-muted rounded-full overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
              style={{ width: `${Math.min(usagePercent, 100)}%` }}
            />
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" />Used ({usagePercent.toFixed(1)}%)</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-muted" />Free ({(100 - usagePercent).toFixed(1)}%)</span>
            <span>{files.length} files</span>
          </div>
        </CardContent>
      </Card>

      {/* Upload Zone */}
      <div
        className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
          isDragOver ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/20' : 'border-muted-foreground/25 hover:border-emerald-300'
        }`}
        onDragOver={e => { e.preventDefault(); setIsDragOver(true) }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('institute-file-upload')?.click()}
      >
        <input id="institute-file-upload" type="file" multiple className="hidden" onChange={handleFileSelect} />
        <CloudUpload className="h-8 w-8 text-emerald-500 mx-auto mb-3" />
        <p className="text-sm font-medium">Drag & drop files here to upload</p>
        <p className="text-xs text-muted-foreground mt-1">or click to browse • Files will be stored on AWS S3</p>
      </div>

      {/* Upload Progress */}
      {uploadingFileIds.length > 0 && (
        <div className="space-y-2">
          {uploadingFileIds.map(fid => (
            <div key={fid} className="flex items-center gap-3 p-2 rounded-lg border bg-amber-50/50">
              <CloudUpload className="h-4 w-4 text-amber-500 shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-medium">Uploading...</p>
                <Progress value={uploadProgress[fid]} className="h-1.5 mt-1" />
              </div>
              <span className="text-xs text-muted-foreground">{Math.round(uploadProgress[fid])}%</span>
            </div>
          ))}
        </div>
      )}

      {/* File Manager */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">File Manager</CardTitle>
            <div className="relative max-w-xs w-full">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search files..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="h-8 text-sm pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>File</TableHead>
                <TableHead>Size</TableHead>
                <TableHead className="hidden md:table-cell">Uploaded By</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFiles.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">No files found</TableCell></TableRow>
              ) : (
                filteredFiles.map(file => (
                  <TableRow key={file.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getFileIcon(file.type)}
                        <div>
                          <p className="text-sm font-medium truncate max-w-[200px]">{file.name}</p>
                          <p className="text-[10px] text-muted-foreground font-mono truncate max-w-[200px] hidden md:block">{file.url}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{formatFileSize(file.size)}</TableCell>
                    <TableCell className="text-sm hidden md:table-cell">{file.uploadedBy}</TableCell>
                    <TableCell className="text-sm hidden md:table-cell">{file.uploadedAt}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => window.open(file.url, '_blank')}>
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500" onClick={() => handleDelete(file.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── Institute Portal ─────────────────────────────────────────────────────────

export function InstitutePortal() {
  const { currentTab, currentScreen, screenParams, setCurrentScreen, setCurrentTab, currentUser } = useAppStore()
  const { toast } = useToast()
  const navigate = (screen: string, params?: Record<string, any>) => setCurrentScreen(screen, params)

  const [searchQuery, setSearchQuery] = useState('')
  const [gradeFilter, setGradeFilter] = useState('all')
  const [feeFilter, setFeeFilter] = useState('all')
  const [addStudentOpen, setAddStudentOpen] = useState(false)
  const [addTeacherOpen, setAddTeacherOpen] = useState(false)
  const [createFeeOpen, setCreateFeeOpen] = useState(false)
  const [createCourseOpen, setCreateCourseOpen] = useState(false)
  const [createBatchOpen, setCreateBatchOpen] = useState(false)
  const [academicSubTab, setAcademicSubTab] = useState('courses')
  const [docUploaded, setDocUploaded] = useState<Record<string, boolean>>({})
  const [notifPrefs, setNotifPrefs] = useState({ enrollment: true, fee: true, attendance: true, academic: true, email: true, sms: false, push: true, social: true, system: true })
  const [brandingColors, setBrandingColors] = useState({ primary: '#10b981', secondary: '#14b8a6' })

  // Form states
  const [studentForm, setStudentForm] = useState({ firstName: '', lastName: '', email: '', phone: '', grade: '', batch: '' })
  const [teacherForm, setTeacherForm] = useState({ name: '', email: '', phone: '', subject: '', qualification: '' })
  const [feeForm, setFeeForm] = useState({ title: '', amount: '', dueDate: '', applicableTo: 'all', description: '' })
  const [courseForm, setCourseForm] = useState({ title: '', teacher: '', category: '', level: 'Beginner', fee: '' })
  const [batchForm, setBatchForm] = useState({ name: '', timing: '', grades: '', days: 'Mon-Fri' })

  // ─── Tab: Dashboard ─────────────────────────────────────────────────────────
  if (currentTab === 'dashboard') {
    if (currentScreen === 'notifications') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Notifications</h2>
          </div>
          <div className="space-y-3">
            {mockRecentActivities.map((n, i) => (
              <Card key={i} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4 flex items-start gap-3">
                  <div className="mt-0.5">{n.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{n.text}</p>
                    <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Welcome, {currentUser?.name || 'Delhi Academy'} 👋</h2>
          <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening at your institute today</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Students', value: '235', icon: <GraduationCap className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50', change: '+12 this week' },
            { label: 'Teachers', value: '18', icon: <Users className="h-5 w-5" />, color: 'text-teal-600 bg-teal-50', change: '+2 this month' },
            { label: 'Revenue', value: '₹4.2L', icon: <DollarSign className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50', change: '+18% vs last month' },
            { label: 'Courses', value: '24', icon: <BookOpen className="h-5 w-5" />, color: 'text-purple-600 bg-purple-50', change: '3 new this term' },
          ].map(s => (
            <Card key={s.label} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${s.color}`}>{s.icon}</div>
                  <p className="text-2xl font-bold">{s.value}</p>
                </div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xs text-emerald-600 font-medium mt-0.5">{s.change}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Enrollment Trend Chart */}
        <Card>
          <CardHeader><CardTitle className="text-base">Enrollment Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-48">
              {mockEnrollmentData.map(d => {
                const maxS = Math.max(...mockEnrollmentData.map(e => e.students))
                const hPct = (d.students / maxS) * 100
                return (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-1 group">
                    <span className="text-xs font-medium text-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity">{d.students}</span>
                    <div className="w-full rounded-t-md relative" style={{ height: `${hPct}%`, minHeight: '8px' }}>
                      <div className="absolute inset-0 bg-emerald-500 rounded-t-md group-hover:bg-emerald-600 transition-colors" />
                    </div>
                    <span className="text-xs text-muted-foreground">{d.month}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity & Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
            <CardContent className="space-y-2 max-h-64 overflow-y-auto">
              {mockRecentActivities.map((a, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                  {a.icon}<div className="flex-1 min-w-0"><p className="text-sm truncate">{a.text}</p></div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{a.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              {[
                { label: 'Add Student', icon: <UserPlus className="h-5 w-5" />, action: () => { setCurrentTab('students'); setCurrentScreen('add') } },
                { label: 'Add Teacher', icon: <Users className="h-5 w-5" />, action: () => { setCurrentTab('teachers'); setCurrentScreen('add') } },
                { label: 'Create Fee', icon: <CreditCard className="h-5 w-5" />, action: () => { setCurrentTab('fees'); setCurrentScreen('create') } },
                { label: 'View Notifications', icon: <Bell className="h-5 w-5" />, action: () => navigate('notifications') },
              ].map(q => (
                <Button key={q.label} variant="outline" className="h-auto py-3 flex-col gap-1 hover:bg-emerald-50 hover:border-emerald-200 transition-colors" onClick={q.action}>
                  {q.icon}<span className="text-xs">{q.label}</span>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Fee Summary */}
        <Card>
          <CardHeader><CardTitle className="text-base">Fee Collection Summary</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center"><p className="text-xl font-bold text-emerald-600">₹5.4L</p><p className="text-xs text-muted-foreground">Collected</p></div>
              <div className="text-center"><p className="text-xl font-bold text-amber-600">₹1.2L</p><p className="text-xs text-muted-foreground">Pending</p></div>
              <div className="text-center"><p className="text-xl font-bold text-red-600">₹36K</p><p className="text-xs text-muted-foreground">Overdue</p></div>
            </div>
            <Progress value={78} className="h-3" />
            <p className="text-xs text-muted-foreground mt-2">78% collection rate this term</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Tab: Students ──────────────────────────────────────────────────────────
  if (currentTab === 'students') {
    if (currentScreen === 'add') {
      const handleAddStudent = () => {
        if (!studentForm.firstName || !studentForm.lastName || !studentForm.email) {
          toast({ title: 'Missing fields', description: 'Please fill in all required fields', variant: 'destructive' })
          return
        }
        toast({ title: 'Student Added', description: `${studentForm.firstName} ${studentForm.lastName} has been added successfully` })
        setStudentForm({ firstName: '', lastName: '', email: '', phone: '', grade: '', batch: '' })
        navigate('')
      }
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Add Student</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>First Name *</Label><Input placeholder="Enter first name" value={studentForm.firstName} onChange={e => setStudentForm(p => ({ ...p, firstName: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Last Name *</Label><Input placeholder="Enter last name" value={studentForm.lastName} onChange={e => setStudentForm(p => ({ ...p, lastName: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Email *</Label><Input type="email" placeholder="student@email.com" value={studentForm.email} onChange={e => setStudentForm(p => ({ ...p, email: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Phone</Label><Input placeholder="+91 9876543210" value={studentForm.phone} onChange={e => setStudentForm(p => ({ ...p, phone: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Grade</Label>
                  <Select value={studentForm.grade} onValueChange={v => setStudentForm(p => ({ ...p, grade: v }))}><SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger><SelectContent>
                    {Array.from({ length: 12 }, (_, i) => <SelectItem key={i} value={`Grade ${i + 1}`}>Grade {i + 1}</SelectItem>)}
                  </SelectContent></Select>
                </div>
                <div className="space-y-2"><Label>Batch</Label>
                  <Select value={studentForm.batch} onValueChange={v => setStudentForm(p => ({ ...p, batch: v }))}><SelectTrigger><SelectValue placeholder="Select batch" /></SelectTrigger><SelectContent>
                    {mockBatches.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                  </SelectContent></Select>
                </div>
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleAddStudent}><UserPlus className="h-4 w-4 mr-2" />Add Student</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'detail') {
      const student = mockStudents.find(s => s.id === screenParams?.studentId) || mockStudents[0]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">{student.name}</h2>
            <Badge className={`${statusColor[student.fees]} capitalize`}>{student.fees}</Badge>
          </div>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <Avatar className="h-16 w-16"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-2xl">{student.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                <div>
                  <p className="text-xl font-bold">{student.name}</p>
                  <p className="text-sm text-muted-foreground">Roll No: {student.rollNo} • {student.grade} - Section {student.section}</p>
                  <p className="text-sm text-muted-foreground">Parent: {student.parentName}</p>
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-emerald-50 rounded-lg"><p className="text-2xl font-bold text-emerald-600">{student.enrolled}</p><p className="text-xs text-muted-foreground">Courses Enrolled</p></div>
                <div className="text-center p-4 bg-teal-50 rounded-lg"><p className="text-2xl font-bold text-teal-600">{student.attendance}%</p><p className="text-xs text-muted-foreground">Attendance</p></div>
                <div className="text-center p-4 bg-amber-50 rounded-lg"><p className="text-2xl font-bold text-amber-600">₹12,000</p><p className="text-xs text-muted-foreground">Fees Due</p></div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Student Information</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid md:grid-cols-2 gap-3">
                <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{student.email}</div>
                <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />{student.phone}</div>
                <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />{student.address}</div>
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground" />Joined: {formatDate(student.joinDate)}</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Enrolled Courses</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {mockCourses.slice(0, student.enrolled).map(c => (
                <div key={c.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div><p className="font-medium text-sm">{c.title}</p><p className="text-xs text-muted-foreground">{c.teacher}</p></div>
                  <Badge variant="secondary" className="text-xs">{c.level}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => navigate('promote', { studentId: student.id })}><TrendingUp className="h-4 w-4 mr-2" />Promote</Button>
            <Button variant="outline" className="flex-1" onClick={() => navigate('transfer', { studentId: student.id })}><ArrowUpRight className="h-4 w-4 mr-2" />Transfer</Button>
          </div>
        </div>
      )
    }

    if (currentScreen === 'promote') {
      const student = mockStudents.find(s => s.id === screenParams?.studentId)
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">{student ? `Promote ${student.name}` : 'Promote Students'}</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>From Grade</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger><SelectContent>
                    {Array.from({ length: 12 }, (_, i) => <SelectItem key={i} value={`Grade ${i + 1}`}>Grade {i + 1}</SelectItem>)}
                  </SelectContent></Select>
                </div>
                <div className="space-y-2"><Label>To Grade</Label>
                  <Select><SelectTrigger><SelectValue placeholder="Select grade" /></SelectTrigger><SelectContent>
                    {Array.from({ length: 12 }, (_, i) => <SelectItem key={i} value={`Grade ${i + 1}`}>Grade {i + 1}</SelectItem>)}
                  </SelectContent></Select>
                </div>
              </div>
              <Alert><AlertCircle className="h-4 w-4" /><AlertDescription>This will promote all eligible students. This action cannot be undone.</AlertDescription></Alert>
              <div className="text-sm text-muted-foreground">Students found: {student ? 1 : 25}</div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Students Promoted', description: 'Selected students have been promoted successfully' }); navigate('') }}><TrendingUp className="h-4 w-4 mr-2" />Promote Students</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'transfer') {
      const student = mockStudents.find(s => s.id === screenParams?.studentId) || mockStudents[0]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Transfer {student.name}</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="space-y-2"><Label>Transfer To Batch</Label>
                <Select><SelectTrigger><SelectValue placeholder="Select batch" /></SelectTrigger><SelectContent>
                  {mockBatches.map(b => <SelectItem key={b.id} value={b.id}>{b.name} ({b.timing})</SelectItem>)}
                </SelectContent></Select>
              </div>
              <div className="space-y-2"><Label>Transfer To Section</Label>
                <Select><SelectTrigger><SelectValue placeholder="Select section" /></SelectTrigger><SelectContent>
                  <SelectItem value="A">Section A</SelectItem><SelectItem value="B">Section B</SelectItem><SelectItem value="C">Section C</SelectItem>
                </SelectContent></Select>
              </div>
              <div className="space-y-2"><Label>Reason</Label><Textarea placeholder="Reason for transfer..." /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Transfer Complete', description: `${student.name} has been transferred successfully` }); navigate('') }}>Transfer Student</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Students list
    const filtered = mockStudents.filter(s => {
      const matchSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.email.toLowerCase().includes(searchQuery.toLowerCase())
      const matchGrade = gradeFilter === 'all' || s.grade === gradeFilter
      const matchFee = feeFilter === 'all' || s.fees === feeFilter
      return matchSearch && matchGrade && matchFee
    })
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Students</h2>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate('promote')}><TrendingUp className="h-4 w-4 mr-2" />Promote</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('add')}><Plus className="h-4 w-4 mr-2" />Add Student</Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" /><Input placeholder="Search students..." className="pl-8" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} /></div>
          <Select value={gradeFilter} onValueChange={setGradeFilter}><SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Grade" /></SelectTrigger><SelectContent><SelectItem value="all">All Grades</SelectItem>{['Grade 6','Grade 7','Grade 8','Grade 9','Grade 10'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent></Select>
          <Select value={feeFilter} onValueChange={setFeeFilter}><SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Fee Status" /></SelectTrigger><SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="paid">Paid</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="overdue">Overdue</SelectItem></SelectContent></Select>
        </div>

        <div className="text-sm text-muted-foreground">{filtered.length} students found</div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Grade</TableHead><TableHead>Attendance</TableHead><TableHead>Fees</TableHead><TableHead>Roll No</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {filtered.map(s => (
                    <TableRow key={s.id} className="cursor-pointer hover:bg-emerald-50/50" onClick={() => navigate('detail', { studentId: s.id })}>
                      <TableCell><div className="flex items-center gap-2"><Avatar className="h-7 w-7"><AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs">{s.name.charAt(0)}</AvatarFallback></Avatar><span className="font-medium">{s.name}</span></div></TableCell>
                      <TableCell>{s.grade}-{s.section}</TableCell>
                      <TableCell><span className={s.attendance >= 90 ? 'text-emerald-600' : s.attendance >= 85 ? 'text-amber-600' : 'text-red-600'}>{s.attendance}%</span></TableCell>
                      <TableCell><Badge className={`${statusColor[s.fees] || ''} capitalize text-xs`}>{s.fees}</Badge></TableCell>
                      <TableCell className="text-muted-foreground text-xs">{s.rollNo}</TableCell>
                      <TableCell><Button size="sm" variant="ghost" onClick={e => { e.stopPropagation(); navigate('detail', { studentId: s.id }) }}><Eye className="h-4 w-4" /></Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Tab: Teachers ──────────────────────────────────────────────────────────
  if (currentTab === 'teachers') {
    if (currentScreen === 'add') {
      const handleAddTeacher = () => {
        if (!teacherForm.name || !teacherForm.email) {
          toast({ title: 'Missing fields', description: 'Please fill in all required fields', variant: 'destructive' })
          return
        }
        toast({ title: 'Teacher Added', description: `${teacherForm.name} has been added successfully` })
        setTeacherForm({ name: '', email: '', phone: '', subject: '', qualification: '' })
        navigate('')
      }
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Add Teacher</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Full Name *</Label><Input placeholder="Enter full name" value={teacherForm.name} onChange={e => setTeacherForm(p => ({ ...p, name: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Email *</Label><Input type="email" placeholder="teacher@email.com" value={teacherForm.email} onChange={e => setTeacherForm(p => ({ ...p, email: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Phone</Label><Input placeholder="+91 9876543210" value={teacherForm.phone} onChange={e => setTeacherForm(p => ({ ...p, phone: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Subject</Label>
                  <Select value={teacherForm.subject} onValueChange={v => setTeacherForm(p => ({ ...p, subject: v }))}><SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger><SelectContent>
                    {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi', 'History', 'Computer Science'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent></Select>
                </div>
                <div className="space-y-2 md:col-span-2"><Label>Qualification</Label><Input placeholder="e.g., M.Sc Mathematics, B.Ed" value={teacherForm.qualification} onChange={e => setTeacherForm(p => ({ ...p, qualification: e.target.value }))} /></div>
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleAddTeacher}><UserPlus className="h-4 w-4 mr-2" />Add Teacher</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'detail') {
      const teacher = mockTeachers.find(t => t.id === screenParams?.teacherId) || mockTeachers[0]
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">{teacher.name}</h2>
          </div>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <Avatar className="h-16 w-16"><AvatarFallback className="bg-teal-100 text-teal-700 text-2xl">{teacher.name.split(' ').map(n => n[0]).slice(0, 2).join('')}</AvatarFallback></Avatar>
                <div>
                  <p className="text-xl font-bold">{teacher.name}</p>
                  <p className="text-sm text-muted-foreground">{teacher.email} • {teacher.phone}</p>
                  <div className="flex items-center gap-1 mt-1"><Star className="h-4 w-4 text-amber-500 fill-amber-500" /><span className="text-sm font-medium">{teacher.rating}</span><span className="text-xs text-muted-foreground ml-1">({teacher.students} students)</span></div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-emerald-50 rounded-lg"><p className="text-xl font-bold text-emerald-600">{teacher.courses}</p><p className="text-xs text-muted-foreground">Courses</p></div>
                <div className="text-center p-3 bg-teal-50 rounded-lg"><p className="text-xl font-bold text-teal-600">{teacher.students}</p><p className="text-xs text-muted-foreground">Students</p></div>
                <div className="text-center p-3 bg-amber-50 rounded-lg"><p className="text-xl font-bold text-amber-600">{teacher.experience}</p><p className="text-xs text-muted-foreground">Experience</p></div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Subjects & Qualification</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">{teacher.subjects.map(s => <Badge key={s} className="bg-emerald-100 text-emerald-700">{s}</Badge>)}</div>
              <div className="text-sm"><span className="text-muted-foreground">Qualification:</span> {teacher.qualification}</div>
              <div className="text-sm"><span className="text-muted-foreground">Schedule:</span> {teacher.schedule}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Assigned Courses</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {mockCourses.filter(c => c.teacherId === teacher.id).map(c => (
                <div key={c.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div><p className="font-medium text-sm">{c.title}</p><p className="text-xs text-muted-foreground">{c.students} students • {c.lessons} lessons</p></div>
                  <Badge className={c.published ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>{c.published ? 'Published' : 'Draft'}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Weekly Schedule</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-2 text-xs">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(day => (
                  <div key={day} className="p-2 bg-emerald-50 rounded text-center font-medium text-emerald-700">{day}<br/><span className="text-muted-foreground font-normal">{teacher.schedule.split(' ')[1]}</span></div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Course Assigned', description: 'New course has been assigned to the teacher' }) }}><BookOpen className="h-4 w-4 mr-2" />Assign Course</Button>
        </div>
      )
    }

    // Teachers list
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Teachers</h2>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('add')}><Plus className="h-4 w-4 mr-2" />Add Teacher</Button>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockTeachers.map(t => (
            <Card key={t.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('detail', { teacherId: t.id })}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="h-10 w-10"><AvatarFallback className="bg-teal-100 text-teal-700">{t.name.split(' ').map(n => n[0]).slice(0, 2).join('')}</AvatarFallback></Avatar>
                  <div><p className="font-semibold text-sm">{t.name}</p><p className="text-xs text-muted-foreground">{t.email}</p></div>
                </div>
                <div className="flex flex-wrap gap-1 mb-3">{t.subjects.map(s => <Badge key={s} variant="secondary" className="text-xs bg-emerald-50 text-emerald-700">{s}</Badge>)}</div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" /><span className="font-medium">{t.rating}</span></div>
                  <span className="text-muted-foreground">{t.students} students</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  // ─── Tab: Academic ──────────────────────────────────────────────────────────
  if (currentTab === 'academic') {
    const handleCreateCourse = () => {
      if (!courseForm.title || !courseForm.teacher) { toast({ title: 'Missing fields', description: 'Please fill in all required fields', variant: 'destructive' }); return }
      toast({ title: 'Course Created', description: `${courseForm.title} has been created successfully` })
      setCourseForm({ title: '', teacher: '', category: '', level: 'Beginner', fee: '' })
      setCreateCourseOpen(false)
    }
    const handleCreateBatch = () => {
      if (!batchForm.name || !batchForm.timing) { toast({ title: 'Missing fields', description: 'Please fill in all required fields', variant: 'destructive' }); return }
      toast({ title: 'Batch Created', description: `${batchForm.name} has been created successfully` })
      setBatchForm({ name: '', timing: '', grades: '', days: 'Mon-Fri' })
      setCreateBatchOpen(false)
    }

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Academic</h2>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['courses', 'batches', 'timetable'].map(tab => (
            <Button key={tab} variant={academicSubTab === tab ? 'default' : 'outline'} size="sm" className={academicSubTab === tab ? 'bg-emerald-600 hover:bg-emerald-700' : ''} onClick={() => setAcademicSubTab(tab)}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</Button>
          ))}
        </div>

        {academicSubTab === 'courses' && (
          <div className="space-y-4">
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => { toast({ title: 'Teacher Assigned', description: 'Course has been reassigned to a new teacher' }) }}><Users className="h-4 w-4 mr-1" />Assign Teacher</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" size="sm" onClick={() => setCreateCourseOpen(true)}><Plus className="h-4 w-4 mr-1" />Create Course</Button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockCourses.map(c => (
                <Card key={c.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div><p className="font-semibold text-sm">{c.title}</p><p className="text-xs text-muted-foreground">{c.teacher}</p></div>
                      <Badge className={c.published ? 'bg-emerald-100 text-emerald-700 text-xs' : 'bg-amber-100 text-amber-700 text-xs'}>{c.published ? 'Published' : 'Draft'}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                      <span>{c.students} students</span><span>•</span><span>{c.lessons} lessons</span><span>•</span><span>₹{c.fee.toLocaleString()}</span>
                    </div>
                    <div className="flex gap-1 mt-2"><Badge variant="secondary" className="text-xs">{c.category}</Badge><Badge variant="secondary" className="text-xs">{c.level}</Badge></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {academicSubTab === 'batches' && (
          <div className="space-y-4">
            <div className="flex justify-end"><Button className="bg-emerald-600 hover:bg-emerald-700" size="sm" onClick={() => setCreateBatchOpen(true)}><Plus className="h-4 w-4 mr-1" />Create Batch</Button></div>
            <div className="grid md:grid-cols-3 gap-4">
              {mockBatches.map(b => (
                <Card key={b.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <p className="font-semibold">{b.name}</p>
                    <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                      <p><Clock className="h-3.5 w-3.5 inline mr-1" />{b.timing}</p>
                      <p><Calendar className="h-3.5 w-3.5 inline mr-1" />{b.days}</p>
                      <p><GraduationCap className="h-3.5 w-3.5 inline mr-1" />{b.grades}</p>
                    </div>
                    <div className="flex justify-between mt-3 pt-3 border-t">
                      <span className="text-xs">{b.students} students</span>
                      <span className="text-xs">{b.courses} courses</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {academicSubTab === 'timetable' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <Select defaultValue="b1"><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent>
                {mockBatches.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
              </SelectContent></Select>
            </div>
            <div className="space-y-4">
              {mockTimetable.map(day => (
                <Card key={day.day}>
                  <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">{day.day}</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                      {day.slots.map((slot, i) => (
                        <div key={i} className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 transition-colors">
                          <p className="text-xs font-medium text-emerald-700">{slot.time}</p>
                          <p className="text-sm font-semibold mt-0.5">{slot.subject}</p>
                          <p className="text-xs text-muted-foreground">{slot.teacher}</p>
                          <p className="text-xs text-muted-foreground">{slot.room}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Create Course Dialog */}
        <Dialog open={createCourseOpen} onOpenChange={setCreateCourseOpen}>
          <DialogContent><DialogHeader><DialogTitle>Create Course</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Course Title *</Label><Input placeholder="e.g., Advanced Mathematics" value={courseForm.title} onChange={e => setCourseForm(p => ({ ...p, title: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Assign Teacher *</Label>
                <Select value={courseForm.teacher} onValueChange={v => setCourseForm(p => ({ ...p, teacher: v }))}><SelectTrigger><SelectValue placeholder="Select teacher" /></SelectTrigger><SelectContent>
                  {mockTeachers.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent></Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Category</Label><Input placeholder="e.g., Science" value={courseForm.category} onChange={e => setCourseForm(p => ({ ...p, category: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Level</Label>
                  <Select value={courseForm.level} onValueChange={v => setCourseForm(p => ({ ...p, level: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    <SelectItem value="Beginner">Beginner</SelectItem><SelectItem value="Intermediate">Intermediate</SelectItem><SelectItem value="Advanced">Advanced</SelectItem>
                  </SelectContent></Select>
                </div>
              </div>
              <div className="space-y-2"><Label>Fee (₹)</Label><Input type="number" placeholder="0" value={courseForm.fee} onChange={e => setCourseForm(p => ({ ...p, fee: e.target.value }))} /></div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setCreateCourseOpen(false)}>Cancel</Button><Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreateCourse}>Create</Button></DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Create Batch Dialog */}
        <Dialog open={createBatchOpen} onOpenChange={setCreateBatchOpen}>
          <DialogContent><DialogHeader><DialogTitle>Create Batch</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Batch Name *</Label><Input placeholder="e.g., Morning Batch C" value={batchForm.name} onChange={e => setBatchForm(p => ({ ...p, name: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Timing *</Label><Input placeholder="8:00 AM - 12:00 PM" value={batchForm.timing} onChange={e => setBatchForm(p => ({ ...p, timing: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Days</Label>
                  <Select value={batchForm.days} onValueChange={v => setBatchForm(p => ({ ...p, days: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    <SelectItem value="Mon-Fri">Mon-Fri</SelectItem><SelectItem value="Mon-Sat">Mon-Sat</SelectItem><SelectItem value="Weekends">Weekends</SelectItem>
                  </SelectContent></Select>
                </div>
              </div>
              <div className="space-y-2"><Label>Applicable Grades</Label><Input placeholder="e.g., Grade 6-10" value={batchForm.grades} onChange={e => setBatchForm(p => ({ ...p, grades: e.target.value }))} /></div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setCreateBatchOpen(false)}>Cancel</Button><Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleCreateBatch}>Create</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // ─── Tab: Fees ──────────────────────────────────────────────────────────────
  if (currentTab === 'fees') {
    if (currentScreen === 'create') {
      const handleCreateFee = () => {
        if (!feeForm.title || !feeForm.amount) { toast({ title: 'Missing fields', description: 'Please fill in title and amount', variant: 'destructive' }); return }
        toast({ title: 'Fee Created', description: `${feeForm.title} for ₹${Number(feeForm.amount).toLocaleString()} created successfully` })
        setFeeForm({ title: '', amount: '', dueDate: '', applicableTo: 'all', description: '' })
        navigate('')
      }
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Create Fee</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Fee Title *</Label><Input placeholder="e.g., Tuition Fee - Term 2" value={feeForm.title} onChange={e => setFeeForm(p => ({ ...p, title: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Amount (₹) *</Label><Input type="number" placeholder="0" value={feeForm.amount} onChange={e => setFeeForm(p => ({ ...p, amount: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Due Date</Label><Input type="date" value={feeForm.dueDate} onChange={e => setFeeForm(p => ({ ...p, dueDate: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Applicable To</Label>
                  <Select value={feeForm.applicableTo} onValueChange={v => setFeeForm(p => ({ ...p, applicableTo: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    <SelectItem value="all">All Students</SelectItem><SelectItem value="grade9-10">Grade 9-10</SelectItem><SelectItem value="grade6-8">Grade 6-8</SelectItem><SelectItem value="batch">Specific Batch</SelectItem>
                  </SelectContent></Select>
                </div>
              </div>
              <div className="space-y-2"><Label>Description</Label><Textarea placeholder="Fee description..." value={feeForm.description} onChange={e => setFeeForm(p => ({ ...p, description: e.target.value }))} /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleCreateFee}><CreditCard className="h-4 w-4 mr-2" />Create Fee</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'collections') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Fee Collections</h2>
          </div>
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Fee</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead><TableHead>Method</TableHead><TableHead>Receipt</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {mockFeeCollections.map(fc => (
                      <TableRow key={fc.id}>
                        <TableCell className="font-medium">{fc.student}</TableCell>
                        <TableCell>{fc.fee}</TableCell>
                        <TableCell>₹{fc.amount.toLocaleString()}</TableCell>
                        <TableCell>{formatDate(fc.date)}</TableCell>
                        <TableCell><Badge variant="secondary" className="text-xs">{fc.method}</Badge></TableCell>
                        <TableCell><Button size="sm" variant="ghost" onClick={() => toast({ title: 'Receipt Generated', description: `Receipt ${fc.receiptNo} downloaded` })}><Receipt className="h-4 w-4 mr-1" />{fc.receiptNo}</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'pending') {
      const pendingStudents = mockStudents.filter(s => s.fees === 'pending' || s.fees === 'overdue')
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Pending Payments</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">{mockFees.reduce((s, f) => s + f.pending, 0)}</p><p className="text-xs text-muted-foreground">Pending</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-red-600">{mockFees.reduce((s, f) => s + f.overdue, 0)}</p><p className="text-xs text-muted-foreground">Overdue</p></CardContent></Card>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Grade</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {pendingStudents.map(s => (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell>{s.grade}</TableCell>
                      <TableCell><Badge className={`${statusColor[s.fees]} capitalize text-xs`}>{s.fees}</Badge></TableCell>
                      <TableCell><Button size="sm" variant="outline" onClick={() => toast({ title: 'Reminder Sent', description: `Payment reminder sent to ${s.parentName}` })}><Bell className="h-4 w-4 mr-1" />Remind</Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Default fees
    const totalCollected = mockFees.reduce((s, f) => s + (f.amount * f.collected), 0)
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Fees</h2>
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('create')}><Plus className="h-4 w-4 mr-2" />Create Fee</Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-emerald-600">₹{(totalCollected / 100000).toFixed(1)}L</p><p className="text-xs text-muted-foreground">Total Collected</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-amber-600">{mockFees.reduce((s, f) => s + f.pending, 0)}</p><p className="text-xs text-muted-foreground">Pending</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-red-600">{mockFees.reduce((s, f) => s + f.overdue, 0)}</p><p className="text-xs text-muted-foreground">Overdue</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{mockFees.filter(f => f.status === 'active').length}</p><p className="text-xs text-muted-foreground">Active Fees</p></CardContent></Card>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Fee</TableHead><TableHead>Amount</TableHead><TableHead>Classes</TableHead><TableHead>Collected</TableHead><TableHead>Progress</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {mockFees.map(f => {
                    const pct = Math.round((f.collected / f.totalStudents) * 100)
                    return (
                      <TableRow key={f.id}>
                        <TableCell><div><p className="font-medium">{f.title}</p><p className="text-xs text-muted-foreground">Due: {formatDate(f.dueDate)}</p></div></TableCell>
                        <TableCell>₹{f.amount.toLocaleString()}</TableCell>
                        <TableCell>{f.applicableClasses}</TableCell>
                        <TableCell>{f.collected}/{f.totalStudents}</TableCell>
                        <TableCell><div className="w-24"><Progress value={pct} className="h-2" /><span className="text-xs text-muted-foreground">{pct}%</span></div></TableCell>
                        <TableCell><Badge className={`${statusColor[f.status]} capitalize text-xs`}>{f.status}</Badge></TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-3 gap-3">
          <Button variant="outline" className="w-full" onClick={() => navigate('collections')}><CreditCard className="h-4 w-4 mr-2" />Collections</Button>
          <Button variant="outline" className="w-full" onClick={() => navigate('pending')}><AlertTriangle className="h-4 w-4 mr-2" />Pending</Button>
          <Button variant="outline" className="w-full" onClick={() => toast({ title: 'Receipts Generated', description: 'All receipts have been generated and sent' })}><Receipt className="h-4 w-4 mr-2" />Receipts</Button>
        </div>
      </div>
    )
  }

  // ─── Tab: Verification ──────────────────────────────────────────────────────
  if (currentTab === 'verification') {
    if (currentScreen === 'documents') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Upload Documents</h2>
          </div>
          {[
            { key: 'regCert', title: 'Registration Certificate', desc: 'Official institute registration (CBSE/ICSE/State Board)', status: 'verified' },
            { key: 'taxDoc', title: 'Tax Document', desc: 'GST/PAN/TIN certificate', status: 'verified' },
            { key: 'addressProof', title: 'Address Proof', desc: 'Utility bill or rental agreement', status: docUploaded['addressProof'] ? 'uploaded' : 'pending' },
            { key: 'photoId', title: 'Photo ID', desc: 'Director/Principal ID proof', status: docUploaded['photoId'] ? 'uploaded' : 'pending' },
          ].map(doc => (
            <Card key={doc.key}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${doc.status === 'verified' ? 'bg-emerald-50' : doc.status === 'uploaded' ? 'bg-teal-50' : 'bg-amber-50'}`}>
                    {doc.status === 'verified' ? <CheckCircle className="h-5 w-5 text-emerald-600" /> : doc.status === 'uploaded' ? <CheckCircle className="h-5 w-5 text-teal-600" /> : <FileText className="h-5 w-5 text-amber-600" />}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{doc.title}</p>
                    <p className="text-xs text-muted-foreground">{doc.desc}</p>
                  </div>
                </div>
                {doc.status === 'verified' ? <Badge className="bg-emerald-100 text-emerald-700">Verified</Badge> :
                 doc.status === 'uploaded' ? <Badge className="bg-teal-100 text-teal-700">Uploaded</Badge> :
                 <Button size="sm" variant="outline" onClick={() => { setDocUploaded(p => ({ ...p, [doc.key]: true })); toast({ title: 'Document Uploaded', description: `${doc.title} uploaded successfully` }) }}><Upload className="h-4 w-4 mr-1" />Upload</Button>
                }
              </CardContent>
            </Card>
          ))}
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Documents Submitted', description: 'Your documents have been submitted for review' }); navigate('') }}>Submit All Documents</Button>
        </div>
      )
    }

    // Default verification - show verified status
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Verification</h2>

        <Alert className="border-emerald-200 bg-emerald-50">
          <CheckCircle className="h-4 w-4 text-emerald-600" />
          <AlertDescription className="text-emerald-800">Your institute is <strong>verified</strong>. All features are unlocked.</AlertDescription>
        </Alert>

        <Card className="border-emerald-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-14 w-14 rounded-full bg-emerald-100 flex items-center justify-center"><Shield className="h-7 w-7 text-emerald-600" /></div>
              <div>
                <p className="text-lg font-semibold">Verification Status</p>
                <Badge className="bg-emerald-100 text-emerald-700 mt-1">Verified ✓</Badge>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Institute</span><span className="font-medium">Delhi Academy</span></div>
              <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Board Affiliation</span><span className="font-medium">CBSE</span></div>
              <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Verified On</span><span className="font-medium">15 Jan 2025</span></div>
              <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Verification ID</span><span className="font-medium">VER-2025-DA-001</span></div>
              <div className="flex justify-between py-2"><span className="text-muted-foreground">Next Review</span><span className="font-medium">15 Jan 2026</span></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Document Status</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {[
              { name: 'Registration Certificate', status: 'verified' },
              { name: 'Tax Document (PAN/GST)', status: 'verified' },
              { name: 'Address Proof', status: 'pending' },
              { name: 'Director Photo ID', status: 'pending' },
            ].map(doc => (
              <div key={doc.name} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm">{doc.name}</span>
                <Badge className={doc.status === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>{doc.status === 'verified' ? 'Verified' : 'Pending'}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Button variant="outline" className="w-full" onClick={() => navigate('documents')}><Upload className="h-4 w-4 mr-2" />Manage Documents</Button>
      </div>
    )
  }

  // ─── Tab: Subscription ──────────────────────────────────────────────────────
  if (currentTab === 'subscription') {
    if (currentScreen === 'billing') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Billing History</h2>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Date</TableHead><TableHead>Plan</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {mockBillingHistory.map(b => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.invoice}</TableCell>
                      <TableCell>{formatDate(b.date)}</TableCell>
                      <TableCell>{b.plan}</TableCell>
                      <TableCell>₹{b.amount.toLocaleString()}</TableCell>
                      <TableCell><Badge className="bg-emerald-100 text-emerald-700 capitalize">{b.status}</Badge></TableCell>
                      <TableCell><Button size="sm" variant="ghost" onClick={() => toast({ title: 'Invoice Downloaded', description: `${b.invoice} downloaded` })}><Download className="h-4 w-4" /></Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'upgrade') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Upgrade Plan</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { name: 'Professional', price: 2499, features: ['Unlimited Students', 'Unlimited Teachers', 'Unlimited Courses', 'Priority Support', 'Advanced Analytics', 'Custom Branding'], recommended: true },
              { name: 'Enterprise', price: 7999, features: ['Everything in Professional', 'Dedicated Manager', 'Custom Integration', 'SLA Guarantee', 'Training Sessions', 'API Access'], recommended: false },
            ].map(p => (
              <Card key={p.name} className={p.recommended ? 'border-emerald-300 ring-2 ring-emerald-200' : ''}>
                <CardContent className="p-6">
                  {p.recommended && <Badge className="bg-emerald-600 mb-3">Recommended</Badge>}
                  <p className="text-xl font-bold">{p.name}</p>
                  <p className="text-3xl font-bold mt-2">₹{p.price.toLocaleString()}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                  <Separator className="my-4" />
                  <ul className="space-y-2 mb-4">{p.features.map(f => <li key={f} className="text-sm flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" />{f}</li>)}</ul>
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast({ title: 'Plan Upgraded', description: `Upgraded to ${p.name} plan` }); navigate('') }}>Upgrade to {p.name}</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )
    }

    // Default subscription - Professional plan
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Subscription</h2>

        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Current Plan</p>
                <p className="text-xl font-bold text-emerald-700">Professional</p>
                <p className="text-sm text-muted-foreground mt-1">Billed monthly • Next billing: 1 Apr 2025</p>
              </div>
              <div className="text-right">
                <Badge className="bg-emerald-100 text-emerald-700">Active</Badge>
                <p className="text-2xl font-bold mt-1">₹2,499<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
              </div>
            </div>
            <Separator className="my-4" />
            <p className="text-sm font-medium mb-3">Usage</p>
            <div className="space-y-3">
              <div><div className="flex justify-between text-xs mb-1"><span>Students (235/500)</span><span>47%</span></div><Progress value={47} className="h-2" /></div>
              <div><div className="flex justify-between text-xs mb-1"><span>Teachers (18/50)</span><span>36%</span></div><Progress value={36} className="h-2" /></div>
              <div><div className="flex justify-between text-xs mb-1"><span>Courses (24/Unlimited)</span><span>∞</span></div><Progress value={100} className="h-2" /></div>
              <div><div className="flex justify-between text-xs mb-1"><span>Storage (2.4/10 GB)</span><span>24%</span></div><Progress value={24} className="h-2" /></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Plan Features</CardTitle></CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-2">
              {['Unlimited Students (up to 500)', 'Up to 50 Teachers', 'Unlimited Courses', 'Priority Email & Chat Support', 'Advanced Analytics Dashboard', 'Custom Branding & Domain', 'Fee Management & Receipts', 'CBSE/ICSE Curriculum Support'].map(f => (
                <div key={f} className="flex items-center gap-2 text-sm"><CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />{f}</div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="w-full" onClick={() => navigate('billing')}><Receipt className="h-4 w-4 mr-2" />Billing History</Button>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate('upgrade')}><Crown className="h-4 w-4 mr-2" />Upgrade Plan</Button>
        </div>
      </div>
    )
  }

  // ─── Tab: Settings ──────────────────────────────────────────────────────────
  if (currentTab === 'settings') {
    if (currentScreen === 'branding') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Branding</h2>
          </div>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="space-y-2"><Label>Institute Logo</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-emerald-400 transition-colors" onClick={() => toast({ title: 'Logo Updated', description: 'Institute logo has been updated' })}>
                  <div className="h-16 w-16 rounded-lg bg-emerald-100 flex items-center justify-center mx-auto mb-3"><Building className="h-8 w-8 text-emerald-600" /></div>
                  <p className="text-sm text-muted-foreground">Click to upload logo (PNG, SVG)</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Primary Color</Label><div className="flex gap-2"><Input value={brandingColors.primary} onChange={e => setBrandingColors(p => ({ ...p, primary: e.target.value }))} /><div className="h-10 w-10 rounded-md border" style={{ backgroundColor: brandingColors.primary }} /></div></div>
                <div className="space-y-2"><Label>Secondary Color</Label><div className="flex gap-2"><Input value={brandingColors.secondary} onChange={e => setBrandingColors(p => ({ ...p, secondary: e.target.value }))} /><div className="h-10 w-10 rounded-md border" style={{ backgroundColor: brandingColors.secondary }} /></div></div>
              </div>
              <div className="space-y-2"><Label>Institute Name</Label><Input defaultValue="Delhi Academy" /></div>
              <div className="space-y-2"><Label>Custom Domain</Label><Input defaultValue="delhiacademy.teachus.com" /></div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Branding Saved', description: 'Your branding settings have been updated' })}>Save Branding</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'notifications') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Notification Preferences</h2>
          </div>
          <Card>
            <CardContent className="space-y-1 p-6">
              <div className="flex items-center justify-between py-3 border-b">
                <div><span className="text-sm font-medium">Push Notifications</span><p className="text-xs text-muted-foreground">Master toggle for all push notifications</p></div>
                <Switch checked={notifPrefs.push} onCheckedChange={v => { setNotifPrefs(p => ({ ...p, push: v, enrollment: v, fee: v, attendance: v, academic: v, social: v, system: v })) }} />
              </div>
              <div className="pl-4 space-y-1">
                {[
                  { key: 'academic', label: 'Academic Updates', desc: 'Course and curriculum changes', color: 'bg-emerald-500' },
                  { key: 'fee', label: 'Payment Alerts', desc: 'Fee collection updates and reminders', color: 'bg-amber-500' },
                  { key: 'attendance', label: 'Class Reminders', desc: 'Low attendance and schedule changes', color: 'bg-cyan-500' },
                  { key: 'enrollment', label: 'Enrollment Alerts', desc: 'New student enrollment notifications', color: 'bg-teal-500' },
                  { key: 'social', label: 'Social', desc: 'Messages, follows, mentions', color: 'bg-purple-500' },
                  { key: 'system', label: 'System', desc: 'Maintenance, updates, security', color: 'bg-gray-400' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between py-3 border-b last:border-0">
                    <div className="flex items-center gap-2"><div className={`h-2 w-2 rounded-full ${item.color}`} /><div><span className="text-sm">{item.label}</span><p className="text-xs text-muted-foreground">{item.desc}</p></div></div>
                    <Switch checked={notifPrefs[item.key as keyof typeof notifPrefs]} onCheckedChange={v => setNotifPrefs(p => ({ ...p, [item.key]: v }))} disabled={!notifPrefs.push} />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between py-3 border-b">
                <div><span className="text-sm">Email Notifications</span><p className="text-xs text-muted-foreground">Receive updates via email</p></div>
                <Switch checked={notifPrefs.email} onCheckedChange={v => setNotifPrefs(p => ({ ...p, email: v }))} />
              </div>
              <div className="flex items-center justify-between py-3">
                <div><span className="text-sm">SMS Notifications</span><p className="text-xs text-muted-foreground">Receive updates via SMS</p></div>
                <Switch checked={notifPrefs.sms} onCheckedChange={v => setNotifPrefs(p => ({ ...p, sms: v }))} />
              </div>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 mt-4" onClick={() => toast({ title: 'Preferences Saved', description: 'Notification preferences updated' })}>Save Preferences</Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (currentScreen === 'integrations') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">Integrations</h2>
          </div>
          {[
            { name: 'Google Classroom', desc: 'Sync courses and assignments', connected: true, icon: <Globe className="h-5 w-5" /> },
            { name: 'Zoom', desc: 'Online class integration', connected: true, icon: <Zap className="h-5 w-5" /> },
            { name: 'WhatsApp Business', desc: 'Parent communication', connected: false, icon: <Phone className="h-5 w-5" /> },
            { name: 'Tally', desc: 'Accounting software sync', connected: false, icon: <Database className="h-5 w-5" /> },
          ].map(int => (
            <Card key={int.name}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">{int.icon}</div>
                  <div><p className="font-semibold text-sm">{int.name}</p><p className="text-xs text-muted-foreground">{int.desc}</p></div>
                </div>
                {int.connected ? <Badge className="bg-emerald-100 text-emerald-700">Connected</Badge> : <Button size="sm" variant="outline" onClick={() => toast({ title: 'Integration Connected', description: `${int.name} has been connected` })}>Connect</Button>}
              </CardContent>
            </Card>
          ))}
        </div>
      )
    }

    if (currentScreen === 'storage') {
      return <InstituteStorageScreen onBack={() => navigate('')} toast={toast} />
    }

    if (currentScreen === 'users') {
      return (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('')}><ArrowLeft className="h-4 w-4" /></Button>
            <h2 className="text-2xl font-bold">User Management</h2>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Email</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {[
                    { name: 'Admin User', role: 'Admin', email: 'admin@delhiacademy.in', status: 'active' },
                    { name: 'Reception Desk', role: 'Staff', email: 'reception@delhiacademy.in', status: 'active' },
                    { name: 'Account Dept', role: 'Accounts', email: 'accounts@delhiacademy.in', status: 'active' },
                    { name: 'Guest User', role: 'Viewer', email: 'guest@delhiacademy.in', status: 'inactive' },
                  ].map(u => (
                    <TableRow key={u.email}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell><Badge variant="secondary" className="text-xs">{u.role}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell><Badge className={u.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>{u.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => toast({ title: 'Invite Sent', description: 'Invitation email has been sent' })}><UserPlus className="h-4 w-4 mr-2" />Invite User</Button>
        </div>
      )
    }

    // Default settings
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Settings</h2>

        <Card>
          <CardHeader><CardTitle className="text-base">Institute Information</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-14 w-14 rounded-lg bg-emerald-100 flex items-center justify-center"><Building className="h-7 w-7 text-emerald-600" /></div>
              <div>
                <p className="font-semibold text-lg">{currentUser?.name || 'Delhi Academy'}</p>
                <Badge className="bg-emerald-100 text-emerald-700 mt-1">Verified • CBSE Affiliated</Badge>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" />{currentUser?.email || 'info@delhiacademy.in'}</div>
              <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" />+91 11 2345 6789</div>
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />Rajouri Garden, New Delhi</div>
              <div className="flex items-center gap-2"><Globe className="h-4 w-4 text-muted-foreground" />delhiacademy.teachus.com</div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Branding', icon: <Palette className="h-5 w-5" />, screen: 'branding' },
            { label: 'Notifications', icon: <Bell className="h-5 w-5" />, screen: 'notifications' },
            { label: 'Integrations', icon: <Globe className="h-5 w-5" />, screen: 'integrations' },
            { label: 'Storage', icon: <Cloud className="h-5 w-5" />, screen: 'storage' },
            { label: 'Users', icon: <Users className="h-5 w-5" />, screen: 'users' },
          ].map(s => (
            <Button key={s.label} variant="outline" className="h-auto py-4 flex-col gap-2 hover:bg-emerald-50 hover:border-emerald-200 transition-colors" onClick={() => navigate(s.screen)}>
              {s.icon}<span className="text-xs">{s.label}</span>
            </Button>
          ))}
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">Danger Zone</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 border border-red-200 rounded-lg">
              <div><p className="text-sm font-medium text-red-700">Delete Institute Account</p><p className="text-xs text-muted-foreground">Permanently delete this institute and all data</p></div>
              <Button size="sm" variant="destructive">Delete</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Fallback
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-center">
        <Building className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-muted-foreground">Select a tab to get started</p>
      </div>
    </div>
  )
}
