
const mongoose = require("mongoose");
const Plan = require("../models/Plan");

// =====================================
// CUSTOM ERROR
// =====================================

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// =====================================
// GET ALL ACTIVE PLANS
// =====================================

const getActivePlans = async () => {
  const plans = await Plan.find({
    isActive: true
  }).sort({ createdAt: -1 });

  return plans;
};

// =====================================
// CREATE PLAN
// =====================================

const createPlan = async (planData, adminId) => {
  const {
    planName,
    description,
    price,
    duration
  } = planData;

  // Validate required fields
  if (
    typeof planName !== "string" ||
    !planName.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    price == null ||
    duration == null
  ) {
    throw createError("All plan fields are required", 400);
  }

  const numericPrice = Number(price);
  const numericDuration = Number(duration);

  // Validate price and duration
  if (
    !Number.isFinite(numericPrice) ||
    !Number.isInteger(numericDuration) ||
    numericPrice < 0 ||
    numericDuration < 1
  ) {
    throw createError("Invalid price or duration", 400);
  }

  // Create new plan
  const plan = await Plan.create({
    planName: planName.trim(),
    description: description.trim(),
    price: numericPrice,
    duration: numericDuration,
    createdBy: adminId
  });

  return plan;
};

// =====================================
// UPDATE PLAN
// =====================================

const updatePlan = async (planId, updates) => {
  // Validate MongoDB ID
  if (!mongoose.isValidObjectId(planId)) {
    throw createError("Invalid plan ID", 400);
  }

  const {
    planName,
    description,
    price,
    duration,
    isActive
  } = updates;

  const updateData = {};

  if (planName !== undefined) {
    if (
      typeof planName !== "string" ||
      !planName.trim()
    ) {
      throw createError("Plan name cannot be empty", 400);
    }

    updateData.planName = planName.trim();
  }

  if (description !== undefined) {
    if (
      typeof description !== "string" ||
      !description.trim()
    ) {
      throw createError("Description cannot be empty", 400);
    }

    updateData.description = description.trim();
  }

  if (price !== undefined) {
    const numericPrice = Number(price);

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice < 0
    ) {
      throw createError("Invalid price", 400);
    }

    updateData.price = numericPrice;
  }

  if (duration !== undefined) {
    const numericDuration = Number(duration);

    if (
      !Number.isInteger(numericDuration) ||
      numericDuration < 1
    ) {
      throw createError("Invalid duration", 400);
    }

    updateData.duration = numericDuration;
  }

  if (isActive !== undefined) {
    if (typeof isActive !== "boolean") {
      throw createError("isActive must be true or false", 400);
    }

    updateData.isActive = isActive;
  }

  if (Object.keys(updateData).length === 0) {
    throw createError(
      "No valid fields provided for update",
      400
    );
  }

  const plan = await Plan.findByIdAndUpdate(
    planId,
    updateData,
    {
      new: true,
      runValidators: true
    }
  );

  if (!plan) {
    throw createError("Plan not found", 404);
  }

  return plan;
};

// =====================================
// DEACTIVATE PLAN
// =====================================

const deactivatePlan = async (planId) => {
  // Validate MongoDB ID
  if (!mongoose.isValidObjectId(planId)) {
    throw createError("Invalid plan ID", 400);
  }

  const plan = await Plan.findByIdAndUpdate(
    planId,
    { isActive: false },
    {
      new: true,
      runValidators: true
    }
  );

  if (!plan) {
    throw createError("Plan not found", 404);
  }

  return plan;
};

// =====================================
// EXPORT SERVICES
// =====================================

module.exports = {
  getActivePlans,
  createPlan,
  updatePlan,
  deactivatePlan
};
