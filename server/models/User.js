const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
        lowercase: true
    },
    profilePhoto: {
        type: String, // URL or base64
        default: ''
    },
    bio: {
        type: String,
        maxLength: 500,
        default: ''
    },
    password: {
        type: String,
        required: true,
        select: false 
    },
    role: {
        type: String,
        enum: ['Admin', 'Manager', 'Member'],
        default: 'Member'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    notificationPreferences: {
        email: {
            taskAssigned: { type: Boolean, default: true },
            deadlineReminders: { type: Boolean, default: true },
            statusUpdates: { type: Boolean, default: true }
        }
    },
    refreshTokens: [String] // Store multiple refresh tokens for multi-device login
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compare password method
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
