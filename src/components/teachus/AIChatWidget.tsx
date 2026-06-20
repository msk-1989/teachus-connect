'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  MessageSquare, X, Send, Bot, User, Sparkles,
  RotateCcw, ThumbsUp, ThumbsDown, Copy, Check, Plus, Minimize2
} from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  feedback?: 'up' | 'down'
  error?: boolean
}

const ROLE_PROMPTS: Record<string, string[]> = {
  student: ['📚 Recommend courses', '💡 Study tips', '📝 Help with homework', '🎯 Career guidance'],
  teacher: ['📊 Course analytics', '📝 Create quiz questions', '👨‍🏫 Teaching tips', '📋 Assessment ideas'],
  parent: ["📊 My child's progress", '💡 Parenting tips', '🎓 College guidance', '📱 Screen time advice'],
  institute: ['📊 Institute analytics', '👨‍💼 Management tips', '📋 Fee collection', '🎓 Curriculum design'],
  admin: ['📊 Platform stats', '⚙️ System settings', '👥 User management', '💰 Revenue tips'],
}

const WELCOME = "Hi there! 👋 I'm TeachUs AI, your learning assistant. I can help with course recommendations, study tips, concept explanations, and more. How can I help you today?"

function fmtTime(d: Date) {
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatContent(text: string) {
  return text.split('\n').map((line, li) => {
    if (line.startsWith('- ') || line.startsWith('• ')) {
      return <li key={li} className="ml-3 list-disc">{fmtInline(line.slice(2))}</li>
    }
    if (line.startsWith('# ')) return <strong key={li} className="block mt-1">{fmtInline(line.slice(2))}</strong>
    return <span key={li}>{li > 0 ? <br /> : null}{fmtInline(line)}</span>
  })
}

function fmtInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((p, i) =>
    p.startsWith('**') && p.endsWith('**')
      ? <strong key={i}>{p.slice(2, -2)}</strong>
      : <span key={i}>{p}</span>
  )
}

