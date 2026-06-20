import { NextRequest, NextResponse } from 'next/server'

// Agora Token Server - Generates RTC tokens for live video classes
// Uses agora-token npm package for real token generation when credentials are configured

const AGORA_APP_ID = process.env.NEXT_PUBLIC_AGORA_APP_ID || ''
const AGORA_APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE || ''

export async function POST(request: NextRequest) {
  try {
    const { channelName, uid, role = 'publisher' } = await request.json()

    if (!channelName) {
      return NextResponse.json({ error: 'Channel name is required' }, { status: 400 })
    }

    const numericUid = uid || Math.floor(Math.random() * 100000)

    // If Agora credentials are configured, generate a real token
    if (AGORA_APP_ID && AGORA_APP_CERTIFICATE) {
      try {
        const { RtcTokenBuilder, RtcRole } = await import('agora-token')
        const tokenRole = role === 'publisher' ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER
        const expireTime = Math.floor(Date.now() / 1000) + 3600 // 1 hour

        const token = RtcTokenBuilder.buildTokenWithUid(
          AGORA_APP_ID,
          AGORA_APP_CERTIFICATE,
          channelName,
          numericUid,
          tokenRole,
          expireTime
        )

        return NextResponse.json({
          token,
          appId: AGORA_APP_ID,
          channelName,
          uid: numericUid,
          role,
          expireTime,
          isDemo: false,
        })
      } catch (tokenError) {
        console.error('Agora token generation error:', tokenError)
        // Fall through to demo mode
      }
    }

    // Demo mode: Return mock token for simulated/fallback mode
    // The AgoraVideoCall component will detect this and use simulated mode
    const mockToken = `006${AGORA_APP_ID || 'demo'}${Date.now().toString(36)}${Math.random().toString(36).substring(2, 10)}`

    return NextResponse.json({
      token: mockToken,
      appId: AGORA_APP_ID || '',
      channelName,
      uid: numericUid,
      role,
      expireTime: Math.floor(Date.now() / 1000) + 3600,
      isDemo: true,
    })
  } catch (error) {
    console.error('Agora token error:', error)
    return NextResponse.json({ error: 'Failed to generate token' }, { status: 500 })
  }
}
