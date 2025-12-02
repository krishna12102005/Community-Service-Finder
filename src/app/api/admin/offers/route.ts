import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpOffers, user, userRoles } from '@/db/schema';
import { eq, and, like, or, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Extract userId from Authorization header
    const authHeader = request.headers.get('authorization');
    const userId = authHeader?.split(' ')[1];

    if (!userId) {
      return NextResponse.json({ 
        error: 'Authentication required',
        code: 'MISSING_AUTH_TOKEN' 
      }, { status: 401 });
    }

    // Verify user has admin role
    const userRole = await db.select()
      .from(userRoles)
      .where(eq(userRoles.userId, userId))
      .limit(1);

    if (userRole.length === 0 || userRole[0].role !== 'admin') {
      return NextResponse.json({ 
        error: 'Access denied. Admin role required.',
        code: 'FORBIDDEN' 
      }, { status: 403 });
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    // Build query with leftJoin to user table
    let query = db.select({
      id: helpOffers.id,
      title: helpOffers.title,
      description: helpOffers.description,
      category: helpOffers.category,
      location: helpOffers.location,
      availability: helpOffers.availability,
      status: helpOffers.status,
      userId: helpOffers.userId,
      createdAt: helpOffers.createdAt,
      updatedAt: helpOffers.updatedAt,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      }
    })
    .from(helpOffers)
    .leftJoin(user, eq(helpOffers.userId, user.id));

    // Build where conditions
    const conditions = [];

    if (category) {
      conditions.push(eq(helpOffers.category, category));
    }

    if (status) {
      conditions.push(eq(helpOffers.status, status));
    }

    if (search) {
      const searchCondition = or(
        like(helpOffers.title, `%${search}%`),
        like(helpOffers.description, `%${search}%`),
        like(user.name, `%${search}%`),
        like(user.email, `%${search}%`)
      );
      conditions.push(searchCondition);
    }

    // Apply conditions if any exist
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    // Apply ordering, pagination
    const results = await query
      .orderBy(desc(helpOffers.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(results, { status: 200 });

  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}