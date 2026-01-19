const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String
    },
    workspace: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true
    },
    status: {
        type: String,
        enum: ['Active', 'Completed', 'On Hold', 'Archived'],
        default: 'Active'
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    color: {
        type: String,
        default: '#3b82f6' // Default blue
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Project', projectSchema);
