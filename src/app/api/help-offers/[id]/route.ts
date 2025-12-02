import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpOffers, user } from '@/db/schema';
import { eq } from 'drizzle-orm';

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
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.split(' ')[1] || null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUserId = extractUserId(request);
    if (!authUserId) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const id = params.id;
    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const result = await db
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
      .where(eq(helpOffers.id, parseInt(id)))
      .limit(1);

    if (result.length === 0) {
      return NextResponse.json(
        { error: 'Help offer not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(result[0], { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUserId = extractUserId(request);
    if (!authUserId) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const id = params.id;
    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const body = await request.json();

    if ('userId' in body || 'user_id' in body) {
      return NextResponse.json(
        {
          error: 'User ID cannot be provided in request body',
          code: 'USER_ID_NOT_ALLOWED',
        },
        { status: 400 }
      );
    }

    const existingOffer = await db
      .select()
      .from(helpOffers)
      .where(eq(helpOffers.id, parseInt(id)))
      .limit(1);

    if (existingOffer.length === 0) {
      return NextResponse.json(
        { error: 'Help offer not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    if (existingOffer[0].userId !== authUserId) {
      return NextResponse.json(
        {
          error: 'You do not have permission to update this help offer',
          code: 'FORBIDDEN',
        },
        { status: 403 }
      );
    }

    if (body.category && !VALID_CATEGORIES.includes(body.category)) {
      return NextResponse.json(
        {
          error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
          code: 'INVALID_CATEGORY',
        },
        { status: 400 }
      );
    }

    if (body.status && !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        {
          error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
          code: 'INVALID_STATUS',
        },
        { status: 400 }
      );
    }

    const updates: Record<string, string> = {
      updatedAt: new Date().toISOString(),
    };

    if (body.title !== undefined) updates.title = body.title.trim();
    if (body.description !== undefined) updates.description = body.description.trim();
    if (body.category !== undefined) updates.category = body.category;
    if (body.location !== undefined) updates.location = body.location.trim();
    if (body.availability !== undefined) updates.availability = body.availability.trim();
    if (body.status !== undefined) updates.status = body.status;

    await db
      .update(helpOffers)
      .set(updates)
      .where(eq(helpOffers.id, parseInt(id)));

    const result = await db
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
      .where(eq(helpOffers.id, parseInt(id)))
      .limit(1);

    return NextResponse.json(result[0], { status: 200 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUserId = extractUserId(request);
    if (!authUserId) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const id = params.id;
    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const existingOffer = await db
      .select()
      .from(helpOffers)
      .where(eq(helpOffers.id, parseInt(id)))
      .limit(1);

    if (existingOffer.length === 0) {
      return NextResponse.json(
        { error: 'Help offer not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    if (existingOffer[0].userId !== authUserId) {
      return NextResponse.json(
        {
          error: 'You do not have permission to delete this help offer',
          code: 'FORBIDDEN',
        },
        { status: 403 }
      );
    }

    const deleted = await db
      .delete(helpOffers)
      .where(eq(helpOffers.id, parseInt(id)))
      .returning();

    return NextResponse.json(
      {
        message: 'Help offer deleted successfully',
        deletedOffer: deleted[0],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}