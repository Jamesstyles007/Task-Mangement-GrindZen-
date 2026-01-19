const Task = require('../models/Task');
const Project = require('../models/Project');
const Workspace = require('../models/Workspace');

// @desc    Search across Tasks, Projects, and Workspaces
// @route   GET /api/search
// @access  Private
const searchAll = async (req, res) => {
    const { q } = req.query;

    if (!q) {
        return res.json({ tasks: [], projects: [], workspaces: [] });
    }

    try {
        const regex = new RegExp(q, 'i'); // Case-insensitive regex search

        // Execute queries in parallel
        const [tasks, projects, workspaces] = await Promise.all([
            Task.find({ 
                title: { $regex: regex }, 
                owner: req.user._id,
                isDeleted: false 
            }).select('title status _id').limit(5),
            
            Project.find({ 
                name: { $regex: regex }, 
                owner: req.user._id 
            }).select('name _id color').limit(5),

            Workspace.find({ 
                name: { $regex: regex },
                'members.user': req.user._id
            }).select('name _id').limit(5)
        ]);

        res.json({
            tasks,
            projects,
            workspaces
        });
    } catch (error) {
        console.error('Search Error:', error);
        res.status(500).json({ message: 'Server Error during search' });
    }
};

module.exports = { searchAll };
