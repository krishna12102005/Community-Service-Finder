import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpRequests, user } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Extract userId from Authorization header
    const authHeader = request.headers.get('authorization');
    const userId = authHeader?.split(' ')[1];

    if (!userId) {
      return NextResponse.json({ 
        error: 'Authentication required',
        code: 'UNAUTHORIZED' 
      }, { status: 401 });
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const urgency = searchParams.get('urgency');

    // Build filter conditions
    const conditions = [eq(helpRequests.userId, userId)];

    if (category) {
      conditions.push(eq(helpRequests.category, category));
    }

    if (status) {
      conditions.push(eq(helpRequests.status, status));
    }

    if (urgency) {
      conditions.push(eq(helpRequests.urgency, urgency));
    }

    // Query help requests with user information
    const results = await db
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
          name: user.name,
          email: user.email,
        },
      })
      .from(helpRequests)
      .leftJoin(user, eq(helpRequests.userId, user.id))
      .where(conditions.length > 1 ? and(...conditions) : conditions[0])
      .orderBy(desc(helpRequests.createdAt))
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