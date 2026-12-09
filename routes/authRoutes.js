
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Admin = require("../models/Admin");

const router = express.Router();

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign(
    {
      id: id.toString(),
      role: role
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// Validate registration fields
const validateFields = (name, email, password) => {
  return (
    typeof name === "string" &&
    name.trim().length > 0 &&
    typeof email === "string" &&
    email.trim().length > 0 &&
    typeof password === "string" &&
    password.length >= 6
  );
};

// =====================================
// USER REGISTER
// POST /api/auth/user/register
// =====================================

router.post("/user/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!validateFields(name, email, password)) {
      return res.status(400).json({
        message: "Enter valid details. Password must contain at least 6 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "USER"
    });

    const token = generateToken(user._id, "USER");

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: "USER"
      },
      token
    });

  } catch (error) {
    console.error("User Registration Error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    return res.status(500).json({
      message: "User registration failed"
    });
  }
});


// =====================================
// USER LOGIN
// POST /api/auth/user/login
// =====================================

router.post("/user/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !user.active || user.role !== "USER") {
      return res.status(401).json({
        message: "Invalid credentials or inactive account"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = generateToken(user._id, "USER");

    return res.status(200).json({
      message: "User login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: "USER"
      },
      token
    });

  } catch (error) {
    console.error("User Login Error:", error.message);

    return res.status(500).json({
      message: "User login failed"
    });
  }
});


// =====================================
// ADMIN REGISTER
// POST /api/auth/admin/register
// =====================================

router.post("/admin/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!validateFields(name, email, password)) {
      return res.status(400).json({
        message: "Enter valid details. Password must contain at least 6 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail
    });

    if (existingAdmin) {
      return res.status(409).json({
        message: "Admin already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await Admin.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    const token = generateToken(admin._id, "ADMIN");

    return res.status(201).json({
      message: "Admin registered successfully",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: "ADMIN"
      },
      token
    });

  } catch (error) {
    console.error("Admin Registration Error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Admin email already registered"
      });
    }

    return res.status(500).json({
      message: "Admin registration failed"
    });
  }
});


// =====================================
// ADMIN LOGIN
// POST /api/auth/admin/login
// =====================================

router.post("/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase()
    });

    if (!admin || !admin.active) {
      return res.status(401).json({
        message: "Invalid credentials or inactive account"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = generateToken(admin._id, "ADMIN");

    return res.status(200).json({
      message: "Admin login successful",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: "ADMIN"
      },
      token
    });

  } catch (error) {
    console.error("Admin Login Error:", error.message);

    return res.status(500).json({
      message: "Admin login failed"
    });
  }
});

module.exports = router;
