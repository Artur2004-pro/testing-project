const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

/**
 * User Schema
 * @description Model for storing users with roles
 */
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Username is required'],
        unique: true,
        trim: true,
        minlength: [3, 'Username must be at least 3 characters'],
        maxlength: [30, 'Username must not exceed 30 characters']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    }
}, {
    timestamps: true,
    toJSON: { 
        virtuals: true,
        transform: function(doc, ret) {
            delete ret.password; // Don't return password in JSON
            return ret;
        }
    },
    toObject: { virtuals: true }
});

// Indexes
userSchema.index({ username: 1 });
userSchema.index({ role: 1 });

/**
 * Middleware: Hash password before saving
 */
userSchema.pre('save', async function(next) {
    // Hash password only if it was modified
    if (!this.isModified('password')) {
        return next();
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        console.log(`🔒 Password encrypted for user ${this.username}`);
        next();
    } catch (error) {
        next(error);
    }
});

/**
 * Method to check password
 * @param {string} candidatePassword - password to check
 * @returns {Promise<boolean>}
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw error;
    }
};

/**
 * Method to check if user is admin
 * @returns {boolean}
 */
userSchema.methods.isAdmin = function() {
    return this.role === 'admin';
};

/**
 * Static method to create admin user
 */
userSchema.statics.createAdmin = async function(username, password) {
    return this.create({
        username,
        password,
        role: 'admin'
    });
};

const User = mongoose.model('User', userSchema);

module.exports = User;
