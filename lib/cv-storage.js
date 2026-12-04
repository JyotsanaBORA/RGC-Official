import mongoose from 'mongoose';

const CV_BUCKET_NAME = 'cv';

/**
 * Normalize a job title or slug into a clean folder-safe slug.
 */
export function toPositionSlug(input = '') {
  const slug = String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'general-pool';
}

/**
 * Canonical DB folder path for a position's CV pool.
 */
export function getCvFolderPath(positionSlug = 'general-pool') {
  return `cv/${toPositionSlug(positionSlug)}`;
}

/**
 * Sanitize uploaded filename to prevent path/header injection.
 */
export function sanitizeCvFilename(name = 'resume.pdf') {
  const base = String(name)
    .replace(/[/\\?%*:|"<>]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 120);
  return base || 'resume.pdf';
}

function getCvBucket() {
  const db = mongoose.connection?.db;
  if (!db) {
    throw new Error('MongoDB connection not ready for GridFS CV bucket.');
  }
  return new mongoose.mongo.GridFSBucket(db, { bucketName: CV_BUCKET_NAME });
}

/**
 * Upload a CV Buffer into MongoDB GridFS under bucket "cv" and folder "cv/<positionSlug>/<storedName>".
 */
export async function uploadCvToGridFS({
  buffer,
  originalName,
  contentType,
  positionSlug,
  positionTitle,
  applicationId,
}) {
  const bucket = getCvBucket();
  const folder = getCvFolderPath(positionSlug);
  const safeName = sanitizeCvFilename(originalName);
  const storedPath = `${folder}/${applicationId}_${safeName}`;

  return new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(storedPath, {
      contentType: contentType || 'application/octet-stream',
      metadata: {
        cvFolder: folder,
        positionSlug: toPositionSlug(positionSlug),
        positionTitle: positionTitle || 'General Application',
        applicationId,
        originalName: safeName,
        uploadedAt: new Date().toISOString(),
      },
    });

    uploadStream.on('error', (err) => reject(err));
    uploadStream.on('finish', () => {
      resolve({
        cvFileId: uploadStream.id,
        cvFileName: safeName,
        cvStoredPath: storedPath,
        cvFolder: folder,
        cvMimeType: contentType || 'application/octet-stream',
        cvSizeBytes: buffer.length,
      });
    });

    uploadStream.end(buffer);
  });
}

/**
 * Download a CV file from GridFS as a Buffer along with its metadata.
 */
export async function downloadCvFromGridFS(cvFileId) {
  const bucket = getCvBucket();
  const objectId = typeof cvFileId === 'string' ? new mongoose.Types.ObjectId(cvFileId) : cvFileId;

  const files = await bucket.find({ _id: objectId }).toArray();
  if (!files || files.length === 0) {
    return null;
  }
  const fileDoc = files[0];

  const buffer = await new Promise((resolve, reject) => {
    const chunks = [];
    const downloadStream = bucket.openDownloadStream(objectId);
    downloadStream.on('data', (chunk) => chunks.push(chunk));
    downloadStream.on('error', (err) => reject(err));
    downloadStream.on('end', () => resolve(Buffer.concat(chunks)));
  });

  return {
    buffer,
    filename: fileDoc.metadata?.originalName || fileDoc.filename?.split('/').pop() || 'resume.pdf',
    storedPath: fileDoc.filename,
    contentType: fileDoc.contentType || 'application/octet-stream',
    length: fileDoc.length,
  };
}

/**
 * Delete a CV file from GridFS if it exists.
 */
export async function deleteCvFromGridFS(cvFileId) {
  if (!cvFileId) return;
  try {
    const bucket = getCvBucket();
    const objectId = typeof cvFileId === 'string' ? new mongoose.Types.ObjectId(cvFileId) : cvFileId;
    await bucket.delete(objectId);
  } catch (err) {
    console.warn('[CV GridFS] Warning deleting file:', err.message);
  }
}
