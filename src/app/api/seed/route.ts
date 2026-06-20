import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/seed - Seed the database with demo data
export async function POST() {
  try {
    // Clean existing data in dependency order
    await db.certificate.deleteMany();
    await db.teacherDocument.deleteMany();
    await db.subscriptionPlan.deleteMany();
    await db.notification.deleteMany();
    await db.message.deleteMany();
    await db.payout.deleteMany();
    await db.payment.deleteMany();
    await db.fee.deleteMany();
    await db.attendance.deleteMany();
    await db.assignmentSubmission.deleteMany();
    await db.assignment.deleteMany();
    await db.quizAttempt.deleteMany();
    await db.enrollment.deleteMany();
    await db.courseReview.deleteMany();
    await db.lesson.deleteMany();
    await db.chapter.deleteMany();
    await db.subject.deleteMany();
    await db.course.deleteMany();
    await db.instituteStudent.deleteMany();
    await db.instituteTeacher.deleteMany();
    await db.batch.deleteMany();
    await db.institute.deleteMany();
    await db.studentProfile.deleteMany();
    await db.teacherProfile.deleteMany();
    await db.parentProfile.deleteMany();
    await db.deviceToken.deleteMany();
    await db.auditLog.deleteMany();
    await db.integrationSetting.deleteMany();
    await db.user.deleteMany();

    // ==========================================
    // SUBSCRIPTION PLANS
    // ==========================================
    await db.subscriptionPlan.createMany({
      data: [
        { name: 'free', displayName: 'Free', price: 0, currency: 'USD', maxStudents: 50, maxTeachers: 5, maxCourses: 10, features: JSON.stringify(['Basic course management', 'Up to 50 students', 'Up to 5 teachers', 'Email support']), isActive: true },
        { name: 'starter', displayName: 'Starter', price: 29, currency: 'USD', maxStudents: 200, maxTeachers: 20, maxCourses: 50, features: JSON.stringify(['Advanced course management', 'Up to 200 students', 'Up to 20 teachers', '50 courses', 'Priority email support', 'Custom branding']), isActive: true },
        { name: 'professional', displayName: 'Professional', price: 99, currency: 'USD', maxStudents: 1000, maxTeachers: 50, maxCourses: 999999, features: JSON.stringify(['Full course management', 'Up to 1000 students', 'Up to 50 teachers', 'Unlimited courses', 'Priority support', 'Custom branding', 'Analytics dashboard', 'API access']), isActive: true },
        { name: 'enterprise', displayName: 'Enterprise', price: 299, currency: 'USD', maxStudents: 999999, maxTeachers: 999999, maxCourses: 999999, features: JSON.stringify(['Unlimited everything', 'Dedicated account manager', 'Custom integrations', 'SLA guarantee', 'White-label solution', 'Advanced analytics', 'API access', 'Multi-location support']), isActive: true },
      ],
    });

    // ==========================================
    // USERS
    // ==========================================
    const [admin, student1, student2, student3, student4, teacher1, teacher2, teacher3, parent1, parent2, instituteUser] = await Promise.all([
      db.user.create({ data: { name: 'Admin User', firstName: 'Admin', lastName: 'User', email: 'admin@teachus.com', phone: '+919876543210', password: 'admin123', role: 'admin', isActive: true, isVerified: true, country: 'IN', currency: 'INR', gender: 'male', languagePreference: 'en', onboardingCompleted: true, profileCompletion: 100 } }),
      db.user.create({ data: { name: 'Aarav Sharma', firstName: 'Aarav', lastName: 'Sharma', email: 'student@teachus.com', phone: '+919876543211', password: 'student123', role: 'student', isActive: true, isVerified: true, country: 'IN', currency: 'INR', gender: 'male', languagePreference: 'en', educationLevel: 'high_school', interests: 'mathematics,science,programming', onboardingCompleted: true, profileCompletion: 85 } }),
      db.user.create({ data: { name: 'Priya Patel', firstName: 'Priya', lastName: 'Patel', email: 'priya@example.com', phone: '+919876543212', password: 'student123', role: 'student', isActive: true, isVerified: true, country: 'IN', currency: 'INR', gender: 'female', languagePreference: 'en', educationLevel: 'undergraduate', interests: 'data science,python,machine learning', onboardingCompleted: true, profileCompletion: 90 } }),
      db.user.create({ data: { name: 'Rahul Kumar', firstName: 'Rahul', lastName: 'Kumar', email: 'rahul@example.com', phone: '+919876543213', password: 'student123', role: 'student', isActive: true, isVerified: true, country: 'IN', currency: 'INR', gender: 'male', languagePreference: 'hi', educationLevel: 'high_school', interests: 'mathematics,english,competitive exams', onboardingCompleted: true, profileCompletion: 75 } }),
      db.user.create({ data: { name: 'Sneha Reddy', firstName: 'Sneha', lastName: 'Reddy', email: 'sneha@example.com', phone: '+919876543214', password: 'student123', role: 'student', isActive: true, isVerified: true, country: 'IN', currency: 'INR', gender: 'female', languagePreference: 'en', educationLevel: 'high_school', interests: 'coding,scratch,python', onboardingCompleted: true, profileCompletion: 80 } }),
      db.user.create({ data: { name: 'Dr. Vikram Singh', firstName: 'Vikram', lastName: 'Singh', email: 'teacher@teachus.com', phone: '+919876543220', password: 'teacher123', role: 'teacher', isActive: true, isVerified: true, country: 'IN', currency: 'INR', gender: 'male', languagePreference: 'en', educationLevel: 'doctoral', interests: 'mathematics,calculus,statistics', onboardingCompleted: true, profileCompletion: 95 } }),
      db.user.create({ data: { name: 'Prof. Meera Nair', firstName: 'Meera', lastName: 'Nair', email: 'meera@example.com', phone: '+919876543221', password: 'teacher123', role: 'teacher', isActive: true, isVerified: true, country: 'IN', currency: 'INR', gender: 'female', languagePreference: 'en', educationLevel: 'postgraduate', interests: 'python,data science,machine learning', onboardingCompleted: true, profileCompletion: 90 } }),
      db.user.create({ data: { name: 'Anil Deshmukh', firstName: 'Anil', lastName: 'Deshmukh', email: 'anil@example.com', phone: '+919876543222', password: 'teacher123', role: 'teacher', isActive: true, isVerified: true, country: 'IN', currency: 'INR', gender: 'male', languagePreference: 'en', educationLevel: 'postgraduate', interests: 'english,grammar,creative writing', onboardingCompleted: true, profileCompletion: 70 } }),
      db.user.create({ data: { name: 'Suresh Sharma', firstName: 'Suresh', lastName: 'Sharma', email: 'parent@teachus.com', phone: '+919876543230', password: 'parent123', role: 'parent', isActive: true, isVerified: true, country: 'IN', currency: 'INR', gender: 'male', languagePreference: 'en', onboardingCompleted: true, profileCompletion: 85 } }),
      db.user.create({ data: { name: 'Lakshmi Patel', firstName: 'Lakshmi', lastName: 'Patel', email: 'lakshmi@example.com', phone: '+919876543231', password: 'parent123', role: 'parent', isActive: true, isVerified: true, country: 'IN', currency: 'INR', gender: 'female', languagePreference: 'en', onboardingCompleted: true, profileCompletion: 80 } }),
      db.user.create({ data: { name: 'Bright Future Academy', firstName: 'Bright Future', lastName: 'Academy', email: 'institute@teachus.com', phone: '+919876543240', password: 'institute123', role: 'institute', isActive: true, isVerified: true, country: 'IN', currency: 'INR', languagePreference: 'en', onboardingCompleted: true, profileCompletion: 90 } }),
    ]);

    // ==========================================
    // PROFILES (parallel)
    // ==========================================
    const [sp1, sp2, sp3, sp4, tp1, tp2, tp3, pp1, pp2] = await Promise.all([
      db.studentProfile.create({ data: { userId: student1.id, grade: '10th', schoolName: 'Delhi Public School', dateOfBirth: new Date('2008-05-15'), gender: 'male', address: '123 Main Street', city: 'New Delhi', state: 'Delhi', pincode: '110001', inviteCode: 'AAR4V1' } }),
      db.studentProfile.create({ data: { userId: student2.id, grade: '12th', schoolName: 'Kendriya Vidyalaya', dateOfBirth: new Date('2006-08-22'), gender: 'female', address: '456 Park Avenue', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', inviteCode: 'PRI7Y2' } }),
      db.studentProfile.create({ data: { userId: student3.id, grade: '11th', schoolName: 'St. Marys School', dateOfBirth: new Date('2007-03-10'), gender: 'male', address: '789 Lake Road', city: 'Bangalore', state: 'Karnataka', pincode: '560001', inviteCode: 'RAH3L3' } }),
      db.studentProfile.create({ data: { userId: student4.id, grade: '9th', schoolName: 'Hyderabad Public School', dateOfBirth: new Date('2009-11-30'), gender: 'female', address: '321 Hill View', city: 'Hyderabad', state: 'Telangana', pincode: '500001', inviteCode: 'SNE5H4' } }),
      db.teacherProfile.create({ data: { userId: teacher1.id, qualification: 'Ph.D. in Mathematics', experience: '15 years', specialization: 'Mathematics, Calculus, Statistics', bio: 'Dr. Vikram Singh is a renowned mathematics educator with over 15 years of teaching experience at premier institutions.', languages: 'English,Hindi', certifications: 'Ph.D. Mathematics, B.Ed, CTET Qualified', aadhaarVerified: true, panVerified: true, bankVerified: true, verificationStatus: 'verified', rating: 4.8, totalStudents: 1250, totalCourses: 6, totalEarnings: 850000, isApproved: true, bankAccount: 'XXXX1234', bankIfsc: 'SBIN0001234', bankName: 'State Bank of India' } }),
      db.teacherProfile.create({ data: { userId: teacher2.id, qualification: 'M.Tech in Computer Science', experience: '10 years', specialization: 'Python, Data Science, Machine Learning', bio: 'Prof. Meera Nair is a tech educator and data science expert. She has trained over 5000 students in programming and data science.', languages: 'English,Hindi,Malayalam', certifications: 'M.Tech CS, AWS Certified, Google Data Analytics', aadhaarVerified: true, panVerified: true, bankVerified: false, verificationStatus: 'verified', rating: 4.9, totalStudents: 5000, totalCourses: 8, totalEarnings: 1200000, isApproved: true } }),
      db.teacherProfile.create({ data: { userId: teacher3.id, qualification: 'M.A. in English Literature', experience: '8 years', specialization: 'English Grammar, Creative Writing, IELTS Preparation', bio: 'Anil Deshmukh is a passionate English language teacher who helps students master grammar, vocabulary, and communication skills.', languages: 'English,Hindi,Marathi', certifications: 'M.A. English Literature, CELTA Certified', aadhaarVerified: true, panVerified: false, bankVerified: false, verificationStatus: 'pending', rating: 4.5, totalStudents: 800, totalCourses: 4, totalEarnings: 350000, isApproved: false } }),
      db.parentProfile.create({ data: { userId: parent1.id, occupation: 'Software Engineer', address: '123 Main Street', city: 'New Delhi', state: 'Delhi', pincode: '110001' } }),
      db.parentProfile.create({ data: { userId: parent2.id, occupation: 'Doctor', address: '456 Park Avenue', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' } }),
    ]);

    // Link parents to students
    await Promise.all([
      db.studentProfile.update({ where: { id: sp1.id }, data: { parentId: pp1.id } }),
      db.studentProfile.update({ where: { id: sp2.id }, data: { parentId: pp2.id } }),
    ]);

    // ==========================================
    // TEACHER DOCUMENTS (batch)
    // ==========================================
    await db.teacherDocument.createMany({
      data: [
        { teacherId: tp1.id, documentType: 'aadhaar', documentUrl: '/uploads/teacher1_aadhaar.pdf', status: 'verified', verifiedAt: new Date('2024-06-15') },
        { teacherId: tp1.id, documentType: 'pan', documentUrl: '/uploads/teacher1_pan.pdf', status: 'verified', verifiedAt: new Date('2024-06-15') },
        { teacherId: tp1.id, documentType: 'bank_proof', documentUrl: '/uploads/teacher1_bank.pdf', status: 'verified', verifiedAt: new Date('2024-06-16') },
        { teacherId: tp1.id, documentType: 'certificate', documentUrl: '/uploads/teacher1_phd.pdf', status: 'verified', verifiedAt: new Date('2024-06-14') },
        { teacherId: tp2.id, documentType: 'aadhaar', documentUrl: '/uploads/teacher2_aadhaar.pdf', status: 'verified', verifiedAt: new Date('2024-07-10') },
        { teacherId: tp2.id, documentType: 'pan', documentUrl: '/uploads/teacher2_pan.pdf', status: 'verified', verifiedAt: new Date('2024-07-10') },
        { teacherId: tp2.id, documentType: 'certificate', documentUrl: '/uploads/teacher2_mtech.pdf', status: 'verified', verifiedAt: new Date('2024-07-09') },
        { teacherId: tp3.id, documentType: 'aadhaar', documentUrl: '/uploads/teacher3_aadhaar.pdf', status: 'verified', verifiedAt: new Date('2024-08-20') },
        { teacherId: tp3.id, documentType: 'pan', documentUrl: '/uploads/teacher3_pan.pdf', status: 'pending' },
        { teacherId: tp3.id, documentType: 'certificate', documentUrl: '/uploads/teacher3_ma.pdf', status: 'pending' },
      ],
    });

    // ==========================================
    // INSTITUTE
    // ==========================================
    const institute = await db.institute.create({
      data: {
        userId: instituteUser.id, name: 'Bright Future Academy',
        description: 'A leading educational institute offering comprehensive coaching for competitive exams, board exams, and skill development programs.',
        address: '567 Education Hub, Sector 15', city: 'Noida', state: 'Uttar Pradesh', country: 'IN', pincode: '201301',
        phone: '+911234567890', email: 'info@brightfuture.edu', website: 'https://brightfuture.edu', contactPerson: 'Rajesh Kumar',
        subscriptionPlan: 'professional', subscriptionStatus: 'active', subscriptionStart: new Date('2024-01-01'), subscriptionEnd: new Date('2025-12-31'),
        isVerified: true, isApproved: true, verificationStatus: 'verified', maxStudents: 1000, maxTeachers: 50,
      },
    });

    await db.user.update({ where: { id: instituteUser.id }, data: { instituteId: institute.id } });

    // Institute teachers, students, batches (parallel)
    await Promise.all([
      db.instituteTeacher.createMany({ data: [
        { instituteId: institute.id, teacherId: tp1.id, role: 'head_of_dept' },
        { instituteId: institute.id, teacherId: tp2.id, role: 'teacher' },
      ]}),
      db.instituteStudent.createMany({ data: [
        { instituteId: institute.id, studentId: sp1.id },
        { instituteId: institute.id, studentId: sp2.id },
        { instituteId: institute.id, studentId: sp3.id },
      ]}),
      db.batch.createMany({ data: [
        { instituteId: institute.id, name: 'Morning Batch - Mathematics', startTime: new Date('2025-01-15T08:00:00'), endTime: new Date('2025-06-30T10:00:00'), maxStudents: 40 },
        { instituteId: institute.id, name: 'Evening Batch - Programming', startTime: new Date('2025-01-15T17:00:00'), endTime: new Date('2025-06-30T19:00:00'), maxStudents: 30 },
      ]}),
    ]);

    // ==========================================
    // COURSES
    // ==========================================
    const [course1, course2, course3, course4, course5, course6, course7] = await Promise.all([
      db.course.create({ data: { title: 'Complete Mathematics for Class 10 - CBSE', description: 'A comprehensive mathematics course covering all topics for Class 10 CBSE board exams.', thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800', category: 'Mathematics', level: 'intermediate', language: 'en', price: 2999, currency: 'INR', isFree: false, isPublished: true, isFeatured: true, teacherId: tp1.id, instituteId: institute.id, totalLessons: 24, totalDuration: 1440, totalEnrolled: 450, rating: 4.8, totalReviews: 120 } }),
      db.course.create({ data: { title: 'Python Programming Masterclass - Zero to Hero', description: 'Learn Python from scratch to advanced level. This comprehensive course covers Python basics, data structures, OOP, file handling, and real-world projects.', thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800', category: 'Programming', level: 'beginner', language: 'en', price: 1999, currency: 'INR', isFree: false, isPublished: true, isFeatured: true, teacherId: tp2.id, instituteId: institute.id, totalLessons: 30, totalDuration: 1800, totalEnrolled: 2300, rating: 4.9, totalReviews: 580 } }),
      db.course.create({ data: { title: 'Data Science with Python - Complete Bootcamp', description: 'Master data science with Python. Learn NumPy, Pandas, Matplotlib, Seaborn, Scikit-learn, and build real-world data science projects.', thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800', category: 'Data Science', level: 'intermediate', language: 'en', price: 3499, currency: 'INR', isFree: false, isPublished: true, isFeatured: true, teacherId: tp2.id, totalLessons: 28, totalDuration: 2100, totalEnrolled: 1800, rating: 4.7, totalReviews: 320 } }),
      db.course.create({ data: { title: 'Master English Grammar & Communication Skills', description: 'Improve your English grammar, vocabulary, and communication skills. Perfect for students preparing for competitive exams or anyone wanting to improve their English proficiency.', thumbnail: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800', category: 'Language', level: 'beginner', language: 'en', price: 999, currency: 'INR', isFree: false, isPublished: true, isFeatured: false, teacherId: tp3.id, totalLessons: 20, totalDuration: 900, totalEnrolled: 680, rating: 4.5, totalReviews: 95 } }),
      db.course.create({ data: { title: 'IIT-JEE Mathematics - Advanced Problem Solving', description: 'Comprehensive mathematics preparation for IIT-JEE Advanced and Main. Covers all topics with advanced problem-solving techniques and previous year questions.', thumbnail: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800', category: 'Mathematics', level: 'advanced', language: 'en', price: 5999, currency: 'INR', isFree: false, isPublished: true, isFeatured: true, teacherId: tp1.id, totalLessons: 35, totalDuration: 2800, totalEnrolled: 950, rating: 4.9, totalReviews: 210 } }),
      db.course.create({ data: { title: 'Free Introduction to Coding for Kids', description: 'A fun and interactive introduction to coding for children aged 8-14. Learn basic programming concepts through Scratch and simple Python projects.', thumbnail: 'https://images.unsplash.com/photo-1485546246426-74dc88dec4d9?w=800', category: 'Programming', level: 'beginner', language: 'en', price: 0, currency: 'INR', isFree: true, isPublished: true, isFeatured: false, teacherId: tp2.id, totalLessons: 12, totalDuration: 480, totalEnrolled: 4200, rating: 4.6, totalReviews: 890 } }),
      db.course.create({ data: { title: 'Statistics & Probability for Competitive Exams', description: 'Master statistics and probability concepts for competitive exams like CAT, GRE, GMAT, and banking exams.', thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800', category: 'Mathematics', level: 'intermediate', language: 'en', price: 1499, currency: 'INR', isFree: false, isPublished: true, isFeatured: false, teacherId: tp1.id, totalLessons: 18, totalDuration: 1080, totalEnrolled: 620, rating: 4.6, totalReviews: 85 } }),
    ]);

    // ==========================================
    // SUBJECTS, CHAPTERS, LESSONS (sequential per course due to foreign keys)
    // ==========================================

    // Course 1: Math - Subjects
    const [ms1, ms2, ms3, ms4] = await Promise.all([
      db.subject.create({ data: { courseId: course1.id, name: 'Algebra', description: 'Polynomials, Linear Equations, Quadratic Equations', order: 1 } }),
      db.subject.create({ data: { courseId: course1.id, name: 'Geometry', description: 'Triangles, Circles, Constructions', order: 2 } }),
      db.subject.create({ data: { courseId: course1.id, name: 'Trigonometry', description: 'Trigonometric Ratios, Identities, Heights and Distances', order: 3 } }),
      db.subject.create({ data: { courseId: course1.id, name: 'Statistics & Probability', description: 'Mean, Median, Mode, Probability', order: 4 } }),
    ]);

    // Course 1: Chapters
    const [mc1_1, mc1_2, mc2_1, mc2_2, mc3_1, mc4_1] = await Promise.all([
      db.chapter.create({ data: { subjectId: ms1.id, name: 'Polynomials', order: 1 } }),
      db.chapter.create({ data: { subjectId: ms1.id, name: 'Linear Equations in Two Variables', order: 2 } }),
      db.chapter.create({ data: { subjectId: ms2.id, name: 'Triangles', order: 1 } }),
      db.chapter.create({ data: { subjectId: ms2.id, name: 'Circles', order: 2 } }),
      db.chapter.create({ data: { subjectId: ms3.id, name: 'Introduction to Trigonometry', order: 1 } }),
      db.chapter.create({ data: { subjectId: ms4.id, name: 'Statistics', order: 1 } }),
    ]);

    // Course 1: Lessons (batch)
    await db.lesson.createMany({ data: [
      { chapterId: mc1_1.id, title: 'Introduction to Polynomials', type: 'video', duration: 45, order: 1, isFree: true, isPublished: true, description: 'Understanding the basics of polynomials, degree, and types' },
      { chapterId: mc1_1.id, title: 'Zeros of Polynomials', type: 'video', duration: 50, order: 2, isFree: true, isPublished: true, description: 'Finding zeros and relationship between zeros and coefficients' },
      { chapterId: mc1_1.id, title: 'Division Algorithm', type: 'video', duration: 40, order: 3, isFree: false, isPublished: true, description: 'Polynomial division and the division algorithm' },
      { chapterId: mc1_1.id, title: 'Polynomials Practice Problems', type: 'pdf', duration: 30, order: 4, isFree: false, isPublished: true, description: '50 practice problems on polynomials with solutions' },
      { chapterId: mc1_2.id, title: 'Pair of Linear Equations', type: 'video', duration: 55, order: 1, isFree: false, isPublished: true, description: 'Graphical and algebraic methods of solving linear equations' },
      { chapterId: mc1_2.id, title: 'Substitution and Elimination Methods', type: 'video', duration: 45, order: 2, isFree: false, isPublished: true, description: 'Step-by-step approach to solving using different methods' },
      { chapterId: mc1_2.id, title: 'Word Problems on Linear Equations', type: 'video', duration: 50, order: 3, isFree: false, isPublished: true, description: 'Real-world application problems and solutions' },
      { chapterId: mc2_1.id, title: 'Similarity of Triangles', type: 'video', duration: 60, order: 1, isFree: false, isPublished: true, description: 'AA, SAS, SSS criteria for similarity' },
      { chapterId: mc2_1.id, title: 'Pythagoras Theorem', type: 'video', duration: 45, order: 2, isFree: false, isPublished: true, description: 'Proof and applications of Pythagoras theorem' },
      { chapterId: mc2_1.id, title: 'Area of Triangles', type: 'video', duration: 40, order: 3, isFree: false, isPublished: true, description: "Heron's formula and other methods to find area" },
      { chapterId: mc2_2.id, title: 'Tangent to a Circle', type: 'video', duration: 50, order: 1, isFree: false, isPublished: true, description: 'Properties of tangents and their constructions' },
      { chapterId: mc2_2.id, title: 'Number of Tangents from a Point', type: 'video', duration: 35, order: 2, isFree: false, isPublished: true, description: 'Understanding tangent properties from external points' },
      { chapterId: mc3_1.id, title: 'Trigonometric Ratios', type: 'video', duration: 55, order: 1, isFree: false, isPublished: true, description: 'Sin, Cos, Tan and their relationships' },
      { chapterId: mc3_1.id, title: 'Trigonometric Identities', type: 'video', duration: 50, order: 2, isFree: false, isPublished: true, description: 'Proving and using trigonometric identities' },
      { chapterId: mc3_1.id, title: 'Heights and Distances', type: 'video', duration: 60, order: 3, isFree: false, isPublished: true, description: 'Real-world applications of trigonometry' },
      { chapterId: mc4_1.id, title: 'Mean of Grouped Data', type: 'video', duration: 45, order: 1, isFree: false, isPublished: true, description: 'Direct, assumed mean, and step deviation methods' },
      { chapterId: mc4_1.id, title: 'Cumulative Frequency & Ogive', type: 'video', duration: 40, order: 2, isFree: false, isPublished: true, description: 'Less than and more than ogive curves' },
    ] });

    // Course 2: Python - Subjects
    const [ps1, ps2, ps3] = await Promise.all([
      db.subject.create({ data: { courseId: course2.id, name: 'Python Basics', description: 'Variables, Data Types, Operators, Control Flow', order: 1 } }),
      db.subject.create({ data: { courseId: course2.id, name: 'Data Structures', description: 'Lists, Tuples, Dictionaries, Sets', order: 2 } }),
      db.subject.create({ data: { courseId: course2.id, name: 'Object-Oriented Programming', description: 'Classes, Objects, Inheritance, Polymorphism', order: 3 } }),
    ]);
    const [pc1_1, pc1_2, pc2_1, pc2_2, pc3_1] = await Promise.all([
      db.chapter.create({ data: { subjectId: ps1.id, name: 'Getting Started with Python', order: 1 } }),
      db.chapter.create({ data: { subjectId: ps1.id, name: 'Control Flow', order: 2 } }),
      db.chapter.create({ data: { subjectId: ps2.id, name: 'Lists and Tuples', order: 1 } }),
      db.chapter.create({ data: { subjectId: ps2.id, name: 'Dictionaries and Sets', order: 2 } }),
      db.chapter.create({ data: { subjectId: ps3.id, name: 'Classes and Objects', order: 1 } }),
    ]);
    await db.lesson.createMany({ data: [
      { chapterId: pc1_1.id, title: 'Installing Python & Setting Up IDE', type: 'video', duration: 30, order: 1, isFree: true, isPublished: true, description: 'Step-by-step guide to install Python and set up VS Code' },
      { chapterId: pc1_1.id, title: 'Your First Python Program', type: 'video', duration: 25, order: 2, isFree: true, isPublished: true, description: 'Hello World and understanding Python syntax' },
      { chapterId: pc1_1.id, title: 'Variables and Data Types', type: 'video', duration: 45, order: 3, isFree: true, isPublished: true, description: 'int, float, string, bool, and type conversion' },
      { chapterId: pc1_2.id, title: 'If-Else Statements', type: 'video', duration: 35, order: 1, isFree: false, isPublished: true, description: 'Conditional logic and decision making in Python' },
      { chapterId: pc1_2.id, title: 'Loops - For and While', type: 'video', duration: 50, order: 2, isFree: false, isPublished: true, description: 'Iteration patterns and loop control statements' },
      { chapterId: pc1_2.id, title: 'List Comprehensions', type: 'video', duration: 40, order: 3, isFree: false, isPublished: true, description: 'Elegant ways to create and transform lists' },
      { chapterId: pc2_1.id, title: 'Working with Lists', type: 'video', duration: 55, order: 1, isFree: false, isPublished: true, description: 'Creating, indexing, slicing, and list methods' },
      { chapterId: pc2_1.id, title: 'Tuples and Their Use Cases', type: 'video', duration: 35, order: 2, isFree: false, isPublished: true, description: 'Immutable sequences and when to use tuples' },
      { chapterId: pc2_2.id, title: 'Dictionary Operations', type: 'video', duration: 50, order: 1, isFree: false, isPublished: true, description: 'Key-value pairs, methods, and iteration' },
      { chapterId: pc2_2.id, title: 'Sets and Set Operations', type: 'video', duration: 35, order: 2, isFree: false, isPublished: true, description: 'Union, intersection, difference, and symmetric difference' },
      { chapterId: pc3_1.id, title: 'Introduction to OOP', type: 'video', duration: 45, order: 1, isFree: false, isPublished: true, description: 'Understanding the OOP paradigm and its benefits' },
      { chapterId: pc3_1.id, title: 'Creating Classes and Objects', type: 'video', duration: 55, order: 2, isFree: false, isPublished: true, description: 'Defining classes, constructors, and instance methods' },
      { chapterId: pc3_1.id, title: 'Inheritance and Polymorphism', type: 'video', duration: 60, order: 3, isFree: false, isPublished: true, description: 'Code reuse through inheritance and method overriding' },
    ] });

    // Course 3: Data Science
    const [ds1, ds2] = await Promise.all([
      db.subject.create({ data: { courseId: course3.id, name: 'Data Analysis Foundations', description: 'NumPy, Pandas', order: 1 } }),
      db.subject.create({ data: { courseId: course3.id, name: 'Data Visualization', description: 'Matplotlib, Seaborn', order: 2 } }),
    ]);
    const [dc1, dc2, dc3] = await Promise.all([
      db.chapter.create({ data: { subjectId: ds1.id, name: 'NumPy Fundamentals', order: 1 } }),
      db.chapter.create({ data: { subjectId: ds1.id, name: 'Pandas for Data Analysis', order: 2 } }),
      db.chapter.create({ data: { subjectId: ds2.id, name: 'Matplotlib Basics', order: 1 } }),
    ]);
    await db.lesson.createMany({ data: [
      { chapterId: dc1.id, title: 'Introduction to NumPy Arrays', type: 'video', duration: 45, order: 1, isFree: true, isPublished: true, description: 'Creating and manipulating NumPy arrays' },
      { chapterId: dc1.id, title: 'Array Operations and Broadcasting', type: 'video', duration: 50, order: 2, isFree: false, isPublished: true, description: 'Element-wise operations and broadcasting rules' },
      { chapterId: dc2.id, title: 'DataFrames and Series', type: 'video', duration: 55, order: 1, isFree: false, isPublished: true, description: 'Creating and working with Pandas DataFrames' },
      { chapterId: dc2.id, title: 'Data Cleaning and Preprocessing', type: 'video', duration: 60, order: 2, isFree: false, isPublished: true, description: 'Handling missing data, duplicates, and data type conversions' },
      { chapterId: dc3.id, title: 'Creating Basic Plots', type: 'video', duration: 40, order: 1, isFree: false, isPublished: true, description: 'Line, bar, scatter, and histogram plots' },
      { chapterId: dc3.id, title: 'Customizing Plots', type: 'video', duration: 45, order: 2, isFree: false, isPublished: true, description: 'Colors, labels, legends, and annotations' },
    ] });

    // Course 4: English
    const [es1, es2] = await Promise.all([
      db.subject.create({ data: { courseId: course4.id, name: 'Grammar Essentials', description: 'Tenses, Parts of Speech, Sentence Structure', order: 1 } }),
      db.subject.create({ data: { courseId: course4.id, name: 'Communication Skills', description: 'Speaking, Writing, Presentation', order: 2 } }),
    ]);
    const [ec1, ec2, ec3] = await Promise.all([
      db.chapter.create({ data: { subjectId: es1.id, name: 'Tenses', order: 1 } }),
      db.chapter.create({ data: { subjectId: es1.id, name: 'Parts of Speech', order: 2 } }),
      db.chapter.create({ data: { subjectId: es2.id, name: 'Effective Speaking', order: 1 } }),
    ]);
    await db.lesson.createMany({ data: [
      { chapterId: ec1.id, title: 'Present Tenses - Simple, Continuous, Perfect', type: 'video', duration: 50, order: 1, isFree: true, isPublished: true, description: 'Master all present tenses with examples' },
      { chapterId: ec1.id, title: 'Past Tenses - Simple, Continuous, Perfect', type: 'video', duration: 50, order: 2, isFree: false, isPublished: true, description: 'Understanding and using past tenses correctly' },
      { chapterId: ec1.id, title: 'Future Tenses', type: 'video', duration: 45, order: 3, isFree: false, isPublished: true, description: 'Expressing future actions and predictions' },
      { chapterId: ec2.id, title: 'Nouns, Pronouns, and Adjectives', type: 'video', duration: 45, order: 1, isFree: false, isPublished: true, description: 'Understanding word types and their functions' },
      { chapterId: ec2.id, title: 'Verbs and Adverbs', type: 'video', duration: 40, order: 2, isFree: false, isPublished: true, description: 'Action words and modifiers' },
      { chapterId: ec3.id, title: 'Public Speaking Techniques', type: 'video', duration: 55, order: 1, isFree: false, isPublished: true, description: 'Overcoming fear and delivering confident speeches' },
      { chapterId: ec3.id, title: 'Group Discussion Skills', type: 'video', duration: 45, order: 2, isFree: false, isPublished: true, description: 'Strategies for effective group discussions' },
    ] });

    // Course 5: IIT-JEE
    const [js1, js2] = await Promise.all([
      db.subject.create({ data: { courseId: course5.id, name: 'Calculus', description: 'Limits, Derivatives, Integrals', order: 1 } }),
      db.subject.create({ data: { courseId: course5.id, name: 'Coordinate Geometry', description: 'Straight Lines, Circles, Parabola', order: 2 } }),
    ]);
    const [jc1, jc2] = await Promise.all([
      db.chapter.create({ data: { subjectId: js1.id, name: 'Limits and Continuity', order: 1 } }),
      db.chapter.create({ data: { subjectId: js2.id, name: 'Straight Lines', order: 1 } }),
    ]);
    await db.lesson.createMany({ data: [
      { chapterId: jc1.id, title: 'Concept of Limits', type: 'video', duration: 60, order: 1, isFree: true, isPublished: true, description: 'Intuitive and formal definition of limits' },
      { chapterId: jc1.id, title: "L'Hopital's Rule and Indeterminate Forms", type: 'video', duration: 55, order: 2, isFree: false, isPublished: true, description: "Solving limits using L'Hopital's rule" },
      { chapterId: jc1.id, title: 'Continuity and Differentiability', type: 'video', duration: 50, order: 3, isFree: false, isPublished: true, description: 'Understanding continuity and its relationship with differentiability' },
      { chapterId: jc2.id, title: 'Equation of a Line', type: 'video', duration: 50, order: 1, isFree: false, isPublished: true, description: 'Various forms of line equations and their transformations' },
      { chapterId: jc2.id, title: 'Distance and Section Formula', type: 'video', duration: 45, order: 2, isFree: false, isPublished: true, description: 'Distance between points and section formula applications' },
    ] });

    // Course 6: Free Coding for Kids
    const [fs1, fs2] = await Promise.all([
      db.subject.create({ data: { courseId: course6.id, name: 'Scratch Programming', description: 'Visual programming with Scratch', order: 1 } }),
      db.subject.create({ data: { courseId: course6.id, name: 'Simple Python Projects', description: 'Fun Python projects for beginners', order: 2 } }),
    ]);
    const [fc1, fc2] = await Promise.all([
      db.chapter.create({ data: { subjectId: fs1.id, name: 'Getting Started with Scratch', order: 1 } }),
      db.chapter.create({ data: { subjectId: fs2.id, name: 'Python Basics for Kids', order: 1 } }),
    ]);
    await db.lesson.createMany({ data: [
      { chapterId: fc1.id, title: 'What is Coding?', type: 'video', duration: 15, order: 1, isFree: true, isPublished: true, description: 'Introduction to the world of coding' },
      { chapterId: fc1.id, title: 'Your First Scratch Project', type: 'video', duration: 25, order: 2, isFree: true, isPublished: true, description: 'Create an animated story in Scratch' },
      { chapterId: fc1.id, title: 'Loops and Conditions in Scratch', type: 'video', duration: 30, order: 3, isFree: true, isPublished: true, description: 'Making your sprites repeat actions and make decisions' },
      { chapterId: fc2.id, title: 'Print and Variables', type: 'video', duration: 20, order: 1, isFree: true, isPublished: true, description: 'Making the computer talk and remember things' },
      { chapterId: fc2.id, title: 'Build a Calculator', type: 'video', duration: 30, order: 2, isFree: true, isPublished: true, description: 'Create a simple calculator program' },
      { chapterId: fc2.id, title: 'Create a Number Guessing Game', type: 'video', duration: 35, order: 3, isFree: true, isPublished: true, description: 'Build an interactive game using Python' },
    ] });

    // Course 7: Statistics for Competitive Exams
    const [ss1, ss2] = await Promise.all([
      db.subject.create({ data: { courseId: course7.id, name: 'Descriptive Statistics', description: 'Mean, Median, Mode, Standard Deviation', order: 1 } }),
      db.subject.create({ data: { courseId: course7.id, name: 'Probability', description: 'Classical, Conditional, Bayes Theorem', order: 2 } }),
    ]);
    const [sc1, sc2] = await Promise.all([
      db.chapter.create({ data: { subjectId: ss1.id, name: 'Measures of Central Tendency', order: 1 } }),
      db.chapter.create({ data: { subjectId: ss2.id, name: 'Probability Fundamentals', order: 1 } }),
    ]);
    await db.lesson.createMany({ data: [
      { chapterId: sc1.id, title: 'Mean, Median, Mode - Concepts', type: 'video', duration: 45, order: 1, isFree: true, isPublished: true, description: 'Understanding and calculating central tendency measures' },
      { chapterId: sc1.id, title: 'Shortcut Techniques for Competitive Exams', type: 'video', duration: 50, order: 2, isFree: false, isPublished: true, description: 'Quick methods to solve statistics problems' },
      { chapterId: sc2.id, title: 'Classical Probability', type: 'video', duration: 40, order: 1, isFree: false, isPublished: true, description: 'Basic probability concepts and formulas' },
      { chapterId: sc2.id, title: 'Conditional Probability & Bayes Theorem', type: 'video', duration: 55, order: 2, isFree: false, isPublished: true, description: 'Advanced probability concepts for competitive exams' },
    ] });

    // ==========================================
    // ENROLLMENTS (create completed ones first for certificate linking)
    // ==========================================
    const [enrollment3, enrollment4] = await Promise.all([
      db.enrollment.create({ data: { studentId: student3.id, courseId: course1.id, progress: 100, status: 'completed', completedAt: new Date('2025-01-15') } }),
      db.enrollment.create({ data: { studentId: student4.id, courseId: course6.id, progress: 100, status: 'completed', completedAt: new Date('2025-02-10') } }),
    ]);
    // Active enrollments in parallel
    await Promise.all([
      db.enrollment.create({ data: { studentId: student1.id, courseId: course1.id, progress: 65, status: 'active' } }),
      db.enrollment.create({ data: { studentId: student1.id, courseId: course2.id, progress: 30, status: 'active' } }),
      db.enrollment.create({ data: { studentId: student1.id, courseId: course5.id, progress: 15, status: 'active' } }),
      db.enrollment.create({ data: { studentId: student2.id, courseId: course2.id, progress: 85, status: 'active' } }),
      db.enrollment.create({ data: { studentId: student2.id, courseId: course3.id, progress: 45, status: 'active' } }),
      db.enrollment.create({ data: { studentId: student2.id, courseId: course7.id, progress: 40, status: 'active' } }),
      db.enrollment.create({ data: { studentId: student3.id, courseId: course4.id, progress: 55, status: 'active' } }),
      db.enrollment.create({ data: { studentId: student4.id, courseId: course4.id, progress: 20, status: 'active' } }),
    ]);

    // ==========================================
    // CERTIFICATES
    // ==========================================
    await db.certificate.createMany({ data: [
      { studentId: student3.id, courseId: course1.id, enrollmentId: enrollment3.id, certificateNumber: 'TUC-2025-00001', issuedAt: new Date('2025-01-20'), certificateUrl: '/certificates/TUC-2025-00001.pdf' },
      { studentId: student4.id, courseId: course6.id, enrollmentId: enrollment4.id, certificateNumber: 'TUC-2025-00002', issuedAt: new Date('2025-02-15'), certificateUrl: '/certificates/TUC-2025-00002.pdf' },
    ] });

    // ==========================================
    // ASSIGNMENTS & SUBMISSIONS
    // ==========================================
    const [a1, a2, a3, a4, a5, a6] = await Promise.all([
      db.assignment.create({ data: { courseId: course1.id, title: 'Polynomials Practice Set', description: 'Solve 20 problems on polynomials including finding zeros, division algorithm, and word problems.', dueDate: new Date('2025-03-15'), type: 'assignment', maxMarks: 100 } }),
      db.assignment.create({ data: { courseId: course1.id, title: 'Mid-Term Mathematics Exam', description: 'Comprehensive mid-term examination covering Algebra, Geometry, and Trigonometry.', dueDate: new Date('2025-04-01'), type: 'exam', maxMarks: 200 } }),
      db.assignment.create({ data: { courseId: course2.id, title: 'Python Basics Quiz', description: 'Test your understanding of Python variables, data types, and control flow.', dueDate: new Date('2025-03-20'), type: 'quiz', maxMarks: 50 } }),
      db.assignment.create({ data: { courseId: course2.id, title: 'Build a Student Management System', description: 'Create a Python program using OOP concepts to manage student records with CRUD operations.', dueDate: new Date('2025-04-10'), type: 'assignment', maxMarks: 150 } }),
      db.assignment.create({ data: { courseId: course3.id, title: 'Data Analysis Project', description: 'Analyze a real-world dataset using NumPy and Pandas. Create visualizations and write insights.', dueDate: new Date('2025-04-15'), type: 'assignment', maxMarks: 200 } }),
      db.assignment.create({ data: { courseId: course4.id, title: 'Grammar Assessment', description: 'Test covering all tenses, parts of speech, and sentence correction exercises.', dueDate: new Date('2025-03-25'), type: 'quiz', maxMarks: 100 } }),
    ]);

    await db.assignmentSubmission.createMany({ data: [
      { assignmentId: a1.id, studentId: student1.id, content: 'Completed all polynomial problems. Please review.', marks: 85, feedback: 'Great work! Review question 15 for the correct approach.', status: 'graded', gradedAt: new Date('2025-03-10') },
      { assignmentId: a3.id, studentId: student2.id, content: 'Quiz completed', marks: 42, feedback: 'Good understanding of basics. Review list comprehensions.', status: 'graded', gradedAt: new Date('2025-03-18') },
      { assignmentId: a1.id, studentId: student3.id, content: 'Submitted solutions for polynomial practice set.', status: 'submitted' },
    ] });

    // ==========================================
    // ATTENDANCE
    // ==========================================
    const today = new Date();
    const dates = Array.from({ length: 6 }, (_, i) => new Date(today.getTime() - (6 - i) * 86400000));
    const attendanceData: { studentId: string; courseId: string; date: Date; status: string; markedBy: string }[] = [];
    for (const date of dates) {
      attendanceData.push(
        { studentId: student1.id, courseId: course1.id, date, status: 'present', markedBy: teacher1.id },
        { studentId: student2.id, courseId: course2.id, date, status: 'present', markedBy: teacher2.id },
        { studentId: student3.id, courseId: course1.id, date, status: date.getDate() % 3 === 0 ? 'absent' : 'present', markedBy: teacher1.id },
        { studentId: student4.id, courseId: course4.id, date, status: date.getDate() % 5 === 0 ? 'late' : 'present', markedBy: teacher3.id },
      );
    }
    await db.attendance.createMany({ data: attendanceData });

    // ==========================================
    // MESSAGES (batch)
    // ==========================================
    await db.message.createMany({ data: [
      { senderId: student1.id, receiverId: teacher1.id, content: 'Hello Dr. Singh, I have a doubt about the polynomial division algorithm. Can you explain it again?', type: 'text' },
      { senderId: teacher1.id, receiverId: student1.id, content: 'Sure Aarav! The division algorithm states that for any polynomials p(x) and g(x), there exist polynomials q(x) and r(x) such that p(x) = g(x)·q(x) + r(x), where degree of r(x) < degree of g(x).', type: 'text' },
      { senderId: student1.id, receiverId: teacher1.id, content: "Thank you so much! That makes it clear now. I'll practice more problems.", type: 'text' },
      { senderId: student2.id, receiverId: teacher2.id, content: 'Hi Prof. Nair, when will the next Python project be assigned?', type: 'text' },
      { senderId: teacher2.id, receiverId: student2.id, content: 'The next project will be assigned next week. It will be on building a web scraper. Start reviewing the requests and BeautifulSoup libraries.', type: 'text' },
      { senderId: parent1.id, receiverId: teacher1.id, content: "Hello Dr. Singh, I wanted to discuss Aarav's progress in mathematics. When would be a good time to talk?", type: 'text' },
      { senderId: teacher1.id, receiverId: parent1.id, content: 'Hello Mr. Sharma! Aarav is doing very well. He scored 85% on the last assignment. We can discuss tomorrow at 4 PM if that works for you.', type: 'text' },
      { senderId: parent1.id, receiverId: teacher1.id, content: "That sounds great! I'll join at 4 PM tomorrow. Thank you for the update.", type: 'text' },
      { senderId: student3.id, receiverId: teacher3.id, content: 'Can you share more resources for improving English vocabulary?', type: 'text' },
      { senderId: teacher3.id, receiverId: student3.id, content: "I'll upload a vocabulary list and some reading comprehension exercises in the course resources section. Check tomorrow!", type: 'text' },
      { senderId: student4.id, receiverId: teacher2.id, content: 'I love the free coding course! Will there be an advanced version?', type: 'text' },
      { senderId: teacher2.id, receiverId: student4.id, content: "Thank you Sneha! Yes, we're planning an advanced Python course that will be released next month. Stay tuned!", type: 'text' },
    ] });

    // ==========================================
    // NOTIFICATIONS (batch)
    // ==========================================
    await db.notification.createMany({ data: [
      { userId: student1.id, title: 'New Assignment Posted', message: 'A new assignment "Polynomials Practice Set" has been posted in Complete Mathematics for Class 10.', type: 'info', category: 'assignment', link: '/courses/math-10', isRead: false },
      { userId: student1.id, title: 'Assignment Graded', message: 'Your submission for "Polynomials Practice Set" has been graded. You scored 85/100.', type: 'success', category: 'assignment', link: '/courses/math-10/assignments', isRead: true },
      { userId: student1.id, title: 'Course Update', message: 'New lesson "Heights and Distances" has been added to Complete Mathematics for Class 10.', type: 'info', category: 'class', isRead: false },
      { userId: student2.id, title: 'Enrollment Confirmed', message: 'Your enrollment in "Data Science with Python - Complete Bootcamp" has been confirmed.', type: 'success', category: 'class', isRead: true },
      { userId: student2.id, title: 'Payment Received', message: 'Your payment of ₹3,499 for "Data Science with Python" has been received.', type: 'success', category: 'payment', isRead: true },
      { userId: student2.id, title: 'Quiz Reminder', message: "Python Basics Quiz is due tomorrow. Don't forget to submit!", type: 'warning', category: 'exam', isRead: false },
      { userId: student3.id, title: 'Course Completed!', message: 'You have completed "Complete Mathematics for Class 10".', type: 'success', category: 'class', isRead: true },
      { userId: student3.id, title: 'New Message', message: 'Anil Deshmukh sent you a message about vocabulary resources.', type: 'info', category: 'message', isRead: false },
      { userId: student4.id, title: 'Welcome to TeachUs Connect!', message: 'Start exploring courses and find the perfect one for you.', type: 'info', category: 'general', isRead: false },
      { userId: teacher1.id, title: 'New Enrollment', message: 'A new student has enrolled in your "IIT-JEE Mathematics" course.', type: 'info', category: 'class', isRead: false },
      { userId: teacher1.id, title: 'Parent Message', message: "Suresh Sharma wants to discuss their child's progress.", type: 'info', category: 'message', isRead: false },
      { userId: teacher2.id, title: 'Payout Processed', message: 'Your payout of ₹50,000 has been processed and will be credited within 3-5 business days.', type: 'success', category: 'payment', isRead: true },
      { userId: parent1.id, title: 'Fee Reminder', message: 'The tuition fee for next quarter is due on March 31, 2025.', type: 'warning', category: 'payment', isRead: false },
      { userId: parent2.id, title: 'Progress Report Available', message: "Priya's monthly progress report is now available for viewing.", type: 'info', category: 'class', isRead: false },
      { userId: instituteUser.id, title: 'New Teacher Application', message: 'A new teacher has applied to join your institute. Review their profile.', type: 'info', category: 'general', isRead: false },
    ] });

    // ==========================================
    // FEES (batch)
    // ==========================================
    await db.fee.createMany({ data: [
      { instituteId: institute.id, studentId: student1.id, amount: 15000, currency: 'INR', type: 'tuition', status: 'paid', dueDate: new Date('2025-01-31'), paidDate: new Date('2025-01-28'), transactionId: 'TXN_FEE_001' },
      { instituteId: institute.id, studentId: student1.id, amount: 15000, currency: 'INR', type: 'tuition', status: 'pending', dueDate: new Date('2025-04-30') },
      { instituteId: institute.id, studentId: student2.id, amount: 15000, currency: 'INR', type: 'tuition', status: 'paid', dueDate: new Date('2025-01-31'), paidDate: new Date('2025-01-25'), transactionId: 'TXN_FEE_002' },
      { instituteId: institute.id, studentId: student2.id, amount: 5000, currency: 'INR', type: 'exam', status: 'pending', dueDate: new Date('2025-03-15') },
      { instituteId: institute.id, studentId: student3.id, amount: 15000, currency: 'INR', type: 'tuition', status: 'overdue', dueDate: new Date('2025-02-28') },
      { instituteId: institute.id, studentId: student3.id, amount: 2000, currency: 'INR', type: 'lab', status: 'pending', dueDate: new Date('2025-03-31') },
    ] });

    // ==========================================
    // PAYMENTS (batch)
    // ==========================================
    await db.payment.createMany({ data: [
      { studentId: student1.id, courseId: course1.id, amount: 2999, currency: 'INR', paymentMethod: 'stripe', transactionId: 'PAY_001', status: 'completed', commissionRate: 15, teacherAmount: 2549, platformFee: 450, metadata: JSON.stringify({ courseName: course1.title }) },
      { studentId: student1.id, courseId: course2.id, amount: 1999, currency: 'INR', paymentMethod: 'stripe', transactionId: 'PAY_002', status: 'completed', commissionRate: 15, teacherAmount: 1699, platformFee: 300, metadata: JSON.stringify({ courseName: course2.title }) },
      { studentId: student1.id, courseId: course5.id, amount: 5999, currency: 'INR', paymentMethod: 'stripe', transactionId: 'PAY_003', status: 'completed', commissionRate: 15, teacherAmount: 5099, platformFee: 900, metadata: JSON.stringify({ courseName: course5.title }) },
      { studentId: student2.id, courseId: course2.id, amount: 1999, currency: 'INR', paymentMethod: 'paypal', transactionId: 'PAY_004', status: 'completed', commissionRate: 15, teacherAmount: 1699, platformFee: 300, metadata: JSON.stringify({ courseName: course2.title }) },
      { studentId: student2.id, courseId: course3.id, amount: 3499, currency: 'INR', paymentMethod: 'stripe', transactionId: 'PAY_005', status: 'completed', commissionRate: 15, teacherAmount: 2974, platformFee: 525, metadata: JSON.stringify({ courseName: course3.title }) },
      { studentId: student2.id, courseId: course7.id, amount: 1499, currency: 'INR', paymentMethod: 'stripe', transactionId: 'PAY_006', status: 'completed', commissionRate: 15, teacherAmount: 1274, platformFee: 225, metadata: JSON.stringify({ courseName: course7.title }) },
      { studentId: student3.id, courseId: course1.id, amount: 2999, currency: 'INR', paymentMethod: 'stripe', transactionId: 'PAY_007', status: 'completed', commissionRate: 15, teacherAmount: 2549, platformFee: 450, metadata: JSON.stringify({ courseName: course1.title }) },
      { studentId: student3.id, courseId: course4.id, amount: 999, currency: 'INR', paymentMethod: 'paypal', transactionId: 'PAY_008', status: 'completed', commissionRate: 15, teacherAmount: 849, platformFee: 150, metadata: JSON.stringify({ courseName: course4.title }) },
      { studentId: student4.id, courseId: course4.id, amount: 999, currency: 'INR', paymentMethod: 'stripe', transactionId: 'PAY_009', status: 'pending', commissionRate: 15, teacherAmount: 0, platformFee: 0, metadata: JSON.stringify({ courseName: course4.title }) },
    ] });

    // ==========================================
    // PAYOUTS (batch)
    // ==========================================
    await db.payout.createMany({ data: [
      { teacherId: tp1.id, amount: 50000, currency: 'INR', status: 'completed', transactionId: 'PAYOUT_001' },
      { teacherId: tp1.id, amount: 35000, currency: 'INR', status: 'pending' },
      { teacherId: tp2.id, amount: 80000, currency: 'INR', status: 'completed', transactionId: 'PAYOUT_002' },
      { teacherId: tp2.id, amount: 50000, currency: 'INR', status: 'pending' },
      { teacherId: tp3.id, amount: 15000, currency: 'INR', status: 'completed', transactionId: 'PAYOUT_003' },
    ] });

    // ==========================================
    // INTEGRATION SETTINGS (batch)
    // ==========================================
    await db.integrationSetting.createMany({ data: [
      { key: 'AGORA_APP_ID', value: 'agora_demo_app_id_12345', category: 'agora', description: 'Agora App ID for live video classes' },
      { key: 'AGORA_APP_CERTIFICATE', value: 'agora_demo_certificate_67890', category: 'agora', description: 'Agora App Certificate for token generation' },
      { key: 'MSG247_API_KEY', value: 'msg247_demo_api_key_abcde', category: 'msg247', description: 'MSG247 API Key for SMS notifications' },
      { key: 'MSG247_SENDER_ID', value: 'TEACHUS', category: 'msg247', description: 'MSG247 Sender ID for SMS' },
      { key: 'SANDBOX_CLIENT_ID', value: 'sandbox_demo_client_id', category: 'sandbox', description: 'Sandbox Payment Gateway Client ID' },
      { key: 'SANDBOX_CLIENT_SECRET', value: 'sandbox_demo_client_secret', category: 'sandbox', description: 'Sandbox Payment Gateway Client Secret' },
      { key: 'FIREBASE_API_KEY', value: 'firebase_demo_api_key_xyz', category: 'firebase', description: 'Firebase API Key for push notifications' },
      { key: 'FIREBASE_PROJECT_ID', value: 'teachus-connect-demo', category: 'firebase', description: 'Firebase Project ID' },
      { key: 'STRIPE_PUBLIC_KEY', value: 'pk_demo_stripe_public_key', category: 'stripe', description: 'Stripe Publishable Key for payments' },
      { key: 'STRIPE_SECRET_KEY', value: 'sk_demo_stripe_secret_key', category: 'stripe', description: 'Stripe Secret Key for payment processing' },
      { key: 'PAYPAL_CLIENT_ID', value: 'paypal_demo_client_id', category: 'paypal', description: 'PayPal Client ID for international payments' },
      { key: 'PAYPAL_CLIENT_SECRET', value: 'paypal_demo_client_secret', category: 'paypal', description: 'PayPal Client Secret' },
    ] });

    // ==========================================
    // COURSE REVIEWS (batch)
    // ==========================================
    await db.courseReview.createMany({ data: [
      { courseId: course1.id, studentId: student1.id, rating: 5, comment: 'Excellent course! Dr. Singh explains complex topics in a very simple way. Highly recommended for Class 10 students.' },
      { courseId: course1.id, studentId: student3.id, rating: 4, comment: 'Very helpful course. The practice problems are great for board exam preparation.' },
      { courseId: course2.id, studentId: student1.id, rating: 5, comment: "Best Python course I've ever taken! Prof. Nair makes programming fun and easy to learn." },
      { courseId: course2.id, studentId: student2.id, rating: 5, comment: 'From zero Python knowledge to building projects - this course delivered exactly what it promised!' },
      { courseId: course3.id, studentId: student2.id, rating: 4, comment: 'Great content on data science. The hands-on projects really helped solidify the concepts.' },
      { courseId: course4.id, studentId: student3.id, rating: 4, comment: 'Good course for improving grammar. The exercises are practical and useful.' },
      { courseId: course5.id, studentId: student1.id, rating: 5, comment: 'Outstanding JEE preparation material. The advanced problem-solving techniques are invaluable.' },
      { courseId: course6.id, studentId: student4.id, rating: 5, comment: 'So much fun learning to code! The Scratch projects were my favorite part.' },
    ] });

    // ==========================================
    // RETURN SUMMARY
    // ==========================================
    return NextResponse.json({
      message: 'Database seeded successfully!',
      data: {
        users: 11,
        studentProfiles: 4,
        teacherProfiles: 3,
        parentProfiles: 2,
        institutes: 1,
        courses: 7,
        subscriptionPlans: 4,
        teacherDocuments: 10,
        certificates: 2,
        enrollments: 10,
        assignments: 6,
        messages: 12,
        notifications: 15,
        fees: 6,
        payments: 9,
        payouts: 5,
        integrationSettings: 12,
        attendance: 24,
      },
      demoAccounts: {
        admin: { email: 'admin@teachus.com', password: 'admin123' },
        student: { email: 'student@teachus.com', password: 'student123' },
        teacher: { email: 'teacher@teachus.com', password: 'teacher123' },
        parent: { email: 'parent@teachus.com', password: 'parent123' },
        institute: { email: 'institute@teachus.com', password: 'institute123' },
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json(
      { error: 'Failed to seed database', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
