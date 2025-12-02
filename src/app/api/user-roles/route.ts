import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { userRoles, user } from '@/db/schema';
import { eq } from 'drizzle-orm';

const VALID_ROLES = ['seeker', 'helper', 'admin'] as const;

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
      return NextResponse.json(
        { error: 'Authentication required', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const userRole = await db
      .select({
        id: userRoles.id,
        role: userRoles.role,
        createdAt: userRoles.createdAt,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      })
      .from(userRoles)
      .innerJoin(user, eq(userRoles.userId, user.id))
      .where(eq(userRoles.userId, userId))
      .limit(1);

    if (userRole.length === 0) {
      return NextResponse.json({ role: null }, { status: 200 });
    }

    return NextResponse.json(userRole[0], { status: 200 });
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
    const { role } = body;

    if (!role) {
      return NextResponse.json(
        { error: 'Role field is required', code: 'MISSING_REQUIRED_FIELD' },
        { status: 400 }
      );
    }

    if (!VALID_ROLES.includes(role)) {
      return NextResponse.json(
        {
          error: `Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`,
          code: 'INVALID_ROLE',
        },
        { status: 400 }
      );
    }

    const existingRole = await db
      .select()
      .from(userRoles)
      .where(eq(userRoles.userId, userId))
      .limit(1);

    let result;

    if (existingRole.length > 0) {
      result = await db
        .update(userRoles)
        .set({ role })
        .where(eq(userRoles.userId, userId))
        .returning();
    } else {
      result = await db
        .insert(userRoles)
        .values({
          userId,
          role,
          createdAt: new Date().toISOString(),
        })
        .returning();
    }

    const userRoleWithUser = await db
      .select({
        id: userRoles.id,
        role: userRoles.role,
        createdAt: userRoles.createdAt,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      })
      .from(userRoles)
      .innerJoin(user, eq(userRoles.userId, user.id))
      .where(eq(userRoles.userId, userId))
      .limit(1);

    return NextResponse.json(userRoleWithUser[0], { status: 200 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}