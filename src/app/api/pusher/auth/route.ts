import { NextRequest, NextResponse } from 'next/server'
import Pusher from 'pusher'

// Pusher authentication endpoint for private channels
export async function POST(request: NextRequest) {
  if (!process.env.PUSHER_APP_ID || !process.env.PUSHER_SECRET) {
    return NextResponse.json({ error: 'Pusher not configured' }, { status: 503 })
  }

  const pusher = new Pusher({
    appId: process.env.PUSHER_APP_ID,
    key: process.env.NEXT_PUBLIC_PUSHER_KEY || '',
    secret: process.env.PUSHER_SECRET,
    cluster: process.env.PUSHER_CLUSTER || 'ap2',
  })

  try {
    const body = await request.text()
    const params = new URLSearchParams(body)
    const socketId = params.get('socket_id') || ''
    const channel = params.get('channel_name') || ''

    // Basic auth: allow authenticated users to subscribe to their private channels
    // In production, verify the user's session/token here
    const auth = pusher.authorizeChannel(socketId, channel)

    return NextResponse.json(auth)
  } catch (error) {
    console.error('Pusher auth error:', error)
    return NextResponse.json({ error: 'Authentication failed' }, { status: 403 })
  }
}
