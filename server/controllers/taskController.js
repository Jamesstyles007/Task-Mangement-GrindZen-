const Task = require('../models/Task');
const Workspace = require('../models/Workspace');
const ActivityLog = require('../models/ActivityLog');
const { sendTaskAssignmentEmail } = require('../services/emailService');
const User = require('../models/User');
const { updateProjectProgress } = require('./projectController');

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
    try {
        // Auto-assign workspace if not provided
        if (!req.body.workspace) {
            const workspace = await Workspace.findOne({
                $or: [{ owner: req.user._id }, { 'members.user': req.user._id }]
            });
            
            if (workspace) {
                req.body.workspace = workspace._id;
            } else {
                // Create a default workspace if none exists
                const newWorkspace = await Workspace.create({
                    name: `${req.user.username}'s Workspace`,
                    owner: req.user._id,
                    members: [{ user: req.user._id, role: 'Admin' }]
                });
                req.body.workspace = newWorkspace._id;
            }
        }

        let task = await Task.create({
            ...req.body,
            owner: req.user._id,
            assignees: req.body.assignees || [req.user._id] // Auto-assign creator if no assignees provided
        });

        // Populate details for response and emails
        task = await task.populate('assignees', 'username email profilePhoto');

        // Send email notifications to assignees
        if (task.assignees && task.assignees.length > 0) {
            task.assignees.forEach(user => {
                // Don't send email to self if assigning self
                if (user._id.toString() !== req.user._id.toString()) {
                    sendTaskAssignmentEmail(user, task, req.user.username);
                }
            });
        }

        // Log activity
        await ActivityLog.create({
            task: task._id,
            user: req.user._id,
            action: `Task created: ${task.title}`
        });

        // Update project progress if applicable
        if (task.project) {
            await updateProjectProgress(task.project);
        }

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get tasks for a project
// @route   GET /api/tasks/:projectId
// @access  Private
const getTasks = async (req, res) => {
    try {
        const query = { owner: req.user._id, isDeleted: false };
        if (req.params.projectId) {
            query.project = req.params.projectId;
        }
        if (req.query.parentTask) {
            query.parentTask = req.query.parentTask;
        }
        
        const tasks = await Task.find(query)
            .populate('project', 'name')
            .populate('assignees', 'username email profilePhoto')
            .populate('owner', 'username email profilePhoto')
            .sort({ createdAt: -1 });
            
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update task (status, priority, etc.)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id).populate('dependencies');
        if (!task) return res.status(404).json({ message: 'Task not found' });

        // Dependency Check Logic
        // If changing to 'In Progress' or 'Completed', all dependencies must be 'Completed'
        if ((req.body.status === 'In Progress' || req.body.status === 'Completed') && task.dependencies.length > 0) {
            const incompleteDependencies = task.dependencies.filter(dep => dep.status !== 'Completed');
            if (incompleteDependencies.length > 0) {
                return res.status(400).json({ 
                    message: `Cannot start/complete task. Pending dependencies: ${incompleteDependencies.map(d => d.title).join(', ')}`,
                    dependencies: incompleteDependencies
                });
            }
        }

        const oldStatus = task.status;
        // Keep track of old assignees to identify new ones
        const oldAssigneeIds = task.assignees.map(a => a.toString());

        const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })
            .populate('assignees', 'username email profilePhoto')
            .populate('owner', 'username email profilePhoto')
            .populate('project', 'name')
            .populate('dependencies'); // Ensure dependencies are populated for return

        // Check for new assignees
        if (updatedTask.assignees && updatedTask.assignees.length > 0) {
            updatedTask.assignees.forEach(user => {
                // If user was not in old assignees list, send email
                if (!oldAssigneeIds.includes(user._id.toString()) && user._id.toString() !== req.user._id.toString()) {
                    sendTaskAssignmentEmail(user, updatedTask, req.user.username);
                }
            });
        }

        if (req.body.status && req.body.status !== oldStatus) {
            await ActivityLog.create({
                task: task._id,
                user: req.user._id,
                action: `Status changed from ${oldStatus} to ${req.body.status}`
            });
        }

        if (req.body.priority && req.body.priority !== task.priority) {
            await ActivityLog.create({
                task: task._id,
                user: req.user._id,
                action: `Priority changed from ${task.priority} to ${req.body.priority}`
            });
        }

        // Update project progress if applicable
        if (updatedTask.project) {
            await updateProjectProgress(updatedTask.project?._id || updatedTask.project);
        }

        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Soft delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        await Task.findByIdAndDelete(req.params.id);

        await ActivityLog.create({
            task: req.params.id, // Only ID as task is gone
            user: req.user._id,
            action: `Task deleted permanently`
        });

        // Update project progress if applicable
        if (task.project) {
            await updateProjectProgress(task.project);
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get activity log for a task
// @route   GET /api/tasks/:id/activity
// @access  Private
const getTaskActivity = async (req, res) => {
    try {
        const logs = await ActivityLog.find({ task: req.params.id })
            .populate('user', 'username email')
            .sort({ createdAt: -1 });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createTask,
    getTasks,
    updateTask,
    deleteTask,
    getTaskActivity
};
