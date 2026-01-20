const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: 6,
        select: false
    },
    preferences: {
        dailyHours: {
            type: Number,
            default: 4,
            min: 1,
            max: 12
        },
        sessionDuration: {
            type: Number,
            default: 45,
            enum: [15, 25, 45, 60, 90]
        },
        breakDuration: {
            type: Number,
            default: 10,
            enum: [5, 10, 15]
        }
    },
    statistics: {
        completedSessions: {
            type: Number,
            default: 0
        },
        totalStudyMinutes: {
            type: Number,
            default: 0
        },
        streak: {
            type: Number,
            default: 0
        },
        lastStudyDate: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(passwordAttempt) {
    return await bcrypt.compare(passwordAttempt, this.password);
};

// Remove password from response
userSchema.methods.toJSON = function() {
    const obj = this.toObject();
    delete obj.password;
    return obj;
};

module.exports = mongoose.model('User', userSchema);
