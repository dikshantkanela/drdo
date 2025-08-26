import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Project from '../models/Project.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected for seeding');
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    process.exit(1);
  }
};

const seedUsers = async () => {
  try {
    // Clear existing users
    await User.deleteMany({});
    console.log('🗑️  Cleared existing users');

    // Hash passwords
    const salt = await bcrypt.genSalt(12);
    
    const users = [
      {
        username: 'admin',
        password: await bcrypt.hash('admin123', salt),
        department: 'IT',
        role: 'admin',
        email: 'admin@sspl.drdo.in',
        profile: {
          firstName: 'System',
          lastName: 'Administrator',
          designation: 'System Admin',
          employeeId: 'SSPL001'
        },
        isActive: true
      },
      {
        username: 'scientist1',
        password: await bcrypt.hash('sci123', salt),
        department: 'VLSI',
        role: 'scientist',
        email: 'scientist1@sspl.drdo.in',
        profile: {
          firstName: 'Dr. Rajesh',
          lastName: 'Kumar',
          designation: 'Senior Scientist',
          employeeId: 'SSPL002'
        },
        isActive: true
      },
      {
        username: 'hr_user',
        password: await bcrypt.hash('hr123', salt),
        department: 'HR',
        role: 'user',
        email: 'hr@sspl.drdo.in',
        profile: {
          firstName: 'Priya',
          lastName: 'Sharma',
          designation: 'HR Manager',
          employeeId: 'SSPL003'
        },
        isActive: true
      },
      {
        username: 'researcher1',
        password: await bcrypt.hash('res123', salt),
        department: 'Nanotechnology',
        role: 'researcher',
        email: 'researcher1@sspl.drdo.in',
        profile: {
          firstName: 'Dr. Anita',
          lastName: 'Singh',
          designation: 'Research Associate',
          employeeId: 'SSPL004'
        },
        isActive: true
      },
      {
        username: 'scientist2',
        password: await bcrypt.hash('sci456', salt),
        department: 'IT',
        role: 'scientist',
        email: 'scientist2@sspl.drdo.in',
        profile: {
          firstName: 'Amit',
          lastName: 'Patel',
          designation: 'Principal Scientist',
          employeeId: 'SSPL005'
        },
        isActive: true
      }
    ];

    const createdUsers = await User.insertMany(users);
    console.log(`✅ Created ${createdUsers.length} users`);
    return createdUsers;

  } catch (error) {
    console.error('❌ Error seeding users:', error);
    throw error;
  }
};

