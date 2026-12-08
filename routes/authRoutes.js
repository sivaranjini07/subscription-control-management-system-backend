
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const Admin = require('../models/Admin');

const router = express.Router();

// Generate JWT token
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
};

// USER REGISTER
router.post('/user/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'User already exists'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'USER'
    });

    res.status(201).json({
      message: 'User registered successfully',
      token: generateToken(user._id, 'USER')
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Email already registered'
      });
    }

    res.status(500).json({ message: error.message });
  }
});

// USER LOGIN
router.post('/user/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !user.active) {
      return res.status(401).json({
        message: 'Invalid credentials or inactive account'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    res.json({
      message: 'User login successful',
      token: generateToken(user._id, 'USER')
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ADMIN REGISTER
router.post('/admin/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail
    });

    if (existingAdmin) {
      return res.status(409).json({
        message: 'Admin already exists'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await Admin.create({
      name,
      email: normalizedEmail,
      password: hashedPassword
    });

    res.status(201).json({
      message: 'Admin registered successfully',
      token: generateToken(admin._id, 'ADMIN')
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Admin email already registered'
      });
    }

    res.status(500).json({ message: error.message });
  }
});

// ADMIN LOGIN
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase()
    });

    if (!admin || !admin.active) {
      return res.status(401).json({
        message: 'Invalid credentials or inactive account'
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    res.json({
      message: 'Admin login successful',
      token: generateToken(admin._id, 'ADMIN')
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
