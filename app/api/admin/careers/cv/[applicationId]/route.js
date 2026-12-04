import { NextResponse } from 'next/server';
import { connectDB } from '../../../../../../lib/mongodb';
import { verifyAdminAuth } from '../../../../../../lib/admin-auth';
import JobApplication from '../../../../../../models/JobApplication';
import { downloadCvFromGridFS } from '../../../../../../lib/cv-storage';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/careers/cv/[applicationId]
 * Authenticated download / inline preview of a candidate CV stored in MongoDB GridFS.
 * Pass ?preview=1 to display PDF inline in browser.
 */
export async function GET(req, { params }) {
  if (!verifyAdminAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { applicationId } = params;
    await connectDB();

    const app = await JobApplication.findOne({ applicationId }).lean();
    if (!app || !app.cvFileId) {
      return NextResponse.json({ error: 'CV file not found for this application.' }, { status: 404 });
    }

    const file = await downloadCvFromGridFS(app.cvFileId);
    if (!file) {
      return NextResponse.json({ error: 'CV binary missing in storage.' }, { status: 404 });
    }

    const isPreview = req.nextUrl.searchParams.get('preview') === '1';
    const disposition = isPreview ? 'inline' : 'attachment';
    const safeFilename = (app.cvFileName || file.filename || 'resume.pdf').replace(/["\r\n]/g, '');

    return new NextResponse(file.buffer, {
      status: 200,
      headers: {
        'Content-Type': app.cvMimeType || file.contentType || 'application/octet-stream',
        'Content-Disposition': `${disposition}; filename="${safeFilename}"`,
        'Content-Length': String(file.buffer.length),
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('[Admin CV Download API] Error:', error);
    return NextResponse.json({ error: 'Failed to retrieve CV file.' }, { status: 500 });
  }
}
