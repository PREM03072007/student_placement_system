import mongoose from 'mongoose';

const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  organization: { type: String, required: true },
  year: { type: Number, required: true },
  expiryDate: { type: String }, // e.g., "2028-12" or "No Expiry"
  category: { type: String, default: 'Software' }, // e.g., Cloud, Frontend
});

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  technologies: [{ type: String }],
  githubLink: { type: String },
  demoLink: { type: String },
});

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT'],
    },
    batch: {
      type: Number,
      required: [true, 'Graduation year (batch) is required'],
    },
    cgpa: {
      type: Number,
      required: [true, 'CGPA is required'],
      min: [0, 'CGPA cannot be negative'],
      max: [10, 'CGPA cannot exceed 10.0'],
    },
    backlogs: {
      type: Number,
      default: 0,
      min: [0, 'Backlogs cannot be negative'],
    },
    skills: [{ type: String, trim: true }],
    certifications: [certificationSchema],
    projects: [projectSchema],
    resumeUrl: {
      type: String,
      default: '',
    },
    resumeVersion: {
      type: Number,
      default: 0,
    },
    placementStatus: {
      type: String,
      enum: ['Unplaced', 'In-Process', 'Placed'],
      default: 'Unplaced',
    },
    linkedInUrl: {
      type: String,
      default: '',
    },
    portfolioSlug: {
      type: String,
      default: '',
    },
    // New metrics sections
    codingPerformance: {
      rank: { type: Number, default: 999 },
      problemsSolved: { type: Number, default: 0 },
      contestScore: { type: Number, default: 1200 },
    },
    aptitudeProgress: {
      quant: { type: Number, default: 60 },
      logical: { type: Number, default: 60 },
      verbal: { type: Number, default: 60 },
    },
    mockInterviewReports: [{
      role: { type: String, default: 'Generalist Software Engineer' },
      technicalScore: { type: Number, default: 70 },
      communicationScore: { type: Number, default: 70 },
      date: { type: Date, default: Date.now },
    }],
    achievements: [{
      badgeName: { type: String },
      icon: { type: String }, // e.g., "🏆", "💻"
      description: { type: String },
      date: { type: Date, default: Date.now },
    }],
  },
  { timestamps: true }
);

// Pre-save to set portfolioSlug automatically from roll number if empty
studentSchema.pre('save', function (next) {
  if (!this.portfolioSlug && this.rollNumber) {
    this.portfolioSlug = this.rollNumber.toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  next();
});

const Student = mongoose.model('Student', studentSchema);
export default Student;
