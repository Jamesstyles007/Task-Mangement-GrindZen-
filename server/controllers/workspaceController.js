const Workspace = require('../models/Workspace');

// @desc    Create a new workspace
// @route   POST /api/workspaces
// @access  Private
const createWorkspace = async (req, res) => {
    const { name } = req.body;

    try {
        const workspace = await Workspace.create({
            name,
            owner: req.user._id,
            members: [{ user: req.user._id, role: 'Admin' }]
        });
        res.status(201).json(workspace);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user workspaces
// @route   GET /api/workspaces
// @access  Private
const getWorkspaces = async (req, res) => {
    try {
        // Find workspaces where user is a member or owner
        const workspaces = await Workspace.find({
            'members.user': req.user._id
        }).populate('owner', 'username email');
        res.json(workspaces);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const User = require('../models/User');
const { sendProjectInvitationEmail } = require('../services/emailService');

// @desc    Add member to workspace
// @route   POST /api/workspaces/:id/members
// @access  Private
const addMember = async (req, res) => {
    const { email, role } = req.body;

    try {
        const workspace = await Workspace.findById(req.params.id);
        if (!workspace) {
            return res.status(404).json({ message: 'Workspace not found' });
        }

        // Check if requester is authorized (Owner or Admin)
        const requester = workspace.members.find(m => m.user.toString() === req.user._id.toString());
        if (!requester || (requester.role !== 'Admin' && workspace.owner.toString() !== req.user._id.toString())) {
            return res.status(403).json({ message: 'Not authorized to add members' });
        }

        const userToAdd = await User.findOne({ email });
        if (!userToAdd) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if already a member
        if (workspace.members.some(m => m.user.toString() === userToAdd._id.toString())) {
            return res.status(400).json({ message: 'User is already a member' });
        }

        workspace.members.push({ user: userToAdd._id, role: role || 'Member' });
        await workspace.save();

        // Send Email Notification
        // Reuse project invitation email or create a new one. Using project invitation generic for now or updated subject.
        // Actually, let's just pass the workspace as "project" for the template since the template uses .name
        sendProjectInvitationEmail(userToAdd, workspace, req.user.username);

        res.status(200).json(workspace);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createWorkspace,
    getWorkspaces,
    addMember
};
