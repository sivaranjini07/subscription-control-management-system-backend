
const express = require("express");

const {
  getActivePlans,
  createPlan,
  updatePlan,
  deactivatePlan
} = require("../services/planService");

const {
  authMiddleware,
  allowRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// =====================================
// GET ALL ACTIVE PLANS
// GET /api/plans
// =====================================

router.get("/", async (req, res, next) => {
  try {
    const plans = await getActivePlans();

    return res.status(200).json({
      success: true,
      message: "Plans fetched successfully",
      plans
    });
  } catch (error) {
    next(error);
  }
});

// =====================================
// CREATE A NEW PLAN
// POST /api/plans
// ADMIN ONLY
// =====================================

router.post(
  "/",
  authMiddleware,
  allowRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const plan = await createPlan(
        req.body || {},
        req.user.id
      );

      return res.status(201).json({
        success: true,
        message: "Plan created successfully",
        plan
      });
    } catch (error) {
      next(error);
    }
  }
);

// =====================================
// UPDATE PLAN
// PUT /api/plans/:id
// ADMIN ONLY
// =====================================

router.put(
  "/:id",
  authMiddleware,
  allowRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const plan = await updatePlan(
        req.params.id,
        req.body || {}
      );

      return res.status(200).json({
        success: true,
        message: "Plan updated successfully",
        plan
      });
    } catch (error) {
      next(error);
    }
  }
);

// =====================================
// DEACTIVATE PLAN
// DELETE /api/plans/:id
// ADMIN ONLY
// =====================================

router.delete(
  "/:id",
  authMiddleware,
  allowRoles("ADMIN"),
  async (req, res, next) => {
    try {
      const plan = await deactivatePlan(
        req.params.id
      );

      return res.status(200).json({
        success: true,
        message: "Plan deactivated successfully",
        plan
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
