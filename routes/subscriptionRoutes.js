
const express = require("express");

const {
  createSubscription,
  getMySubscriptions,
  cancelSubscription,
  getAllSubscriptions
} = require("../services/subscriptionService");

const {
  authMiddleware,
  allowRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================
// CREATE SUBSCRIPTION
// POST /api/subscriptions
// USER ONLY
// =====================================

router.post(
  "/",
  authMiddleware,
  allowRoles("USER"),
  async (req, res, next) => {
    try {
      const { planId } = req.body || {};

      if (!planId) {
        return res.status(400).json({
          success: false,
          message: "Plan ID is required"
        });
      }

      const subscription = await createSubscription(
        req.user.id,
        planId
      );

      return res.status(201).json({
        success: true,
        message: "Subscription created successfully",
        subscription
      });
    } catch (error) {
      next(error);
    }
  }
);

// =====================================
// GET MY SUBSCRIPTIONS
// GET /api/subscriptions/my
// USER ONLY
// =====================================

router.get(
  "/my",
  authMiddleware,
  allowRoles("USER"),
  async (req, res, next) => {
    try {
      const subscriptions = await getMySubscriptions(
        req.user.id
      );

      return res.status(200).json({
        success: true,
        message: "Your subscriptions fetched successfully",
        subscriptions
      });
    } catch (error) {
      next(error);
    }
  }
);

// =====================================
// CANCEL SUBSCRIPTION
// PATCH /api/subscriptions/:id/cancel
// USER ONLY
// =====================================

router.patch(
  "/:id/cancel",
  authMiddleware,
  allowRoles("USER"),
  async (req, res, next) => {
    try {
      const subscription = await cancelSubscription(
        req.params.id,
        req.user.id
      );

      return res.status(200).json({
        success: true,
        message: "Subscription cancelled successfully",
        subscription
      });
    } catch (error) {
      next(error);
    }
  }
);

// =====================================
// GET ALL SUBSCRIPTIONS
// GET /api/subscriptions/admin/all
// ADMIN ONLY
// =====================================

router.get(
  "/admin/all",
  authMiddleware,
  allowRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const subscriptions = await getAllSubscriptions();

      return res.status(200).json({
        success: true,
        message: "All subscriptions fetched successfully",
        subscriptions
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
