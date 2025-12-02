import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpOffers, user } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Authentication: Extract userId from Authorization header
    const authHeader = request.headers.get('authorization');
    const userId = authHeader?.split(' ')[1];

    if (!authHeader || !userId) {
      return NextResponse.json(
        { 
          error: 'Authentication required',
          code: 'UNAUTHORIZED' 
        },
        { status: 401 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');
    const category = searchParams.get('category');
    const status = searchParams.get('status');

    // Build query conditions
    const conditions = [eq(helpOffers.userId, userId)];

    if (category) {
      conditions.push(eq(helpOffers.category, category));
    }

    if (status) {
      conditions.push(eq(helpOffers.status, status));
    }

    // Query with left join to include user information
    const offers = await db
      .select({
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
          name: user.name,
          email: user.email,
        },
      })
      .from(helpOffers)
      .leftJoin(user, eq(helpOffers.userId, user.id))
      .where(and(...conditions))
      .orderBy(desc(helpOffers.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(offers, { status: 200 });
  } catch (error) {
    console.error('GET help offers error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + error,
        code: 'INTERNAL_ERROR' 
      },
      { status: 500 }
    );
  }
}