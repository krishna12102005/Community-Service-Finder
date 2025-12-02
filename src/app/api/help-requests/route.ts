import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpRequests, user } from '@/db/schema';
import { eq, like, or, and, desc } from 'drizzle-orm';

const VALID_CATEGORIES = ["Groceries", "Transportation", "Pet Care", "Home Repair", "Tutoring", "Tech Support", "Elderly Care", "Gardening"];
const VALID_URGENCIES = ["Low", "Medium", "High", "Emergency"];
const VALID_STATUSES = ["open", "in_progress", "completed", "cancelled"];

function extractUserId(request: NextRequest): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const userId = authHeader.split(' ')[1];
  return userId || null;
}

export async function GET(request: NextRequest) {
  try {
    const userId = extractUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const urgency = searchParams.get('urgency');
    const search = searchParams.get('search');

    let query = db.select().from(helpRequests).leftJoin(user, eq(helpRequests.userId, user.id));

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
      conditions.push(
        or(
          like(helpRequests.title, `%${search}%`),
          like(helpRequests.description, `%${search}%`)
        )
      );
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query
      .orderBy(desc(helpRequests.createdAt))
      .limit(limit)
      .offset(offset);

    const formattedResults = results.map((row) => ({
      id: row.help_requests.id,
      title: row.help_requests.title,
      description: row.help_requests.description,
      category: row.help_requests.category,
      location: row.help_requests.location,
      urgency: row.help_requests.urgency,
      status: row.help_requests.status,
      userId: row.help_requests.userId,
      createdAt: row.help_requests.createdAt,
      updatedAt: row.help_requests.updatedAt,
      user: row.user ? {
        name: row.user.name,
        email: row.user.email
      } : null
    }));

    return NextResponse.json(formattedResults, { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = extractUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const body = await request.json();

    if ('userId' in body || 'user_id' in body) {
      return NextResponse.json(
        { 
          error: "User ID cannot be provided in request body",
          code: "USER_ID_NOT_ALLOWED" 
        },
        { status: 400 }
      );
    }

    const { title, description, category, location, urgency, status } = body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json(
        { error: 'Title is required and must be a non-empty string', code: 'MISSING_TITLE' },
        { status: 400 }
      );
    }

    if (!description || typeof description !== 'string' || description.trim().length === 0) {
      return NextResponse.json(
        { error: 'Description is required and must be a non-empty string', code: 'MISSING_DESCRIPTION' },
        { status: 400 }
      );
    }

    if (!category || !VALID_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { 
          error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}`, 
          code: 'INVALID_CATEGORY' 
        },
        { status: 400 }
      );
    }

    if (!location || typeof location !== 'string' || location.trim().length === 0) {
      return NextResponse.json(
        { error: 'Location is required and must be a non-empty string', code: 'MISSING_LOCATION' },
        { status: 400 }
      );
    }

    if (!urgency || !VALID_URGENCIES.includes(urgency)) {
      return NextResponse.json(
        { 
          error: `Urgency must be one of: ${VALID_URGENCIES.join(', ')}`, 
          code: 'INVALID_URGENCY' 
        },
        { status: 400 }
      );
    }

    const requestStatus = status || 'open';
    if (!VALID_STATUSES.includes(requestStatus)) {
      return NextResponse.json(
        { 
          error: `Status must be one of: ${VALID_STATUSES.join(', ')}`, 
          code: 'INVALID_STATUS' 
        },
        { status: 400 }
      );
    }

    const timestamp = new Date().toISOString();

    const newHelpRequest = await db.insert(helpRequests)
      .values({
        title: title.trim(),
        description: description.trim(),
        category,
        location: location.trim(),
        urgency,
        status: requestStatus,
        userId,
        createdAt: timestamp,
        updatedAt: timestamp
      })
      .returning();

    const userRecord = await db.select()
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    const response = {
      ...newHelpRequest[0],
      user: userRecord[0] ? {
        name: userRecord[0].name,
        email: userRecord[0].email
      } : null
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}