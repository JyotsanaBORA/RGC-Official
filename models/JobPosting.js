import mongoose from 'mongoose';

const JobPostingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      trim: true,
    },
    department: {
      type: String,
      default: 'Operations',
      trim: true,
    },
    location: {
      type: String,
      default: 'Gurugram / On-Site',
      trim: true,
    },
    employmentType: {
      type: String,
      default: 'Full-Time',
      trim: true,
    },
    experience: {
      type: String,
      default: '0–3 Years',
      trim: true,
    },
    salaryRange: {
      type: String,
      default: 'Competitive + Incentives',
      trim: true,
    },
    openings: {
      type: Number,
      default: 1,
    },
    description: {
      type: String,
      default: '',
    },
    highlights: {
      type: [String],
      default: [],
    },
    cvFolder: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.JobPosting || mongoose.model('JobPosting', JobPostingSchema);
