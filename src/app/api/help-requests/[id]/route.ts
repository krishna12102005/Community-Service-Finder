import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpRequests, user } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

const VALID_CATEGORIES = ["Groceries", "Transportation", "Pet Care", "Home Repair", "Tutoring", "Tech Support", "Elderly Care", "Gardening"];
const VALID_URGENCY = ["Low", "Medium", "High", "Emergency"];
const VALID_STATUS = ["open", "in_progress", "completed", "cancelled"];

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
    const currentUserId = extractUserId(request);
    if (!currentUserId) {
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
      .where(eq(helpRequests.id, parseInt(id)))
      .limit(1);

    if (result.length === 0) {
      return NextResponse.json(
        { error: 'Help request not found', code: 'NOT_FOUND' },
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
    const currentUserId = extractUserId(request);
    if (!currentUserId) {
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
        { error: 'User ID cannot be provided in request body', code: 'USER_ID_NOT_ALLOWED' },
        { status: 400 }
      );
    }

    if (body.category && !VALID_CATEGORIES.includes(body.category)) {
      return NextResponse.json(
        { 
          error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
          code: 'INVALID_CATEGORY'
        },
        { status: 400 }
      );
    }

    if (body.urgency && !VALID_URGENCY.includes(body.urgency)) {
      return NextResponse.json(
        { 
          error: `Invalid urgency. Must be one of: ${VALID_URGENCY.join(', ')}`,
          code: 'INVALID_URGENCY'
        },
        { status: 400 }
      );
    }

    if (body.status && !VALID_STATUS.includes(body.status)) {
      return NextResponse.json(
        { 
          error: `Invalid status. Must be one of: ${VALID_STATUS.join(', ')}`,
          code: 'INVALID_STATUS'
        },
        { status: 400 }
      );
    }

    const existing = await db
      .select()
      .from(helpRequests)
      .where(eq(helpRequests.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json(
        { error: 'Help request not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    if (existing[0].userId !== currentUserId) {
      return NextResponse.json(
        { error: 'Forbidden: You can only update your own requests', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    const updateData: Record<string, string> = {
      updatedAt: new Date().toISOString(),
    };

    if (body.title !== undefined) updateData.title = body.title.trim();
    if (body.description !== undefined) updateData.description = body.description.trim();
    if (body.category !== undefined) updateData.category = body.category;
    if (body.location !== undefined) updateData.location = body.location.trim();
    if (body.urgency !== undefined) updateData.urgency = body.urgency;
    if (body.status !== undefined) updateData.status = body.status;

    await db
      .update(helpRequests)
      .set(updateData)
      .where(eq(helpRequests.id, parseInt(id)));

    const result = await db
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
      .where(eq(helpRequests.id, parseInt(id)))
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
    const currentUserId = extractUserId(request);
    if (!currentUserId) {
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

    const existing = await db
      .select()
      .from(helpRequests)
      .where(eq(helpRequests.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json(
        { error: 'Help request not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    if (existing[0].userId !== currentUserId) {
      return NextResponse.json(
        { error: 'Forbidden: You can only delete your own requests', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    const deleted = await db
      .delete(helpRequests)
      .where(eq(helpRequests.id, parseInt(id)))
      .returning();

    return NextResponse.json(
      {
        message: 'Help request deleted successfully',
        deleted: deleted[0],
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