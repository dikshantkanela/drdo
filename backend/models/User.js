import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [30, 'Username cannot exceed 30 characters'],
    match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores']
  },
  
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  },
  
  email: {
    type: String,
    sparse: true, // Allows multiple null values while maintaining uniqueness for non-null values
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: {
      values: ['IT', 'HR', 'VLSI', 'Nanotechnology', 'Research', 'Other'],
      message: '{VALUE} is not a valid department'
    }
  },
  
  role: {
    type: String,
    enum: {
      values: ['admin', 'scientist', 'researcher', 'user'],
      message: '{VALUE} is not a valid role'
    },
    default: 'user'
  },
  
  profile: {
    firstName: {
      type: String,
      trim: true,
      maxlength: [50, 'First name cannot exceed 50 characters']
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    designation: {
      type: String,
      trim: true,
      maxlength: [100, 'Designation cannot exceed 100 characters']
    },
    employeeId: {
      type: String,
      trim: true,
      sparse: true,
      maxlength: [20, 'Employee ID cannot exceed 20 characters']
    },
    phoneNumber: {
      type: String,
      trim: true,
      match: [/^\+?[\d\s\-()]+$/, 'Please provide a valid phone number']
    },
    dateOfJoining: {
      type: Date,
      default: Date.now
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters']
    }
  },
  
  permissions: {
    canCreateProjects: {
      type: Boolean,
      default: function() {
        return this.role === 'admin' || this.role === 'scientist' || this.role === 'researcher';
      }
    },
    canManageUsers: {
      type: Boolean,
      default: function() {
        return this.role === 'admin';
      }
    },
    canDeleteProjects: {
      type: Boolean,
      default: function() {
        return this.role === 'admin';
      }
    },
    canViewAllDepartments: {
      type: Boolean,
      default: function() {
        return this.role === 'admin';
      }
    }
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  lastLogin: {
    type: Date
  },
  
  loginAttempts: {
    type: Number,
    default: 0
  },
  
  lockUntil: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.password;
      delete ret.loginAttempts;
      delete ret.lockUntil;
      return ret;
    }
  }
});

// Indexes for better query performance
userSchema.index({ username: 1, department: 1 });
userSchema.index({ email: 1 }, { sparse: true });
userSchema.index({ 'profile.employeeId': 1 }, { sparse: true });
userSchema.index({ department: 1, role: 1 });

// Virtual for account lock status
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to update permissions based on role
userSchema.pre('save', function(next) {
  if (this.isModified('role')) {
    this.permissions = {
      canCreateProjects: this.role === 'admin' || this.role === 'scientist' || this.role === 'researcher',
      canManageUsers: this.role === 'admin',
      canDeleteProjects: this.role === 'admin',
      canViewAllDepartments: this.role === 'admin'
    };
  }
  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!candidatePassword || !this.password) {
    return false;
  }
  
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to increment login attempts
userSchema.methods.incLoginAttempts = async function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Lock account after 5 failed attempts
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 }; // Lock for 2 hours
  }
  
  return this.updateOne(updates);
};

// Method to reset login attempts
userSchema.methods.resetLoginAttempts = async function() {
  return this.updateOne({
    $unset: {
      loginAttempts: 1,
      lockUntil: 1
    }
  });
};

// Static method to find active users
userSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

// Static method to find users by department
userSchema.statics.findByDepartment = function(department) {
  return this.find({ department, isActive: true });
};

// Static method to find users by role
userSchema.statics.findByRole = function(role) {
  return this.find({ role, isActive: true });
};

// Method to get full name
userSchema.methods.getFullName = function() {
  if (this.profile?.firstName || this.profile?.lastName) {
    return `${this.profile.firstName || ''} ${this.profile.lastName || ''}`.trim();
  }
  return this.username;
};

// Method to check if user can perform action
userSchema.methods.canPerformAction = function(action) {
  return this.permissions[action] || false;
};

const User = mongoose.model('User', userSchema);

export default User;