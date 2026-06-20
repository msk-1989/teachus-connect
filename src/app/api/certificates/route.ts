import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/certificates - List certificates for a student
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');

    if (!studentId) {
      return NextResponse.json(
        { error: 'studentId query parameter is required' },
        { status: 400 }
      );
    }

    const certificates = await db.certificate.findMany({
      where: { studentId },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { issuedAt: 'desc' },
    });

    return NextResponse.json({ certificates });
  } catch (error) {
    console.error('Certificates GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/certificates - Generate certificate for completed enrollment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentId, courseId, enrollmentId } = body;

    if (!studentId || !courseId) {
      return NextResponse.json(
        { error: 'studentId and courseId are required' },
        { status: 400 }
      );
    }

    // Verify enrollment exists and is completed
    const enrollment = await db.enrollment.findFirst({
      where: {
        studentId,
        courseId,
        status: 'completed',
      },
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: 'No completed enrollment found for this student and course' },
        { status: 404 }
      );
    }

    // Check if certificate already exists
    const existingCertificate = await db.certificate.findFirst({
      where: {
        studentId,
        courseId,
      },
    });

    if (existingCertificate) {
      return NextResponse.json(
        { error: 'Certificate already exists for this enrollment', certificate: existingCertificate },
        { status: 409 }
      );
    }

    // Generate unique certificate number (format: TUC-YYYY-XXXXX)
    const year = new Date().getFullYear();
    const randomPart = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    const certificateNumber = `TUC-${year}-${randomPart}`;

    // Ensure uniqueness
    let existingWithNumber = await db.certificate.findUnique({
      where: { certificateNumber },
    });

    let attempts = 0;
    while (existingWithNumber && attempts < 10) {
      const newRandomPart = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
      const newCertNum = `TUC-${year}-${newRandomPart}`;
      existingWithNumber = await db.certificate.findUnique({
        where: { certificateNumber: newCertNum },
      });
      if (!existingWithNumber) {
        break;
      }
      attempts++;
    }

    if (existingWithNumber) {
      return NextResponse.json(
        { error: 'Failed to generate unique certificate number' },
        { status: 500 }
      );
    }

    // Create certificate
    const certificate = await db.certificate.create({
      data: {
        studentId,
        courseId,
        enrollmentId: enrollmentId || enrollment.id,
        certificateNumber,
        issuedAt: new Date(),
        certificateUrl: `/certificates/${certificateNumber}.pdf`,
      },
    });

    // Update enrollment with certificateId
    await db.enrollment.update({
      where: { id: enrollment.id },
      data: { certificateId: certificate.id },
    });

    return NextResponse.json(
      {
        message: 'Certificate generated successfully',
        certificate,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Certificates POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
