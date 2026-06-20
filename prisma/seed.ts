import { db } from '@/lib/db'

async function main() {
  console.log('🌱 Seeding database...')

  // Create Student
  const student = await db.user.upsert({
    where: { email: 'student@teachus.com' },
    update: {},
    create: {
      email: 'student@teachus.com',
      name: 'Aarav Sharma',
      password: 'password123',
      role: 'student',
      phone: '+919876543210',
      isActive: true,
      avatar: 'AS',
      studentProfile: {
        create: {
          grade: '12th',
          schoolName: 'Delhi Public School',
        },
      },
    },
  })
  console.log('✅ Student:', student.name)

  // Create Teacher
  const teacher = await db.user.upsert({
    where: { email: 'teacher@teachus.com' },
    update: {},
    create: {
      email: 'teacher@teachus.com',
      name: 'Dr. Vikram Singh',
      password: 'password123',
      role: 'teacher',
      phone: '+919876543211',
      isActive: true,
      avatar: 'VS',
      teacherProfile: {
        create: {
          qualification: 'PhD Mathematics',
          specialization: 'Algebra & Calculus',
          experience: '15 years',
          bio: 'Experienced mathematics professor with 15 years of teaching',
          rating: 4.8,
          totalStudents: 1200,
          isApproved: true,
          verificationStatus: 'verified',
        },
      },
    },
  })
  console.log('✅ Teacher:', teacher.name)

  // Create Parent
  const parent = await db.user.upsert({
    where: { email: 'parent@teachus.com' },
    update: {},
    create: {
      email: 'parent@teachus.com',
      name: 'Sunita Sharma',
      password: 'password123',
      role: 'parent',
      phone: '+919876543212',
      isActive: true,
      avatar: 'SS',
      parentProfile: {
        create: {
          occupation: 'Software Engineer',
          city: 'Mumbai',
        },
      },
    },
  })
  console.log('✅ Parent:', parent.name)

  // Create Institute
  const institute = await db.user.upsert({
    where: { email: 'institute@teachus.com' },
    update: {},
    create: {
      email: 'institute@teachus.com',
      name: 'Delhi Academy of Science',
      password: 'password123',
      role: 'institute',
      phone: '+919876543213',
      isActive: true,
      avatar: 'DA',
      instituteProfile: {
        create: {
          name: 'Delhi Academy of Science',
          description: 'Leading institution for science education',
          city: 'New Delhi',
          country: 'IN',
          isVerified: true,
          isApproved: true,
          verificationStatus: 'verified',
        },
      },
    },
  })
  console.log('✅ Institute:', institute.name)

  // Create Admin
  const admin = await db.user.upsert({
    where: { email: 'admin@teachus.com' },
    update: {},
    create: {
      email: 'admin@teachus.com',
      name: 'Admin User',
      password: 'password123',
      role: 'admin',
      isActive: true,
      avatar: 'AU',
    },
  })
  console.log('✅ Admin:', admin.name)

  console.log('\n🎉 Seeding complete!')
  console.log('Demo accounts:')
  console.log('  student@teachus.com  / password123')
  console.log('  teacher@teachus.com  / password123')
  console.log('  parent@teachus.com   / password123')
  console.log('  institute@teachus.com / password123')
  console.log('  admin@teachus.com    / password123')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
