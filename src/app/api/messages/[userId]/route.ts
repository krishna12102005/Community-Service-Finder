import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { messages, user } from '@/db/schema';
import { eq, and, or, asc } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    // Extract authenticated user from Authorization header
    const authHeader = request.headers.get('authorization');
    const authenticatedUserId = authHeader?.split(' ')[1];

    if (!authenticatedUserId) {
      return NextResponse.json(
        { 
          error: 'Authentication required',
          code: 'MISSING_AUTHORIZATION' 
        },
        { status: 401 }
      );
    }

    // Get other user ID from params
    const otherUserId = params.userId;

    if (!otherUserId) {
      return NextResponse.json(
        { 
          error: 'User ID is required',
          code: 'MISSING_USER_ID' 
        },
        { status: 400 }
      );
    }

    // Verify other user exists
    const otherUser = await db.select()
      .from(user)
      .where(eq(user.id, otherUserId))
      .limit(1);

    if (otherUser.length === 0) {
      return NextResponse.json(
        { 
          error: 'User not found',
          code: 'USER_NOT_FOUND' 
        },
        { status: 404 }
      );
    }

    // Get pagination parameters
    const searchParams = request.nextUrl.searchParams;
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');

    // Get all messages between the two users
    const conversationMessages = await db.select({
      id: messages.id,
      content: messages.content,
      senderId: messages.senderId,
      receiverId: messages.receiverId,
      read: messages.read,
      createdAt: messages.createdAt,
      updatedAt: messages.updatedAt,
      senderName: user.name,
      senderEmail: user.email,
    })
      .from(messages)
      .leftJoin(user, eq(messages.senderId, user.id))
      .where(
        or(
          and(
            eq(messages.senderId, authenticatedUserId),
            eq(messages.receiverId, otherUserId)
          ),
          and(
            eq(messages.senderId, otherUserId),
            eq(messages.receiverId, authenticatedUserId)
          )
        )
      )
      .orderBy(asc(messages.createdAt))
      .limit(limit)
      .offset(offset);

    // Get receiver information for each message
    const receiverIds = [...new Set(conversationMessages.map(m => m.receiverId))];
    const receivers = await db.select({
      id: user.id,
      name: user.name,
      email: user.email,
    })
      .from(user)
      .where(
        or(
          ...receiverIds.map(id => eq(user.id, id))
        )
      );

    const receiverMap = receivers.reduce((acc, receiver) => {
      acc[receiver.id] = receiver;
      return acc;
    }, {} as Record<string, { id: string; name: string; email: string }>);

    // Format messages with sender and receiver information
    const formattedMessages = conversationMessages.map(msg => ({
      id: msg.id,
      content: msg.content,
      read: msg.read,
      createdAt: msg.createdAt,
      updatedAt: msg.updatedAt,
      sender: {
        id: msg.senderId,
        name: msg.senderName,
        email: msg.senderEmail,
      },
      receiver: receiverMap[msg.receiverId] || {
        id: msg.receiverId,
        name: null,
        email: null,
      },
    }));

    // Mark messages as read: Update all unread messages where 
    // receiverId = authenticatedUserId and senderId = otherUserId
    await db.update(messages)
      .set({
        read: true,
        updatedAt: new Date().toISOString()
      })
      .where(
        and(
          eq(messages.receiverId, authenticatedUserId),
          eq(messages.senderId, otherUserId),
          eq(messages.read, false)
        )
      );

    return NextResponse.json(formattedMessages, { status: 200 });

  } catch (error) {
    console.error('GET messages error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + error,
        code: 'INTERNAL_ERROR' 
      },
      { status: 500 }
    );
  }
}