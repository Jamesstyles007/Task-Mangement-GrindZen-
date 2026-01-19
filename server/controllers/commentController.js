const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');

// @desc    Add a comment to a task
// @route   POST /api/comments
// @access  Private
const addComment = async (req, res) => {
    const { content, taskId, mentions, images } = req.body;

    try {
        const task = await Task.findById(taskId);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        const comment = await Comment.create({
            content,
            task: taskId,
            user: req.user._id,
            mentions: mentions || [],
            images: images || []
        });

        // Log clinical activity
        await ActivityLog.create({
            task: taskId,
            user: req.user._id,
            action: `Added a comment`
        });

        // Notify mentioned users
        if (mentions && mentions.length > 0) {
            const notifications = mentions.map(userId => ({
                user: userId,
                type: 'CommentAdded',
                message: `${req.user.username} mentioned you in a comment on ${task.title}`,
                relatedTask: taskId
            }));
            await Notification.insertMany(notifications);
        }

        const populatedComment = await Comment.findById(comment._id)
            .populate('user', 'username email')
            .populate('mentions', 'username');

        res.status(201).json(populatedComment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get comments for a task
// @route   GET /api/comments/:taskId
// @access  Private
const getComments = async (req, res) => {
    try {
        const comments = await Comment.find({ task: req.params.taskId })
            .populate('user', 'username email')
            .populate('mentions', 'username')
            .sort({ createdAt: 1 });
        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



// @desc    Update a comment
// @route   PUT /api/comments/:id
// @access  Private
const updateComment = async (req, res) => {
    try {
        let comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });

        // Ensure user owns the comment
        if (comment.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to update this comment' });
        }

        comment = await Comment.findByIdAndUpdate(req.params.id, req.body, { new: true })
            .populate('user', 'username email')
            .populate('mentions', 'username');

        res.json(comment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private
const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) return res.status(404).json({ message: 'Comment not found' });

        // Ensure user owns the comment
        if (comment.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to delete this comment' });
        }

        await comment.deleteOne();
        res.json({ message: 'Comment removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    addComment,
    getComments,
    updateComment,
    deleteComment
};
