import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { helpRequests, helpOffers, messages, user, userRoles } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Extract userId from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ 
        error: 'Authentication required',
        code: 'MISSING_AUTH_HEADER' 
      }, { status: 401 });
    }

    const userId = authHeader.split(' ')[1];
    if (!userId) {
      return NextResponse.json({ 
        error: 'Invalid authorization header format',
        code: 'INVALID_AUTH_FORMAT' 
      }, { status: 401 });
    }

    // Verify user has admin role
    const userRole = await db.select()
      .from(userRoles)
      .where(eq(userRoles.userId, userId))
      .limit(1);

    if (userRole.length === 0 || userRole[0].role !== 'admin') {
      return NextResponse.json({ 
        error: 'Access forbidden: Admin role required',
        code: 'FORBIDDEN_NOT_ADMIN' 
      }, { status: 403 });
    }

    // Calculate statistics in parallel
    const [
      totalRequestsResult,
      totalOffersResult,
      totalUsersResult,
      totalMessagesResult,
      activeRequestsResult,
      activeOffersResult,
      requestsByCategoryResult,
      offersByCategoryResult,
      requestsByUrgencyResult
    ] = await Promise.all([
      // Total help requests
      db.select({ count: sql<number>`COUNT(*)` })
        .from(helpRequests),

      // Total help offers
      db.select({ count: sql<number>`COUNT(*)` })
        .from(helpOffers),

      // Total users
      db.select({ count: sql<number>`COUNT(*)` })
        .from(user),

      // Total messages
      db.select({ count: sql<number>`COUNT(*)` })
        .from(messages),

      // Active requests (status = "open")
      db.select({ count: sql<number>`COUNT(*)` })
        .from(helpRequests)
        .where(eq(helpRequests.status, 'open')),

      // Active offers (status = "available")
      db.select({ count: sql<number>`COUNT(*)` })
        .from(helpOffers)
        .where(eq(helpOffers.status, 'available')),

      // Requests by category
      db.select({ 
        category: helpRequests.category,
        count: sql<number>`COUNT(*)`.as('count')
      })
        .from(helpRequests)
        .groupBy(helpRequests.category),

      // Offers by category
      db.select({ 
        category: helpOffers.category,
        count: sql<number>`COUNT(*)`.as('count')
      })
        .from(helpOffers)
        .groupBy(helpOffers.category),

      // Requests by urgency
      db.select({ 
        urgency: helpRequests.urgency,
        count: sql<number>`COUNT(*)`.as('count')
      })
        .from(helpRequests)
        .groupBy(helpRequests.urgency)
    ]);

    // Combine results into response object
    const statistics = {
      totalRequests: totalRequestsResult[0].count,
      totalOffers: totalOffersResult[0].count,
      totalUsers: totalUsersResult[0].count,
      totalMessages: totalMessagesResult[0].count,
      activeRequests: activeRequestsResult[0].count,
      activeOffers: activeOffersResult[0].count,
      requestsByCategory: requestsByCategoryResult.map(r => ({
        category: r.category,
        count: r.count
      })),
      offersByCategory: offersByCategoryResult.map(o => ({
        category: o.category,
        count: o.count
      })),
      requestsByUrgency: requestsByUrgencyResult.map(r => ({
        urgency: r.urgency,
        count: r.count
      }))
    };

    return NextResponse.json(statistics, { status: 200 });

  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}