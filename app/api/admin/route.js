import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectDB } from '../../../lib/mongodb';
import Order from '../../../models/Order';
import { exportAllLeadsXlsx, exportAllLeadsCsv } from '../../../lib/reports/dailyLeadsReport';
import { CALLBACK_STAGES, isCallbackRequest } from '../../../lib/lead-status';
import {
  ADMIN_USER,
  ADMIN_PASS,
  computeAdminAuthToken as computeAuthToken,
  verifyAdminAuth as verifyAuth,
} from '../../../lib/admin-auth';

/**
 * GET /api/admin
 * Checks session and returns all orders with summary metrics.
 * GET /api/admin?export=xlsx downloads every lead as an Excel workbook.
 */
export async function GET(req) {
  if (!verifyAuth(req)) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  try {
    if (req.nextUrl.searchParams.get('export') === 'csv') {
      const { content, filename } = await exportAllLeadsCsv();
      return new NextResponse(Buffer.from(content, 'utf-8'), {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    if (req.nextUrl.searchParams.get('export') === 'xlsx') {
      const { buffer, filename } = await exportAllLeadsXlsx();
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    await connectDB();

    const limitParam = req.nextUrl.searchParams.get('limit');
    const parsedLimit = limitParam === 'all' ? 0 : Math.min(Math.max(parseInt(limitParam || '100', 10) || 100, 1), 2000);

    const ORDER_PROJECTION =
      'orderId paymentId status failureReason amount amountInRupees currency service email customerName customerEmail customerPhone customerCompany customerGst gstNumber selectedPackage packageId interestedPlan customer notes attribution callStatus callNotes calledAt reminderSentAt createdAt paidAt failedAt createdAtIST paidAtIST failedAtIST';

    let ordersQuery = Order.find({}).sort({ createdAt: -1 }).select(ORDER_PROJECTION);
    if (parsedLimit > 0) {
      ordersQuery = ordersQuery.limit(parsedLimit);
    }

    const [orders, aggStats] = await Promise.all([
      ordersQuery.lean(),
      Order.aggregate([
        {
          $group: {
            _id: null,
            totalBookings: { $sum: 1 },
            totalPaid: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
            totalCallbacks: {
              $sum: {
                $cond: [{ $in: ['$notes.lead_stage', CALLBACK_STAGES] }, 1, 0],
              },
            },
            totalRevenue: {
              $sum: {
                $cond: [
                  { $eq: ['$status', 'paid'] },
                  { $ifNull: ['$amountInRupees', { $round: [{ $divide: [{ $ifNull: ['$amount', 0] }, 100] }, 0] }] },
                  0,
                ],
              },
            },
            pendingCalls: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      {
                        $or: [
                          { $eq: ['$status', 'paid'] },
                          { $in: ['$notes.lead_stage', CALLBACK_STAGES] },
                        ],
                      },
                      { $eq: [{ $ifNull: ['$callStatus', 'pending'] }, 'pending'] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            completedCalls: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      {
                        $or: [
                          { $eq: ['$status', 'paid'] },
                          { $in: ['$notes.lead_stage', CALLBACK_STAGES] },
                        ],
                      },
                      { $ne: [{ $ifNull: ['$callStatus', 'pending'] }, 'pending'] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            totalFailed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
            totalAbandoned: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ['$status', 'abandoned'] },
                      { $not: [{ $in: ['$notes.lead_stage', CALLBACK_STAGES] }] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    const stats = aggStats[0] || {
      totalBookings: 0,
      totalPaid: 0,
      totalCallbacks: 0,
      totalRevenue: 0,
      pendingCalls: 0,
      completedCalls: 0,
      totalFailed: 0,
      totalAbandoned: 0,
    };

    const normalizedOrders = orders.map((order) => {
      const callStatus = order.callStatus || 'pending';

      return {
        _id: order._id?.toString(),
        orderId: order.orderId,
        paymentId: order.paymentId || '',
        status: order.status || 'created',
        failureReason:
          order.failureReason ||
          (isCallbackRequest(order)
            ? ''
            : order.status === 'abandoned'
              ? 'Left in enquiry form before submitting'
              : ''),
        amount: order.amountInRupees || Math.round((order.amount || 0) / 100),
        currency: order.currency || 'INR',
        service: order.service || 'Strategic Business Consultancy',
        customerName: order.customer?.name || order.customerName || 'Valued Client',
        customerEmail: order.customer?.email || order.customerEmail || order.email || '',
        customerPhone: order.customer?.phone || order.customerPhone || '',
        customerCompany: order.customer?.company || order.customerCompany || '',
        customerGst: order.customerGst || order.gstNumber || order.customer?.gstNumber || order.notes?.gst_number || '',
        selectedPackage: order.selectedPackage || order.notes?.selected_package || '',
        interestedPlan: order.interestedPlan || order.notes?.interested_plan || '',
        callStatus: callStatus,
        callNotes: order.callNotes || '',
        calledAt: order.calledAt || null,
        reminderSentAt: order.reminderSentAt || null,
        createdAt: order.createdAt || null,
        paidAt: order.paidAt || null,
        failedAt: order.failedAt || null,
        createdAtIST: order.createdAtIST || '',
        paidAtIST: order.paidAtIST || '',
        failedAtIST: order.failedAtIST || '',
        notes: order.notes || {},
        attribution: order.attribution || {
          source: order.notes?.utm_source || 'direct',
          medium: order.notes?.utm_medium || 'none',
          campaign: order.notes?.utm_campaign || 'none',
          landingPage: order.notes?.landing_page || '/',
        },
      };
    });

    return NextResponse.json({
      authenticated: true,
      metrics: {
        totalBookings: stats.totalBookings,
        totalPaid: stats.totalPaid,
        totalCallbacks: stats.totalCallbacks ?? 0,
        totalRevenue: stats.totalRevenue,
        pendingCalls: stats.pendingCalls,
        completedCalls: stats.completedCalls,
        totalFailed: stats.totalFailed,
        totalAbandoned: stats.totalAbandoned,
      },
      hasMore: stats.totalBookings > normalizedOrders.length,
      orders: normalizedOrders,
    });
  } catch (error) {
    console.error('[Admin API] Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to retrieve orders' }, { status: 500 });
  }
}

/**
 * POST /api/admin
 * Handles login, logout, and call status updates.
 */
export async function POST(req) {
  try {
    const body = await req.json();
    const { action } = body;

    // 1. Action: Login
    if (action === 'login') {
      const { username, password } = body;
      if (username === ADMIN_USER && password === ADMIN_PASS) {
        const token = computeAuthToken(ADMIN_USER);
        const res = NextResponse.json({ success: true, message: 'Logged in successfully' });
        res.cookies.set('rgc_admin_token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          maxAge: 60 * 60 * 24 * 7, // 7 days
        });
        return res;
      }
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    // 2. Action: Logout
    if (action === 'logout') {
      const res = NextResponse.json({ success: true, message: 'Logged out successfully' });
      res.cookies.delete('rgc_admin_token');
      return res;
    }

    // 3. Action: Update Call Status
    if (action === 'update_call') {
      if (!verifyAuth(req)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const { orderId, callStatus, callNotes } = body;
      if (!orderId) {
        return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
      }

      await connectDB();
      const updateData = {};
      if (callStatus !== undefined) {
        updateData.callStatus = callStatus;
        if (callStatus !== 'pending') {
          updateData.calledAt = new Date();
        }
      }
      if (callNotes !== undefined) {
        updateData.callNotes = callNotes;
      }

      const updated = await Order.findOneAndUpdate(
        { orderId },
        { $set: updateData },
        { new: true }
      ).lean();

      if (!updated) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        orderId,
        callStatus: updated.callStatus,
        callNotes: updated.callNotes,
        calledAt: updated.calledAt,
      });
    }

    // 4. Action: Delete Order / Invoice data
    if (action === 'delete_order') {
      if (!verifyAuth(req)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const { orderId } = body;
      if (!orderId) {
        return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
      }

      await connectDB();
      const deleted = await Order.findOneAndDelete({ orderId });

      if (!deleted) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }

      return NextResponse.json({ success: true, orderId });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('[Admin API] Action error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}
