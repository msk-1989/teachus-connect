import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/institutes - List verified institutes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const city = searchParams.get('city');
    const subscriptionPlan = searchParams.get('subscriptionPlan');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { city: { contains: search } },
      ];
    }
    if (city) where.city = city;
    if (subscriptionPlan) where.subscriptionPlan = subscriptionPlan;

    const [institutes, total] = await Promise.all([
      db.institute.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
          teachers: {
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
            },
          },
          students: {
            include: {
              student: {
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
            },
          },
          courses: {
            select: {
              id: true,
              title: true,
              category: true,
            },
          },
          _count: {
            select: {
              teachers: true,
              students: true,
              courses: true,
              batches: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.institute.count({ where }),
    ]);

    return NextResponse.json({
      institutes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get institutes error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/institutes - Create institute
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, name, description, address, city, state, country, pincode, phone, email, website } = body;

    if (!userId || !name) {
      return NextResponse.json(
        { error: 'User ID and institute name are required' },
        { status: 400 }
      );
    }

    // Verify user exists and has institute role
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'institute') {
      return NextResponse.json(
        { error: 'Only institute role users can create institutes' },
        { status: 403 }
      );
    }

    const institute = await db.institute.create({
      data: {
        userId,
        name,
        description,
        address,
        city,
        state,
        country: country || 'IN',
        pincode,
        phone,
        email,
        website,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Update user with instituteId
    await db.user.update({
      where: { id: userId },
      data: { instituteId: institute.id },
    });

    return NextResponse.json({ institute }, { status: 201 });
  } catch (error) {
    console.error('Create institute error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
