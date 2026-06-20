import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/subscription-plans - List all subscription plans
export async function GET() {
  try {
    const plans = await db.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });

    // Parse features JSON for each plan
    const plansWithParsedFeatures = plans.map((plan) => ({
      ...plan,
      features: JSON.parse(plan.features),
    }));

    return NextResponse.json({ plans: plansWithParsedFeatures });
  } catch (error) {
    console.error('Subscription plans GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/subscription-plans - Subscribe institute to a plan
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { instituteId, planName } = body;

    if (!instituteId || !planName) {
      return NextResponse.json(
        { error: 'instituteId and planName are required' },
        { status: 400 }
      );
    }

    // Verify institute exists
    const institute = await db.institute.findUnique({
      where: { id: instituteId },
    });

    if (!institute) {
      return NextResponse.json(
        { error: 'Institute not found' },
        { status: 404 }
      );
    }

    // Verify plan exists
    const plan = await db.subscriptionPlan.findUnique({
      where: { name: planName },
    });

    if (!plan) {
      return NextResponse.json(
        { error: 'Subscription plan not found' },
        { status: 404 }
      );
    }

    // Calculate subscription dates
    const now = new Date();
    const endDate = new Date(now);
    endDate.setFullYear(endDate.getFullYear() + 1);

    // Update institute with new plan
    const updatedInstitute = await db.institute.update({
      where: { id: instituteId },
      data: {
        subscriptionPlan: planName,
        subscriptionStatus: 'active',
        subscriptionStart: now,
        subscriptionEnd: endDate,
        maxStudents: plan.maxStudents,
        maxTeachers: plan.maxTeachers,
      },
    });

    return NextResponse.json({
      message: `Institute subscribed to ${plan.displayName} plan successfully`,
      institute: updatedInstitute,
      plan: {
        name: plan.name,
        displayName: plan.displayName,
        price: plan.price,
        currency: plan.currency,
        maxStudents: plan.maxStudents,
        maxTeachers: plan.maxTeachers,
        maxCourses: plan.maxCourses,
      },
    });
  } catch (error) {
    console.error('Subscription plans POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
