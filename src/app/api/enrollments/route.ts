import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/enrollments - Get user enrollments
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const courseId = searchParams.get('courseId');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!studentId && !courseId) {
      return NextResponse.json(
        { error: 'studentId or courseId is required' },
        { status: 400 }
      );
    }

    const where: Record<string, unknown> = {};
    if (studentId) where.studentId = studentId;
    if (courseId) where.courseId = courseId;
    if (status) where.status = status;

    const [enrollments, total] = await Promise.all([
      db.enrollment.findMany({
        where,
        include: {
          student: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
          course: {
            include: {
              teacher: {
                include: {
                  user: {
                    select: {
                      id: true,
                      name: true,
                      avatar: true,
                    },
                  },
                },
              },
              institute: {
                select: {
                  id: true,
                  name: true,
                  logo: true,
                },
              },
            },
          },
        },
        orderBy: { enrolledAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.enrollment.count({ where }),
    ]);

    return NextResponse.json({
      enrollments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get enrollments error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/enrollments - Enroll in a course
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentId, courseId } = body;

    if (!studentId || !courseId) {
      return NextResponse.json(
        { error: 'Student ID and Course ID are required' },
        { status: 400 }
      );
    }

    // Check if already enrolled
    const existingEnrollment = await db.enrollment.findUnique({
      where: {
        studentId_courseId: { studentId, courseId },
      },
    });

    if (existingEnrollment) {
      return NextResponse.json(
        { error: 'Already enrolled in this course', enrollment: existingEnrollment },
        { status: 409 }
      );
    }

    const enrollment = await db.enrollment.create({
      data: {
        studentId,
        courseId,
        status: 'active',
        progress: 0,
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        course: {
          select: {
            id: true,
            title: true,
            price: true,
            currency: true,
          },
        },
      },
    });

    // Update course totalEnrolled count
    await db.course.update({
      where: { id: courseId },
      data: { totalEnrolled: { increment: 1 } },
    });

    // Update teacher totalStudents
    const course = await db.course.findUnique({
      where: { id: courseId },
      select: { teacherId: true },
    });
    if (course) {
      await db.teacherProfile.update({
        where: { id: course.teacherId },
        data: { totalStudents: { increment: 1 } },
      });
    }

    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    console.error('Create enrollment error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
