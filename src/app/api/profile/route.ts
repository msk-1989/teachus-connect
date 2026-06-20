import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface ProfileUpdateBody {
  userId: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  country?: string;
  avatar?: string;
  gender?: string;
  languagePreference?: string;
  educationLevel?: string;
  interests?: string;
  // Student-specific
  grade?: string;
  schoolName?: string;
  dateOfBirth?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  // Teacher-specific
  qualification?: string;
  experience?: string;
  specialization?: string;
  bio?: string;
  languages?: string;
  certifications?: string;
  bankAccount?: string;
  bankIfsc?: string;
  bankName?: string;
  // Parent-specific
  occupation?: string;
  // Institute-specific
  instituteName?: string;
  instituteDescription?: string;
  website?: string;
  contactPerson?: string;
  logo?: string;
}

function calculateProfileCompletion(user: Record<string, unknown>, roleSpecificProfile: Record<string, unknown> | null, role: string): number {
  let totalFields = 0;
  let filledFields = 0;

  // Core user fields
  const coreFields = ['firstName', 'lastName', 'phone', 'country', 'gender', 'languagePreference'];
  for (const field of coreFields) {
    totalFields++;
    if (user[field]) filledFields++;
  }

  // Avatar counts as bonus
  totalFields++;
  if (user.avatar) filledFields++;

  // Role-specific fields
  if (roleSpecificProfile) {
    if (role === 'student') {
      const studentFields = ['grade', 'schoolName', 'dateOfBirth', 'address', 'city', 'state', 'pincode'];
      for (const field of studentFields) {
        totalFields++;
        if (roleSpecificProfile[field]) filledFields++;
      }
    } else if (role === 'teacher') {
      const teacherFields = ['qualification', 'experience', 'specialization', 'bio', 'languages'];
      for (const field of teacherFields) {
        totalFields++;
        if (roleSpecificProfile[field]) filledFields++;
      }
    } else if (role === 'parent') {
      const parentFields = ['occupation', 'address', 'city', 'state', 'pincode'];
      for (const field of parentFields) {
        totalFields++;
        if (roleSpecificProfile[field]) filledFields++;
      }
    } else if (role === 'institute') {
      const instituteFields = ['name', 'description', 'address', 'city', 'state', 'phone', 'website'];
      for (const field of instituteFields) {
        totalFields++;
        if (roleSpecificProfile[field]) filledFields++;
      }
    }
  }

  return totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0;
}

// GET /api/profile - Get full profile for a user including role-specific profile
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId query parameter is required' },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: {
          include: {
            parent: {
              include: {
                user: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    name: true,
                    email: true,
                    phone: true,
                  },
                },
              },
            },
          },
        },
        teacherProfile: {
          include: {
            documents: true,
          },
        },
        parentProfile: {
          include: {
            children: {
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
              },
            },
          },
        },
        instituteProfile: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Profile GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/profile - Update user profile
