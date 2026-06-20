import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/fees - List fees
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const instituteId = searchParams.get('instituteId');
    const studentId = searchParams.get('studentId');
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (instituteId) where.instituteId = instituteId;
    if (studentId) where.studentId = studentId;
    if (status) where.status = status;
    if (type) where.type = type;

    const [fees, total] = await Promise.all([
      db.fee.findMany({
        where,
        include: {
          institute: {
            select: {
              id: true,
              name: true,
              logo: true,
            },
          },
        },
        orderBy: { dueDate: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.fee.count({ where }),
    ]);

    return NextResponse.json({
      fees,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Get fees error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/fees - Create fee record
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      instituteId,
      studentId,
      amount,
      currency = 'INR',
      type = 'tuition',
      status = 'pending',
      dueDate,
      paidDate,
      transactionId,
    } = body;

    if (!instituteId || !amount || !dueDate) {
      return NextResponse.json(
        { error: 'Institute ID, amount, and due date are required' },
        { status: 400 }
      );
    }

    const fee = await db.fee.create({
      data: {
        instituteId,
        studentId,
        amount,
        currency,
        type,
        status,
        dueDate: new Date(dueDate),
        paidDate: paidDate ? new Date(paidDate) : null,
        transactionId,
      },
      include: {
        institute: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({ fee }, { status: 201 });
  } catch (error) {
    console.error('Create fee error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
