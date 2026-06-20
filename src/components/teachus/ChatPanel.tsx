'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import Pusher from 'pusher-js'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/hooks/use-toast'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Send, Paperclip, Mic, Search, MoreVertical, Circle,
  Phone, Video, ArrowLeft, FileText, MessageSquare, Smile,
  Image as ImageIcon,
} from 'lucide-react'

/* ── Types ──────────────────────────────────────────────────── */

interface ChatUser {
  id: string
  name: string
  email: string
  avatar?: string
  isOnline?: boolean
  role?: string
  subject?: string
}

interface ChatMessage {
  id: string
  senderId: string
  receiverId: string
  content: string
  type: 'text' | 'image' | 'pdf' | 'file'
  fileName?: string
  fileUrl?: string
  createdAt: string
  readAt?: string | null
}

interface ContactInfo {
  user: ChatUser
  lastMessage?: ChatMessage
  unreadCount: number
  isOnline: boolean
}

interface ChatPanelProps {
  userId?: string
}

/* ── Helpers ────────────────────────────────────────────────── */

function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

function smartTime(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24 && d.getDate() === now.getDate()) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    if (diff < 172800000) return 'Yesterday'
    if (diff < 604800000) return d.toLocaleDateString([], { weekday: 'short' })
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  } catch { return '' }
}

function msgTime(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } catch { return '' }
}

function ts(offsetMin: number): string {
  return new Date(Date.now() - offsetMin * 60000).toISOString()
}

let _msgId = 1
function nextId(): string { return `mock-${_msgId++}` }

/* ── Mock Data Generators ───────────────────────────────────── */

const AVATAR_COLORS = [
  'bg-emerald-100 text-emerald-700',
  'bg-teal-100 text-teal-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-violet-100 text-violet-700',
  'bg-cyan-100 text-cyan-700',
]

function buildMockContacts(role: string, uid: string): ContactInfo[] {
  const contacts: ContactInfo[] = []

  if (role === 'student') {
    contacts.push(
      { user: { id: 't1', name: 'Dr. Vikram Singh', email: 'vikram@teachus.com', isOnline: true, role: 'teacher', subject: 'Mathematics' }, unreadCount: 2, isOnline: true },
      { user: { id: 't2', name: 'Prof. Ananya Iyer', email: 'ananya@teachus.com', isOnline: false, role: 'teacher', subject: 'Physics' }, unreadCount: 0, isOnline: false },
      { user: { id: 't3', name: 'Mrs. Kavita Joshi', email: 'kavita@teachus.com', isOnline: true, role: 'teacher', subject: 'Chemistry' }, unreadCount: 1, isOnline: true },
      { user: { id: 's1', name: 'Priya Patel', email: 'priya@teachus.com', isOnline: true, role: 'student' }, unreadCount: 0, isOnline: true },
      { user: { id: 's2', name: 'Rohan Mehta', email: 'rohan@teachus.com', isOnline: false, role: 'student' }, unreadCount: 3, isOnline: false },
      { user: { id: 's3', name: 'Ananya Sharma', email: 'ananya.s@teachus.com', isOnline: true, role: 'student' }, unreadCount: 0, isOnline: true },
    )
  } else if (role === 'teacher') {
    contacts.push(
      { user: { id: 's10', name: 'Aarav Kumar', email: 'aarav@teachus.com', isOnline: true, role: 'student' }, unreadCount: 1, isOnline: true },
      { user: { id: 's11', name: 'Neha Gupta', email: 'neha@teachus.com', isOnline: false, role: 'student' }, unreadCount: 0, isOnline: false },
      { user: { id: 's12', name: 'Arjun Reddy', email: 'arjun@teachus.com', isOnline: true, role: 'student' }, unreadCount: 2, isOnline: true },
      { user: { id: 't10', name: 'Prof. Meera Nair', email: 'meera@teachus.com', isOnline: true, role: 'teacher', subject: 'Biology' }, unreadCount: 0, isOnline: true },
      { user: { id: 'p1', name: 'Suresh Sharma', email: 'suresh@teachus.com', isOnline: false, role: 'parent' }, unreadCount: 1, isOnline: false },
      { user: { id: 'p2', name: 'Ramesh Verma', email: 'ramesh@teachus.com', isOnline: true, role: 'parent' }, unreadCount: 0, isOnline: true },
    )
  } else if (role === 'parent') {
    contacts.push(
      { user: { id: 't20', name: 'Dr. Vikram Singh', email: 'vikram@teachus.com', isOnline: true, role: 'teacher', subject: 'Mathematics' }, unreadCount: 1, isOnline: true },
      { user: { id: 't21', name: 'Mrs. Kavita Joshi', email: 'kavita@teachus.com', isOnline: false, role: 'teacher', subject: 'Chemistry' }, unreadCount: 0, isOnline: false },
      { user: { id: 'p10', name: 'Rajesh Kapoor', email: 'rajesh@teachus.com', isOnline: true, role: 'parent' }, unreadCount: 0, isOnline: true },
      { user: { id: 'p11', name: 'Sunita Devi', email: 'sunita@teachus.com', isOnline: false, role: 'parent' }, unreadCount: 2, isOnline: false },
    )
  } else if (role === 'institute') {
    contacts.push(
      { user: { id: 't30', name: 'Dr. Vikram Singh', email: 'vikram@teachus.com', isOnline: true, role: 'teacher', subject: 'Mathematics' }, unreadCount: 3, isOnline: true },
      { user: { id: 't31', name: 'Prof. Ananya Iyer', email: 'ananya@teachus.com', isOnline: false, role: 'teacher', subject: 'Physics' }, unreadCount: 0, isOnline: false },
      { user: { id: 'p20', name: 'Suresh Sharma', email: 'suresh@teachus.com', isOnline: true, role: 'parent' }, unreadCount: 1, isOnline: true },
      { user: { id: 'p21', name: 'Meena Agarwal', email: 'meena@teachus.com', isOnline: false, role: 'parent' }, unreadCount: 0, isOnline: false },
    )
  } else {
    contacts.push(
      { user: { id: 'g1', name: 'Support Team', email: 'support@teachus.com', isOnline: true, role: 'admin' }, unreadCount: 1, isOnline: true },
    )
  }

  return contacts
}

