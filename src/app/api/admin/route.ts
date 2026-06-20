import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin - Get admin dashboard stats or user/integration lists
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'users') {
      // List all users with pagination
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '20');
      const role = searchParams.get('role');
      const search = searchParams.get('search');

      const where: Record<string, unknown> = {};
      if (role) where.role = role;
      if (search) {
        where.OR = [
          { name: { contains: search } },
          { email: { contains: search } },
        ];
      }

      const [users, total] = await Promise.all([
        db.user.findMany({
          where,
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            isActive: true,
            isVerified: true,
            country: true,
            createdAt: true,
            studentProfile: true,
            teacherProfile: true,
            parentProfile: true,
            instituteProfile: true,
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        db.user.count({ where }),
      ]);

      return NextResponse.json({
        users,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      });
    }

    if (action === 'integrations') {
      // List integration settings
      const category = searchParams.get('category');

      const where: Record<string, unknown> = {};
      if (category) where.category = category;

      const integrations = await db.integrationSetting.findMany({
        where,
        orderBy: { category: 'asc' },
      });

      return NextResponse.json({ integrations });
    }

    // Default: Get admin dashboard stats
    const [
      totalUsers,
      totalStudents,
      totalTeachers,
      totalInstitutes,
      totalCourses,
      totalEnrollments,
      totalPayments,
      totalRevenue,
      totalMessages,
      totalNotifications,
    ] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { role: 'student' } }),
      db.user.count({ where: { role: 'teacher' } }),
      db.user.count({ where: { role: 'institute' } }),
      db.course.count(),
      db.enrollment.count(),
      db.payment.count(),
      db.payment.aggregate({
        where: { status: 'completed' },
        _sum: { amount: true },
      }),
      db.message.count(),
      db.notification.count(),
    ]);

    // Get recent activity
    const recentEnrollments = await db.enrollment.findMany({
      take: 5,
      orderBy: { enrolledAt: 'desc' },
      include: {
        student: {
          select: { id: true, name: true, avatar: true },
        },
        course: {
          select: { id: true, title: true, price: true },
        },
      },
    });

    const recentPayments = await db.payment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    const topCourses = await db.course.findMany({
      where: { isPublished: true },
      take: 5,
      orderBy: { totalEnrolled: 'desc' },
      include: {
        teacher: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    // Courses by category
    const coursesByCategory = await db.course.groupBy({
      by: ['category'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    });

    return NextResponse.json({
      stats: {
        totalUsers,
        totalStudents,
        totalTeachers,
        totalInstitutes,
        totalCourses,
        totalEnrollments,
        totalPayments,
        totalRevenue: totalRevenue._sum.amount || 0,
        totalMessages,
        totalNotifications,
      },
      recentEnrollments,
      recentPayments,
      topCourses,
      coursesByCategory: coursesByCategory.map((c) => ({
        category: c.category || 'Uncategorized',
        count: c._count.id,
      })),
    });
  } catch (error) {
    console.error('Admin GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/admin - Update integration settings
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { key, value, category, description } = body;

    if (!key || !value) {
      return NextResponse.json(
        { error: 'Key and value are required' },
        { status: 400 }
      );
    }

    const setting = await db.integrationSetting.upsert({
      where: { key },
      update: {
        value,
        category: category || 'general',
        description,
      },
      create: {
        key,
        value,
        category: category || 'general',
        description,
      },
    });

    return NextResponse.json({ setting });
  } catch (error) {
    console.error('Admin PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
