import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/auth/register - Register new user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, password, role = 'student' } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    const validRoles = ['student', 'teacher', 'parent', 'institute', 'admin'];
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { error: 'Invalid role. Must be: student, teacher, parent, institute, or admin' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    // Create user (simple password storage for demo)
    const user = await db.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        password,
        role,
      },
    });

    // Create role-specific profile
    if (role === 'student') {
      await db.studentProfile.create({
        data: {
          userId: user.id,
          grade: body.grade || null,
          schoolName: body.schoolName || null,
          dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
          address: body.address || null,
          city: body.city || null,
          state: body.state || null,
          pincode: body.pincode || null,
        },
      });
    } else if (role === 'teacher') {
      await db.teacherProfile.create({
        data: {
          userId: user.id,
          qualification: body.qualification || null,
          experience: body.experience || null,
          specialization: body.specialization || null,
          bio: body.bio || null,
          verificationStatus: 'pending',
        },
      });
    } else if (role === 'parent') {
      await db.parentProfile.create({
        data: {
          userId: user.id,
          occupation: body.occupation || null,
          address: body.address || null,
          city: body.city || null,
          state: body.state || null,
          pincode: body.pincode || null,
        },
      });
    } else if (role === 'institute') {
      // Create both institute profile and Institute record
      const institute = await db.institute.create({
        data: {
          userId: user.id,
          name: body.instituteName || name,
          description: body.instituteDescription || null,
          address: body.address || null,
          city: body.city || null,
          state: body.state || null,
          country: body.country || 'IN',
          pincode: body.pincode || null,
          phone: phone || null,
          email: body.instituteEmail || email,
          website: body.website || null,
          subscriptionPlan: 'free',
        },
      });

      // Update user with instituteId
      await db.user.update({
        where: { id: user.id },
        data: { instituteId: institute.id },
      });
    }

    // Fetch complete user with profile
    const completeUser = await db.user.findUnique({
      where: { id: user.id },
      include: {
        studentProfile: true,
        teacherProfile: true,
        parentProfile: true,
        instituteProfile: true,
      },
    });

    const { password: _, ...userWithoutPassword } = completeUser!;

    return NextResponse.json(
      {
        user: userWithoutPassword,
        message: 'Registration successful',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
