const express = require('express');
const mongoose = require('mongoose');

const Subscription = require('../models/Subscription');
const Plan = require('../models/Plan');

const {
  authMiddleware,
  allowRoles
} = require('../middleware/authMiddleware');

const router = express.Router();

// SUBSCRIBE TO A PLAN - USER ONLY
router.post(
  '/',
  authMiddleware,
  allowRoles('USER'),
  async (req, res) => {
    try {
      const { planId } = req.body;

      if (!planId) {
        return res.status(400).json({
          message: 'Plan ID is required'
        });
      }

      if (!mongoose.isValidObjectId(planId)) {
        return res.status(400).json({
          message: 'Invalid plan ID'
        });
      }

      const plan = await Plan.findOne({
        _id: planId,
        isActive: true
      });

      if (!plan) {
        return res.status(404).json({
          message: 'Active plan not found'
        });
      }

      const now = new Date();

      // Check existing active subscription
      const existingSubscription = await Subscription.findOne({
        userId: req.user.id,
        status: 'ACTIVE'
      });

      if (existingSubscription) {
        if (existingSubscription.endDate > now) {
          return res.status(409).json({
            message: 'You already have an active subscription'
          });
        }

        // Mark expired subscription
        existingSubscription.status = 'EXPIRED';
        await existingSubscription.save();
      }

      // Calculate subscription expiry date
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

      res.status(500).json({
        message: error.message
      });
    }
  }
);

// VIEW MY SUBSCRIPTIONS - USER ONLY
router.get(
  '/my',
  authMiddleware,
  allowRoles('USER'),
  async (req, res) => {
    try {
      const subscriptions = await Subscription.find({
        userId: req.user.id
      })
        .populate('planId', 'planName description price duration')
        .sort({ createdAt: -1 });

      res.status(200).json({
        message: 'Subscriptions fetched successfully',
        subscriptions
      });

    } catch (error) {
      res.status(500).json({
        message: error.message
      });
    }
  }
);

// CANCEL SUBSCRIPTION - USER ONLY
router.patch(
  '/:id/cancel',
  authMiddleware,
  allowRoles('USER'),
  async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          message: 'Invalid subscription ID'
        });
      }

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

      res.status(200).json({
        message: 'Subscription cancelled successfully',
        subscription
      });

    } catch (error) {
      res.status(500).json({
        message: error.message
      });
    }
  }
);

// ADMIN VIEW ALL SUBSCRIPTIONS
router.get(
  '/admin/all',
  authMiddleware,
  allowRoles('ADMIN'),
  async (req, res) => {
    try {
      const subscriptions = await Subscription.find()
        .populate('userId', 'name email')
        .populate('planId', 'planName price duration')
        .sort({ createdAt: -1 });

      res.status(200).json({
        message: 'All subscriptions fetched successfully',
        subscriptions
      });

    } catch (error) {
      res.status(500).json({
        message: error.message
      });
    }
  }
);

module.exports = router;
