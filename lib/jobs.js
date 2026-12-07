import { connectDB } from './mongodb.js';
import JobPosting from '../models/JobPosting.js';

/**
 * Open positions shown on /careers and /hiring. Positions are created, paused and
 * deleted from the Admin Portal (Hiring tab); paused positions are not returned.
 */
export async function getActiveJobs() {
  const db = await connectDB();
  if (!db) return [];

  const docs = await JobPosting.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 }).lean();

  return docs.map((j) => ({
    _id: j._id.toString(),
    title: j.title,
    slug: j.slug,
    department: j.department,
    location: j.location,
    employmentType: j.employmentType,
    experience: j.experience,
    salaryRange: j.salaryRange,
    openings: j.openings,
    description: j.description,
    highlights: j.highlights || [],
    cvFolder: j.cvFolder,
    // Plain string so the list can be passed to client components
    createdAt: j.createdAt ? new Date(j.createdAt).toISOString() : null,
  }));
}