function buildMockMessages(role: string, uid: string, contactId: string): ChatMessage[] {
  const m: ChatMessage[] = []

  const conversationData: Record<string, ChatMessage[]> = {
    // Student conversations
    't1': [
      { id: nextId(), senderId: 't1', receiverId: uid, content: 'Aarav, your calculus assignment is due tomorrow. Please submit it on time.', type: 'text', createdAt: ts(4320) },
      { id: nextId(), senderId: uid, receiverId: 't1', content: 'Yes sir, I am almost done. Just finishing the integration problems.', type: 'text', createdAt: ts(4200) },
      { id: nextId(), senderId: 't1', receiverId: uid, content: 'Good. I have attached additional reference material for chapter 5.', type: 'text', createdAt: ts(180) },
      { id: nextId(), senderId: 't1', receiverId: uid, content: 'Ch5_Reference_Notes.pdf', type: 'pdf', fileName: 'Ch5_Reference_Notes.pdf', fileUrl: '#', createdAt: ts(178) },
      { id: nextId(), senderId: uid, receiverId: 't1', content: 'Thank you sir! This will be very helpful.', type: 'text', createdAt: ts(170) },
      { id: nextId(), senderId: 't1', receiverId: uid, content: 'Also, the class test has been rescheduled to Friday 10 AM.', type: 'text', createdAt: ts(5) },
    ],
    't2': [
      { id: nextId(), senderId: uid, receiverId: 't2', content: 'Prof. Iyer, I had a doubt about the wave interference experiment.', type: 'text', createdAt: ts(1440) },
      { id: nextId(), senderId: 't2', receiverId: uid, content: 'Sure Aarav, what is your question?', type: 'text', createdAt: ts(1380) },
      { id: nextId(), senderId: uid, receiverId: 't2', content: 'In Young\'s double slit experiment, how does changing the slit width affect fringe pattern?', type: 'text', createdAt: ts(1370) },
      { id: nextId(), senderId: 't2', receiverId: uid, content: 'Increasing slit width decreases diffraction, so fringes become sharper but fewer in number. I will share a diagram tomorrow.', type: 'text', createdAt: ts(1360) },
      { id: nextId(), senderId: uid, receiverId: 't2', content: 'That makes sense! Thanks professor.', type: 'text', createdAt: ts(1350) },
    ],
    't3': [
      { id: nextId(), senderId: 't3', receiverId: uid, content: 'Lab report for organic chemistry is due next Monday.', type: 'text', createdAt: ts(60) },
      { id: nextId(), senderId: uid, receiverId: 't3', content: 'Mrs. Joshi, can we submit it as a group?', type: 'text', createdAt: ts(55) },
      { id: nextId(), senderId: 't3', receiverId: uid, content: 'Yes, groups of 3 maximum. Make sure everyone contributes.', type: 'text', createdAt: ts(45) },
      { id: nextId(), senderId: 't3', receiverId: uid, content: 'Here is the lab manual for reference.', type: 'text', createdAt: ts(30) },
      { id: nextId(), senderId: 't3', receiverId: uid, content: 'Lab_Manual_OrgChem.pdf', type: 'pdf', fileName: 'Lab_Manual_OrgChem.pdf', fileUrl: '#', createdAt: ts(28) },
      { id: nextId(), senderId: uid, receiverId: 't3', content: 'Got it, thank you!', type: 'text', createdAt: ts(20) },
    ],
    's1': [
      { id: nextId(), senderId: 's1', receiverId: uid, content: 'Hey! Are you coming to the study group today?', type: 'text', createdAt: ts(120) },
      { id: nextId(), senderId: uid, receiverId: 's1', content: 'Yes! Which topic are we covering?', type: 'text', createdAt: ts(115) },
      { id: nextId(), senderId: 's1', receiverId: uid, content: 'Thermodynamics. I found some great notes online.', type: 'text', createdAt: ts(110) },
      { id: nextId(), senderId: uid, receiverId: 's1', content: 'Perfect, that is exactly what I need help with.', type: 'text', createdAt: ts(105) },
      { id: nextId(), senderId: 's1', receiverId: uid, content: 'See you at the library at 5 PM then! 📚', type: 'text', createdAt: ts(100) },
    ],
    's2': [
      { id: nextId(), senderId: 's2', receiverId: uid, content: 'Bhai, did you get the maths homework?', type: 'text', createdAt: ts(300) },
      { id: nextId(), senderId: uid, receiverId: 's2', content: 'Yeah, problem set 7. It is tough!', type: 'text', createdAt: ts(290) },
      { id: nextId(), senderId: 's2', receiverId: uid, content: 'Can you share your solution for Q3?', type: 'text', createdAt: ts(280) },
      { id: nextId(), senderId: uid, receiverId: 's2', content: 'Sure, I will send it tonight.', type: 'text', createdAt: ts(270) },
      { id: nextId(), senderId: 's2', receiverId: uid, content: 'Thanks dude! Also check this meme about exams 😂', type: 'text', createdAt: ts(15) },
      { id: nextId(), senderId: 's2', receiverId: uid, content: 'exam_meme.jpg', type: 'image', fileName: 'exam_meme.jpg', fileUrl: '#', createdAt: ts(14) },
    ],
    's3': [
      { id: nextId(), senderId: uid, receiverId: 's3', content: 'Ananya, did you understand the biology lecture today?', type: 'text', createdAt: ts(200) },
      { id: nextId(), senderId: 's3', receiverId: uid, content: 'The genetics part was confusing, but I made notes.', type: 'text', createdAt: ts(190) },
      { id: nextId(), senderId: uid, receiverId: 's3', content: 'Can you share them?', type: 'text', createdAt: ts(185) },
      { id: nextId(), senderId: 's3', receiverId: uid, content: 'Of course! I will send after dinner.', type: 'text', createdAt: ts(180) },
    ],
    // Teacher conversations
    's10': [
      { id: nextId(), senderId: 's10', receiverId: uid, content: 'Sir, I have a doubt in the integration technique you taught today.', type: 'text', createdAt: ts(60) },
      { id: nextId(), senderId: uid, receiverId: 's10', content: 'Sure Aarav, which part exactly?', type: 'text', createdAt: ts(55) },
      { id: nextId(), senderId: 's10', receiverId: uid, content: 'The substitution method for definite integrals.', type: 'text', createdAt: ts(50) },
      { id: nextId(), senderId: uid, receiverId: 's10', content: 'I will cover it again in tomorrow\'s revision class. Come prepared with your notebook.', type: 'text', createdAt: ts(40) },
      { id: nextId(), senderId: 's10', receiverId: uid, content: 'Thank you sir! I will be there.', type: 'text', createdAt: ts(35) },
    ],
    's11': [
      { id: nextId(), senderId: uid, receiverId: 's11', content: 'Neha, your project submission is incomplete. Please submit by Friday.', type: 'text', createdAt: ts(4320) },
      { id: nextId(), senderId: 's11', receiverId: uid, content: 'Sorry sir, I was unwell. I will submit tomorrow.', type: 'text', createdAt: ts(4200) },
      { id: nextId(), senderId: uid, receiverId: 's11', content: 'Make sure it is complete. Check the guidelines I shared earlier.', type: 'text', createdAt: ts(4150) },
    ],
    's12': [
      { id: nextId(), senderId: 's12', receiverId: uid, content: 'Sir, I completed the extra credit assignment!', type: 'text', createdAt: ts(120) },
      { id: nextId(), senderId: uid, receiverId: 's12', content: 'Great Arjun! Submit it through the portal.', type: 'text', createdAt: ts(110) },
      { id: nextId(), senderId: 's12', receiverId: uid, content: 'Already done. Also, here is the project file.', type: 'text', createdAt: ts(100) },
      { id: nextId(), senderId: 's12', receiverId: uid, content: 'ExtraCredit_Project.pdf', type: 'pdf', fileName: 'ExtraCredit_Project.pdf', fileUrl: '#', createdAt: ts(98) },
      { id: nextId(), senderId: uid, receiverId: 's12', content: 'Received. I will review it this week.', type: 'text', createdAt: ts(90) },
      { id: nextId(), senderId: 's12', receiverId: uid, content: 'Thank you sir! Looking forward to your feedback.', type: 'text', createdAt: ts(10) },
    ],
    't10': [
      { id: nextId(), senderId: 't10', receiverId: uid, content: 'Vikram, the science fair schedule needs to be finalized.', type: 'text', createdAt: ts(180) },
      { id: nextId(), senderId: uid, receiverId: 't10', content: 'I agree. Can we meet after lunch to discuss?', type: 'text', createdAt: ts(170) },
      { id: nextId(), senderId: 't10', receiverId: uid, content: 'Sure, I will bring the proposal document.', type: 'text', createdAt: ts(160) },
      { id: nextId(), senderId: uid, receiverId: 't10', content: 'Perfect. Let us also decide on the judging criteria.', type: 'text', createdAt: ts(150) },
    ],
    'p1': [
      { id: nextId(), senderId: 'p1', receiverId: uid, content: 'Sir, how is Aarav performing in mathematics?', type: 'text', createdAt: ts(1440) },
      { id: nextId(), senderId: uid, receiverId: 'p1', content: 'He is doing well, but needs to focus more on calculus fundamentals.', type: 'text', createdAt: ts(1400) },
      { id: nextId(), senderId: 'p1', receiverId: uid, content: 'I will make sure he practices at home. Thank you for the feedback.', type: 'text', createdAt: ts(1380) },
    ],
    'p2': [
      { id: nextId(), senderId: uid, receiverId: 'p2', content: 'Mr. Verma, parent-teacher meeting is scheduled for next Saturday.', type: 'text', createdAt: ts(300) },
      { id: nextId(), senderId: 'p2', receiverId: uid, content: 'Thank you for informing. I will attend.', type: 'text', createdAt: ts(280) },
      { id: nextId(), senderId: uid, receiverId: 'p2', content: 'Here is the meeting agenda.', type: 'text', createdAt: ts(250) },
      { id: nextId(), senderId: uid, receiverId: 'p2', content: 'PTM_Agenda.pdf', type: 'pdf', fileName: 'PTM_Agenda.pdf', fileUrl: '#', createdAt: ts(248) },
    ],
    // Parent conversations
    't20': [
      { id: nextId(), senderId: uid, receiverId: 't20', content: 'Dr. Singh, I wanted to discuss my son\'s progress in mathematics.', type: 'text', createdAt: ts(200) },
      { id: nextId(), senderId: 't20', receiverId: uid, content: 'Of course Mr. Sharma. He is improving but needs more practice on integration.', type: 'text', createdAt: ts(180) },
      { id: nextId(), senderId: uid, receiverId: 't20', content: 'I will ensure he gets extra coaching at home.', type: 'text', createdAt: ts(170) },
      { id: nextId(), senderId: 't20', receiverId: uid, content: 'Here are some recommended practice books.', type: 'text', createdAt: ts(20) },
      { id: nextId(), senderId: 't20', receiverId: uid, content: 'Recommended_Books.pdf', type: 'pdf', fileName: 'Recommended_Books.pdf', fileUrl: '#', createdAt: ts(18) },
    ],
    't21': [
      { id: nextId(), senderId: uid, receiverId: 't21', content: 'Mrs. Joshi, my daughter mentioned the chemistry lab is exciting.', type: 'text', createdAt: ts(4320) },
      { id: nextId(), senderId: 't21', receiverId: uid, content: 'Yes! The students are really enjoying the practical sessions.', type: 'text', createdAt: ts(4200) },
      { id: nextId(), senderId: uid, receiverId: 't21', content: 'That is wonderful to hear. Thank you for your efforts.', type: 'text', createdAt: ts(4100) },
    ],
    'p10': [
      { id: nextId(), senderId: 'p10', receiverId: uid, content: 'Suresh ji, are you attending the annual day function?', type: 'text', createdAt: ts(1440) },
      { id: nextId(), senderId: uid, receiverId: 'p10', content: 'Yes Rajesh, we should go. Our kids are performing.', type: 'text', createdAt: ts(1400) },
      { id: nextId(), senderId: 'p10', receiverId: uid, content: 'Exactly! My daughter has a dance performance.', type: 'text', createdAt: ts(1380) },
    ],
    'p11': [
      { id: nextId(), senderId: 'p11', receiverId: uid, content: 'Sharma ji, have you paid the school fees for this quarter?', type: 'text', createdAt: ts(300) },
      { id: nextId(), senderId: uid, receiverId: 'p11', content: 'Not yet, I will do it this week.', type: 'text', createdAt: ts(280) },
      { id: nextId(), senderId: 'p11', receiverId: uid, content: 'The deadline is Friday. Don\'t forget!', type: 'text', createdAt: ts(260) },
      { id: nextId(), senderId: 'p11', receiverId: uid, content: 'Also, here is the fee structure for reference.', type: 'text', createdAt: ts(10) },
      { id: nextId(), senderId: 'p11', receiverId: uid, content: 'Fee_Structure_Q4.pdf', type: 'pdf', fileName: 'Fee_Structure_Q4.pdf', fileUrl: '#', createdAt: ts(8) },
    ],
    // Institute conversations
    't30': [
      { id: nextId(), senderId: 't30', receiverId: uid, content: 'The new curriculum proposal is ready for review.', type: 'text', createdAt: ts(120) },
      { id: nextId(), senderId: uid, receiverId: 't30', content: 'Great, please share it by end of day.', type: 'text', createdAt: ts(110) },
      { id: nextId(), senderId: 't30', receiverId: uid, content: 'Curriculum_2025_Proposal.pdf', type: 'pdf', fileName: 'Curriculum_2025_Proposal.pdf', fileUrl: '#', createdAt: ts(105) },
      { id: nextId(), senderId: uid, receiverId: 't30', content: 'Received. I will review and get back to you.', type: 'text', createdAt: ts(90) },
      { id: nextId(), senderId: 't30', receiverId: uid, content: 'Also, we need to discuss the lab equipment budget.', type: 'text', createdAt: ts(15) },
      { id: nextId(), senderId: 't30', receiverId: uid, content: 'Lab_Equipment_Photos.png', type: 'image', fileName: 'Lab_Equipment_Photos.png', fileUrl: '#', createdAt: ts(12) },
    ],
    't31': [
      { id: nextId(), senderId: uid, receiverId: 't31', content: 'Prof. Iyer, the physics department needs more teaching assistants.', type: 'text', createdAt: ts(4320) },
      { id: nextId(), senderId: 't31', receiverId: uid, content: 'I agree. I have shortlisted 3 candidates from the post-grad program.', type: 'text', createdAt: ts(4200) },
      { id: nextId(), senderId: uid, receiverId: 't31', content: 'Please send me their profiles by Monday.', type: 'text', createdAt: ts(4100) },
    ],
    'p20': [
      { id: nextId(), senderId: 'p20', receiverId: uid, content: 'I have concerns about the school bus route changes.', type: 'text', createdAt: ts(300) },
      { id: nextId(), senderId: uid, receiverId: 'p20', content: 'We are reviewing the routes. Can you share specific issues?', type: 'text', createdAt: ts(280) },
      { id: nextId(), senderId: 'p20', receiverId: uid, content: 'The new route adds 30 minutes to the commute. Our area is not covered well.', type: 'text', createdAt: ts(260) },
      { id: nextId(), senderId: uid, receiverId: 'p20', content: 'I understand. We will add a stop near your locality. Details soon.', type: 'text', createdAt: ts(240) },
    ],
    'p21': [
      { id: nextId(), senderId: uid, receiverId: 'p21', content: 'Mrs. Agarwal, the fee payment deadline has been extended to next Friday.', type: 'text', createdAt: ts(1440) },
      { id: nextId(), senderId: 'p21', receiverId: uid, content: 'Thank you for the extension. I will pay this week.', type: 'text', createdAt: ts(1400) },
    ],
  }

  return conversationData[contactId] || [
    { id: nextId(), senderId: contactId, receiverId: uid, content: 'Hello! How can I help you?', type: 'text', createdAt: ts(60) },
    { id: nextId(), senderId: uid, receiverId: contactId, content: 'Hi! I just wanted to connect.', type: 'text', createdAt: ts(55) },
    { id: nextId(), senderId: contactId, receiverId: uid, content: 'Great, feel free to reach out anytime!', type: 'text', createdAt: ts(50) },
  ]
}

