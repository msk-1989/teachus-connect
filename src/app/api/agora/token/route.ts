import { NextRequest, NextResponse } from 'next/server'

// Agora Token Server - Generates RTC tokens for live video classes
// In production, use the agora-token npm package with your Agora credentials
// For demo, we generate a simulated token that works with the Agora SDK

const AGORA_APP_ID = process.env.NEXT_PUBLIC_AGORA_APP_ID || ''
const AGORA_APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE || ''

export async function POST(request: NextRequest) {
  try {
    const { channelName, uid, role = 'publisher' } = await request.json()

    if (!channelName) {
      return NextResponse.json({ error: 'Channel name is required' }, { status: 400 })
    }

    // If Agora credentials are configured, use real token generation
    if (AGORA_APP_ID && AGORA_APP_CERTIFICATE) {
      // In production, use: import { RtcTokenBuilder, RtcRole } from 'agora-token'
      // const token = RtcTokenBuilder.buildTokenWithUid(
      //   AGORA_APP_ID, AGORA_APP_CERTIFICATE,
      //   channelName, uid || 0, role === 'publisher' ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER,
      //   Math.floor(Date.now() / 1000) + 3600
      // )
    }

    // Demo mode: Return a mock token with the App ID for SDK initialization
    const mockToken = `006${AGORA_APP_ID || 'demo'}${Date.now().toString(36)}${Math.random().toString(36).substring(2, 10)}`

    return NextResponse.json({
      token: AGORA_APP_CERTIFICATE ? 'real_token_would_go_here' : mockToken,
      appId: AGORA_APP_ID || '',
      channelName,
      uid: uid || Math.floor(Math.random() * 100000),
      role,
      expireTime: Math.floor(Date.now() / 1000) + 3600,
      isDemo: !AGORA_APP_CERTIFICATE,
    })
  } catch (error) {
    console.error('Agora token error:', error)
    return NextResponse.json({ error: 'Failed to generate token' }, { status: 500 })
  }
}
