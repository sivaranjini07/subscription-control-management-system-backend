
const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema(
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
      enum: ['ADMIN'],
      required: true,
      default: 'ADMIN'
    },

    active: {
      type: Boolean,
      required: true,
      default: true
    }
  },
  { timestamps: true }
);

// Index for active admin accounts
AdminSchema.index({ active: 1 });

module.exports = mongoose.model('Admin', AdminSchema);
