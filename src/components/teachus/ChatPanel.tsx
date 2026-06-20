'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAppStore } from '@/store/useAppStore'
import { useToast } from '@/hooks/use-toast'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Send,
  Paperclip,
  Mic,
  Search,
  MoreVertical,
  Circle,
  Phone,
  Video,
  ArrowLeft,
  FileText,
  MessageSquare,
} from 'lucide-react'

interface ChatUser {
  id: string
  name: string
  email: string
  avatar?: string
  isOnline?: boolean
}

interface ChatMessage {
  id: string
  senderId: string
  receiverId: string
  content: string
  type: string
  fileUrl?: string
  createdAt: string
  sender?: ChatUser
  receiver?: ChatUser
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

function formatTime(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const oneDay = 86400000

    if (diff < oneDay && date.getDate() === now.getDate()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } else if (diff < 2 * oneDay) {
      return 'Yesterday'
    } else if (diff < 7 * oneDay) {
      return date.toLocaleDateString([], { weekday: 'short' })
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
  } catch {
    return ''
  }
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function ChatPanel({ userId: propUserId }: ChatPanelProps) {
  const { currentUser } = useAppStore()
  const { toast } = useToast()

  const currentUserId = propUserId || currentUser?.id || ''

  // State
  const [socket, setSocket] = useState<Socket | null>(null)
  const [contacts, setContacts] = useState<ContactInfo[]>([])
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [messageInput, setMessageInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [showContacts, setShowContacts] = useState(true) // mobile toggle
  const [isLoading, setIsLoading] = useState(false)
  const [isSending, setIsSending] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const selectedContact = contacts.find((c) => c.user.id === selectedContactId)

  // Build contacts from fetched messages
  const buildContacts = useCallback(
    (msgs: ChatMessage[]): ContactInfo[] => {
      const contactMap = new Map<string, ContactInfo>()

      for (const msg of msgs) {
        const otherUser: ChatUser =
          msg.senderId === currentUserId
            ? {
                id: msg.receiverId,
                name: msg.receiver?.name || 'Unknown',
                email: msg.receiver?.email || '',
                avatar: msg.receiver?.avatar,
              }
            : {
                id: msg.senderId,
                name: msg.sender?.name || 'Unknown',
                email: msg.sender?.email || '',
                avatar: msg.sender?.avatar,
              }

        if (otherUser.id === currentUserId) continue

        const existing = contactMap.get(otherUser.id)
        if (!existing) {
          contactMap.set(otherUser.id, {
            user: otherUser,
            lastMessage: msg,
            unreadCount:
              msg.receiverId === currentUserId && !msg.readAt ? 1 : 0,
            isOnline: onlineUsers.has(otherUser.id),
          })
        } else {
          // Update last message if this one is newer
          if (
            !existing.lastMessage ||
            new Date(msg.createdAt) > new Date(existing.lastMessage.createdAt)
          ) {
            existing.lastMessage = msg
          }
          if (msg.receiverId === currentUserId && !msg.readAt) {
            existing.unreadCount += 1
          }
        }
      }

      return Array.from(contactMap.values()).sort((a, b) => {
        const aTime = a.lastMessage
          ? new Date(a.lastMessage.createdAt).getTime()
          : 0
        const bTime = b.lastMessage
          ? new Date(b.lastMessage.createdAt).getTime()
          : 0
        return bTime - aTime
      })
    },
    [currentUserId, onlineUsers]
  )

  // Fetch messages for inbox
  const fetchInbox = useCallback(async () => {
    if (!currentUserId) return
    setIsLoading(true)
    try {
      const res = await fetch(`/api/messages?userId=${currentUserId}`)
      const data = await res.json()
      if (data.messages) {
        setContacts(buildContacts(data.messages))
      }
    } catch {
      console.error('Failed to fetch inbox')
    } finally {
      setIsLoading(false)
    }
  }, [currentUserId, buildContacts])

  // Fetch conversation messages
  const fetchMessages = useCallback(async () => {
    if (!currentUserId || !selectedContactId) return
    try {
      const res = await fetch(
        `/api/messages?senderId=${currentUserId}&receiverId=${selectedContactId}`
      )
      const data = await res.json()
      if (data.messages) {
        setMessages(data.messages)
      }
    } catch {
      console.error('Failed to fetch messages')
    }
  }, [currentUserId, selectedContactId])

  // Socket.io connection
  useEffect(() => {
    if (!currentUserId) return

    const newSocket = io('/?XTransformPort=3003', {
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    newSocket.on('connect', () => {
      console.log('Socket connected')
      newSocket.emit('authenticate', { userId: currentUserId })
    })

    newSocket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message)
    })

    newSocket.on('receive-message', (msg: ChatMessage) => {
      // If the message is for the current conversation, add it
      if (
        (msg.senderId === selectedContactId && msg.receiverId === currentUserId) ||
        (msg.senderId === currentUserId && msg.receiverId === selectedContactId)
      ) {
        setMessages((prev) => {
          // Avoid duplicate
          if (prev.some((m) => m.id === msg.id)) return prev
          return [...prev, msg]
        })
      }

      // Refresh contacts to update last message / unread count
      fetchInbox()
    })

    newSocket.on('user-typing', (data: { userId: string }) => {
      if (data.userId === selectedContactId) {
        setIsTyping(true)
      }
    })

    newSocket.on('user-stop-typing', (data: { userId: string }) => {
      if (data.userId === selectedContactId) {
        setIsTyping(false)
      }
    })

    newSocket.on('user-online', (data: { userId: string }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev)
        next.add(data.userId)
        return next
      })
      setContacts((prev) =>
        prev.map((c) =>
          c.user.id === data.userId ? { ...c, isOnline: true } : c
        )
      )
    })

    newSocket.on('user-offline', (data: { userId: string }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev)
        next.delete(data.userId)
        return next
      })
      setContacts((prev) =>
        prev.map((c) =>
          c.user.id === data.userId ? { ...c, isOnline: false } : c
        )
      )
    })

    setSocket(newSocket)

    return () => {
      newSocket.disconnect()
    }
  }, [currentUserId])

  // Join room when selecting a contact
  useEffect(() => {
    if (socket && selectedContactId && currentUserId) {
      const roomId = [currentUserId, selectedContactId].sort().join('-')
      socket.emit('join-room', { roomId })
    }
  }, [socket, selectedContactId, currentUserId])

  // Fetch inbox on mount
  useEffect(() => {
    fetchInbox()
  }, [fetchInbox])

  // Fetch messages when contact selected
  useEffect(() => {
    if (selectedContactId) {
      fetchMessages()
    }
  }, [selectedContactId, fetchMessages])

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Handle sending a message
  const handleSend = useCallback(async () => {
    if (!messageInput.trim() || !selectedContactId || !currentUserId || isSending) return

    const content = messageInput.trim()
    setMessageInput('')
    setIsSending(true)

    // Emit stop typing
    if (socket) {
      socket.emit('stop-typing', {
        receiverId: selectedContactId,
        senderId: currentUserId,
      })
    }

    try {
      // Save to DB via API
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUserId,
          receiverId: selectedContactId,
          content,
          type: 'text',
        }),
      })

      const data = await res.json()

      if (data.message) {
        // Emit via socket
        if (socket) {
          const roomId = [currentUserId, selectedContactId].sort().join('-')
          socket.emit('send-message', {
            roomId,
            message: data.message,
          })
        }

        // Add to local messages
        setMessages((prev) => [...prev, data.message])
        // Refresh contacts
        fetchInbox()
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsSending(false)
    }
  }, [messageInput, selectedContactId, currentUserId, isSending, socket, fetchInbox, toast])

  // Handle typing indicator
  const handleInputChange = useCallback(
    (value: string) => {
      setMessageInput(value)

      if (!socket || !selectedContactId || !currentUserId) return

      // Emit typing
      socket.emit('typing', {
        receiverId: selectedContactId,
        senderId: currentUserId,
      })

      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }

      // Stop typing after 2s of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop-typing', {
          receiverId: selectedContactId,
          senderId: currentUserId,
        })
      }, 2000)
    },
    [socket, selectedContactId, currentUserId]
  )

  // Select contact handler
  const handleSelectContact = useCallback(
    (contactId: string) => {
      setSelectedContactId(contactId)
      setShowContacts(false) // on mobile, switch to chat view
      // Mark as read in local state
      setContacts((prev) =>
        prev.map((c) =>
          c.user.id === contactId ? { ...c, unreadCount: 0 } : c
        )
      )
      // Emit mark-read via socket
      if (socket) {
        socket.emit('mark-read', { senderId: contactId, receiverId: currentUserId })
      }
    },
    [socket, currentUserId]
  )

  // Filter contacts by search
  const filteredContacts = contacts.filter((c) =>
    c.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Render message content
  const renderMessageContent = (msg: ChatMessage) => {
    if (msg.type === 'image' || (msg.fileUrl && msg.fileUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i))) {
      return (
        <div className="space-y-1">
          <img
            src={msg.fileUrl}
            alt="Shared image"
            className="max-w-[200px] max-h-[150px] rounded-lg object-cover"
          />
          {msg.content && msg.content !== msg.fileUrl && (
            <p className="text-sm">{msg.content}</p>
          )}
        </div>
      )
    }

    if (msg.type === 'pdf' || (msg.fileUrl && msg.fileUrl.match(/\.pdf$/i))) {
      return (
        <div className="space-y-1">
          <a
            href={msg.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg bg-white/20 px-3 py-2 text-sm hover:bg-white/30 transition"
          >
            <FileText className="h-4 w-4" />
            <span className="underline">View PDF</span>
          </a>
          {msg.content && msg.content !== msg.fileUrl && (
            <p className="text-sm">{msg.content}</p>
          )}
        </div>
      )
    }

    return <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
  }

  return (
    <Card className="flex h-[calc(100vh-10rem)] min-h-[400px] overflow-hidden border-slate-200 shadow-sm">
      {/* Contacts Panel */}
      <div
        className={`flex flex-col border-r border-slate-200 bg-white ${
          showContacts ? 'w-full md:w-80' : 'hidden md:flex md:w-80'
        }`}
      >
        {/* Contacts header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h3 className="text-base font-semibold text-slate-900">Messages</h3>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>

        {/* Search */}
        <div className="px-3 py-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-8 text-sm bg-slate-50 border-slate-200"
            />
          </div>
        </div>

        {/* Contacts list */}
        <ScrollArea className="flex-1">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
              <p className="mt-2 text-xs text-slate-500">Loading...</p>
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4">
              <MessageSquare className="h-8 w-8 text-slate-300 mb-2" />
              <p className="text-sm text-slate-500">No conversations yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Start a new conversation to see it here
              </p>
            </div>
          ) : (
            <div className="py-1">
              {filteredContacts.map((contact) => (
                <button
                  key={contact.user.id}
                  onClick={() => handleSelectContact(contact.user.id)}
                  className={`flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-slate-50 ${
                    selectedContactId === contact.user.id
                      ? 'bg-emerald-50 hover:bg-emerald-50'
                      : ''
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <Avatar className="h-10 w-10">
                      {contact.user.avatar && (
                        <AvatarImage
                          src={contact.user.avatar}
                          alt={contact.user.name}
                        />
                      )}
                      <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-semibold">
                        {getInitials(contact.user.name)}
                      </AvatarFallback>
                    </Avatar>
                    {contact.isOnline && (
                      <Circle className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 fill-emerald-500 text-white stroke-2" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-900 truncate">
                        {contact.user.name}
                      </span>
                      {contact.lastMessage && (
                        <span className="text-[10px] text-slate-400 flex-shrink-0 ml-2">
                          {formatTime(contact.lastMessage.createdAt)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      {contact.lastMessage ? (
                        <p className="text-xs text-slate-500 truncate pr-2">
                          {contact.lastMessage.senderId === currentUserId
                            ? 'You: '
                            : ''}
                          {contact.lastMessage.content}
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

      {/* Chat Area */}
      <div
        className={`flex flex-1 flex-col bg-white ${
          !showContacts ? 'w-full md:flex' : 'hidden md:flex'
        }`}
      >
        {selectedContact ? (
          <>
            {/* Chat header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden h-8 w-8 text-slate-600"
                  onClick={() => setShowContacts(true)}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <Avatar className="h-9 w-9">
                  {selectedContact.user.avatar && (
                    <AvatarImage
                      src={selectedContact.user.avatar}
                      alt={selectedContact.user.name}
                    />
                  )}
                  <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-semibold">
                    {getInitials(selectedContact.user.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {selectedContact.user.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isTyping ? (
                      <span className="text-emerald-600">typing...</span>
                    ) : selectedContact.isOnline ? (
                      <span className="flex items-center gap-1">
                        <Circle className="h-2 w-2 fill-emerald-500 text-emerald-500" />
                        Online
                      </span>
                    ) : (
                      'Offline'
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
                  <Video className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Messages area */}
            <ScrollArea className="flex-1 px-4 py-3">
              <div className="flex flex-col gap-3">
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <MessageSquare className="h-10 w-10 text-slate-300 mb-2" />
                    <p className="text-sm text-slate-500">
                      No messages yet
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Send a message to start the conversation
                    </p>
                  </div>
                )}
                {messages.map((msg) => {
                  const isSent = msg.senderId === currentUserId
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                          isSent
                            ? 'bg-emerald-600 text-white rounded-br-md'
                            : 'bg-slate-100 text-slate-900 rounded-bl-md'
                        }`}
                      >
                        {renderMessageContent(msg)}
                        <p
                          className={`text-[10px] mt-1 ${
                            isSent ? 'text-emerald-200' : 'text-slate-400'
                          }`}
                        >
                          {formatTime(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  )
                })}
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

            {/* Message input */}
            <div className="border-t border-slate-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-slate-400 hover:text-slate-600 flex-shrink-0"
                  title="Attach file"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
                <div className="flex-1 relative">
                  <Input
                    ref={inputRef}
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSend()
                      }
                    }}
                    className="h-9 text-sm bg-slate-50 border-slate-200 pr-10 focus-visible:ring-emerald-500/30 focus-visible:border-emerald-400"
                    disabled={isSending}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-slate-400 hover:text-slate-600 flex-shrink-0"
                  title="Voice message"
                >
                  <Mic className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  className="h-9 w-9 bg-emerald-600 hover:bg-emerald-700 text-white flex-shrink-0"
                  onClick={handleSend}
                  disabled={!messageInput.trim() || isSending}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          /* Empty state - no chat selected */
          <div className="flex flex-1 items-center justify-center bg-slate-50/50">
            <div className="text-center px-4">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                <MessageSquare className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                Select a conversation
              </h3>
              <p className="mt-1 text-sm text-slate-500 max-w-xs">
                Choose a contact from the list to start chatting
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
