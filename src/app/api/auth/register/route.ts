import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function generateInviteCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// POST /api/auth/register - Register new user with enhanced fields
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      email,
      password,
      role = 'student',
      firstName,
      lastName,
      phone,
      country,
      gender,
      languagePreference,
      educationLevel,
      interests,
    } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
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

    // Compute name from firstName + lastName
    const computedFirstName = firstName || '';
    const computedLastName = lastName || '';
    const name = [computedFirstName, computedLastName].filter(Boolean).join(' ') || email.split('@')[0];

    // Create user with enhanced fields
    const user = await db.user.create({
      data: {
        name,
        email,
        firstName: computedFirstName,
        lastName: computedLastName,
        phone: phone || null,
        password,
        role,
        country: country || 'IN',
        gender: gender || null,
        languagePreference: languagePreference || 'en',
        educationLevel: educationLevel || null,
        interests: interests || null,
        onboardingCompleted: false,
      },
    });

    // Create role-specific profile
    if (role === 'student') {
      const inviteCode = generateInviteCode();
      await db.studentProfile.create({
        data: {
          userId: user.id,
          grade: body.grade || null,
          schoolName: body.schoolName || null,
          dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : null,
          gender: gender || null,
          address: body.address || null,
          city: body.city || null,
          state: body.state || null,
          pincode: body.pincode || null,
          inviteCode,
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
          languages: body.languages || null,
          certifications: body.certifications || null,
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
      const institute = await db.institute.create({
        data: {
          userId: user.id,
          name: body.instituteName || name,
          description: body.instituteDescription || null,
          address: body.address || null,
          city: body.city || null,
          state: body.state || null,
          country: country || 'IN',
          pincode: body.pincode || null,
          phone: phone || null,
          email: body.instituteEmail || email,
          website: body.website || null,
          contactPerson: body.contactPerson || name,
          subscriptionPlan: 'free',
          verificationStatus: 'pending',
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
