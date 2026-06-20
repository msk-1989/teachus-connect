import { NextRequest, NextResponse } from 'next/server'

const SYSTEM_PROMPT = `You are TeachUs AI, an intelligent assistant for the TeachUs Connect platform - a Global EdTech Marketplace. You help students, teachers, parents, and institute administrators with:

- Course recommendations and learning paths
- Explaining academic concepts in simple terms
- Study tips and time management advice
- Platform navigation help
- Technical questions about the platform features

Be friendly, encouraging, and educational in your responses. Use emojis occasionally to make responses engaging. Keep responses concise but helpful.

If asked about platform-specific features like payments, integrations, or account issues, direct users to the appropriate section of the platform or suggest contacting support.`

// In-memory conversation store (per session)
const conversations = new Map<string, { role: string; content: string }[]>()

export async function POST(request: NextRequest) {
  try {
    const { sessionId, message } = await request.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    if (message.length > 2000) {
      return NextResponse.json({ error: 'Message too long' }, { status: 400 })
    }

    // Get or create conversation history
    let history = conversations.get(sessionId) || [
      { role: 'assistant', content: SYSTEM_PROMPT }
    ]

    // Add user message
    history.push({ role: 'user', content: message })

    // Keep only last 20 messages for context window
    if (history.length > 22) {
      history = [history[0], ...history.slice(-21)]
    }

    // Use z-ai-web-dev-sdk
    const ZAI = (await import('z-ai-web-dev-sdk')).default
    const zai = await ZAI.create()

    const completion = await zai.chat.completions.create({
      messages: history as any,
      thinking: { type: 'disabled' }
    })

    const aiResponse = completion.choices?.[0]?.message?.content || 'I apologize, I could not process your request. Please try again.'

    // Add AI response to history
    history.push({ role: 'assistant', content: aiResponse })

    // Save updated history
    conversations.set(sessionId || 'default', history)

    // Clean up old conversations (keep max 100)
    if (conversations.size > 100) {
      const oldestKey = conversations.keys().next().value
      if (oldestKey) conversations.delete(oldestKey)
    }

    return NextResponse.json({
      success: true,
      response: aiResponse,
    })
  } catch (error: any) {
    console.error('AI Chat error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to get AI response',
      response: 'I\'m having trouble connecting right now. Please try again in a moment. 🙏'
    }, { status: 500 })
  }
}
