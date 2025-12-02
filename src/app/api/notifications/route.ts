import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { eq, desc, and } from 'drizzle-orm';

function extractUserId(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.split(' ')[1] || null;
}

export async function GET(request: NextRequest) {
  try {
    const userId = extractUserId(request);
    if (!userId) {
      return NextResponse.json({ 
        error: 'Authentication required',
        code: 'AUTH_REQUIRED' 
      }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');

    const results = await db.select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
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

export async function POST(request: NextRequest) {
  try {
    const authUserId = extractUserId(request);
    if (!authUserId) {
      return NextResponse.json({ 
        error: 'Authentication required',
        code: 'AUTH_REQUIRED' 
      }, { status: 401 });
    }

    const body = await request.json();
    const { userId, type, title, message, relatedPostId, relatedPostType } = body;

    // Validate required fields
    if (!userId) {
      return NextResponse.json({ 
        error: 'userId is required',
        code: 'MISSING_USER_ID' 
      }, { status: 400 });
    }

    if (!type) {
      return NextResponse.json({ 
        error: 'type is required',
        code: 'MISSING_TYPE' 
      }, { status: 400 });
    }

    if (!title) {
      return NextResponse.json({ 
        error: 'title is required',
        code: 'MISSING_TITLE' 
      }, { status: 400 });
    }

    if (!message) {
      return NextResponse.json({ 
        error: 'message is required',
        code: 'MISSING_MESSAGE' 
      }, { status: 400 });
    }

    // Validate type enum
    const validTypes = ['help_response', 'message_received', 'request_accepted'];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ 
        error: `type must be one of: ${validTypes.join(', ')}`,
        code: 'INVALID_TYPE' 
      }, { status: 400 });
    }

    // Validate relatedPostId and relatedPostType relationship
    if (relatedPostId && !relatedPostType) {
      return NextResponse.json({ 
        error: 'relatedPostType is required when relatedPostId is provided',
        code: 'MISSING_RELATED_POST_TYPE' 
      }, { status: 400 });
    }

    // Validate relatedPostType enum if provided
    if (relatedPostType) {
      const validPostTypes = ['request', 'offer'];
      if (!validPostTypes.includes(relatedPostType)) {
        return NextResponse.json({ 
          error: `relatedPostType must be one of: ${validPostTypes.join(', ')}`,
          code: 'INVALID_RELATED_POST_TYPE' 
        }, { status: 400 });
      }
    }

    // Create notification with auto-generated fields
    const newNotification = await db.insert(notifications)
      .values({
        userId: userId.trim(),
        type: type.trim(),
        title: title.trim(),
        message: message.trim(),
        relatedPostId: relatedPostId ?? null,
        relatedPostType: relatedPostType ? relatedPostType.trim() : null,
        isRead: false,
        createdAt: new Date().toISOString()
      })
      .returning();

    return NextResponse.json(newNotification[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error
    }, { status: 500 });
  }
}