export async function PUT(request: NextRequest) {
  try {
    const body: ProfileUpdateBody = await request.json();
    const {
      userId,
      firstName,
      lastName,
      phone,
      country,
      avatar,
      gender,
      languagePreference,
      educationLevel,
      interests,
      // Student-specific
      grade,
      schoolName,
      dateOfBirth,
      address,
      city,
      state,
      pincode,
      // Teacher-specific
      qualification,
      experience,
      specialization,
      bio,
      languages,
      certifications,
      bankAccount,
      bankIfsc,
      bankName,
      // Parent-specific
      occupation,
      // Institute-specific
      instituteName,
      instituteDescription,
      website,
      contactPerson,
      logo,
    } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      );
    }

    // Get current user data
    const currentUser = await db.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        teacherProfile: true,
        parentProfile: true,
        instituteProfile: true,
      },
    });

    if (!currentUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Compute name from firstName + lastName
    const computedFirstName = firstName !== undefined ? firstName : currentUser.firstName;
    const computedLastName = lastName !== undefined ? lastName : currentUser.lastName;
    const computedName = [computedFirstName, computedLastName].filter(Boolean).join(' ') || currentUser.name;

    // Update user fields
    const userData: Record<string, unknown> = {
      firstName: computedFirstName,
      lastName: computedLastName,
      name: computedName,
    };

    if (phone !== undefined) userData.phone = phone;
    if (country !== undefined) userData.country = country;
    if (avatar !== undefined) userData.avatar = avatar;
    if (gender !== undefined) userData.gender = gender;
    if (languagePreference !== undefined) userData.languagePreference = languagePreference;
    if (educationLevel !== undefined) userData.educationLevel = educationLevel;
    if (interests !== undefined) userData.interests = interests;

    await db.user.update({
      where: { id: userId },
      data: userData,
    });

    // Update role-specific profile
    if (currentUser.role === 'student' && currentUser.studentProfile) {
      const studentData: Record<string, unknown> = {};
      if (grade !== undefined) studentData.grade = grade;
      if (schoolName !== undefined) studentData.schoolName = schoolName;
      if (dateOfBirth !== undefined) studentData.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
      if (address !== undefined) studentData.address = address;
      if (city !== undefined) studentData.city = city;
      if (state !== undefined) studentData.state = state;
      if (pincode !== undefined) studentData.pincode = pincode;
      if (gender !== undefined) studentData.gender = gender;

      if (Object.keys(studentData).length > 0) {
        await db.studentProfile.update({
          where: { userId },
          data: studentData,
        });
      }
    } else if (currentUser.role === 'teacher' && currentUser.teacherProfile) {
      const teacherData: Record<string, unknown> = {};
      if (qualification !== undefined) teacherData.qualification = qualification;
      if (experience !== undefined) teacherData.experience = experience;
      if (specialization !== undefined) teacherData.specialization = specialization;
      if (bio !== undefined) teacherData.bio = bio;
      if (languages !== undefined) teacherData.languages = languages;
      if (certifications !== undefined) teacherData.certifications = certifications;
      if (bankAccount !== undefined) teacherData.bankAccount = bankAccount;
      if (bankIfsc !== undefined) teacherData.bankIfsc = bankIfsc;
      if (bankName !== undefined) teacherData.bankName = bankName;

      if (Object.keys(teacherData).length > 0) {
        await db.teacherProfile.update({
          where: { userId },
          data: teacherData,
        });
      }
    } else if (currentUser.role === 'parent' && currentUser.parentProfile) {
      const parentData: Record<string, unknown> = {};
      if (occupation !== undefined) parentData.occupation = occupation;
      if (address !== undefined) parentData.address = address;
      if (city !== undefined) parentData.city = city;
      if (state !== undefined) parentData.state = state;
      if (pincode !== undefined) parentData.pincode = pincode;

      if (Object.keys(parentData).length > 0) {
        await db.parentProfile.update({
          where: { userId },
          data: parentData,
        });
      }
    } else if (currentUser.role === 'institute' && currentUser.instituteProfile) {
      const instituteData: Record<string, unknown> = {};
      if (instituteName !== undefined) instituteData.name = instituteName;
      if (instituteDescription !== undefined) instituteData.description = instituteDescription;
      if (address !== undefined) instituteData.address = address;
      if (city !== undefined) instituteData.city = city;
      if (state !== undefined) instituteData.state = state;
      if (pincode !== undefined) instituteData.pincode = pincode;
      if (phone !== undefined) instituteData.phone = phone;
      if (website !== undefined) instituteData.website = website;
      if (contactPerson !== undefined) instituteData.contactPerson = contactPerson;
      if (logo !== undefined) instituteData.logo = logo;

      if (Object.keys(instituteData).length > 0) {
        await db.institute.update({
          where: { id: currentUser.instituteProfile.id },
          data: instituteData,
        });
      }
    }

    // Fetch updated profile
    const updatedUser = await db.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        teacherProfile: {
          include: { documents: true },
        },
        parentProfile: {
          include: { children: true },
        },
        instituteProfile: true,
      },
    });

    // Recalculate profile completion
    let roleSpecificProfile: Record<string, unknown> | null = null;
    if (updatedUser?.role === 'student') roleSpecificProfile = updatedUser.studentProfile as unknown as Record<string, unknown>;
    else if (updatedUser?.role === 'teacher') roleSpecificProfile = updatedUser.teacherProfile as unknown as Record<string, unknown>;
    else if (updatedUser?.role === 'parent') roleSpecificProfile = updatedUser.parentProfile as unknown as Record<string, unknown>;
    else if (updatedUser?.role === 'institute') roleSpecificProfile = updatedUser.instituteProfile as unknown as Record<string, unknown>;

    const profileCompletion = calculateProfileCompletion(
      updatedUser as unknown as Record<string, unknown>,
      roleSpecificProfile,
      updatedUser?.role || 'student'
    );

    await db.user.update({
      where: { id: userId },
      data: { profileCompletion },
    });

    const finalUser = await db.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        teacherProfile: {
          include: { documents: true },
        },
        parentProfile: {
          include: { children: true },
        },
        instituteProfile: true,
      },
    });

    const { password: _, ...userWithoutPassword } = finalUser!;

    return NextResponse.json({
      message: 'Profile updated successfully',
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Profile PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
