import express from 'express';
import { body, validationResult } from 'express-validator';
import Project from '../models/Project.js';
import { authenticate, authorize, checkPermission, checkOwnership } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const validateProject = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  
  body('department')
    .isIn(['IT', 'HR', 'VLSI', 'Nanotechnology', 'Research', 'Other'])
    .withMessage('Invalid department selected'),
  
  body('category')
    .isIn(['semiconductor-devices', 'vlsi-design', 'nanotechnology', 'materials-research', 'circuit-analysis', 'software-development', 'data-analysis', 'other'])
    .withMessage('Invalid category selected'),
  
  body('startDate')
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  
  body('expectedEndDate')
    .isISO8601()
    .withMessage('Expected end date must be a valid date')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.startDate)) {
        throw new Error('Expected end date must be after start date');
      }
      return true;
    })
];

// @route   GET /api/projects
// @desc    Get all projects (with filtering)
// @access  Private
router.get('/', authenticate, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      department,
      status,
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    let query = { isArchived: false };

    // Department filter - users can only see their department unless admin
    if (req.user.role !== 'admin') {
      query.department = req.user.department;
    } else if (department) {
      query.department = department;
    }

    if (status) {
      query.status = status;
    }

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort,
      populate: [
        { path: 'projectLead', select: 'username profile.firstName profile.lastName' },
        { path: 'teamMembers.user', select: 'username profile.firstName profile.lastName' }
      ]
    };

    const projects = await Project.paginate(query, options);

    res.json({
      success: true,
      data: projects
    });

  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching projects'
    });
  }
});

// @route   GET /api/projects/stats
// @desc    Get project statistics
// @access  Private
router.get('/stats', authenticate, async (req, res) => {
  try {
    let matchQuery = { isArchived: false };
    
    // Non-admin users can only see their department stats
    if (req.user.role !== 'admin') {
      matchQuery.department = req.user.department;
    }

    const stats = await Project.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalProjects: { $sum: 1 },
          activeProjects: {
            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
          },
          completedProjects: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          avgProgress: { $avg: '$progress' },
          totalBudgetAllocated: { $sum: '$budget.allocated' },
          totalBudgetSpent: { $sum: '$budget.spent' }
        }
      }
    ]);

    const departmentStats = await Project.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
          avgProgress: { $avg: '$progress' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          totalProjects: 0,
          activeProjects: 0,
          completedProjects: 0,
          avgProgress: 0,
          totalBudgetAllocated: 0,
          totalBudgetSpent: 0
        },
        byDepartment: departmentStats
      }
    });

  } catch (error) {
    console.error('Get project stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching project statistics'
    });
  }
});

// @route   GET /api/projects/:id
// @desc    Get single project by ID
// @access  Private
router.get('/:id', authenticate, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('projectLead', 'username profile.firstName profile.lastName department')
      .populate('teamMembers.user', 'username profile.firstName profile.lastName department')
      .populate('experiments.conductedBy', 'username profile.firstName profile.lastName')
      .populate('documents.uploadedBy', 'username profile.firstName profile.lastName');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check access permissions
    const hasAccess = req.user.role === 'admin' ||
                     project.projectLead._id.toString() === req.user._id.toString() ||
                     project.teamMembers.some(member => member.user._id.toString() === req.user._id.toString()) ||
                     (project.visibility === 'department' && project.department === req.user.department) ||
                     project.visibility === 'public';

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this project'
      });
    }

    res.json({
      success: true,
      data: project
    });

  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching project'
    });
  }
});

// @route   POST /api/projects
// @desc    Create new project
// @access  Private (with permission check)
router.post(
  '/',
  [
    authenticate,
    // Allow admins or check permission for others
    (req, res, next) => {
      if (req.user.role === 'admin') return next();
      checkPermission('canCreateProjects')(req, res, next);
    },
    validateProject
  ], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

 const projectData = {
  ...req.body,
  projectLead: req.user._id,
  lastUpdatedBy: req.user._id,
  projectId: `PRJ-${Math.floor(Math.random() * 1000000)}` // <-- add this
};

    const project = new Project(projectData);
    await project.save();

    await project.populate([
      { path: 'projectLead', select: 'username profile.firstName profile.lastName' },
      { path: 'teamMembers.user', select: 'username profile.firstName profile.lastName' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });

  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating project'
    });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private (project lead or admin)
router.put('/:id', [
  authenticate,
  checkOwnership(Project, 'id'),
  validateProject
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const updateData = {
      ...req.body,
      lastUpdatedBy: req.user._id,
      lastActivity: new Date()
    };

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate([
      { path: 'projectLead', select: 'username profile.firstName profile.lastName' },
      { path: 'teamMembers.user', select: 'username profile.firstName profile.lastName' }
    ]);

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: project
    });

  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating project'
    });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete (archive) project
// @access  Private (project lead or admin)
router.delete('/:id', [
  authenticate,
  checkOwnership(Project, 'id')
], async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      {
        isArchived: true,
        archivedAt: new Date(),
        archivedBy: req.user._id
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Project archived successfully',
      data: project
    });

  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Error archiving project'
    });
  }
});

// @route   POST /api/projects/:id/team
// @desc    Add team member to project
// @access  Private (project lead or admin)
router.post('/:id/team', [
  authenticate,
  checkOwnership(Project, 'id'),
  body('userId').isMongoId().withMessage('Valid user ID is required'),
  body('role').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { userId, role = 'member' } = req.body;
    
    const project = await Project.findById(req.params.id);
    
    // Check if user is already a team member
    const existingMember = project.teamMembers.find(
      member => member.user.toString() === userId
    );

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'User is already a team member'
      });
    }

    project.teamMembers.push({ user: userId, role });
    await project.save();

    await project.populate('teamMembers.user', 'username profile.firstName profile.lastName');

    res.json({
      success: true,
      message: 'Team member added successfully',
      data: project.teamMembers
    });

  } catch (error) {
    console.error('Add team member error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding team member'
    });
  }
});

// @route   DELETE /api/projects/:id/team/:userId
// @desc    Remove team member from project
// @access  Private (project lead or admin)
router.delete('/:id/team/:userId', [
  authenticate,
  checkOwnership(Project, 'id')
], async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    project.teamMembers = project.teamMembers.filter(
      member => member.user.toString() !== req.params.userId
    );

    await project.save();
    await project.populate('teamMembers.user', 'username profile.firstName profile.lastName');

    res.json({
      success: true,
      message: 'Team member removed successfully',
      data: project.teamMembers
    });

  } catch (error) {
    console.error('Remove team member error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing team member'
    });
  }
});

export default router;