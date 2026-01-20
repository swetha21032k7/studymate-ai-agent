const mongoose = require('mongoose');

const studyStatsSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    sessionsCompleted: {
        type: Number,
        default: 0
    },
    totalMinutes: {
        type: Number,
        default: 0
    },
    subjectsStudied: [String],
    mood: {
        type: String,
        enum: ['great', 'good', 'okay', 'poor'],
        default: 'good'
    },
    notes: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for faster queries
studyStatsSchema.index({ userId: 1, date: -1 });

// Static method to get weekly stats
studyStatsSchema.statics.getWeeklyStats = async function(userId) {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    return await this.aggregate([
        {
            $match: {
                userId: mongoose.Types.ObjectId(userId),
                date: { $gte: oneWeekAgo }
            }
        },
        {
            $group: {
                _id: null,
                totalSessions: { $sum: '$sessionsCompleted' },
                totalMinutes: { $sum: '$totalMinutes' },
                daysStudied: { $sum: 1 }
            }
        }
    ]);
};

// Static method to get monthly stats
studyStatsSchema.statics.getMonthlyStats = async function(userId) {
    const oneMonthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    return await this.aggregate([
        {
            $match: {
                userId: mongoose.Types.ObjectId(userId),
                date: { $gte: oneMonthAgo }
            }
        },
        {
            $group: {
                _id: null,
                totalSessions: { $sum: '$sessionsCompleted' },
                totalMinutes: { $sum: '$totalMinutes' },
                daysStudied: { $sum: 1 }
            }
        }
    ]);
};

module.exports = mongoose.model('StudyStats', studyStatsSchema);
