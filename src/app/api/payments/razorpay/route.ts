import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { amount, currency, courseId, studentId } = await request.json();
    // Simulate Razorpay order creation
    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return NextResponse.json({
      orderId,
      amount: amount * 100, // Razorpay expects paise
      currency: currency || 'INR',
      key: 'rzp_test_demo_key',
      name: 'TeachUs Connect',
      description: 'Course Enrollment Payment',
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