const seedProjects = async (users) => {
  try {
    // Clear existing projects
    await Project.deleteMany({});
    console.log('🗑️  Cleared existing projects');

    const adminUser = users.find(u => u.role === 'admin');
    const scientist1 = users.find(u => u.username === 'scientist1');
    const scientist2 = users.find(u => u.username === 'scientist2');
    const researcher1 = users.find(u => u.username === 'researcher1');

    const projects = [
      {
        title: 'VLSI Circuit Design Optimization',
        description: 'Development of optimized VLSI circuits for defence applications with focus on power efficiency and performance enhancement.',
        projectId: 'VL24001',
        department: 'VLSI',
        category: 'vlsi-design',
        priority: 'high',
        status: 'active',
        progress: 75,
        startDate: new Date('2024-01-15'),
        expectedEndDate: new Date('2024-08-30'),
        projectLead: scientist1._id,
        teamMembers: [
          { user: researcher1._id, role: 'researcher' }
        ],
        budget: {
          allocated: 500000,
          spent: 375000,
          currency: 'INR'
        },
        milestones: [
          {
            title: 'Circuit Design Phase',
            description: 'Complete initial circuit design and simulation',
            targetDate: new Date('2024-03-30'),
            completedDate: new Date('2024-03-25'),
            status: 'completed'
          },
          {
            title: 'Prototype Development',
            description: 'Develop and test prototype circuits',
            targetDate: new Date('2024-06-30'),
            status: 'in-progress'
          }
        ],
        tags: ['vlsi', 'circuit-design', 'optimization', 'defence'],
        visibility: 'department'
      },
      {
        title: 'Nanotechnology Material Research',
        description: 'Research and development of novel nanomaterials for semiconductor applications in extreme environments.',
        projectId: 'NT24002',
        department: 'Nanotechnology',
        category: 'materials-research',
        priority: 'medium',
        status: 'active',
        progress: 45,
        startDate: new Date('2024-02-01'),
        expectedEndDate: new Date('2024-12-31'),
        projectLead: researcher1._id,
        teamMembers: [
          { user: scientist1._id, role: 'consultant' }
        ],
        budget: {
          allocated: 750000,
          spent: 225000,
          currency: 'INR'
        },
        milestones: [
          {
            title: 'Literature Review',
            description: 'Complete comprehensive literature review',
            targetDate: new Date('2024-03-15'),
            completedDate: new Date('2024-03-10'),
            status: 'completed'
          },
          {
            title: 'Material Synthesis',
            description: 'Synthesize target nanomaterials',
            targetDate: new Date('2024-07-30'),
            status: 'in-progress'
          }
        ],
        tags: ['nanotechnology', 'materials', 'research', 'semiconductors'],
        visibility: 'public'
      },
      {
        title: 'IT Infrastructure Modernization',
        description: 'Modernization of IT infrastructure including server upgrades, network security enhancements, and cloud migration.',
        projectId: 'IT24003',
        department: 'IT',
        category: 'software-development',
        priority: 'high',
        status: 'active',
        progress: 60,
        startDate: new Date('2024-01-01'),
        expectedEndDate: new Date('2024-09-30'),
        projectLead: scientist2._id,
        teamMembers: [
          { user: adminUser._id, role: 'technical-lead' }
        ],
        budget: {
          allocated: 1000000,
          spent: 450000,
          currency: 'INR'
        },
        milestones: [
          {
            title: 'Infrastructure Assessment',
            description: 'Complete current infrastructure assessment',
            targetDate: new Date('2024-02-28'),
            completedDate: new Date('2024-02-20'),
            status: 'completed'
          },
          {
            title: 'Server Migration',
            description: 'Migrate critical servers to new infrastructure',
            targetDate: new Date('2024-06-30'),
            status: 'in-progress'
          }
        ],
        tags: ['it', 'infrastructure', 'modernization', 'security'],
        visibility: 'department'
      },
      {
        title: 'Data Analytics Platform Development',
        description: 'Development of a comprehensive data analytics platform for research data management and analysis.',
        projectId: 'DA24004',
        department: 'IT',
        category: 'data-analysis',
        priority: 'medium',
        status: 'planning',
        progress: 15,
        startDate: new Date('2024-03-01'),
        expectedEndDate: new Date('2024-11-30'),
        projectLead: scientist2._id,
        teamMembers: [],
        budget: {
          allocated: 600000,
          spent: 50000,
          currency: 'INR'
        },
        milestones: [
          {
            title: 'Requirements Analysis',
            description: 'Analyze requirements from all departments',
            targetDate: new Date('2024-04-30'),
            status: 'pending'
          }
        ],
        tags: ['data-analytics', 'platform', 'research', 'management'],
        visibility: 'public'
      }
    ];

    // Add some experiments to the first project
    projects[0].experiments = [
      {
        title: 'Power Consumption Analysis',
        description: 'Analyze power consumption patterns in different circuit configurations',
        methodology: 'Use simulation tools to measure power consumption under various load conditions',
        parameters: [
          { name: 'Supply Voltage', value: 3.3, unit: 'V', description: 'Operating voltage' },
          { name: 'Clock Frequency', value: 100, unit: 'MHz', description: 'System clock frequency' }
        ],
        results: [
          { parameter: 'Average Power', value: 150, unit: 'mW', notes: 'Under normal load conditions' },
          { parameter: 'Peak Power', value: 300, unit: 'mW', notes: 'During maximum processing load' }
        ],
        status: 'completed',
        startDate: new Date('2024-02-01'),
        completedDate: new Date('2024-02-28'),
        conductedBy: [scientist1._id]
      }
    ];

    const createdProjects = await Project.insertMany(projects);
    console.log(`✅ Created ${createdProjects.length} projects`);

  } catch (error) {
    console.error('❌ Error seeding projects:', error);
    throw error;
  }
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    await connectDB();
    
    const users = await seedUsers();
    await seedProjects(users);
    
    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📋 Created test users:');
    console.log('   Admin: admin / admin123 / IT');
    console.log('   Scientist: scientist1 / sci123 / VLSI');
    console.log('   HR User: hr_user / hr123 / HR');
    console.log('   Researcher: researcher1 / res123 / Nanotechnology');
    console.log('   IT Scientist: scientist2 / sci456 / IT');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();