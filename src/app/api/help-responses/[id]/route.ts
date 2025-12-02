import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpResponses, notifications, helpRequests, helpOffers, user } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

function extractUserId(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.split(' ')[1] || null;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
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

    // Validate ID parameter
    const id = params.id;
    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const responseId = parseInt(id);

    // Parse and validate request body
    const body = await request.json();
    const { status } = body;

    // Validate status field
    if (!status) {
      return NextResponse.json(
        { error: 'Status is required', code: 'MISSING_STATUS' },
        { status: 400 }
      );
    }

    const validStatuses = ['pending', 'accepted', 'rejected'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { 
          error: 'Status must be one of: pending, accepted, rejected', 
          code: 'INVALID_STATUS' 
        },
        { status: 400 }
      );
    }

    // Check if help response exists
    const existingResponse = await db
      .select()
      .from(helpResponses)
      .where(eq(helpResponses.id, responseId))
      .limit(1);

    if (existingResponse.length === 0) {
      return NextResponse.json(
        { error: 'Response not found', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    const response = existingResponse[0];

    // Authorization: Verify user is the post owner
    let postOwnerUserId: string | null = null;

    if (response.postType === 'request') {
      const helpRequest = await db
        .select()
        .from(helpRequests)
        .where(eq(helpRequests.id, response.postId))
        .limit(1);

      if (helpRequest.length === 0) {
        return NextResponse.json(
          { error: 'Related post not found', code: 'POST_NOT_FOUND' },
          { status: 404 }
        );
      }

      postOwnerUserId = helpRequest[0].userId;
    } else if (response.postType === 'offer') {
      const helpOffer = await db
        .select()
        .from(helpOffers)
        .where(eq(helpOffers.id, response.postId))
        .limit(1);

      if (helpOffer.length === 0) {
        return NextResponse.json(
          { error: 'Related post not found', code: 'POST_NOT_FOUND' },
          { status: 404 }
        );
      }

      postOwnerUserId = helpOffer[0].userId;
    } else {
      return NextResponse.json(
        { error: 'Invalid post type', code: 'INVALID_POST_TYPE' },
        { status: 400 }
      );
    }

    // Check if authenticated user is the post owner
    if (currentUserId !== postOwnerUserId) {
      return NextResponse.json(
        { error: 'You are not authorized to update this response', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    // Update the response status
    const updatedResponse = await db
      .update(helpResponses)
      .set({ status })
      .where(eq(helpResponses.id, responseId))
      .returning();

    // If status is "accepted", create a notification for the responder
    if (status === 'accepted') {
      await db.insert(notifications).values({
        userId: response.responderUserId,
        type: 'request_accepted',
        title: 'Your Response Was Accepted',
        message: `Your response to a ${response.postType} has been accepted`,
        relatedPostId: response.postId,
        relatedPostType: response.postType,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }

    // Get responder user details
    const responderDetails = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
      })
      .from(user)
      .where(eq(user.id, response.responderUserId))
      .limit(1);

    // Combine response with responder details
    const responseWithUser = {
      ...updatedResponse[0],
      responder: responderDetails[0] || null,
    };

    return NextResponse.json(responseWithUser, { status: 200 });
  } catch (error) {
    console.error('PATCH error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}