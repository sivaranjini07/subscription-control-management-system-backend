
const mongoose = require("mongoose");

const Subscription = require("../models/Subscription");
const Plan = require("../models/Plan");

// Create an error with an HTTP status code
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// =====================================
// CREATE SUBSCRIPTION
// =====================================

const createSubscription = async (userId, planId) => {
  // Validate plan ID
  if (!mongoose.isValidObjectId(planId)) {
    throw createError("Invalid plan ID", 400);
  }

  // Check whether the plan exists and is active
  const plan = await Plan.findOne({
    _id: planId,
    isActive: true
  });

  if (!plan) {
    throw createError("Plan not found or inactive", 404);
  }

  // Check for an existing active subscription
  const existingSubscription = await Subscription.findOne({
    userId,
    status: "ACTIVE"
  });

  if (existingSubscription) {
    // Mark it expired if its end date has passed
    if (existingSubscription.endDate <= new Date()) {
      existingSubscription.status = "EXPIRED";
      await existingSubscription.save();
    } else {
      throw createError(
        "You already have an active subscription",
        409
      );
    }
  }

  // Calculate subscription dates
  const startDate = new Date();

  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + plan.duration);

  // Create subscription
  try {
    const subscription = await Subscription.create({
      userId,
      planId,
      startDate,
      endDate,
      status: "ACTIVE"
    });

    return subscription;
  } catch (error) {
    // Protect against simultaneous subscription requests
    if (error.code === 11000) {
      throw createError(
        "You already have an active subscription",
        409
      );
    }

    throw error;
  }
};

// =====================================
// GET USER SUBSCRIPTIONS
// =====================================

const getMySubscriptions = async (userId) => {
  const subscriptions = await Subscription.find({
    userId
  })
    .populate(
      "planId",
      "planName description price duration"
    )
    .sort({ createdAt: -1 });

  return subscriptions;
};

// =====================================
// CANCEL SUBSCRIPTION
// =====================================

const cancelSubscription = async (subscriptionId, userId) => {
  if (!mongoose.isValidObjectId(subscriptionId)) {
    throw createError("Invalid subscription ID", 400);
  }

  const subscription = await Subscription.findOne({
    _id: subscriptionId,
    userId
  });

  if (!subscription) {
    throw createError("Subscription not found", 404);
  }

  if (subscription.status !== "ACTIVE") {
    throw createError(
      "Only active subscriptions can be cancelled",
      400
    );
  }

  if (subscription.endDate <= new Date()) {
    subscription.status = "EXPIRED";
    await subscription.save();

    throw createError(
      "Subscription has already expired",
      400
    );
  }

  subscription.status = "CANCELLED";
  await subscription.save();

  return subscription;
};

// =====================================
// GET ALL SUBSCRIPTIONS (ADMIN)
// =====================================

const getAllSubscriptions = async () => {
  const subscriptions = await Subscription.find()
    .populate("userId", "name email")
    .populate("planId", "planName price duration")
    .sort({ createdAt: -1 });

  return subscriptions;
};

module.exports = {
  createSubscription,
  getMySubscriptions,
  cancelSubscription,
  getAllSubscriptions
};
