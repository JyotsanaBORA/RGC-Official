import mongoose from 'mongoose';

const JobApplicationSchema = new mongoose.Schema(
  {
    applicationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobPosting',
      default: null,
      index: true,
    },
    positionTitle: {
      type: String,
      default: 'General Application',
      index: true,
    },
    positionSlug: {
      type: String,
      default: 'general-pool',
      index: true,
    },
    // Virtual folder in DB CV bucket, e.g. "cv/bpo-team-lead"
    cvFolder: {
      type: String,
      default: 'cv/general-pool',
      index: true,
    },

    // Candidate details
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    fullName: { type: String, default: '' },
    email: { type: String, default: '', index: true },
    phone: { type: String, default: '', index: true },
    location: { type: String, default: '' },
    experienceYears: { type: String, default: '' },
    currentCtc: { type: String, default: '' },
    expectedCtc: { type: String, default: '' },
    noticePeriod: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
    coverNote: { type: String, default: '' },

    // CV file metadata stored in MongoDB GridFS bucket "cv"
    cvFileId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    cvFileName: { type: String, default: '' },
    cvStoredPath: { type: String, default: '' },
    cvMimeType: { type: String, default: '' },
    cvSizeBytes: { type: Number, default: 0 },

    // Pipeline & Lead status
    status: {
      type: String,
      enum: ['draft_abandoned', 'submitted', 'shortlisted', 'interview', 'hired', 'rejected'],
      default: 'draft_abandoned',
      index: true,
    },
    hrNotes: { type: String, default: '' },
    createdAtIST: { type: String, default: '' },
    submittedAt: { type: Date, default: null },
    submittedAtIST: { type: String, default: '' },

    // Meta Ads & Google Analytics Attribution
    attribution: {
      source: { type: String, default: 'direct', index: true },
      medium: { type: String, default: 'none' },
      campaign: { type: String, default: 'none', index: true },
      content: { type: String, default: '' },
      term: { type: String, default: '' },
      fbclid: { type: String, default: '' },
      gclid: { type: String, default: '' },
      landingPage: { type: String, default: '' },
      referrer: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

JobApplicationSchema.index({ status: 1, createdAt: -1 });
JobApplicationSchema.index({ status: 1, email: 1, createdAt: -1 });
JobApplicationSchema.index({ status: 1, phone: 1, createdAt: -1 });

export default mongoose.models.JobApplication || mongoose.model('JobApplication', JobApplicationSchema);
