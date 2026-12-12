
const express = require("express");

const {
  registerUser,
  loginUser,
  registerAdmin,
  loginAdmin
} = require("../services/authService");

const router = express.Router();

// =====================================
// COOKIE CONFIGURATION
// =====================================

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 24 * 60 * 60 * 1000,
  path: "/"
};

// Set authentication cookie
const setAuthCookie = (res, token) => {
  res.cookie("token", token, cookieOptions);
};

// =====================================
// USER REGISTER
// POST /api/auth/user/register
// =====================================

router.post("/user/register", async (req, res, next) => {
  try {
    const result = await registerUser(req.body || {});

    setAuthCookie(res, result.token);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      ...result
    });

  } catch (error) {
    next(error);
  }
});

// =====================================
// USER LOGIN
// POST /api/auth/user/login
// =====================================

router.post("/user/login", async (req, res, next) => {
  try {
    const result = await loginUser(req.body || {});

    setAuthCookie(res, result.token);

    return res.status(200).json({
      success: true,
      message: "User login successful",
      ...result
    });

  } catch (error) {
    next(error);
  }
});

// =====================================
// ADMIN REGISTER
// POST /api/auth/admin/register
// =====================================

router.post("/admin/register", async (req, res, next) => {
  try {
    const result = await registerAdmin(req.body || {});

    setAuthCookie(res, result.token);

    return res.status(201).json({
      success: true,
      message: "Admin registered successfully",
      ...result
    });

  } catch (error) {
    next(error);
  }
});

// =====================================
// ADMIN LOGIN
// POST /api/auth/admin/login
// =====================================

router.post("/admin/login", async (req, res, next) => {
  try {
    const result = await loginAdmin(req.body || {});

    setAuthCookie(res, result.token);

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      ...result
    });

  } catch (error) {
    next(error);
  }
});

// =====================================
// LOGOUT
// POST /api/auth/logout
// =====================================

router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
});

module.exports = router;
