import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/institute-verification - List pending institute verifications
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (status) {
      where.verificationStatus = status;
    } else {
      // Default: show submitted and under_review and pending
      where.verificationStatus = { in: ['pending', 'submitted', 'under_review'] };
    }

    const institutes = await db.institute.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            country: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ institutes });
  } catch (error) {
    console.error('Institute verification GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/institute-verification - Admin review action (approve/reject institute)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { instituteId, action, rejectionReason } = body;

    if (!instituteId || !action) {
      return NextResponse.json(
        { error: 'instituteId and action are required' },
        { status: 400 }
      );
    }

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Action must be "approve" or "reject"' },
        { status: 400 }
      );
    }

    const institute = await db.institute.findUnique({
      where: { id: instituteId },
    });

    if (!institute) {
      return NextResponse.json(
        { error: 'Institute not found' },
        { status: 404 }
      );
    }

    if (action === 'approve') {
      await db.institute.update({
        where: { id: instituteId },
        data: {
          verificationStatus: 'verified',
          isVerified: true,
          isApproved: true,
        },
      });

      // Also update the user isVerified
      await db.user.update({
        where: { id: institute.userId },
        data: { isVerified: true },
      });
    } else {
      if (!rejectionReason) {
        return NextResponse.json(
          { error: 'rejectionReason is required when rejecting' },
          { status: 400 }
        );
      }

      await db.institute.update({
        where: { id: instituteId },
        data: {
          verificationStatus: 'rejected',
          rejectionReason,
        },
      });
    }

    const updatedInstitute = await db.institute.findUnique({
      where: { id: instituteId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: `Institute ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
      institute: updatedInstitute,
    });
  } catch (error) {
    console.error('Institute verification PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