export function AIChatWidget() {
  const { currentUser } = useAppStore()
  const role = currentUser?.role || 'student'
  const prompts = ROLE_PROMPTS[role] || ROLE_PROMPTS.student

  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'assistant', content: WELCOME, timestamp: new Date() }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [lastSent, setLastSent] = useState(0)
  const [rateMsg, setRateMsg] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const sessionIdRef = useRef(`chat-${Date.now()}`)

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, isLoading])

  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) inputRef.current.focus()
  }, [isOpen, isMinimized])

  const callAPI = useCallback(async (message: string): Promise<{ response: string; error: boolean }> => {
    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sessionIdRef.current, message })
      })
      const data = await res.json()
      return { response: data.response || "I'm having trouble right now. Please try again! 🙏", error: !data.success }
    } catch {
      return { response: 'Connection error. Please try again.', error: true }
    }
  }, [])

  const sendMessage = useCallback(async (text?: string) => {
    const message = text || input.trim()
    if (!message || isLoading) return
    if (Date.now() - lastSent < 2000) { setRateMsg('Please wait a moment...'); setTimeout(() => setRateMsg(''), 1500); return }
    setLastSent(Date.now())
    setInput('')
    setMessages(prev => [...prev, { id: `${Date.now()}-u`, role: 'user', content: message, timestamp: new Date() }])
    setIsLoading(true)
    const result = await callAPI(message)
    setIsLoading(false)
    setMessages(prev => [...prev, { id: `${Date.now()}-a`, role: 'assistant', content: result.response, timestamp: new Date(), error: result.error }])
  }, [input, isLoading, lastSent, callAPI])

  const retryLast = useCallback(async () => {
    const lastUser = [...messages].reverse().find(m => m.role === 'user')
    if (!lastUser) return
    setMessages(prev => prev.filter(m => !(m.role === 'assistant' && m.error)))
    setIsLoading(true)
    const result = await callAPI(lastUser.content)
    setIsLoading(false)
    setMessages(prev => [...prev, { id: `${Date.now()}-a`, role: 'assistant', content: result.response, timestamp: new Date(), error: result.error }])
  }, [messages, callAPI])

  const newChat = useCallback(() => {
    sessionIdRef.current = `chat-${Date.now()}`
    setMessages([{ id: 'welcome', role: 'assistant', content: WELCOME, timestamp: new Date() }])
  }, [])

  const copyMsg = useCallback(async (id: string, text: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1500)
  }, [])

  const setFeedback = useCallback((id: string, fb: 'up' | 'down') => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, feedback: fb } : m))
  }, [])

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const lastError = messages[messages.length - 1]?.error

  return (
    <>
      {isOpen && !isMinimized && (
        <div className="fixed bottom-20 right-4 z-50 w-[390px] max-w-[calc(100vw-2rem)] h-[540px] max-h-[calc(100vh-8rem)] flex flex-col shadow-2xl rounded-2xl border bg-white overflow-hidden animate-in slide-in-from-bottom-4 fade-in duration-300">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-semibold text-sm leading-tight">TeachUs AI</h3>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  <span className="text-[11px] text-emerald-100">Online • {role}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7 text-white/80 hover:text-white hover:bg-white/20" onClick={newChat} title="New Chat">
                <Plus className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-white/80 hover:text-white hover:bg-white/20" onClick={() => setIsMinimized(true)} title="Minimize">
                <Minimize2 className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-white/80 hover:text-white hover:bg-white/20" onClick={() => setIsOpen(false)} title="Close">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 px-3 py-2">
            <div ref={scrollRef} className="space-y-3 py-1">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="h-7 w-7 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Bot className="h-3.5 w-3.5 text-emerald-600" />
                    </div>
                  )}
                  <div className="max-w-[80%] group">
                    <div className={`rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-emerald-600 text-white rounded-br-md'
                        : `bg-gray-50 text-gray-800 rounded-bl-md border ${msg.error ? 'border-red-200 bg-red-50/50' : ''}`
                    }`}>
                      {msg.role === 'assistant' ? formatContent(msg.content) : msg.content}
                    </div>
                    <div className={`flex items-center gap-1.5 mt-1 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <span className="text-[10px] text-gray-400">{fmtTime(msg.timestamp)}</span>
                      {msg.role === 'assistant' && (
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                          <button onClick={() => copyMsg(msg.id, msg.content)} className="p-0.5 hover:bg-gray-100 rounded" title="Copy">
                            {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3 text-gray-400" />}
                          </button>
                          <button onClick={() => setFeedback(msg.id, 'up')} className="p-0.5 hover:bg-gray-100 rounded" title="Helpful">
                            <ThumbsUp className={`h-3 w-3 ${msg.feedback === 'up' ? 'text-emerald-500 fill-emerald-500' : 'text-gray-400'}`} />
                          </button>
                          <button onClick={() => setFeedback(msg.id, 'down')} className="p-0.5 hover:bg-gray-100 rounded" title="Not helpful">
                            <ThumbsDown className={`h-3 w-3 ${msg.feedback === 'down' ? 'text-red-400 fill-red-400' : 'text-gray-400'}`} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  {msg.role === 'user' && (
                    <div className="h-7 w-7 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <User className="h-3.5 w-3.5 text-white" />
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {isLoading && (
                <div className="flex gap-2 justify-start">
                  <div className="h-7 w-7 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <Bot className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                  <div className="bg-gray-50 border rounded-2xl rounded-bl-md px-3 py-2.5">
                    <div className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:0ms]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Retry */}
          {lastError && !isLoading && (
            <div className="px-3 py-1.5">
              <Button variant="outline" size="sm" onClick={retryLast} className="w-full text-xs border-red-200 text-red-600 hover:bg-red-50">
                <RotateCcw className="h-3 w-3 mr-1" /> Retry
              </Button>
            </div>
          )}

          {/* Rate limit message */}
          {rateMsg && <p className="text-[11px] text-amber-600 text-center py-1">{rateMsg}</p>}

          {/* Quick Prompts */}
          {messages.length <= 2 && !isLoading && (
            <div className="px-3 pb-2">
              <div className="flex flex-wrap gap-1.5">
                {prompts.map((prompt) => (
                  <button key={prompt} onClick={() => sendMessage(prompt)}
                    className="text-xs bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-full px-2.5 py-1 transition-colors">
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t bg-white">
            <div className="flex gap-2">
              <Input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey}
                placeholder="Ask me anything..." className="flex-1 h-9 text-sm border-emerald-200 focus-visible:ring-emerald-500" disabled={isLoading} />
              <Button size="icon" className="h-9 w-9 bg-emerald-600 hover:bg-emerald-700 shrink-0" onClick={() => sendMessage()} disabled={isLoading || !input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Minimized Bar */}
      {isOpen && isMinimized && (
        <button onClick={() => setIsMinimized(false)}
          className="fixed bottom-20 right-4 z-50 flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white pl-3 pr-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all animate-in slide-in-from-right-2 fade-in duration-200">
          <Sparkles className="h-4 w-4" />
          <span className="text-sm font-medium">TeachUs AI</span>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
        </button>
      )}

      {/* Floating Button */}
      <button onClick={() => { setIsOpen(!isOpen); setIsMinimized(false) }}
        className="fixed bottom-4 right-4 z-50 h-12 w-12 rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group hover:scale-105 active:scale-95">
        {isOpen && !isMinimized ? (
          <X className="h-5 w-5" />
        ) : (
          <div className="relative">
            <MessageSquare className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-3 w-3 bg-amber-400 rounded-full animate-pulse" />
          </div>
        )}
      </button>
    </>
  )
}
