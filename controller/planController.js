
const Plan = require('../models/Plan');

// VIEW ACTIVE PLANS
const getPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ isActive: true });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE PLAN
const createPlan = async (req, res) => {
  try {
    const { planName, description, price, duration } = req.body;

    if (!planName || !description || price == null || duration == null) {
      return res.status(400).json({ message: 'All plan fields are required' });
    }

    if (
      !Number.isFinite(Number(price)) ||
      !Number.isFinite(Number(duration)) ||
      Number(price) < 0 ||
      Number(duration) < 1
    ) {
      return res.status(400).json({ message: 'Invalid price or duration' });
    }

    const plan = await Plan.create({
      planName,
      description,
      price: Number(price),
      duration: Number(duration),
      createdBy: req.user.id
    });

    res.status(201).json({
      message: 'Plan created successfully',
      plan
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE PLAN
const updatePlan = async (req, res) => {
  try {
    const { planName, description, price, duration, isActive } = req.body;

    const updates = {};
    if (planName !== undefined) updates.planName = planName;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = price;
    if (duration !== undefined) updates.duration = duration;
    if (isActive !== undefined) updates.isActive = isActive;

    const plan = await Plan.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    res.json({ message: 'Plan updated successfully', plan });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DEACTIVATE PLAN
const deletePlan = async (req, res) => {
  try {
    const plan = await Plan.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    res.json({ message: 'Plan deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPlans,
  createPlan,
  updatePlan,
  deletePlan
};
