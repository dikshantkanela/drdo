import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const milestoneSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Milestone title is required'],
    trim: true,
    maxlength: [200, 'Milestone title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Milestone description cannot exceed 1000 characters']
  },
  targetDate: {
    type: Date,
    required: [true, 'Target date is required']
  },
  completedDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  assignedTo: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  }
}, {
  timestamps: true
});

const experimentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Experiment title is required'],
    trim: true,
    maxlength: [200, 'Experiment title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Experiment description is required'],
    trim: true,
    maxlength: [2000, 'Experiment description cannot exceed 2000 characters']
  },
  methodology: {
    type: String,
    trim: true,
    maxlength: [3000, 'Methodology cannot exceed 3000 characters']
  },
  parameters: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    value: mongoose.Schema.Types.Mixed,
    unit: {
      type: String,
      trim: true
    },
    description: {
      type: String,
      trim: true
    }
  }],
  results: [{
    parameter: {
      type: String,
      required: true,
      trim: true
    },
    value: mongoose.Schema.Types.Mixed,
    unit: {
      type: String,
      trim: true
    },
    notes: {
      type: String,
      trim: true
    }
  }],
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  completedDate: {
    type: Date
  },
  conductedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }]
}, {
  timestamps: true
});

const documentSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: [true, 'Filename is required'],
    trim: true
  },
  originalName: {
    type: String,
    required: [true, 'Original name is required'],
    trim: true
  },
  mimetype: {
    type: String,
    required: [true, 'MIME type is required']
  },
  size: {
    type: Number,
    required: [true, 'File size is required']
  },
  path: {
    type: String,
    required: [true, 'File path is required']
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Uploaded by user is required']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Document description cannot exceed 500 characters']
  },
  category: {
    type: String,
    enum: ['research-paper', 'report', 'presentation', 'data', 'image', 'other'],
    default: 'other'
  }
}, {
  timestamps: true
});

const teamMemberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  role: {
    type: String,
    enum: ['member', 'researcher', 'consultant', 'technical-lead', 'coordinator'],
    default: 'member'
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  responsibilities: [{
    type: String,
    trim: true
  }]
});

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Project title is required'],
    trim: true,
    minlength: [3, 'Project title must be at least 3 characters long'],
    maxlength: [200, 'Project title cannot exceed 200 characters']
  },
  
  description: {
    type: String,
    required: [true, 'Project description is required'],
    trim: true,
    minlength: [10, 'Project description must be at least 10 characters long'],
    maxlength: [2000, 'Project description cannot exceed 2000 characters']
  },
  
  projectId: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    maxlength: [20, 'Project ID cannot exceed 20 characters']
  },
  
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: {
      values: ['IT', 'HR', 'VLSI', 'Nanotechnology', 'Research', 'Other'],
      message: '{VALUE} is not a valid department'
    }
  },
  
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: [
        'semiconductor-devices',
        'vlsi-design', 
        'nanotechnology',
        'materials-research',
        'circuit-analysis',
        'software-development',
        'data-analysis',
        'other'
      ],
      message: '{VALUE} is not a valid category'
    }
  },
  
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  
  status: {
    type: String,
    enum: ['planning', 'active', 'on-hold', 'completed', 'cancelled'],
    default: 'planning'
  },
  
  progress: {
    type: Number,
    min: [0, 'Progress cannot be less than 0'],
    max: [100, 'Progress cannot be more than 100'],
    default: 0
  },
  
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  
  expectedEndDate: {
    type: Date,
    required: [true, 'Expected end date is required'],
    validate: {
      validator: function(value) {
        return this.startDate ? value > this.startDate : true;
      },
      message: 'Expected end date must be after start date'
    }
  },
  
  actualEndDate: {
    type: Date
  },
  
  projectLead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Project lead is required']
  },
  
  teamMembers: [teamMemberSchema],
  
  budget: {
    allocated: {
      type: Number,
      min: [0, 'Allocated budget cannot be negative'],
      default: 0
    },
    spent: {
      type: Number,
      min: [0, 'Spent budget cannot be negative'],
      default: 0
    },
    currency: {
      type: String,
      enum: ['INR', 'USD', 'EUR'],
      default: 'INR'
    }
  },
  
  milestones: [milestoneSchema],
  
  experiments: [experimentSchema],
  
  documents: [documentSchema],
  
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  
  visibility: {
    type: String,
    enum: ['public', 'department', 'team', 'private'],
    default: 'department'
  },
  
  isArchived: {
    type: Boolean,
    default: false
  },
  
  archivedAt: {
    type: Date
  },
  
  archivedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  lastActivity: {
    type: Date,
    default: Date.now
  },
  
  lastUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  notes: {
    type: String,
    trim: true,
    maxlength: [3000, 'Notes cannot exceed 3000 characters']
  },
  
  objectives: [{
    type: String,
    trim: true,
    maxlength: [500, 'Objective cannot exceed 500 characters']
  }],
  
  risks: [{
    description: {
      type: String,
      required: true,
      trim: true
    },
    impact: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    probability: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    mitigation: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ['identified', 'monitoring', 'mitigated', 'occurred'],
      default: 'identified'
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
projectSchema.index({ department: 1, status: 1 });
projectSchema.index({ projectLead: 1 });
projectSchema.index({ 'teamMembers.user': 1 });
projectSchema.index({ startDate: 1, expectedEndDate: 1 });
projectSchema.index({ tags: 1 });
projectSchema.index({ category: 1 });
projectSchema.index({ projectId: 1 }, { unique: true, sparse: true });
projectSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Virtual for project duration
projectSchema.virtual('duration').get(function() {
  if (this.actualEndDate) {
    return Math.ceil((this.actualEndDate - this.startDate) / (1000 * 60 * 60 * 24));
  } else if (this.expectedEndDate) {
    return Math.ceil((this.expectedEndDate - this.startDate) / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Virtual for days remaining
projectSchema.virtual('daysRemaining').get(function() {
  if (this.status === 'completed' || this.status === 'cancelled') {
    return 0;
  }
  const now = new Date();
  const remaining = Math.ceil((this.expectedEndDate - now) / (1000 * 60 * 60 * 24));
  return remaining > 0 ? remaining : 0;
});

// Virtual for budget utilization percentage
projectSchema.virtual('budgetUtilization').get(function() {
  if (this.budget.allocated > 0) {
    return Math.round((this.budget.spent / this.budget.allocated) * 100);
  }
  return 0;
});

// Virtual for team size
projectSchema.virtual('teamSize').get(function() {
  return (this.teamMembers?.length || 0) + 1; // +1 for project lead
});

// Pre-save middleware to generate project ID
projectSchema.pre('save', async function(next) {
  if (!this.projectId && this.isNew) {
    const year = new Date().getFullYear().toString().slice(-2);
    const deptCode = this.department.substring(0, 2).toUpperCase();
    const random = Math.floor(Math.random() * 9000) + 1000;
    this.projectId = `${deptCode}${year}${random}`;
  }
  next();
});

// Pre-save middleware to update last activity
projectSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.lastActivity = new Date();
  }
  next();
});

// Pre-save middleware to set actual end date when status changes to completed
projectSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'completed' && !this.actualEndDate) {
    this.actualEndDate = new Date();
  }
  next();
});

