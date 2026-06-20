import Pusher from 'pusher'

// Pusher server instance for triggering real-time events
// Falls back to no-op if credentials are not configured (simulated mode)
const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID || '',
  key: process.env.NEXT_PUBLIC_PUSHER_KEY || '',
  secret: process.env.PUSHER_SECRET || '',
  cluster: process.env.PUSHER_CLUSTER || 'ap2',
})

export async function triggerPusherEvent(
  channel: string,
  event: string,
  data: unknown
) {
  if (!process.env.PUSHER_APP_ID) {
    // No Pusher credentials - simulated mode (no-op)
    return
  }
  try {
    await pusher.trigger(channel, event, data)
  } catch (error) {
    console.warn('Pusher trigger failed:', error)
  }
}

export function getPusherConfig() {
  return {
    key: process.env.NEXT_PUBLIC_PUSHER_KEY || '',
    cluster: process.env.PUSHER_CLUSTER || 'ap2',
    isConfigured: !!(process.env.NEXT_PUBLIC_PUSHER_KEY && process.env.PUSHER_APP_ID),
  }
}

export { pusher }
