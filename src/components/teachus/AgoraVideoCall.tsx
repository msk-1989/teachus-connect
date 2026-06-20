'use client'

import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useToast } from '@/hooks/use-toast'
import {
  Mic, MicOff, Video, VideoOff, Monitor, MonitorOff,
  MessageSquare, Users, PenTool, Hand, PhoneOff,
  Send, X, CircleDot, UserPlus, StopCircle, Loader2,
} from 'lucide-react'

// ==================== TYPES ====================
interface AgoraVideoCallProps {
  channelName: string
  userId: string
  userName: string
  userRole: 'teacher' | 'student' | 'parent' | 'institute'
  isHost: boolean // true for teacher, false for student
  onLeave: () => void
  classTitle?: string
}

interface ChatMessage {
  id: string
  user: string
  text: string
  time: string
  uid?: number
}

interface ParticipantInfo {
  uid: number
  name: string
  initials: string
  color: string
  micOn: boolean
  camOn: boolean
  handRaised: boolean
  isHost: boolean
  isLocal: boolean
}

// ==================== AGORA MANAGER (Lazy Loaded) ====================
class AgoraManager {
  client: any = null
  localVideoTrack: any = null
  localAudioTrack: any = null
  remoteUsers: Map<number, any> = new Map()
  appId: string = ''
  isConnected: boolean = false

  async init(appId: string) {
    if (typeof window === 'undefined') return null
    try {
      const AgoraRTC = (await import('agora-rtc-sdk-ng')).default
      this.appId = appId
      this.client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' })
      
      this.client.on('user-published', async (user: any, mediaType: any) => {
        await this.client?.subscribe(user, mediaType)
        this.remoteUsers.set(user.uid, user)
        if (mediaType === 'video') {
          user.videoTrack?.play(`remote-video-${user.uid}`)
        }
        if (mediaType === 'audio') {
          user.audioTrack?.play()
        }
      })

      this.client.on('user-unpublished', (user: any) => {
        this.remoteUsers.delete(user.uid)
      })

      this.client.on('user-left', (user: any) => {
        this.remoteUsers.delete(user.uid)
      })

      return this.client
    } catch (err) {
      console.warn('AgoraManager init failed:', err)
      return null
    }
  }

  async join(token: string, channel: string, uid: number | string) {
    if (!this.client) throw new Error('Client not initialized')
    try {
      const AgoraRTC = (await import('agora-rtc-sdk-ng')).default
      await this.client.join(this.appId, channel, token, uid)
      this.isConnected = true
      
      // Create local tracks
      this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack()
      this.localVideoTrack = await AgoraRTC.createCameraVideoTrack()
      
      // Play local video
      this.localVideoTrack.play('local-video')
      
      // Publish local tracks
      await this.client.publish([this.localAudioTrack, this.localVideoTrack])
      
      return true
    } catch (error) {
      console.warn('Agora join failed:', error)
      this.isConnected = false
      return false
    }
  }

  async toggleMic(mute: boolean) {
    if (this.localAudioTrack) {
      this.localAudioTrack.setMuted(mute)
    }
  }

  async toggleCamera(off: boolean) {
    if (this.localVideoTrack) {
      this.localVideoTrack.setMuted(off)
    }
  }

  async startScreenShare(): Promise<any> {
    if (!this.client) return null
    try {
      const AgoraRTC = (await import('agora-rtc-sdk-ng')).default
      const screenTrack = await AgoraRTC.createScreenVideoTrack({}, 'disable')
      await this.client.publish(screenTrack)
      return screenTrack
    } catch (error) {
      console.warn('Screen share failed:', error)
      return null
    }
  }

  async stopScreenShare(screenTrack: any) {
    if (!this.client) return
    await this.client.unpublish(screenTrack)
    screenTrack.close()
    if (this.localVideoTrack) {
      await this.client.publish(this.localVideoTrack)
    }
  }