// Static method to find projects by department
projectSchema.statics.findByDepartment = function(department) {
  return this.find({ department, isArchived: false });
};

// Static method to find active projects
projectSchema.statics.findActive = function() {
  return this.find({ status: 'active', isArchived: false });
};

// Method to add team member
projectSchema.methods.addTeamMember = function(userId, role = 'member') {
  // Check if user is already a team member
  const existingMember = this.teamMembers.find(member => 
    member.user.toString() === userId.toString()
  );
  
  if (existingMember) {
    throw new Error('User is already a team member');
  }
  
  this.teamMembers.push({ user: userId, role });
  return this.save();
};

// Method to remove team member
projectSchema.methods.removeTeamMember = function(userId) {
  this.teamMembers = this.teamMembers.filter(member => 
    member.user.toString() !== userId.toString()
  );
  return this.save();
};

// Method to update progress
projectSchema.methods.updateProgress = function(progress) {
  this.progress = Math.max(0, Math.min(100, progress));
  if (this.progress === 100 && this.status !== 'completed') {
    this.status = 'completed';
  }
  return this.save();
};

// Method to check if user has access
projectSchema.methods.hasAccess = function(user) {
  // Admin can access all projects
  if (user.role === 'admin') {
    return true;
  }
  
  // Project lead has access
  if (this.projectLead.toString() === user._id.toString()) {
    return true;
  }
  
  // Team members have access
  const isTeamMember = this.teamMembers.some(member => 
    member.user.toString() === user._id.toString()
  );
  if (isTeamMember) {
    return true;
  }
  
  // Department visibility
  if (this.visibility === 'department' && this.department === user.department) {
    return true;
  }
  
  // Public visibility
  if (this.visibility === 'public') {
    return true;
  }
  
  return false;
};

// Add pagination plugin
projectSchema.plugin(mongoosePaginate);
const Project =  mongoose.models.Project || mongoose.model("Project", projectSchema);

export default Project;