import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/teachers - List verified teachers with profiles
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const specialization = searchParams.get('specialization');
    const verificationStatus = searchParams.get('verificationStatus');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};

    if (specialization) {
      where.specialization = { contains: specialization };
    }
    if (verificationStatus) {
      where.verificationStatus = verificationStatus;
    }
    if (search) {
      where.OR = [
        { specialization: { contains: search } },
        { qualification: { contains: search } },
        { bio: { contains: search } },
        { user: { name: { contains: search } } },
      ];
    }

    const [teachers, total] = await Promise.all([
      db.teacherProfile.findMany({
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
              currency: true,
              isVerified: true,
            },
          },
          courses: {
            select: {
              id: true,
              title: true,
              category: true,
              level: true,
              price: true,
              rating: true,
              totalEnrolled: true,
              isPublished: true,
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
        orderBy: { rating: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.teacherProfile.count({ where }),
    ]);

    return NextResponse.json({
      teachers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get teachers error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