  async leave() {
    if (this.localVideoTrack) {
      this.localVideoTrack.close()
      this.localVideoTrack = null
    }
    if (this.localAudioTrack) {
      this.localAudioTrack.close()
      this.localAudioTrack = null
    }
    if (this.client) {
      try {
        await this.client.leave()
      } catch (e) {
        // ignore
      }
      this.client = null
    }
    this.isConnected = false
    this.remoteUsers.clear()
  }
}

// ==================== COLORS ====================
const participantColors = [
  'from-emerald-500 to-teal-600',
  'from-rose-400 to-pink-500',
  'from-amber-400 to-orange-500',
  'from-violet-400 to-purple-500',
  'from-cyan-400 to-sky-500',
  'from-lime-400 to-green-500',
  'from-fuchsia-400 to-pink-500',
  'from-red-400 to-rose-500',
  'from-teal-400 to-emerald-500',
  'from-orange-400 to-red-500',
  'from-pink-400 to-purple-500',
]

// ==================== MAIN COMPONENT ====================
export function AgoraVideoCall({
  channelName,
  userId,
  userName,
  userRole,
  isHost,
  onLeave,
  classTitle = 'Live Class',
}: AgoraVideoCallProps) {
  const { toast } = useToast()
  const agoraRef = useRef<AgoraManager>(new AgoraManager())

  // Connection state
  const [connecting, setConnecting] = useState(true)
  const [connected, setConnected] = useState(false)
  const [useFallback, setUseFallback] = useState(false)

  // Client-only mount check using useSyncExternalStore
  const mounted = useSyncExternalStore(
    useCallback((onStoreChange: () => void) => {
      // Subscribe - no-op since hydration state never changes after mount
      return () => {}
    }, []),
    () => true,  // client snapshot
    () => false  // server snapshot
  )

  // Media state
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [screenSharing, setScreenSharing] = useState(false)
  const [recording, setRecording] = useState(isHost)
  const [handRaised, setHandRaised] = useState(false)

  // Panel state
  const [activePanel, setActivePanel] = useState<'chat' | 'participants' | 'whiteboard' | null>(null)
  const [chatMsg, setChatMsg] = useState('')

  // Timer
  const [elapsed, setElapsed] = useState(0)

  // Chat messages
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', user: isHost ? 'You' : userName, text: isHost ? 'Welcome everyone! Let\'s begin.' : 'Joined the class! 👋', time: formatTime(new Date()) },
  ])

  // Participants
  const [participants, setParticipants] = useState<ParticipantInfo[]>(() => {
    const local: ParticipantInfo = {
      uid: 0,
      name: userName,
      initials: userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
      color: participantColors[0],
      micOn: true,
      camOn: true,
      handRaised: false,
      isHost,
      isLocal: true,
    }

    const mockRemote: ParticipantInfo[] = [
      { uid: 1001, name: 'Priya Patel', initials: 'PP', color: participantColors[1], micOn: false, camOn: true, handRaised: false, isHost: false, isLocal: false },
      { uid: 1002, name: 'Rohan Kumar', initials: 'RK', color: participantColors[2], micOn: true, camOn: true, handRaised: true, isHost: false, isLocal: false },
      { uid: 1003, name: 'Ananya Singh', initials: 'AS', color: participantColors[3], micOn: false, camOn: false, handRaised: false, isHost: false, isLocal: false },
      { uid: 1004, name: 'Sneha Joshi', initials: 'SJ', color: participantColors[4], micOn: true, camOn: true, handRaised: false, isHost: false, isLocal: false },
      { uid: 1005, name: 'Meera Iyer', initials: 'MI', color: participantColors[5], micOn: true, camOn: false, handRaised: false, isHost: false, isLocal: false },
      { uid: 1006, name: 'Kavya Menon', initials: 'KM', color: participantColors[6], micOn: false, camOn: true, handRaised: true, isHost: false, isLocal: false },
      { uid: 1007, name: 'Ishita Das', initials: 'ID', color: participantColors[7], micOn: true, camOn: true, handRaised: false, isHost: false, isLocal: false },
      { uid: 1008, name: 'Aditya Verma', initials: 'AV', color: participantColors[8], micOn: false, camOn: false, handRaised: false, isHost: false, isLocal: false },
    ]

    // If student, add teacher as host
    if (!isHost) {
      return [
        { uid: 9999, name: 'Dr. Vikram Singh', initials: 'VS', color: participantColors[0], micOn: true, camOn: true, handRaised: false, isHost: true, isLocal: false },
        local,
        ...mockRemote.slice(0, 6),
      ]
    }
    return [local, ...mockRemote]
  })

  // Whiteboard
  const [wbColor, setWbColor] = useState('#10b981')
  const wbRef = useRef<HTMLCanvasElement | null>(null)

  // Screen share track ref
  const screenTrackRef = useRef<any>(null)

  // Lobby count (teacher only)
  const [lobbyCount] = useState(3)

  // ==================== AGORA CONNECTION ====================
  const hasConnectedRef = useRef(false)

  const connectToAgora = useCallback(async () => {
    if (typeof window === 'undefined') return
    if (hasConnectedRef.current) return
    hasConnectedRef.current = true

    setConnecting(true)
    try {
      // Get token from our API
      const tokenRes = await fetch('/api/agora/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channelName,
          uid: parseInt(userId.replace(/\D/g, '').substring(0, 6) || '1'),
          role: isHost ? 'publisher' : 'publisher',
        }),
      })
      const tokenData = await tokenRes.json()

      if (tokenData.appId) {
        // Try real Agora connection
        const manager = agoraRef.current
        const client = await manager.init(tokenData.appId)
        
        if (client) {
          const joined = await manager.join(
            tokenData.token,
            channelName,
            parseInt(userId.replace(/\D/g, '').substring(0, 6) || '1')
          )
          
          if (joined) {
            setConnected(true)
            setUseFallback(false)
            setConnecting(false)
            toast({ title: 'Connected to live class', description: 'Agora video is active' })
            return
          }
        }
      }
    } catch (error) {
      console.warn('Agora connection failed, using fallback mode:', error)
    }

    // Fallback to simulated mode
    setConnected(true)
    setUseFallback(true)
    setConnecting(false)
    toast({ title: 'Connected to live class', description: 'Using simulated video (configure Agora App ID for real video)' })
  }, [channelName, userId, isHost, toast])

  useEffect(() => {
    if (!mounted) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- connecting to external Agora RTC service requires state updates
    connectToAgora()
    return () => {
      agoraRef.current.leave()
    }
  }, [connectToAgora, mounted])

  // Timer
  useEffect(() => {
    const t = setInterval(() => setElapsed(e => e + 1), 1000)
    return () => clearInterval(t)
  }, [])

  const mm = Math.floor(elapsed / 60), ss = elapsed % 60
  const timerStr = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`

  // ==================== HANDLERS ====================
  const handleToggleMic = async () => {
    const newState = !micOn
    setMicOn(newState)
    await agoraRef.current.toggleMic(!newState)
    setParticipants(prev => prev.map(p => p.isLocal ? { ...p, micOn: newState } : p))
  }

  const handleToggleCam = async () => {
    const newState = !camOn
    setCamOn(newState)
    await agoraRef.current.toggleCamera(!newState)
    setParticipants(prev => prev.map(p => p.isLocal ? { ...p, camOn: newState } : p))
  }

  const toggleScreenShare = async () => {
    if (screenSharing && screenTrackRef.current) {
      await agoraRef.current.stopScreenShare(screenTrackRef.current)
      screenTrackRef.current = null
      setScreenSharing(false)
    } else {
      const track = await agoraRef.current.startScreenShare()
      if (track) {
        screenTrackRef.current = track
        setScreenSharing(true)
      } else {
        setScreenSharing(!screenSharing)
      }
    }
  }

  const toggleRecording = () => {
    setRecording(!recording)
    toast({ title: recording ? 'Recording stopped' : 'Recording started' })
  }

  const sendMsg = () => {
    if (!chatMsg.trim()) return
    setMessages(prev => [...prev, {
      id: String(Date.now()),
      user: userName,
      text: chatMsg,
      time: formatTime(new Date()),
      uid: 0,
    }])
    setChatMsg('')

    // Simulate reply after 2 seconds
    if (Math.random() > 0.5) {
      const repliers = participants.filter(p => !p.isLocal)
      const replier = repliers[Math.floor(Math.random() * repliers.length)]
      if (replier) {
        setTimeout(() => {
          const replies = [
            'Great point! 👍', 'I agree with that.', 'Can you explain that again?',
            'Thanks for sharing!', 'This is really helpful 🙏', 'I have a doubt here.',
            'Makes sense now!', 'Interesting perspective.',
          ]
          setMessages(prev => [...prev, {
            id: String(Date.now() + 1),
            user: replier.name,
            text: replies[Math.floor(Math.random() * replies.length)],
            time: formatTime(new Date()),
          }])
        }, 2000 + Math.random() * 3000)
      }
    }
  }

  const handleLeave = async () => {
    await agoraRef.current.leave()
    onLeave()
  }

  // ==================== WHITEBOARD ====================
  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = wbRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const ctx = canvas.getContext('2d')!
    ctx.beginPath()
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)
    const move = (ev: MouseEvent) => {
      ctx.lineTo(ev.clientX - rect.left, ev.clientY - rect.top)
      ctx.strokeStyle = wbColor
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      ctx.stroke()
    }
    const up = () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }

  // ==================== RENDER ====================
  const localParticipant = participants.find(p => p.isLocal)!
  const remoteParticipants = participants.filter(p => !p.isLocal)
  const hostParticipant = participants.find(p => p.isHost)!

  // Don't render until mounted on client
  if (!mounted || connecting) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-12rem)] gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
        <p className="text-sm text-muted-foreground">Connecting to live class...</p>
        <p className="text-xs text-muted-foreground">Initializing video SDK</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] gap-0">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-white text-xs font-medium">LIVE</span>
          </div>
          <span className="text-gray-300 text-sm font-medium truncate max-w-[200px]">{classTitle}</span>
          {useFallback && (
            <Badge variant="outline" className="text-[10px] text-yellow-300 border-yellow-500/40 bg-yellow-500/10">
              Simulated
            </Badge>
          )}
          {!useFallback && connected && (
            <Badge variant="outline" className="text-[10px] text-emerald-300 border-emerald-500/40 bg-emerald-500/10">
              Agora RTC
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-gray-400 text-xs font-mono">{timerStr}</span>
          {recording && (
            <div className="flex items-center gap-1">
              <CircleDot className="h-3 w-3 text-red-500 animate-pulse" />
              <span className="text-red-400 text-xs font-medium">REC</span>
            </div>
          )}
          <span className="text-gray-400 text-xs"><Users className="h-3 w-3 inline mr-1" />{participants.length}</span>
          {isHost && lobbyCount > 0 && (
            <Button variant="outline" size="sm" className="h-6 text-[10px] bg-yellow-500/20 border-yellow-500/40 text-yellow-300 hover:bg-yellow-500/30"
              onClick={() => toast({ title: `${lobbyCount} students admitted from lobby` })}>
              <UserPlus className="h-3 w-3 mr-1" />Admit ({lobbyCount})
            </Button>
          )}
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex min-h-0">
        {/* Video grid */}
        <div className="flex-1 bg-gray-950 p-2 flex flex-col gap-2 min-w-0">
          {/* Agora video container - hidden but mounted for SDK */}
          <div id="local-video" className="hidden" />
          {remoteParticipants.map(p => (
            <div key={p.uid} id={`remote-video-${p.uid}`} className="hidden" />
          ))}

          {/* Teacher/Host video - main area */}
          <div className="flex-1 relative rounded-lg overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center min-h-0">
            {screenSharing ? (
              <div className="flex flex-col items-center justify-center text-gray-300">
                <Monitor className="h-12 w-12 mb-2 text-emerald-400" />
                <p className="text-sm font-medium">{isHost ? 'Your Screen' : `${hostParticipant.name}'s Screen`}</p>
                <p className="text-xs text-gray-500">
                  {isHost ? 'You are sharing your screen' : 'Screen is being shared'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center">
                <div className={`h-20 w-20 rounded-full bg-gradient-to-br ${hostParticipant.color} flex items-center justify-center text-white text-2xl font-bold`}>
                  {hostParticipant.initials}
                </div>
                <p className="text-white text-sm mt-2 font-medium">{hostParticipant.name}</p>
                {!useFallback && connected && (
                  <div className="flex items-center gap-1 mt-1">
                    <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-emerald-400 text-xs">Speaking...</span>
                  </div>
                )}
                {useFallback && (
                  <div className="flex items-center gap-1 mt-1">
                    <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-emerald-400 text-xs">Connected</span>
                  </div>
                )}
              </div>
            )}
            <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/60 rounded px-2 py-0.5">
              <Mic className="h-3 w-3 text-emerald-400" />
              <span className="text-white text-xs">{hostParticipant.name} {hostParticipant.isHost ? '(Host)' : ''}</span>
            </div>
            {/* Agora real video overlay for host */}
            {connected && !useFallback && hostParticipant.isLocal && (
              <div className="absolute inset-0 z-10 opacity-0" id="local-video-overlay" />
            )}
          </div>

          {/* Participant thumbnails */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {remoteParticipants.map((p) => (
              <div key={p.uid} className="shrink-0 w-20 h-16 rounded-md bg-gradient-to-br from-gray-800 to-gray-850 flex flex-col items-center justify-center relative">
                <div className={`h-8 w-8 rounded-full bg-gradient-to-br ${p.color} flex items-center justify-center text-white text-[10px] font-bold`}>
                  {p.initials}
                </div>
                {p.handRaised && <Hand className="h-3 w-3 text-yellow-400 absolute top-0.5 right-0.5 animate-bounce" />}
                <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5">
                  {!p.micOn && <MicOff className="h-2.5 w-2.5 text-red-400" />}
                  {!p.camOn && <VideoOff className="h-2.5 w-2.5 text-red-400" />}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side panel */}
        {activePanel && (
          <div className="w-72 bg-white border-l flex flex-col shrink-0">
            <div className="flex items-center justify-between px-3 py-2 border-b">
              <span className="text-sm font-semibold">
                {activePanel === 'chat' ? 'Chat' : activePanel === 'participants' ? 'Participants' : 'Whiteboard'}
              </span>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setActivePanel(null)}>
                <X className="h-3 w-3" />
              </Button>
            </div>

            {/* Chat Panel */}
            {activePanel === 'chat' && (
              <>
                <ScrollArea className="flex-1 p-3">
                  <div className="space-y-2">
                    {messages.map(m => (
                      <div key={m.id} className={`text-sm ${m.user === userName ? 'text-right' : ''}`}>
                        <span className={`font-medium text-xs ${m.user === userName ? 'text-teal-600' : 'text-emerald-600'}`}>
                          {m.user}
                        </span>
                        <p className="bg-gray-100 rounded-lg px-2.5 py-1.5 inline-block text-xs max-w-[90%] mt-0.5">
                          {m.text}
                        </p>
                        <span className="text-[9px] text-muted-foreground ml-1">{m.time}</span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <div className="p-2 border-t flex gap-1.5">
                  <Input
                    placeholder="Message..."
                    value={chatMsg}
                    onChange={e => setChatMsg(e.target.value)}
                    className="text-xs h-8"
                    onKeyDown={e => e.key === 'Enter' && sendMsg()}
                  />
                  <Button size="icon" className="h-8 w-8 bg-emerald-600 hover:bg-emerald-700 shrink-0" onClick={sendMsg}>
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </>
            )}

            {/* Participants Panel */}
            {activePanel === 'participants' && (
              <ScrollArea className="flex-1 p-2">
                <div className="space-y-1">
                  {participants.map((p) => (
                    <div key={p.uid} className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50">
                      <div className={`h-7 w-7 rounded-full bg-gradient-to-br ${p.color} flex items-center justify-center text-white text-[9px] font-bold`}>
                        {p.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">
                          {p.name}
                          {p.isHost && <span className="text-emerald-600 ml-1">(Host)</span>}
                          {p.isLocal && <span className="text-teal-600 ml-1">(You)</span>}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {!p.micOn ? <MicOff className="h-3 w-3 text-red-400" /> : <Mic className="h-3 w-3 text-gray-400" />}
                        {!p.camOn ? <VideoOff className="h-3 w-3 text-red-400" /> : <Video className="h-3 w-3 text-gray-400" />}
                        {p.handRaised && <Hand className="h-3 w-3 text-yellow-500" />}
                      </div>
                      {isHost && !p.isLocal && (
                        <Button variant="ghost" size="sm" className="h-5 text-[9px] text-red-500 hover:text-red-600">
                          Remove
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}

            {/* Whiteboard Panel */}
            {activePanel === 'whiteboard' && (
              <div className="flex-1 flex flex-col">
                <div className="flex items-center gap-1.5 px-2 py-1 border-b">
                  {['#10b981', '#ef4444', '#3b82f6', '#f59e0b', '#000000'].map(c => (
                    <button
                      key={c}
                      className={`h-5 w-5 rounded-full border-2 ${wbColor === c ? 'border-gray-800' : 'border-transparent'}`}
                      style={{ background: c }}
                      onClick={() => setWbColor(c)}
                    />
                  ))}
                  <Button variant="ghost" size="sm" className="h-6 text-[10px] ml-auto" onClick={() => {
                    const ctx = wbRef.current?.getContext('2d')
                    if (ctx) ctx.clearRect(0, 0, wbRef.current!.width, wbRef.current!.height)
                  }}>
                    Clear
                  </Button>
                </div>
                <canvas
                  ref={el => { if (el) { wbRef.current = el; el.width = 270; el.height = 400; } }}
                  className="flex-1 bg-white cursor-crosshair border"
                  onMouseDown={startDraw}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Control bar */}
      <div className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 rounded-b-xl">
        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 rounded-full ${micOn ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'}`}
          onClick={handleToggleMic}
        >
          {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 rounded-full ${camOn ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'}`}
          onClick={handleToggleCam}
        >
          {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 rounded-full ${screenSharing ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
          onClick={toggleScreenShare}
        >
          {screenSharing ? <MonitorOff className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
        </Button>

        <div className="w-px h-6 bg-gray-700 mx-1" />

        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 rounded-full ${activePanel === 'chat' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
          onClick={() => setActivePanel(activePanel === 'chat' ? null : 'chat')}
        >
          <MessageSquare className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 rounded-full ${activePanel === 'participants' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
          onClick={() => setActivePanel(activePanel === 'participants' ? null : 'participants')}
        >
          <Users className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 rounded-full ${activePanel === 'whiteboard' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
          onClick={() => setActivePanel(activePanel === 'whiteboard' ? null : 'whiteboard')}
        >
          <PenTool className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-gray-700 mx-1" />

        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 rounded-full ${handRaised ? 'bg-yellow-500 text-white animate-bounce' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
          onClick={() => {
            setHandRaised(!handRaised)
            setParticipants(prev => prev.map(p => p.isLocal ? { ...p, handRaised: !p.handRaised } : p))
          }}
        >
          <Hand className="h-4 w-4" />
        </Button>

        {isHost && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className={`h-9 w-9 rounded-full ${recording ? 'bg-red-500 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
              onClick={toggleRecording}
            >
              {recording ? <StopCircle className="h-4 w-4" /> : <CircleDot className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full bg-gray-700 text-white hover:bg-gray-600"
              onClick={() => toast({ title: 'All participants muted' })}
            >
              <MicOff className="h-4 w-4" />
            </Button>
          </>
        )}

        <Button variant="destructive" size="sm" className="rounded-full px-4 ml-2" onClick={handleLeave}>
          <PhoneOff className="h-4 w-4 mr-1.5" />
          {isHost ? 'End Class' : 'Leave'}
        </Button>
      </div>
    </div>
  )
}

// ==================== HELPERS ====================
function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
