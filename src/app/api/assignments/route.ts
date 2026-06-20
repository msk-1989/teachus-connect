import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/assignments - List assignments
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');
    const studentId = searchParams.get('studentId');
    const type = searchParams.get('type');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (courseId) where.courseId = courseId;
    if (type) where.type = type;

    if (studentId) {
      // Get assignments with submissions for a specific student
      const [assignments, total] = await Promise.all([
        db.assignment.findMany({
          where,
          include: {
            submissions: {
              where: { studentId },
            },
          },
          orderBy: { dueDate: 'asc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        db.assignment.count({ where }),
      ]);

      return NextResponse.json({
        assignments,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      });
    }

    const [assignments, total] = await Promise.all([
      db.assignment.findMany({
        where,
        include: {
          submissions: true,
        },
        orderBy: { dueDate: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.assignment.count({ where }),
    ]);

    return NextResponse.json({
      assignments,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Get assignments error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/assignments - Create assignment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { courseId, title, description, dueDate, type = 'assignment', maxMarks = 100 } = body;

    if (!courseId || !title || !dueDate) {
      return NextResponse.json(
        { error: 'Course ID, title, and due date are required' },
        { status: 400 }
      );
    }

    const assignment = await db.assignment.create({
      data: {
        courseId,
        title,
        description,
        dueDate: new Date(dueDate),
        type,
        maxMarks,
      },
      include: {
        submissions: true,
      },
    });

    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error) {
    console.error('Create assignment error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
