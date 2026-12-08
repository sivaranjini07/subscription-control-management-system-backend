
const Subscription = require('../models/Subscription');
const Plan = require('../models/Plan');

// CREATE SUBSCRIPTION
const createSubscription = async (req, res) => {
  try {
    const { planId } = req.body;

    if (!planId) {
      return res.status(400).json({ message: 'Plan ID is required' });
    }

    const plan = await Plan.findOne({
      _id: planId,
      isActive: true
    });

    if (!plan) {
      return res.status(404).json({ message: 'Active plan not found' });
    }

    const now = new Date();

    // Find an existing active subscription
    const existing = await Subscription.findOne({
      userId: req.user.id,
      status: 'ACTIVE'
    });

    if (existing) {
      if (existing.endDate > now) {
        return res.status(409).json({
          message: 'You already have an active subscription'
        });
      }

      existing.status = 'EXPIRED';
      await existing.save();
    }

    const endDate = new Date(now);
    endDate.setDate(endDate.getDate() + plan.duration);

    const subscription = await Subscription.create({
      userId: req.user.id,
      planId: plan._id,
      startDate: now,
      endDate,
      status: 'ACTIVE'
    });

    res.status(201).json({
      message: 'Subscription created successfully',
      subscription
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'You already have an active subscription'
      });
    }

    res.status(500).json({ message: error.message });
  }
};

// VIEW USER SUBSCRIPTIONS
const getMySubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({
      userId: req.user.id
    }).populate('planId');

    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CANCEL SUBSCRIPTION
const cancelSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      userId: req.user.id,
      status: 'ACTIVE'
    });

    if (!subscription) {
      return res.status(404).json({
        message: 'Active subscription not found'
      });
    }

    subscription.status = 'CANCELLED';
    await subscription.save();

    res.json({
      message: 'Subscription cancelled successfully',
      subscription
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADMIN VIEW ALL SUBSCRIPTIONS
const getAllSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find()
      .populate('userId', 'name email')
      .populate('planId', 'planName price duration');

    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createSubscription,
  getMySubscriptions,
  cancelSubscription,
  getAllSubscriptions
};
