import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpOffers, user } from '@/db/schema';
import { eq, like, or, and, desc } from 'drizzle-orm';

const VALID_CATEGORIES = [
  "Groceries",
  "Transportation",
  "Pet Care",
  "Home Repair",
  "Tutoring",
  "Tech Support",
  "Elderly Care",
  "Gardening"
];

const VALID_STATUSES = ["available", "busy", "unavailable"];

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
    const search = searchParams.get('search');

    let query = db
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
        userName: user.name,
        userEmail: user.email,
      })
      .from(helpOffers)
      .leftJoin(user, eq(helpOffers.userId, user.id));

    const conditions = [];

    if (category) {
      conditions.push(eq(helpOffers.category, category));
    }

    if (status) {
      conditions.push(eq(helpOffers.status, status));
    }

    if (search) {
      conditions.push(
        or(
          like(helpOffers.title, `%${search}%`),
          like(helpOffers.description, `%${search}%`)
        )
      );
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query
      .orderBy(desc(helpOffers.createdAt))
      .limit(limit)
      .offset(offset);

    const formattedResults = results.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      location: row.location,
      availability: row.availability,
      status: row.status,
      userId: row.userId,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      user: {
        name: row.userName,
        email: row.userEmail,
      },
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
    const { title, description, category, location, availability, status } = body;

    if ('userId' in body || 'user_id' in body) {
      return NextResponse.json(
        {
          error: 'User ID cannot be provided in request body',
          code: 'USER_ID_NOT_ALLOWED',
        },
        { status: 400 }
      );
    }

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return NextResponse.json(
        { error: 'Title is required', code: 'MISSING_TITLE' },
        { status: 400 }
      );
    }

    if (!description || typeof description !== 'string' || description.trim() === '') {
      return NextResponse.json(
        { error: 'Description is required', code: 'MISSING_DESCRIPTION' },
        { status: 400 }
      );
    }

    if (!category || typeof category !== 'string' || !VALID_CATEGORIES.includes(category)) {
      return NextResponse.json(
        {
          error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}`,
          code: 'INVALID_CATEGORY',
        },
        { status: 400 }
      );
    }

    if (!location || typeof location !== 'string' || location.trim() === '') {
      return NextResponse.json(
        { error: 'Location is required', code: 'MISSING_LOCATION' },
        { status: 400 }
      );
    }

    if (!availability || typeof availability !== 'string' || availability.trim() === '') {
      return NextResponse.json(
        { error: 'Availability is required', code: 'MISSING_AVAILABILITY' },
        { status: 400 }
      );
    }

    const offerStatus = status || 'available';
    if (!VALID_STATUSES.includes(offerStatus)) {
      return NextResponse.json(
        {
          error: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
          code: 'INVALID_STATUS',
        },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();

    const newOffer = await db
      .insert(helpOffers)
      .values({
        title: title.trim(),
        description: description.trim(),
        category: category,
        location: location.trim(),
        availability: availability.trim(),
        status: offerStatus,
        userId: userId,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    const userInfo = await db
      .select({
        name: user.name,
        email: user.email,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    const responseData = {
      ...newOffer[0],
      user: {
        name: userInfo[0]?.name || null,
        email: userInfo[0]?.email || null,
      },
    };

    return NextResponse.json(responseData, { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}