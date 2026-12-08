
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true
    },

    password: {
      type: String,
      required: true
    },

    role: {
      type: String,
      enum: ['USER'],
      required: true,
      default: 'USER'
    },

    active: {
      type: Boolean,
      required: true,
      default: true
    }
  },
  { timestamps: true }
);

// Index for role and active status
UserSchema.index({ role: 1, active: 1 });

module.exports = mongoose.model('User', UserSchema);
