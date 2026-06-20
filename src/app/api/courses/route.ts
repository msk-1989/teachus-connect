import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/courses - List courses with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const level = searchParams.get('level');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const search = searchParams.get('search');
    const teacherId = searchParams.get('teacherId');
    const instituteId = searchParams.get('instituteId');
    const isFeatured = searchParams.get('isFeatured');
    const isFree = searchParams.get('isFree');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};

    if (category) where.category = category;
    if (level) where.level = level;
    if (teacherId) where.teacherId = teacherId;
    if (instituteId) where.instituteId = instituteId;
    if (isFeatured === 'true') where.isFeatured = true;
    if (isFree === 'true') where.isFree = true;
    if (minPrice || maxPrice) {
      where.price = {
        ...(minPrice && { gte: parseFloat(minPrice) }),
        ...(maxPrice && { lte: parseFloat(maxPrice) }),
      };
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const [courses, total] = await Promise.all([
      db.course.findMany({
        where,
        include: {
          teacher: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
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
          subjects: {
            include: {
              chapters: {
                include: {
                  lessons: true,
                },
              },
            },
            orderBy: { order: 'asc' },
          },
          enrollments: {
            select: { id: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.course.count({ where }),
    ]);

    return NextResponse.json({
      courses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get courses error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/courses - Create new course
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      thumbnail,
      category,
      level = 'beginner',
      language = 'en',
      price = 0,
      currency = 'INR',
      isFree = false,
      isPublished = false,
      isFeatured = false,
      teacherId,
      instituteId,
    } = body;

    if (!title || !teacherId) {
      return NextResponse.json(
        { error: 'Title and teacherId are required' },
        { status: 400 }
      );
    }

    // Verify teacher exists
    const teacherProfile = await db.teacherProfile.findUnique({
      where: { id: teacherId },
    });

    if (!teacherProfile) {
      return NextResponse.json(
        { error: 'Teacher profile not found' },
        { status: 404 }
      );
    }

    const course = await db.course.create({
      data: {
        title,
        description,
        thumbnail,
        category,
        level,
        language,
        price,
        currency,
        isFree,
        isPublished,
        isFeatured,
        teacherId,
        instituteId,
      },
      include: {
        teacher: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
              },
            },
          },
        },
        subjects: {
          include: {
            chapters: {
              include: {
                lessons: true,
              },
            },
          },
        },
      },
    });

    // Update teacher's totalCourses
    await db.teacherProfile.update({
      where: { id: teacherId },
      data: { totalCourses: { increment: 1 } },
    });

    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    console.error('Create course error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
