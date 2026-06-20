import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { phone, purpose } = await request.json();
    // Simulate Twilio SMS OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    // In production: await twilioClient.messages.create({ to: phone, body: `Your TeachUs OTP is ${otp}` })
    console.log(`[Twilio Mock] OTP ${otp} sent to ${phone} for ${purpose || 'verification'}`);
    return NextResponse.json({ success: true, message: 'OTP sent', otpId: `otp_${Date.now()}` });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 });
  }
}
