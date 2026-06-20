import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { userId, token, platform } = await request.json();

    if (!userId || !token) {
      return NextResponse.json(
        { error: 'User ID and token are required' },
        { status: 400 }
      );
    }

    // In production, this would save the FCM token to the database
    // associated with the user's device for sending push notifications
    // Example:
    // await db.deviceToken.upsert({
    //   where: { token },
    //   update: { userId, platform, updatedAt: new Date() },
    //   create: { token, userId, platform, createdAt: new Date() },
    // });

    console.log(`[FCM] Token registered for user ${userId}, platform: ${platform || 'web'}, token: ${token.substring(0, 20)}...`);

    return NextResponse.json({
      success: true,
      message: 'Device token registered',
      // In production, you might return the stored token ID
    });
  } catch (error) {
    console.error('FCM token registration error:', error);
    return NextResponse.json(
      { error: 'Failed to register token' },
      { status: 500 }
    );
  }
}
