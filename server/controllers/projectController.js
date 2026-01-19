const Project = require('../models/Project');
const Task = require('../models/Task');

/**
 * Helper to recalculate project progress based on tasks
 * @param {string} projectId 
 */
const updateProjectProgress = async (projectId) => {
    if (!projectId) return;

    try {
        const totalTasks = await Task.countDocuments({ project: projectId, isDeleted: false });
        if (totalTasks === 0) {
            await Project.findByIdAndUpdate(projectId, { progress: 0 });
            return;
        }

        const completedTasks = await Task.countDocuments({ 
            project: projectId, 
            status: 'Completed', 
            isDeleted: false 
        });

        const progress = Math.round((completedTasks / totalTasks) * 100);
        await Project.findByIdAndUpdate(projectId, { progress });
    } catch (error) {
        console.error(`Failed to update project progress for ${projectId}:`, error.message);
    }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
    const { name, description, workspaceId } = req.body;

    try {
        const project = await Project.create({
            name,
            description,
            workspace: workspaceId,
            owner: req.user._id
        });
        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get projects by workspace
// @route   GET /api/projects/:workspaceId
// @access  Private
const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            workspace: req.params.workspaceId,
            status: { $ne: 'Archived' } // Default filter out archived
        });
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all projects for the current user (across all workspaces)
// @route   GET /api/projects
// @access  Private
const getAllProjects = async (req, res) => {
    try {
        // Find projects where the user is the owner
        // OR projects that belong to workspaces where the user is a member
        // For now, let's keep it simple: fetch projects where user is owner
        // TODO: Expand this to include projects in workspaces the user is a member of
        const projects = await Project.find({
            owner: req.user._id,
            status: { $ne: 'Archived' }
        }).populate('workspace', 'name');
        
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createProject,
    getProjects,
    getAllProjects,
    updateProjectProgress
};
