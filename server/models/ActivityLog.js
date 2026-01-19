const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
    task: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        required: true // e.g., 'Status changed from Todo to In Progress'
    },
    details: {
        type: Object // Optional extra data
    }
}, {
    timestamps: true
});

// Activity logs are typically immutable - we just add new ones
module.exports = mongoose.model('ActivityLog', activityLogSchema);
