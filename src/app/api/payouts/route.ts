import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/payouts - List payouts for a teacher
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get('teacherId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (teacherId) where.teacherId = teacherId;
    if (status) where.status = status;

    const [payouts, total] = await Promise.all([
      db.payout.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.payout.count({ where }),
    ]);

    return NextResponse.json({
      payouts,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Get payouts error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/payouts - Create payout request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { teacherId, amount, currency = 'INR' } = body;

    if (!teacherId || amount === undefined) {
      return NextResponse.json(
        { error: 'Teacher ID and amount are required' },
        { status: 400 }
      );
    }

    const payout = await db.payout.create({
      data: {
        teacherId,
        amount,
        currency,
        status: 'pending',
      },
    });

    return NextResponse.json({ payout }, { status: 201 });
  } catch (error) {
    console.error('Create payout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
