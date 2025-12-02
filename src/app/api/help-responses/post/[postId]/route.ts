import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpResponses, user } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

function extractUserId(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.split(' ')[1] || null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { postId: string } }
) {
  try {
    // Authentication check
    const currentUserId = extractUserId(request);
    if (!currentUserId) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    // Extract and validate postId
    const postId = params.postId;
    if (!postId || isNaN(parseInt(postId))) {
      return NextResponse.json(
        { error: 'Valid post ID is required', code: 'INVALID_POST_ID' },
        { status: 400 }
      );
    }

    // Extract query parameters
    const searchParams = request.nextUrl.searchParams;
    const postType = searchParams.get('postType');
    const status = searchParams.get('status');

    // Validate postType is provided and valid
    if (!postType) {
      return NextResponse.json(
        { error: 'postType query parameter is required', code: 'MISSING_POST_TYPE' },
        { status: 400 }
      );
    }

    if (postType !== 'request' && postType !== 'offer') {
      return NextResponse.json(
        { error: 'postType must be either "request" or "offer"', code: 'INVALID_POST_TYPE' },
        { status: 400 }
      );
    }

    // Validate status if provided
    if (status && status !== 'pending' && status !== 'accepted' && status !== 'rejected') {
      return NextResponse.json(
        { error: 'status must be one of: "pending", "accepted", "rejected"', code: 'INVALID_STATUS' },
        { status: 400 }
      );
    }

    // Build WHERE conditions
    const conditions = [
      eq(helpResponses.postId, parseInt(postId)),
      eq(helpResponses.postType, postType)
    ];

    if (status) {
      conditions.push(eq(helpResponses.status, status));
    }

    // Query with LEFT JOIN to get responder details
    const responses = await db
      .select({
        id: helpResponses.id,
        postId: helpResponses.postId,
        postType: helpResponses.postType,
        responderUserId: helpResponses.responderUserId,
        message: helpResponses.message,
        status: helpResponses.status,
        createdAt: helpResponses.createdAt,
        responder: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      })
      .from(helpResponses)
      .leftJoin(user, eq(helpResponses.responderUserId, user.id))
      .where(and(...conditions))
      .orderBy(desc(helpResponses.createdAt));

    return NextResponse.json(responses, { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}