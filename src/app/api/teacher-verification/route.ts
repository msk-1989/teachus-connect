import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/teacher-verification - List pending teacher verifications
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (status) {
      where.verificationStatus = status;
    } else {
      // Default: show submitted and under_review
      where.verificationStatus = { in: ['submitted', 'under_review'] };
    }

    const teachers = await db.teacherProfile.findMany({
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
        documents: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ teachers });
  } catch (error) {
    console.error('Teacher verification GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/teacher-verification - Submit verification documents
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { teacherId, documents } = body;

    if (!teacherId || !documents || !Array.isArray(documents) || documents.length === 0) {
      return NextResponse.json(
        { error: 'teacherId and documents array are required' },
        { status: 400 }
      );
    }

    // Verify teacher profile exists
    const teacher = await db.teacherProfile.findUnique({
      where: { id: teacherId },
    });

    if (!teacher) {
      return NextResponse.json(
        { error: 'Teacher profile not found' },
        { status: 404 }
      );
    }

    // Create TeacherDocument records
    const documentRecords = [];
    for (const doc of documents) {
      if (!doc.documentType || !doc.documentUrl) {
        continue;
      }
      const record = await db.teacherDocument.create({
        data: {
          teacherId,
          documentType: doc.documentType,
          documentUrl: doc.documentUrl,
          status: 'pending',
        },
      });
      documentRecords.push(record);
    }

    // Update verificationStatus to "submitted"
    await db.teacherProfile.update({
      where: { id: teacherId },
      data: { verificationStatus: 'submitted' },
    });

    return NextResponse.json(
      {
        message: 'Verification documents submitted successfully',
        documents: documentRecords,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Teacher verification POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/teacher-verification - Admin review action
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { teacherId, action, rejectionReason } = body;

    if (!teacherId || !action) {
      return NextResponse.json(
        { error: 'teacherId and action are required' },
        { status: 400 }
      );
    }

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Action must be "approve" or "reject"' },
        { status: 400 }
      );
    }

    const teacher = await db.teacherProfile.findUnique({
      where: { id: teacherId },
    });

    if (!teacher) {
      return NextResponse.json(
        { error: 'Teacher profile not found' },
        { status: 404 }
      );
    }

    if (action === 'approve') {
      await db.teacherProfile.update({
        where: { id: teacherId },
        data: {
          verificationStatus: 'verified',
          aadhaarVerified: true,
          panVerified: true,
          bankVerified: true,
          isApproved: true,
        },
      });

      // Mark all documents as verified
      await db.teacherDocument.updateMany({
        where: { teacherId, status: 'pending' },
        data: { status: 'verified', verifiedAt: new Date() },
      });

      // Also update the user isVerified
      await db.user.update({
        where: { id: teacher.userId },
        data: { isVerified: true },
      });
    } else {
      if (!rejectionReason) {
        return NextResponse.json(
          { error: 'rejectionReason is required when rejecting' },
          { status: 400 }
        );
      }

      await db.teacherProfile.update({
        where: { id: teacherId },
        data: {
          verificationStatus: 'rejected',
          rejectionReason,
        },
      });
    }

    const updatedTeacher = await db.teacherProfile.findUnique({
      where: { id: teacherId },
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
        documents: true,
      },
    });

    return NextResponse.json({
      message: `Teacher ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
      teacher: updatedTeacher,
    });
  } catch (error) {
    console.error('Teacher verification PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
