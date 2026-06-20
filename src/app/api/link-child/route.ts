import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/link-child - Link parent to student
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { parentId, inviteCode, studentId } = body;

    if (!parentId) {
      return NextResponse.json(
        { error: 'parentId is required' },
        { status: 400 }
      );
    }

    if (!inviteCode && !studentId) {
      return NextResponse.json(
        { error: 'Either inviteCode or studentId is required' },
        { status: 400 }
      );
    }

    // Verify parent profile exists
    const parentProfile = await db.parentProfile.findUnique({
      where: { userId: parentId },
    });

    if (!parentProfile) {
      return NextResponse.json(
        { error: 'Parent profile not found' },
        { status: 404 }
      );
    }

    let studentProfile;

    if (inviteCode) {
      // Find student by inviteCode
      studentProfile = await db.studentProfile.findFirst({
        where: { inviteCode },
      });

      if (!studentProfile) {
        return NextResponse.json(
          { error: 'No student found with this invite code. Please check and try again.' },
          { status: 404 }
        );
      }
    } else {
      // Find student by studentId (user id)
      studentProfile = await db.studentProfile.findUnique({
        where: { userId: studentId },
      });

      if (!studentProfile) {
        return NextResponse.json(
          { error: 'Student profile not found' },
          { status: 404 }
        );
      }
    }

    // Check if already linked
    if (studentProfile.parentId === parentProfile.id) {
      return NextResponse.json(
        { error: 'This student is already linked to your account' },
        { status: 409 }
      );
    }

    // Check if student already has a different parent
    if (studentProfile.parentId && studentProfile.parentId !== parentProfile.id) {
      return NextResponse.json(
        { error: 'This student is already linked to another parent account' },
        { status: 409 }
      );
    }

    // Link parent to student
    await db.studentProfile.update({
      where: { id: studentProfile.id },
      data: { parentId: parentProfile.id },
    });

    // Fetch updated student profile with parent info
    const updatedStudent = await db.studentProfile.findUnique({
      where: { id: studentProfile.id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        parent: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                name: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      message: 'Student linked to parent successfully',
      student: updatedStudent,
    });
  } catch (error) {
    console.error('Link child error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/link-child - Unlink parent from student
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { parentId, childId } = body;

    if (!parentId || !childId) {
      return NextResponse.json(
        { error: 'parentId and childId are required' },
        { status: 400 }
      );
    }

    // Find the student profile
    const studentProfile = await db.studentProfile.findUnique({
      where: { id: childId },
    });

    if (!studentProfile) {
      return NextResponse.json(
        { error: 'Student profile not found' },
        { status: 404 }
      );
    }

    // Verify the parent is linked to this student
    const parentProfile = await db.parentProfile.findUnique({
      where: { id: parentId },
    });

    if (!parentProfile || studentProfile.parentId !== parentProfile.id) {
      return NextResponse.json(
        { error: 'This student is not linked to your account' },
        { status: 403 }
      );
    }

    // Unlink parent from student
    await db.studentProfile.update({
      where: { id: childId },
      data: { parentId: null },
    });

    return NextResponse.json({
      message: 'Student unlinked from parent successfully',
    });
  } catch (error) {
    console.error('Unlink child error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
