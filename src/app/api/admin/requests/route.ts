import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpRequests, user, userRoles } from '@/db/schema';
import { eq, and, like, or, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Extract userId from Authorization header
    const authHeader = request.headers.get('authorization');
    const userId = authHeader?.split(' ')[1];

    if (!userId || !authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'AUTH_REQUIRED' },
        { status: 401 }
      );
    }

    // Verify user has admin role
    const adminCheck = await db
      .select()
      .from(userRoles)
      .where(and(eq(userRoles.userId, userId), eq(userRoles.role, 'admin')))
      .limit(1);

    if (adminCheck.length === 0) {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    // Extract query parameters
    const searchParams = request.nextUrl.searchParams;
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const urgency = searchParams.get('urgency');
    const search = searchParams.get('search');

    // Build query with left join to user table
    let query = db
      .select({
        id: helpRequests.id,
        title: helpRequests.title,
        description: helpRequests.description,
        category: helpRequests.category,
        location: helpRequests.location,
        urgency: helpRequests.urgency,
        status: helpRequests.status,
        userId: helpRequests.userId,
        createdAt: helpRequests.createdAt,
        updatedAt: helpRequests.updatedAt,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      })
      .from(helpRequests)
      .leftJoin(user, eq(helpRequests.userId, user.id));

    // Build filter conditions
    const conditions = [];

    if (category) {
      conditions.push(eq(helpRequests.category, category));
    }

    if (status) {
      conditions.push(eq(helpRequests.status, status));
    }

    if (urgency) {
      conditions.push(eq(helpRequests.urgency, urgency));
    }

    if (search) {
      const searchCondition = or(
        like(helpRequests.title, `%${search}%`),
        like(helpRequests.description, `%${search}%`),
        like(user.name, `%${search}%`),
        like(user.email, `%${search}%`)
      );
      conditions.push(searchCondition);
    }

    // Apply filters if any exist
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as typeof query;
    }

    // Apply ordering and pagination
    const results = await query
      .orderBy(desc(helpRequests.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(results, { status: 200 });
  } catch (error) {
    console.error('GET admin help requests error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}