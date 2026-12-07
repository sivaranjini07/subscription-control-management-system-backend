
const mongoose = require('mongoose');

const { Schema } = mongoose;

const Subscription = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    planId: {
      type: Schema.Types.ObjectId,
      ref: 'Plan',
      required: true
    },

    startDate: {
      type: Date,
      required: true,
      default: Date.now
    },

    endDate: {
      type: Date,
      required: true
    },

    status: {
      type: String,
      enum: ['ACTIVE', 'CANCELLED', 'EXPIRED'],
      default: 'ACTIVE',
      required: true
    }
  },
  { timestamps: true }
);

// Allow only one ACTIVE subscription per user
Subscription.index(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'ACTIVE' }
  }
);

module.exports = mongoose.model('Subscription', Subscription);
