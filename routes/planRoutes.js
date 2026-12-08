
const express = require('express');

const Plan = require('../models/Plan');

const {
  authMiddleware,
  allowRoles
} = require('../middleware/authMiddleware');

const router = express.Router();

// VIEW ALL ACTIVE PLANS
router.get('/', async (req, res) => {
  try {
    const plans = await Plan.find({ isActive: true });

    res.status(200).json({
      message: 'Plans fetched successfully',
      plans
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CREATE PLAN - ADMIN ONLY
router.post(
  '/',
  authMiddleware,
  allowRoles('ADMIN'),
  async (req, res) => {
    try {
      const { planName, description, price, duration } = req.body;

      if (!planName || !description || price == null || duration == null) {
        return res.status(400).json({
          message: 'All plan fields are required'
        });
      }

      const numericPrice = Number(price);
      const numericDuration = Number(duration);

      if (
        !Number.isFinite(numericPrice) ||
        !Number.isInteger(numericDuration) ||
        numericPrice < 0 ||
        numericDuration < 1
      ) {
        return res.status(400).json({
          message: 'Invalid price or duration'
        });
      }

      const plan = await Plan.create({
        planName,
        description,
        price: numericPrice,
        duration: numericDuration,
        createdBy: req.user.id
      });

      res.status(201).json({
        message: 'Plan created successfully',
        plan
      });

    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// UPDATE PLAN - ADMIN ONLY
router.put(
  '/:id',
  authMiddleware,
  allowRoles('ADMIN'),
  async (req, res) => {
    try {
      const { planName, description, price, duration, isActive } = req.body;

      const updates = {};

      if (planName !== undefined) updates.planName = planName;
      if (description !== undefined) updates.description = description;
      if (price !== undefined) updates.price = price;
      if (duration !== undefined) updates.duration = duration;
      if (isActive !== undefined) updates.isActive = isActive;

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: 'No valid fields provided for update'
        });
      }

      const plan = await Plan.findByIdAndUpdate(
        req.params.id,
        updates,
        {
          new: true,
          runValidators: true
        }
      );

      if (!plan) {
        return res.status(404).json({
          message: 'Plan not found'
        });
      }

      res.status(200).json({
        message: 'Plan updated successfully',
        plan
      });

    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

// DEACTIVATE PLAN - ADMIN ONLY
router.delete(
  '/:id',
  authMiddleware,
  allowRoles('ADMIN'),
  async (req, res) => {
    try {
      const plan = await Plan.findByIdAndUpdate(
        req.params.id,
        { isActive: false },
        { new: true }
      );

      if (!plan) {
        return res.status(404).json({
          message: 'Plan not found'
        });
      }

      res.status(200).json({
        message: 'Plan deactivated successfully',
        plan
      });

    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

module.exports = router;
