import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext.jsx';
import { 
  FolderOpen, 
  Search, 
  Filter, 
  Plus, 
  Calendar, 
  Users, 
  BarChart3,
  ChevronDown,
  Eye,
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  X,
  User,
  AlertCircle,
  Save
} from 'lucide-react';

export default function ProjectsPage() {
  const { user, authenticatedFetch } = useAuth();
  const [projects, setProjects] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    avgProgress: 0
  });

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state for create/edit
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: user?.department || 'IT',
    category: 'software-development',
    priority: 'medium',
    status: 'planning',
    startDate: '',
    expectedEndDate: '',
    progress: 0,
    budget: {
      allocated: 0,
      currency: 'INR'
    },
    teamMembers: [],
    tags: '',
    visibility: 'department',
    objectives: [''],
    notes: ''
  });

  // Team member search
  const [memberSearch, setMemberSearch] = useState('');
  const [availableMembers, setAvailableMembers] = useState([]);
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchStats();
    fetchUsers();
  }, [filterStatus, filterDepartment]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (filterStatus !== 'all') queryParams.append('status', filterStatus);
      if (filterDepartment !== 'all') queryParams.append('department', filterDepartment);
      if (searchTerm) queryParams.append('search', searchTerm);

      const response = await authenticatedFetch(`/projects?${queryParams.toString()}`);
      if (response.success) {
        setProjects(response.data.docs || response.data || []);
      } else {
        setError('Failed to fetch projects: ' + response.message);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      setError('Error fetching projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await authenticatedFetch('/projects/stats');
      if (response.success) {
        setStats(response.data.overview || stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await authenticatedFetch('/users?limit=100');
      if (response.success) {
        setAllUsers(response.data.users || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProjects();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      department: user?.department || 'IT',
      category: 'software-development',
      priority: 'medium',
      status: 'planning',
      startDate: '',
      expectedEndDate: '',
      progress: 0,
      budget: {
        allocated: 0,
        currency: 'INR'
      },
      teamMembers: [],
      tags: '',
      visibility: 'department',
      objectives: [''],
      notes: ''
    });
    setSelectedProject(null);
    setError('');
    setSuccess('');
  };

  const handleCreateProject = async () => {
    try {
      setError('');
      
      if (!formData.title || !formData.description || !formData.startDate || !formData.expectedEndDate) {
        setError('Please fill in all required fields');
        return;
      }

      if (new Date(formData.expectedEndDate) <= new Date(formData.startDate)) {
        setError('Expected end date must be after start date');
        return;
      }

      const projectData = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        objectives: formData.objectives.filter(obj => obj.trim()),
        budget: {
          allocated: Number(formData.budget.allocated) || 0,
          currency: formData.budget.currency
        }
      };

      const response = await authenticatedFetch('/projects', {
        method: 'POST',
        body: projectData
      });

      if (response.success) {
        setSuccess('Project created successfully!');
        setShowCreateModal(false);
        resetForm();
        fetchProjects();
        fetchStats();
      } else {
        setError(response.message || 'Failed to create project');
      }
    } catch (error) {
      console.error('Error creating project:', error);
      setError('Error creating project');
    }
  };

  const handleEditProject = async () => {
    try {
      setError('');
      
      if (!formData.title || !formData.description) {
        setError('Title and description are required');
        return;
      }

      const projectData = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        objectives: formData.objectives.filter(obj => obj.trim()),
        budget: {
          allocated: Number(formData.budget.allocated) || 0,
          spent: selectedProject.budget?.spent || 0,
          currency: formData.budget.currency
        }
      };

      const response = await authenticatedFetch(`/projects/${selectedProject._id}`, {
        method: 'PUT',
        body: projectData
      });

      if (response.success) {
        setSuccess('Project updated successfully!');
        setShowEditModal(false);
        resetForm();
        fetchProjects();
        fetchStats();
      } else {
        setError(response.message || 'Failed to update project');
      }
    } catch (error) {
      console.error('Error updating project:', error);
      setError('Error updating project');
    }
  };

  const handleDeleteProject = async () => {
    try {
      const response = await authenticatedFetch(`/projects/${selectedProject._id}`, {
        method: 'DELETE'
      });

      if (response.success) {
        setSuccess('Project deleted successfully!');
        setShowDeleteModal(false);
        resetForm();
        fetchProjects();
        fetchStats();
      } else {
        setError(response.message || 'Failed to delete project');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      setError('Error deleting project');
    }
  };

  const openEditModal = (project) => {
    setSelectedProject(project);
    setFormData({
      title: project.title,
      description: project.description,
      department: project.department,
      category: project.category,
      priority: project.priority,
      status: project.status,
      startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '',
      expectedEndDate: project.expectedEndDate ? new Date(project.expectedEndDate).toISOString().split('T')[0] : '',
      progress: project.progress || 0,
      budget: {
        allocated: project.budget?.allocated || 0,
        currency: project.budget?.currency || 'INR'
      },
      teamMembers: project.teamMembers || [],
      tags: project.tags ? project.tags.join(', ') : '',
      visibility: project.visibility || 'department',
      objectives: project.objectives && project.objectives.length > 0 ? project.objectives : [''],
      notes: project.notes || ''
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (project) => {
    setSelectedProject(project);
    setShowDeleteModal(true);
  };

  const openViewModal = (project) => {
    setSelectedProject(project);
    setShowViewModal(true);
  };

  const addTeamMember = (userId, username) => {
    if (!formData.teamMembers.find(member => member.user === userId)) {
      setFormData({
        ...formData,
        teamMembers: [...formData.teamMembers, { user: userId, role: 'member', username }]
      });
    }
    setMemberSearch('');
    setShowMemberDropdown(false);
  };

  const removeTeamMember = (userId) => {
    setFormData({
      ...formData,
      teamMembers: formData.teamMembers.filter(member => member.user !== userId)
    });
  };

  const updateTeamMemberRole = (userId, newRole) => {
    setFormData({
      ...formData,
      teamMembers: formData.teamMembers.map(member => 
        member.user === userId ? { ...member, role: newRole } : member
      )
    });
  };

  const addObjective = () => {
    setFormData({
      ...formData,
      objectives: [...formData.objectives, '']
    });
  };

  const updateObjective = (index, value) => {
    const newObjectives = [...formData.objectives];
    newObjectives[index] = value;
    setFormData({
      ...formData,
      objectives: newObjectives
    });
  };

  const removeObjective = (index) => {
    setFormData({
      ...formData,
      objectives: formData.objectives.filter((_, i) => i !== index)
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'planning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'on-hold': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const canCreateProject = user?.permissions?.canCreateProjects || user?.role === 'admin';
  const canEditProject = (project) => {
    return user?.role === 'admin' || 
           project?.projectLead?._id === user?._id ||
           project?.projectLead === user?._id;
  };
  const canDeleteProject = (project) => {
    return user?.role === 'admin' || 
           project?.projectLead?._id === user?._id ||
           project?.projectLead === user?._id;
  };

  // Filter available members for team selection
  const filteredMembers = allUsers.filter(u => 
    u._id !== user._id && // Exclude current user
    !formData.teamMembers.find(member => member.user === u._id) && // Exclude already added members
    (memberSearch === '' || 
     u.username.toLowerCase().includes(memberSearch.toLowerCase()) ||
     u.profile?.firstName?.toLowerCase().includes(memberSearch.toLowerCase()) ||
     u.profile?.lastName?.toLowerCase().includes(memberSearch.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-24 bg-gray-300 rounded-lg"></div>
              ))}
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-gray-300 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Success/Error Messages */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700 text-sm">{error}</p>
            <button onClick={() => setError('')} className="ml-auto text-red-500 hover:text-red-700">
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
            <p className="text-green-700 text-sm">{success}</p>
            <button onClick={() => setSuccess('')} className="ml-auto text-green-500 hover:text-green-700">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Projects</h1>
            <p className="text-gray-600">{user?.department} Department • {projects.length} projects</p>
          </div>
          
          {canCreateProject && (
            <button
              onClick={() => {
                resetForm();
                setShowCreateModal(true);
              }}
              className="mt-4 md:mt-0 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition duration-200 flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>New Project</span>
            </button>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Projects</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalProjects}</p>
            </div>
            <div className="bg-blue-500 p-3 rounded-lg">
              <FolderOpen className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Active Projects</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeProjects}</p>
            </div>
            <div className="bg-green-500 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{stats.completedProjects}</p>
            </div>
            <div className="bg-purple-500 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Avg Progress</p>
              <p className="text-2xl font-bold text-gray-900">{Math.round(stats.avgProgress || 0)}%</p>
            </div>
            <div className="bg-orange-500 p-3 rounded-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter size={20} />
              <span>Filters</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
            >
              Search
            </button>
          </form>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="on-hold">On Hold</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              
              {user?.role === 'admin' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <select
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Departments</option>
                    <option value="IT">IT</option>
                    <option value="HR">HR</option>
                    <option value="VLSI">VLSI</option>
                    <option value="Nanotechnology">Nanotechnology</option>
                    <option value="Research">Research</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Projects List */}
        <div className="space-y-6">
          {projects.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <FolderOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Projects Found</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm ? 'No projects match your search criteria.' : 'Start by creating your first project.'}
              </p>
              {canCreateProject && !searchTerm && (
                <button 
                  onClick={() => {
                    resetForm();
                    setShowCreateModal(true);
                  }} 
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition duration-200 flex items-center space-x-2 mx-auto"
                >
                  <Plus size={20} />
                  <span>Create Project</span>
                </button>
              )}
            </div>
          ) : (
            projects.map((project) => (
              <div key={project._id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition duration-200">
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">{project.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(project.status)}`}>
                          {project.status}
                        </span>
                        <div className={`w-3 h-3 rounded-full ${getPriorityColor(project.priority)}`}></div>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">
                        {project.projectId} • {project.department} • {project.category}
                      </p>
                      <p className="text-gray-700 mb-4 line-clamp-2">{project.description}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {project.tags?.map((tag, index) => (
                          <span key={index} className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg text-xs">{tag}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-4 md:mt-0">
                      <button 
                        onClick={() => openViewModal(project)}
                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      {canEditProject(project) && (
                        <button 
                          onClick={() => openEditModal(project)}
                          className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg"
                          title="Edit Project"
                        >
                          <Edit size={18} />
                        </button>
                      )}
                      {canDeleteProject(project) && (
                        <button 
                          onClick={() => openDeleteModal(project)}
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete Project"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar size={16} />
                      <span>{formatDate(project.startDate)} - {formatDate(project.expectedEndDate)}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Users size={16} />
                      <span>{(project.teamMembers?.length || 0) + 1} members</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <BarChart3 size={16} />
                      <span>{project.progress || 0}% complete</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Create Project Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Create New Project</h2>
                  <button onClick={() => setShowCreateModal(false)} className="text-gray-500 hover:text-gray-700">
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter project title"
                    />
                  </div>

                  {/* Department */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="IT">IT</option>
                      <option value="HR">HR</option>
                      <option value="VLSI">VLSI</option>
                      <option value="Nanotechnology">Nanotechnology</option>
                      <option value="Research">Research</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="software-development">Software Development</option>
                      <option value="research">Research</option>
                      <option value="hardware">Hardware</option>
                      <option value="consulting">Consulting</option>
                      <option value="training">Training</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="planning">Planning</option>
                      <option value="active">Active</option>
                      <option value="on-hold">On Hold</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  {/* Visibility */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Visibility</label>
                    <select
                      value={formData.visibility}
                      onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="department">Department Only</option>
                      <option value="organization">Organization Wide</option>
                      <option value="private">Private</option>
                    </select>
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Expected End Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Expected End Date *</label>
                    <input
                      type="date"
                      value={formData.expectedEndDate}
                      onChange={(e) => setFormData({ ...formData, expectedEndDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Progress */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Progress (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.progress}
                      onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Budget */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Budget Allocated</label>
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        min="0"
                        value={formData.budget.allocated}
                        onChange={(e) => setFormData({
                          ...formData,
                          budget: { ...formData.budget, allocated: parseFloat(e.target.value) || 0 }
                        })}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Amount"
                      />
                      <select
                        value={formData.budget.currency}
                        onChange={(e) => setFormData({
                          ...formData,
                          budget: { ...formData.budget, currency: e.target.value }
                        })}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="INR">INR</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter project description"
                  />
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter tags separated by commas"
                  />
                </div>

                {/* Team Members */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Team Members</label>
                  <div className="space-y-3">
                    <div className="relative">
                      <input
                        type="text"
                        value={memberSearch}
                        onChange={(e) => {
                          setMemberSearch(e.target.value);
                          setShowMemberDropdown(e.target.value.length > 0);
                        }}
                        onFocus={() => setShowMemberDropdown(memberSearch.length > 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Search and add team members..."
                      />
                      {showMemberDropdown && filteredMembers.length > 0 && (
                        <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-lg mt-1 max-h-40 overflow-y-auto shadow-lg">
                          {filteredMembers.map((member) => (
                            <button
                              key={member._id}
                              onClick={() => addTeamMember(member._id, member.username)}
                              className="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center space-x-2"
                            >
                              <User size={16} />
                              <span>{member.username}</span>
                              <span className="text-sm text-gray-500">({member.department})</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Selected Team Members */}
                    {formData.teamMembers.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium text-gray-700">Selected Members:</h4>
                        {formData.teamMembers.map((member) => (
                          <div key={member.user} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <User size={16} />
                              <span>{member.username || member.user}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <select
                                value={member.role}
                                onChange={(e) => updateTeamMemberRole(member.user, e.target.value)}
                                className="text-sm px-2 py-1 border border-gray-300 rounded"
                              >
                                <option value="member">Member</option>
                                <option value="researcher">Researcher</option>
                                <option value="consultant">Consultant</option>
                                <option value="technical-lead">Technical Lead</option>
                                <option value="coordinator">Coordinator</option>
                              </select>
                              <button
                                onClick={() => removeTeamMember(member.user)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Objectives */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Project Objectives</label>
                  <div className="space-y-2">
                    {formData.objectives.map((objective, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={objective}
                          onChange={(e) => updateObjective(index, e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder={`Objective ${index + 1}`}
                        />
                        {formData.objectives.length > 1 && (
                          <button
                            onClick={() => removeObjective(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X size={20} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={addObjective}
                      className="text-blue-600 hover:text-blue-700 text-sm flex items-center space-x-1"
                    >
                      <Plus size={16} />
                      <span>Add Objective</span>
                    </button>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Additional notes or comments"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t flex justify-end space-x-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateProject}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Save size={16} />
                  <span>Create Project</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Project Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Edit Project</h2>
                  <button onClick={() => setShowEditModal(false)} className="text-gray-500 hover:text-gray-700">
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter project title"
                    />
                  </div>

                  {/* Department */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="IT">IT</option>
                      <option value="HR">HR</option>
                      <option value="VLSI">VLSI</option>
                      <option value="Nanotechnology">Nanotechnology</option>
                      <option value="Research">Research</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="software-development">Software Development</option>
                      <option value="research">Research</option>
                      <option value="hardware">Hardware</option>
                      <option value="consulting">Consulting</option>
                      <option value="training">Training</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="planning">Planning</option>
                      <option value="active">Active</option>
                      <option value="on-hold">On Hold</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  {/* Visibility */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Visibility</label>
                    <select
                      value={formData.visibility}
                      onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="department">Department Only</option>
                      <option value="organization">Organization Wide</option>
                      <option value="private">Private</option>
                    </select>
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Expected End Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Expected End Date *</label>
                    <input
                      type="date"
                      value={formData.expectedEndDate}
                      onChange={(e) => setFormData({ ...formData, expectedEndDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Progress */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Progress (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.progress}
                      onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Budget */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Budget Allocated</label>
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        min="0"
                        value={formData.budget.allocated}
                        onChange={(e) => setFormData({
                          ...formData,
                          budget: { ...formData.budget, allocated: parseFloat(e.target.value) || 0 }
                        })}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Amount"
                      />
                      <select
                        value={formData.budget.currency}
                        onChange={(e) => setFormData({
                          ...formData,
                          budget: { ...formData.budget, currency: e.target.value }
                        })}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="INR">INR</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter project description"
                  />
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter tags separated by commas"
                  />
                </div>

                {/* Team Members */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Team Members</label>
                  <div className="space-y-3">
                    <div className="relative">
                      <input
                        type="text"
                        value={memberSearch}
                        onChange={(e) => {
                          setMemberSearch(e.target.value);
                          setShowMemberDropdown(e.target.value.length > 0);
                        }}
                        onFocus={() => setShowMemberDropdown(memberSearch.length > 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Search and add team members..."
                      />
                      {showMemberDropdown && filteredMembers.length > 0 && (
                        <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-lg mt-1 max-h-40 overflow-y-auto shadow-lg">
                          {filteredMembers.map((member) => (
                            <button
                              key={member._id}
                              onClick={() => addTeamMember(member._id, member.username)}
                              className="w-full text-left px-3 py-2 hover:bg-gray-100 flex items-center space-x-2"
                            >
                              <User size={16} />
                              <span>{member.username}</span>
                              <span className="text-sm text-gray-500">({member.department})</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Selected Team Members */}
                    {formData.teamMembers.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium text-gray-700">Selected Members:</h4>
                        {formData.teamMembers.map((member) => (
                          <div key={member.user} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <User size={16} />
                              <span>{member.username || member.user}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <select
                                value={member.role}
                                onChange={(e) => updateTeamMemberRole(member.user, e.target.value)}
                                className="text-sm px-2 py-1 border border-gray-300 rounded"
                              >
                                <option value="member">Member</option>
                                <option value="researcher">Researcher</option>
                                <option value="consultant">Consultant</option>
                                <option value="technical-lead">Technical Lead</option>
                                <option value="coordinator">Coordinator</option>
                              </select>
                              <button
                                onClick={() => removeTeamMember(member.user)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Objectives */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Project Objectives</label>
                  <div className="space-y-2">
                    {formData.objectives.map((objective, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={objective}
                          onChange={(e) => updateObjective(index, e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder={`Objective ${index + 1}`}
                        />
                        {formData.objectives.length > 1 && (
                          <button
                            onClick={() => removeObjective(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X size={20} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={addObjective}
                      className="text-blue-600 hover:text-blue-700 text-sm flex items-center space-x-1"
                    >
                      <Plus size={16} />
                      <span>Add Objective</span>
                    </button>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Additional notes or comments"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t flex justify-end space-x-4">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditProject}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Save size={16} />
                  <span>Update Project</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* View Project Modal */}
        {showViewModal && selectedProject && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">{selectedProject.title}</h2>
                  <button onClick={() => setShowViewModal(false)} className="text-gray-500 hover:text-gray-700">
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Project ID</h3>
                    <p className="text-gray-900">{selectedProject.projectId}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Status</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedProject.status)}`}>
                      {selectedProject.status}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Department</h3>
                    <p className="text-gray-900">{selectedProject.department}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Category</h3>
                    <p className="text-gray-900">{selectedProject.category}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Priority</h3>
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${getPriorityColor(selectedProject.priority)}`}></div>
                      <span className="text-gray-900 capitalize">{selectedProject.priority}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Start Date</h3>
                    <p className="text-gray-900">{formatDate(selectedProject.startDate)}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Expected End Date</h3>
                    <p className="text-gray-900">{formatDate(selectedProject.expectedEndDate)}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Progress</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-900">{selectedProject.progress || 0}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${selectedProject.progress || 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Budget</h3>
                    <p className="text-gray-900">
                      {selectedProject.budget?.allocated || 0} {selectedProject.budget?.currency || 'INR'}
                      {selectedProject.budget?.spent && (
                        <span className="text-sm text-gray-500 ml-2">
                          (Spent: {selectedProject.budget.spent} {selectedProject.budget.currency})
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Description</h3>
                  <p className="text-gray-900">{selectedProject.description}</p>
                </div>

                {selectedProject.tags && selectedProject.tags.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedProject.tags.map((tag, index) => (
                        <span key={index} className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg text-xs">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedProject.teamMembers && selectedProject.teamMembers.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Team Members</h3>
                    <div className="space-y-2">
                      {selectedProject.teamMembers.map((member, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <User size={16} />
                            <span>{member.username || member.user}</span>
                          </div>
                          <span className="text-sm text-gray-500 capitalize">{member.role}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedProject.objectives && selectedProject.objectives.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Project Objectives</h3>
                    <ul className="space-y-1">
                      {selectedProject.objectives.map((objective, index) => (
                        <li key={index} className="text-gray-900 flex items-start space-x-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span>{objective}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedProject.notes && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Notes</h3>
                    <p className="text-gray-900">{selectedProject.notes}</p>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t flex justify-end space-x-4">
                <button
                  onClick={() => setShowViewModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
                {canEditProject(selectedProject) && (
                  <button
                    onClick={() => {
                      setShowViewModal(false);
                      openEditModal(selectedProject);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                  >
                    <Edit size={16} />
                    <span>Edit Project</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && selectedProject && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-md">
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-red-100 p-2 rounded-full">
                    <AlertCircle className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Delete Project</h3>
                    <p className="text-gray-600">This action cannot be undone.</p>
                  </div>
                </div>
                <p className="text-gray-700 mb-6">
                  Are you sure you want to delete the project "{selectedProject.title}"? 
                  This will permanently remove all project data and cannot be recovered.
                </p>
                <div className="flex justify-end space-x-4">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteProject}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center space-x-2"
                  >
                    <Trash2 size={16} />
                    <span>Delete Project</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}