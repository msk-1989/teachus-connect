import { createServer } from 'http'
import { Server, Socket } from 'socket.io'

const httpServer = createServer()
const io = new Server(httpServer, {
  // DO NOT change the path, it is used by Caddy to forward the request to the correct port
  path: '/',
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  pingTimeout: 60000,
  pingInterval: 25000,
})

// ============================================================
// Types
// ============================================================

interface SendMessagePayload {
  roomId: string
  senderId: string
  receiverId: string
  content: string
  type: 'text' | 'image' | 'file' | 'voice'
  fileUrl?: string
}

interface TypingPayload {
  roomId: string
  userId: string
}

interface MarkReadPayload {
  roomId: string
  userId: string
}

interface ReceiveMessagePayload {
  senderId: string
  content: string
  type: 'text' | 'image' | 'file' | 'voice'
  fileUrl?: string
  timestamp: string
}

// ============================================================
// In-memory state
// ============================================================

// Map of socket.id → userId
const connectedUsers = new Map<string, string>()

// Map of userId → Set<socket.id> (a user can have multiple tabs/devices)
const userSockets = new Map<string, Set<string>>()

// Map of roomId → Set<userId> (who is currently in the room)
const roomMembers = new Map<string, Set<string>>()

// ============================================================
// Helpers
// ============================================================

function joinRoomSafe(roomId: string, userId: string) {
  if (!roomMembers.has(roomId)) {
    roomMembers.set(roomId, new Set())
  }
  roomMembers.get(roomId)!.add(userId)
}

function leaveRoomSafe(roomId: string, userId: string) {
  const members = roomMembers.get(roomId)
  if (members) {
    members.delete(userId)
    if (members.size === 0) {
      roomMembers.delete(roomId)
    }
  }
}

function broadcastOnlineUsers() {
  const onlineUserIds = Array.from(userSockets.keys())
  io.emit('online-users', { users: onlineUserIds })
}

// ============================================================
// Connection handling
// ============================================================

io.on('connection', (socket: Socket) => {
  console.log(`[ChatService] Socket connected: ${socket.id}`)

  // ----------------------------------------------------------
  // User online / identity
  // ----------------------------------------------------------

  // The client should emit 'authenticate' right after connecting
  // with { userId: string }
  socket.on('authenticate', (data: { userId: string }) => {
    const { userId } = data
    if (!userId) return

    const wasOnline = userSockets.has(userId)

    // Register socket → userId
    connectedUsers.set(socket.id, userId)

    // Register userId → socket.id set
    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set())
    }
    userSockets.get(userId)!.add(socket.id)

    // Store userId on socket for cleanup
    ;(socket as any).userId = userId

    if (!wasOnline) {
      // First socket for this user → broadcast online
      io.emit('user-online', { userId })
      console.log(`[ChatService] User online: ${userId}`)
    }
  })

  // ----------------------------------------------------------
  // Room management
  // ----------------------------------------------------------

  socket.on('join-room', (data: { roomId: string }) => {
    const { roomId } = data
    if (!roomId) return

    const userId = (socket as any).userId as string | undefined

    socket.join(roomId)
    if (userId) {
      joinRoomSafe(roomId, userId)
    }

    console.log(`[ChatService] Socket ${socket.id} (user: ${userId ?? 'unknown'}) joined room: ${roomId}`)

    // Notify room that someone joined (optional, can be used for "entered chat" indicators)
    socket.to(roomId).emit('room-joined', { roomId, userId })
  })

  socket.on('leave-room', (data: { roomId: string }) => {
    const { roomId } = data
    if (!roomId) return

    const userId = (socket as any).userId as string | undefined

    socket.leave(roomId)
    if (userId) {
      leaveRoomSafe(roomId, userId)
    }

    console.log(`[ChatService] Socket ${socket.id} (user: ${userId ?? 'unknown'}) left room: ${roomId}`)

    // Notify room that someone left
    socket.to(roomId).emit('room-left', { roomId, userId })
  })

  // ----------------------------------------------------------
  // Messaging
  // ----------------------------------------------------------

  socket.on('send-message', (data: SendMessagePayload) => {
    const { roomId, senderId, receiverId, content, type, fileUrl } = data

    if (!roomId || !senderId || !content) {
      console.warn(`[ChatService] Invalid send-message payload from ${socket.id}`)
      return
    }

    const message: ReceiveMessagePayload = {
      senderId,
      content,
      type: type || 'text',
      fileUrl,
      timestamp: new Date().toISOString(),
    }

    // Emit to everyone in the room (including sender for multi-tab sync)
    io.to(roomId).emit('receive-message', message)

    console.log(`[ChatService] Message in room ${roomId} from ${senderId}: ${content.substring(0, 80)}`)
  })

  // ----------------------------------------------------------
  // Typing indicators
  // ----------------------------------------------------------

  socket.on('typing', (data: TypingPayload) => {
    const { roomId, userId } = data
    if (!roomId || !userId) return

    socket.to(roomId).emit('user-typing', { userId })
  })

  socket.on('stop-typing', (data: TypingPayload) => {
    const { roomId, userId } = data
    if (!roomId || !userId) return

    socket.to(roomId).emit('user-stop-typing', { userId })
  })

  // ----------------------------------------------------------
  // Read receipts
  // ----------------------------------------------------------

  socket.on('mark-read', (data: MarkReadPayload) => {
    const { roomId, userId } = data
    if (!roomId || !userId) return

    // Notify everyone in the room that this user has read messages
    io.to(roomId).emit('messages-read', { userId })
    console.log(`[ChatService] User ${userId} marked messages as read in room ${roomId}`)
  })

  // ----------------------------------------------------------
  // Disconnection
  // ----------------------------------------------------------

  socket.on('disconnect', (reason) => {
    const userId = (socket as any).userId as string | undefined

    // Clean up socket → userId mapping
    connectedUsers.delete(socket.id)

    if (userId) {
      // Remove this socket from user's socket set
      const sockets = userSockets.get(userId)
      if (sockets) {
        sockets.delete(socket.id)

        // If no more sockets for this user → they are offline
        if (sockets.size === 0) {
          userSockets.delete(userId)

          // Broadcast offline
          io.emit('user-offline', { userId })
          console.log(`[ChatService] User offline: ${userId}`)

          // Clean up room memberships for this user
          for (const [roomId, members] of roomMembers.entries()) {
            if (members.has(userId)) {
              members.delete(userId)
              // Notify room
              io.to(roomId).emit('room-left', { roomId, userId })
              if (members.size === 0) {
                roomMembers.delete(roomId)
              }
            }
          }
        }
      }
    }

    console.log(`[ChatService] Socket disconnected: ${socket.id} (user: ${userId ?? 'unknown'}, reason: ${reason})`)
  })

  // ----------------------------------------------------------
  // Error handling
  // ----------------------------------------------------------

  socket.on('error', (error: Error) => {
    console.error(`[ChatService] Socket error (${socket.id}):`, error)
  })
})

// ============================================================
// Start server
// ============================================================

const PORT = 3003

httpServer.listen(PORT, () => {
  console.log(`[ChatService] TeachUs Connect Chat Service running on port ${PORT}`)
})

// ============================================================
// Graceful shutdown
// ============================================================

const gracefulShutdown = (signal: string) => {
  console.log(`[ChatService] Received ${signal}, shutting down gracefully...`)
  io.disconnectSockets(true)
  httpServer.close(() => {
    console.log('[ChatService] Server closed')
    process.exit(0)
  })
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))