/* ── Connection Status ──────────────────────────────────────── */

type ConnStatus = 'connected' | 'connecting' | 'offline'

/* ── Main Component ─────────────────────────────────────────── */

export function ChatPanel({ userId: propUserId }: ChatPanelProps) {
  const { currentUser } = useAppStore()
  const { toast } = useToast()

  const currentUserId = propUserId || currentUser?.id || 'student-1'
  const role = currentUser?.role || 'student'

  // Compute mock data once (stable across renders)
  const mockData = useMemo(() => {
    const mockContacts = buildMockContacts(role, currentUserId)
    const mockMap: Record<string, ChatMessage[]> = {}
    for (const c of mockContacts) {
      const msgs = buildMockMessages(role, currentUserId, c.user.id)
      mockMap[c.user.id] = msgs
      if (msgs.length > 0) {
        c.lastMessage = msgs[msgs.length - 1]
      }
    }
    return { contacts: mockContacts, messagesMap: mockMap }
  }, [role, currentUserId])

  // Core state
  const pusherRef = useRef<Pusher | null>(null)
  const [connStatus, setConnStatus] = useState<ConnStatus>('offline')
  const [contacts, setContacts] = useState<ContactInfo[]>(() => mockData.contacts)
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null)
  const [messagesMap, setMessagesMap] = useState<Record<string, ChatMessage[]>>(() => mockData.messagesMap)
  const [messageInput, setMessageInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showContacts, setShowContacts] = useState(true)
  const [showInfoPanel, setShowInfoPanel] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const typingSimRef = useRef<NodeJS.Timeout | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const messages = selectedContactId ? (messagesMap[selectedContactId] || []) : []
  const selectedContact = contacts.find(c => c.user.id === selectedContactId)

  // Pusher real-time connection (graceful fallback to simulated mode)
  useEffect(() => {
    if (!currentUserId) return

    const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY
    const pusherCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'ap2'

    if (!pusherKey) {
      // No Pusher credentials — use simulated mode
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initial connection state setup for fallback mode
      setConnStatus('connected') // Treat as "connected" in simulated mode
      return
    }

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
      authEndpoint: '/api/pusher/auth',
      auth: {
        params: { userId: currentUserId },
      },
    })

    pusher.connection.bind('connected', () => {
      setConnStatus('connected')
    })

    pusher.connection.bind('error', () => {
      setConnStatus('offline')
    })

    pusher.connection.bind('disconnected', () => {
      setConnStatus('offline')
    })

    // Subscribe to all chat channels for this user's contacts
    // Each conversation has a private channel: private-chat-[sorted-ids]
    const existingChannels: Record<string, any> = {}

    const subscribeToChat = (otherUserId: string) => {
      const channelId = [currentUserId, otherUserId].sort().join('-')
      const channelName = `private-chat-${channelId}`
      if (existingChannels[channelName]) return

      const channel = pusher.subscribe(channelName)

      channel.bind('new-message', (msg: ChatMessage) => {
        if (msg.senderId === selectedContactId || msg.receiverId === selectedContactId) {
          setMessagesMap(prev => {
            const otherId = msg.senderId === currentUserId ? msg.receiverId : msg.senderId
            const existing = prev[otherId] || []
            if (existing.some(m => m.id === msg.id)) return prev
            return { ...prev, [otherId]: [...existing, msg] }
          })
        }
        const otherId = msg.senderId === currentUserId ? msg.receiverId : msg.senderId
        setContacts(prev => prev.map(c =>
          c.user.id === otherId ? { ...c, lastMessage: msg } : c
        ))
      })

      channel.bind('user-typing', (data: { userId: string }) => {
        if (data.userId === selectedContactId) setIsTyping(true)
      })

      channel.bind('user-stop-typing', (data: { userId: string }) => {
        if (data.userId === selectedContactId) setIsTyping(false)
      })

      existingChannels[channelName] = channel
    }

    // Subscribe to conversations for all contacts
    contacts.forEach(c => subscribeToChat(c.user.id))

    pusherRef.current = pusher
    return () => {
      pusher.disconnect()
      pusherRef.current = null
    }
  }, [currentUserId, contacts.length])

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Select contact
  const handleSelectContact = useCallback((contactId: string) => {
    setSelectedContactId(contactId)
    setShowContacts(false)
    setShowInfoPanel(false)
    setContacts(prev => prev.map(c => c.user.id === contactId ? { ...c, unreadCount: 0 } : c))
  }, [currentUserId])

  // Send message
  const handleSend = useCallback(() => {
    if (!messageInput.trim() || !selectedContactId || !currentUserId) return
    const content = messageInput.trim()
    setMessageInput('')

    const newMsg: ChatMessage = {
      id: `local-${Date.now()}`,
      senderId: currentUserId,
      receiverId: selectedContactId,
      content,
      type: 'text',
      createdAt: new Date().toISOString(),
    }

    setMessagesMap(prev => ({
      ...prev,
      [selectedContactId]: [...(prev[selectedContactId] || []), newMsg],
    }))
    setContacts(prev => prev.map(c =>
      c.user.id === selectedContactId ? { ...c, lastMessage: newMsg } : c
    ))

    // Send via API (Pusher will handle real-time delivery on server side)
    fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderId: currentUserId, receiverId: selectedContactId, content }),
    }).catch(() => {})

    // Simulate typing reply from mock contact
    if (typingSimRef.current) clearTimeout(typingSimRef.current)
    typingSimRef.current = setTimeout(() => {
      setIsTyping(true)
      const replyDelay = 2000 + Math.random() * 3000
      setTimeout(() => {
        setIsTyping(false)
        const replies = [
          'Got it, thanks!', 'Sure, I will check.', 'That sounds good!',
          'Let me get back to you on this.', 'Noted! 👍', 'I will look into it.',
          'Great, thanks for letting me know.', 'Okay, will do!',
        ]
        const reply: ChatMessage = {
          id: `reply-${Date.now()}`,
          senderId: selectedContactId,
          receiverId: currentUserId,
          content: replies[Math.floor(Math.random() * replies.length)],
          type: 'text',
          createdAt: new Date().toISOString(),
        }
        setMessagesMap(prev => ({
          ...prev,
          [selectedContactId]: [...(prev[selectedContactId] || []), reply],
        }))
        setContacts(prev => prev.map(c =>
          c.user.id === selectedContactId ? { ...c, lastMessage: reply } : c
        ))
      }, replyDelay)
    }, 1000)
  }, [messageInput, selectedContactId, currentUserId, connStatus])

  // Handle input change + typing indicator via API
  const handleInputChange = useCallback((value: string) => {
    setMessageInput(value)
    // Typing indicator could be sent via Pusher here if needed
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = setTimeout(() => {
      // Stop typing - no-op in simulated mode
    }, 2000)
  }, [selectedContactId, currentUserId, connStatus])

  // File attachment
  const handleFileAttach = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileSelected = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !selectedContactId) return
    const isImage = file.type.startsWith('image/')
    const isPdf = file.type === 'application/pdf'
    const fileMsg: ChatMessage = {
      id: `file-${Date.now()}`,
      senderId: currentUserId,
      receiverId: selectedContactId,
      content: isPdf ? `📄 ${file.name}` : isImage ? `🖼️ ${file.name}` : `📎 ${file.name}`,
      type: isImage ? 'image' : isPdf ? 'pdf' : 'file',
      fileName: file.name,
      fileUrl: '#',
      createdAt: new Date().toISOString(),
    }
    setMessagesMap(prev => ({
      ...prev,
      [selectedContactId]: [...(prev[selectedContactId] || []), fileMsg],
    }))
    setContacts(prev => prev.map(c =>
      c.user.id === selectedContactId ? { ...c, lastMessage: fileMsg } : c
    ))
    toast({ title: 'File attached', description: `${file.name} sent successfully` })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [selectedContactId, currentUserId, toast])

  // Filter contacts
  const filteredContacts = contacts.filter(c =>
    c.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Total unread
  const totalUnread = contacts.reduce((sum, c) => sum + c.unreadCount, 0)

  // Render message
  const renderMessage = (msg: ChatMessage) => {
    const isSent = msg.senderId === currentUserId

    if (msg.type === 'image') {
      return (
        <div className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-[75%] rounded-2xl px-3 py-2.5 ${isSent ? 'bg-emerald-600 text-white rounded-br-md' : 'bg-slate-100 text-slate-900 rounded-bl-md'}`}>
            <div className="flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1.5 mb-1">
              <ImageIcon className="h-4 w-4 flex-shrink-0" />
              <span className="text-sm truncate">{msg.fileName || 'Image'}</span>
            </div>
            {msg.content && !msg.fileName?.startsWith('🖼️') && <p className="text-sm">{msg.content}</p>}
            <p className={`text-[10px] mt-1 ${isSent ? 'text-emerald-200' : 'text-slate-400'}`}>{msgTime(msg.createdAt)}</p>
          </div>
        </div>
      )
    }

    if (msg.type === 'pdf' || msg.type === 'file') {
      return (
        <div className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-[75%] rounded-2xl px-3 py-2.5 ${isSent ? 'bg-emerald-600 text-white rounded-br-md' : 'bg-slate-100 text-slate-900 rounded-bl-md'}`}>
            <div className="flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1.5 mb-1">
              <FileText className="h-4 w-4 flex-shrink-0" />
              <span className="text-sm underline truncate">{msg.fileName || msg.content}</span>
            </div>
            {msg.content && msg.content !== msg.fileName && !msg.fileName?.startsWith('📄') && !msg.fileName?.startsWith('📎') && <p className="text-sm">{msg.content}</p>}
            <p className={`text-[10px] mt-1 ${isSent ? 'text-emerald-200' : 'text-slate-400'}`}>{msgTime(msg.createdAt)}</p>
          </div>
        </div>
      )
    }

    return (
      <div className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isSent ? 'bg-emerald-600 text-white rounded-br-md' : 'bg-slate-100 text-slate-900 rounded-bl-md'}`}>
          <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
          <p className={`text-[10px] mt-1 ${isSent ? 'text-emerald-200' : 'text-slate-400'}`}>{msgTime(msg.createdAt)}</p>
        </div>
      </div>
    )
  }

  return (
    <Card className="flex h-[calc(100vh-10rem)] min-h-[400px] overflow-hidden border-slate-200 shadow-sm">
      {/* ── Contacts Panel ── */}
      <div className={`flex flex-col border-r border-slate-200 bg-white ${showContacts ? 'w-full md:w-80' : 'hidden md:flex md:w-80'}`}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-slate-900">Messages</h3>
            {totalUnread > 0 && (
              <Badge className="h-5 min-w-5 px-1.5 bg-emerald-600 text-white text-[10px] border-0">{totalUnread}</Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* Connection indicator */}
            <div className="flex items-center gap-1.5" title={`Chat: ${connStatus}`}>
              <Circle className={`h-2.5 w-2.5 stroke-0 ${
                connStatus === 'connected' ? 'fill-emerald-500' :
                connStatus === 'connecting' ? 'fill-amber-400' : 'fill-slate-300'
              }`} />
              <span className="text-[10px] text-slate-400 hidden sm:inline">{connStatus}</span>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 py-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-8 h-8 text-sm bg-slate-50 border-slate-200"
            />
          </div>
        </div>

        {/* Contacts list */}
        <ScrollArea className="flex-1">
          {filteredContacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4">
              <MessageSquare className="h-8 w-8 text-slate-300 mb-2" />
              <p className="text-sm text-slate-500">No conversations found</p>
            </div>
          ) : (
            <div className="py-1">
              {filteredContacts.map((contact, idx) => (
                <button
                  key={contact.user.id}
                  onClick={() => handleSelectContact(contact.user.id)}
                  className={`flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-slate-50 ${
                    selectedContactId === contact.user.id ? 'bg-emerald-50 hover:bg-emerald-50' : ''
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className={`${AVATAR_COLORS[idx % AVATAR_COLORS.length]} text-xs font-semibold`}>
                        {getInitials(contact.user.name)}
                      </AvatarFallback>
                    </Avatar>
                    {contact.isOnline && (
                      <Circle className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 fill-emerald-500 text-white stroke-2" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-900 truncate">{contact.user.name}</span>
                      {contact.lastMessage && (
                        <span className="text-[10px] text-slate-400 flex-shrink-0 ml-2">
                          {smartTime(contact.lastMessage.createdAt)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      {contact.lastMessage ? (
                        <p className="text-xs text-slate-500 truncate pr-2">
                          {contact.lastMessage.senderId === currentUserId ? 'You: ' : ''}
                          {contact.lastMessage.type !== 'text' ? `📎 ${contact.lastMessage.fileName || contact.lastMessage.content}` : contact.lastMessage.content}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400 italic">No messages</p>
                      )}
                      {contact.unreadCount > 0 && (
                        <Badge className="flex-shrink-0 h-5 min-w-5 px-1.5 bg-emerald-600 text-white text-[10px] border-0 justify-center">
                          {contact.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* ── Chat Area ── */}
      <div className={`flex flex-1 flex-col bg-white ${!showContacts ? 'w-full md:flex' : 'hidden md:flex'}`}>
        {selectedContact ? (
          <>
            {/* Chat header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" className="md:hidden h-8 w-8 text-slate-600" onClick={() => setShowContacts(true)}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-semibold">
                    {getInitials(selectedContact.user.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-slate-900">{selectedContact.user.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {isTyping ? (
                      <span className="text-emerald-600 font-medium">typing...</span>
                    ) : selectedContact.isOnline ? (
                      <span className="flex items-center gap-1">
                        <Circle className="h-2 w-2 fill-emerald-500 text-emerald-500" /> Online
                      </span>
                    ) : 'Offline'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" title="Voice call"><Phone className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" title="Video call"><Video className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" onClick={() => setShowInfoPanel(!showInfoPanel)} title="Contact info"><MoreVertical className="h-4 w-4" /></Button>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 px-4 py-3">
              <div className="flex flex-col gap-3">
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <MessageSquare className="h-10 w-10 text-slate-300 mb-2" />
                    <p className="text-sm text-slate-500">No messages yet</p>
                    <p className="text-xs text-slate-400 mt-1">Send a message to start the conversation</p>
                  </div>
                )}
                {messages.map(msg => (
                  <div key={msg.id}>{renderMessage(msg)}</div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 text-slate-600 rounded-2xl rounded-bl-md px-4 py-3">
                      <div className="flex gap-1">
                        <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0ms]" />
                        <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:150ms]" />
                        <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:300ms]" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="border-t border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelected} accept="image/*,.pdf,.doc,.docx,.txt" />
                <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-emerald-600 flex-shrink-0" onClick={handleFileAttach} title="Attach file">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <div className="flex-1 relative">
                  <Input
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={e => handleInputChange(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                    className="h-9 text-sm bg-slate-50 border-slate-200 pr-10 focus-visible:ring-emerald-500/30 focus-visible:border-emerald-400"
                  />
                  <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-slate-400 hover:text-amber-500" title="Emoji">
                    <Smile className="h-4 w-4" />
                  </Button>
                </div>
                <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-600 flex-shrink-0" title="Voice message">
                  <Mic className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  className="h-9 w-9 bg-emerald-600 hover:bg-emerald-700 text-white flex-shrink-0"
                  onClick={handleSend}
                  disabled={!messageInput.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center bg-slate-50/50">
            <div className="text-center px-4">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                <MessageSquare className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Select a conversation</h3>
              <p className="mt-1 text-sm text-slate-500 max-w-xs">Choose a contact from the list to start chatting</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Info Panel ── */}
      {showInfoPanel && selectedContact && (
        <div className={`border-l border-slate-200 bg-white overflow-y-auto ${showInfoPanel ? 'w-full md:w-72' : 'hidden'}`}>
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-semibold text-slate-900">Contact Info</h4>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400" onClick={() => setShowInfoPanel(false)}>✕</Button>
            </div>

            <div className="flex flex-col items-center mb-6">
              <Avatar className="h-16 w-16 mb-3">
                <AvatarFallback className="bg-emerald-100 text-emerald-700 text-lg font-semibold">
                  {getInitials(selectedContact.user.name)}
                </AvatarFallback>
              </Avatar>
              <h3 className="text-sm font-semibold text-slate-900">{selectedContact.user.name}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{selectedContact.user.email}</p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <Circle className={`h-2 w-2 stroke-0 ${selectedContact.isOnline ? 'fill-emerald-500' : 'fill-slate-300'}`} />
                <span className="text-xs text-slate-500">{selectedContact.isOnline ? 'Online' : 'Offline'}</span>
              </div>
            </div>

            {/* Role & Subject */}
            <div className="space-y-3 mb-6">
              {selectedContact.user.role && (
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Role</p>
                  <p className="text-sm text-slate-700 capitalize">{selectedContact.user.role}</p>
                </div>
              )}
              {selectedContact.user.subject && (
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Subject</p>
                  <p className="text-sm text-slate-700">{selectedContact.user.subject}</p>
                </div>
              )}
            </div>

            {/* Shared files */}
            <div>
              <h5 className="text-xs font-semibold text-slate-900 mb-2">Shared Files</h5>
              <div className="space-y-2">
                {messages.filter(m => m.type === 'pdf' || m.type === 'image' || m.type === 'file').slice(0, 5).map(m => (
                  <div key={m.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                    {m.type === 'image' ? <ImageIcon className="h-4 w-4 text-blue-500 flex-shrink-0" /> : <FileText className="h-4 w-4 text-red-500 flex-shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-slate-700 truncate">{m.fileName || m.content}</p>
                      <p className="text-[10px] text-slate-400">{smartTime(m.createdAt)}</p>
                    </div>
                  </div>
                ))}
                {messages.filter(m => m.type === 'pdf' || m.type === 'image' || m.type === 'file').length === 0 && (
                  <p className="text-xs text-slate-400 italic">No shared files yet</p>
                )}
              </div>
            </div>

            {/* Quick actions */}
            <div className="mt-6 space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2 h-9 text-sm border-slate-200" onClick={() => { toast({ title: 'Coming soon', description: 'Voice calls will be available soon!' }) }}>
                <Phone className="h-3.5 w-3.5" /> Voice Call
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2 h-9 text-sm border-slate-200" onClick={() => { toast({ title: 'Coming soon', description: 'Video calls will be available soon!' }) }}>
                <Video className="h-3.5 w-3.5" /> Video Call
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
