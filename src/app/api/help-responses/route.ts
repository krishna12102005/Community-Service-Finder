import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpResponses, notifications, helpRequests, helpOffers, user, messages } from '@/db/schema';
import { eq } from 'drizzle-orm';

function extractUserId(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.split(' ')[1] || null;
}

export async function POST(request: NextRequest) {
  try {
    const authenticatedUserId = extractUserId(request);
    if (!authenticatedUserId) {
      return NextResponse.json({ 
        error: 'Authentication required',
        code: 'AUTHENTICATION_REQUIRED' 
      }, { status: 401 });
    }

    const body = await request.json();
    
    // Security check: reject if responderUserId provided in body
    if ('responderUserId' in body || 'responder_user_id' in body) {
      return NextResponse.json({ 
        error: "Responder user ID cannot be provided in request body",
        code: "USER_ID_NOT_ALLOWED" 
      }, { status: 400 });
    }

    const { postId, postType, message } = body;

    // Validate required fields
    if (!postId) {
      return NextResponse.json({ 
        error: "Post ID is required",
        code: "MISSING_POST_ID" 
      }, { status: 400 });
    }

    if (!postType) {
      return NextResponse.json({ 
        error: "Post type is required",
        code: "MISSING_POST_TYPE" 
      }, { status: 400 });
    }

    if (!message) {
      return NextResponse.json({ 
        error: "Message is required",
        code: "MISSING_MESSAGE" 
      }, { status: 400 });
    }

    // Validate postId is valid integer
    const parsedPostId = parseInt(postId);
    if (isNaN(parsedPostId)) {
      return NextResponse.json({ 
        error: "Post ID must be a valid integer",
        code: "INVALID_POST_ID" 
      }, { status: 400 });
    }

    // Validate postType
    if (postType !== 'request' && postType !== 'offer') {
      return NextResponse.json({ 
        error: "Post type must be either 'request' or 'offer'",
        code: "INVALID_POST_TYPE" 
      }, { status: 400 });
    }

    // Validate message is non-empty string
    const trimmedMessage = message.trim();
    if (trimmedMessage.length === 0) {
      return NextResponse.json({ 
        error: "Message must be a non-empty string",
        code: "INVALID_MESSAGE" 
      }, { status: 400 });
    }

    // Verify the post exists and get the post owner's userId
    let postOwnerUserId: string;
    let postTitle: string;
    
    if (postType === 'request') {
      const post = await db.select()
        .from(helpRequests)
        .where(eq(helpRequests.id, parsedPostId))
        .limit(1);
      
      if (post.length === 0) {
        return NextResponse.json({ 
          error: 'Help request not found',
          code: 'POST_NOT_FOUND' 
        }, { status: 404 });
      }
      
      postOwnerUserId = post[0].userId;
      postTitle = post[0].title;
    } else {
      const post = await db.select()
        .from(helpOffers)
        .where(eq(helpOffers.id, parsedPostId))
        .limit(1);
      
      if (post.length === 0) {
        return NextResponse.json({ 
          error: 'Help offer not found',
          code: 'POST_NOT_FOUND' 
        }, { status: 404 });
      }
      
      postOwnerUserId = post[0].userId;
      postTitle = post[0].title;
    }

    const currentTimestamp = new Date().toISOString();

    // Create the help response
    const newResponse = await db.insert(helpResponses)
      .values({
        postId: parsedPostId,
        postType: postType,
        responderUserId: authenticatedUserId,
        message: trimmedMessage,
        status: 'pending',
        createdAt: currentTimestamp
      })
      .returning();

    // Create a chat message from responder to post owner
    await db.insert(messages)
      .values({
        content: trimmedMessage,
        senderId: authenticatedUserId,
        receiverId: postOwnerUserId,
        read: false,
        createdAt: currentTimestamp,
        updatedAt: currentTimestamp
      });

    // Get responder details for notification
    const responderDetails = await db.select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image
    })
      .from(user)
      .where(eq(user.id, authenticatedUserId))
      .limit(1);

    // Create notification for post owner
    const messagePreview = trimmedMessage.length > 50 
      ? trimmedMessage.substring(0, 50) + '...'
      : trimmedMessage;

    await db.insert(notifications)
      .values({
        userId: postOwnerUserId,
        type: 'message_received',
        title: `${responderDetails[0]?.name || 'Someone'} responded to: ${postTitle}`,
        message: messagePreview,
        relatedPostId: parsedPostId,
        relatedPostType: postType,
        relatedUserId: authenticatedUserId,
        isRead: false,
        createdAt: currentTimestamp
      });

    // Combine response with responder details
    const responseWithDetails = {
      ...newResponse[0],
      responder: responderDetails[0],
      postOwnerUserId: postOwnerUserId
    };

    return NextResponse.json(responseWithDetails, { status: 201 });

  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error
    }, { status: 500 });
  }
}