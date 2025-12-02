import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { messages, user } from '@/db/schema';
import { eq, or, and, desc, sql } from 'drizzle-orm';

function getUserIdFromAuth(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.split(' ')[1] || null;
}

export async function GET(request: NextRequest) {
  try {
    const userId = getUserIdFromAuth(request);
    if (!userId) {
      return NextResponse.json({ 
        error: 'Authentication required',
        code: 'UNAUTHORIZED' 
      }, { status: 401 });
    }

    // Get all messages where user is sender or receiver
    const userMessages = await db
      .select({
        id: messages.id,
        content: messages.content,
        senderId: messages.senderId,
        receiverId: messages.receiverId,
        read: messages.read,
        createdAt: messages.createdAt,
        senderName: sql<string>`sender.name`,
        senderEmail: sql<string>`sender.email`,
        receiverName: sql<string>`receiver.name`,
        receiverEmail: sql<string>`receiver.email`,
      })
      .from(messages)
      .leftJoin(sql`${user} as sender`, eq(messages.senderId, sql`sender.id`))
      .leftJoin(sql`${user} as receiver`, eq(messages.receiverId, sql`receiver.id`))
      .where(
        or(
          eq(messages.senderId, userId),
          eq(messages.receiverId, userId)
        )
      )
      .orderBy(desc(messages.createdAt));

    // Group messages by conversation (other user)
    const conversationsMap = new Map<string, {
      otherUser: { id: string; name: string; email: string };
      lastMessage: { content: string; createdAt: string };
      unreadCount: number;
      lastMessageTime: string;
    }>();

    for (const message of userMessages) {
      const isReceiver = message.receiverId === userId;
      const otherUserId = isReceiver ? message.senderId : message.receiverId;
      const otherUserName = isReceiver ? message.senderName : message.receiverName;
      const otherUserEmail = isReceiver ? message.senderEmail : message.receiverEmail;

      if (!conversationsMap.has(otherUserId)) {
        conversationsMap.set(otherUserId, {
          otherUser: {
            id: otherUserId,
            name: otherUserName,
            email: otherUserEmail,
          },
          lastMessage: {
            content: message.content,
            createdAt: message.createdAt,
          },
          unreadCount: isReceiver && !message.read ? 1 : 0,
          lastMessageTime: message.createdAt,
        });
      } else {
        const conversation = conversationsMap.get(otherUserId)!;
        if (isReceiver && !message.read) {
          conversation.unreadCount += 1;
        }
      }
    }

    // Convert map to array and sort by most recent message
    const conversations = Array.from(conversationsMap.values()).sort((a, b) => {
      return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime();
    });

    // Remove the temporary lastMessageTime field
    const formattedConversations = conversations.map(({ lastMessageTime, ...rest }) => rest);

    return NextResponse.json(formattedConversations, { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = getUserIdFromAuth(request);
    if (!userId) {
      return NextResponse.json({ 
        error: 'Authentication required',
        code: 'UNAUTHORIZED' 
      }, { status: 401 });
    }

    const body = await request.json();
    const { receiverId, content } = body;

    // Validate required fields
    if (!receiverId) {
      return NextResponse.json({ 
        error: 'Receiver ID is required',
        code: 'MISSING_RECEIVER_ID' 
      }, { status: 400 });
    }

    if (!content || content.trim() === '') {
      return NextResponse.json({ 
        error: 'Content cannot be empty',
        code: 'EMPTY_CONTENT' 
      }, { status: 400 });
    }

    // Prevent sending message to self
    if (userId === receiverId) {
      return NextResponse.json({ 
        error: 'Cannot send message to yourself',
        code: 'SELF_MESSAGE_NOT_ALLOWED' 
      }, { status: 400 });
    }

    // Validate receiver exists
    const receiverExists = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, receiverId))
      .limit(1);

    if (receiverExists.length === 0) {
      return NextResponse.json({ 
        error: 'Receiver not found',
        code: 'INVALID_RECEIVER_ID' 
      }, { status: 400 });
    }

    // Create new message
    const now = new Date().toISOString();
    const newMessage = await db
      .insert(messages)
      .values({
        content: content.trim(),
        senderId: userId,
        receiverId: receiverId,
        read: false,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    // Get sender and receiver info
    const [sender] = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    const [receiver] = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
      })
      .from(user)
      .where(eq(user.id, receiverId))
      .limit(1);

    const messageWithUserInfo = {
      ...newMessage[0],
      sender,
      receiver,
    };

    return NextResponse.json(messageWithUserInfo, { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}