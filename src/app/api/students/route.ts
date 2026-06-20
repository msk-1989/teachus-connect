import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/students - List students with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const instituteId = searchParams.get('instituteId');
    const search = searchParams.get('search');
    const grade = searchParams.get('grade');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { user: { name: { contains: search } } },
        { user: { email: { contains: search } } },
        { schoolName: { contains: search } },
      ];
    }
    if (grade) where.grade = grade;

    // If filtering by institute, find students in that institute
    if (instituteId) {
      const instituteStudents = await db.instituteStudent.findMany({
        where: { instituteId },
        select: { studentId: true },
      });
      where.id = { in: instituteStudents.map((is) => is.studentId) };
    }

    const [students, total] = await Promise.all([
      db.studentProfile.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              avatar: true,
              country: true,
              isVerified: true,
              createdAt: true,
            },
          },
          parent: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },
          institutes: {
            include: {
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
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.studentProfile.count({ where }),
    ]);

    return NextResponse.json({
      students,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get students error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
