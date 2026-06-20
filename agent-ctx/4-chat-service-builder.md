# Task 4 - Chat Service Builder

## Summary
Created the Socket.io based real-time chat mini-service for TeachUs Connect platform.

## Files Created
- `/home/z/my-project/mini-services/chat-service/package.json` - Package config with socket.io dependency
- `/home/z/my-project/mini-services/chat-service/index.ts` - Full Socket.io server implementation

## Service Details
- **Port**: 3003
- **Start command**: `cd /home/z/my-project/mini-services/chat-service && bun run dev`
- **Frontend connection**: `io('/?XTransformPort=3003')`

## Implemented Socket Events

### Client → Server
| Event | Payload | Description |
|-------|---------|-------------|
| `authenticate` | `{ userId }` | Identify user after connecting |
| `join-room` | `{ roomId }` | Join a chat room |
| `leave-room` | `{ roomId }` | Leave a chat room |
| `send-message` | `{ roomId, senderId, receiverId, content, type, fileUrl }` | Send a message |
| `typing` | `{ roomId, userId }` | Typing indicator |
| `stop-typing` | `{ roomId, userId }` | Stop typing indicator |
| `mark-read` | `{ roomId, userId }` | Mark messages as read |

### Server → Client
| Event | Payload | Description |
|-------|---------|-------------|
| `receive-message` | `{ senderId, content, type, fileUrl, timestamp }` | Receive a message |
| `user-typing` | `{ userId }` | Someone is typing |
| `user-stop-typing` | `{ userId }` | Someone stopped typing |
| `user-online` | `{ userId }` | A user came online |
| `user-offline` | `{ userId }` | A user went offline |
| `messages-read` | `{ userId }` | Messages marked as read |
| `room-joined` | `{ roomId, userId }` | Someone joined a room |
| `room-left` | `{ roomId, userId }` | Someone left a room |

## Key Features
- Multi-device support (user can have multiple socket connections)
- Room-based messaging using Socket.io rooms
- In-memory state for connected users, user sockets, and room members
- Graceful shutdown on SIGTERM/SIGINT
- CORS enabled for all origins
- Auto-restart via `bun --hot`

## Notes
- Dependencies installed: socket.io@4.8.3
- Service verified working via Socket.io polling endpoint test
