
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const Admin = require("../models/Admin");

// =====================================
// CUSTOM ERROR
// =====================================

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// =====================================
// GENERATE JWT TOKEN
// =====================================

const generateToken = (id, role) => {
  if (!process.env.JWT_SECRET) {
    throw createError("JWT secret is not configured", 500);
  }

  return jwt.sign(
    {
      id: id.toString(),
      role
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// =====================================
// VALIDATE REGISTRATION FIELDS
// =====================================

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
// USER REGISTRATION
// =====================================

const registerUser = async ({ name, email, password }) => {
  if (!validateFields(name, email, password)) {
    throw createError(
      "Enter valid details. Password must contain at least 6 characters.",
      400
    );
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    email: normalizedEmail
  });

  if (existingUser) {
    throw createError("User already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: "USER"
  });

  const token = generateToken(user._id, "USER");

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: "USER"
    },
    token
  };
};

// =====================================
// USER LOGIN
// =====================================

const loginUser = async ({ email, password }) => {
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    throw createError("Email and password are required", 400);
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase()
  });

  if (!user || !user.active || user.role !== "USER") {
    throw createError("Invalid credentials or inactive account", 401);
  }

  const isMatch = await bcrypt.compare(
    password,
    user.password
  );

  if (!isMatch) {
    throw createError("Invalid email or password", 401);
  }

  const token = generateToken(user._id, "USER");

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: "USER"
    },
    token
  };
};

// =====================================
// ADMIN REGISTRATION
// =====================================

const registerAdmin = async ({ name, email, password }) => {
  if (!validateFields(name, email, password)) {
    throw createError(
      "Enter valid details. Password must contain at least 6 characters.",
      400
    );
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingAdmin = await Admin.findOne({
    email: normalizedEmail
  });

  if (existingAdmin) {
    throw createError("Admin already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await Admin.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword
  });

  const token = generateToken(admin._id, "ADMIN");

  return {
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: "ADMIN"
    },
    token
  };
};

// =====================================
// ADMIN LOGIN
// =====================================

const loginAdmin = async ({ email, password }) => {
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    throw createError("Email and password are required", 400);
  }

  const admin = await Admin.findOne({
    email: email.trim().toLowerCase()
  });

  if (!admin || !admin.active) {
    throw createError("Invalid credentials or inactive account", 401);
  }

  const isMatch = await bcrypt.compare(
    password,
    admin.password
  );

  if (!isMatch) {
    throw createError("Invalid email or password", 401);
  }

  const token = generateToken(admin._id, "ADMIN");

  return {
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: "ADMIN"
    },
    token
  };
};

// =====================================
// EXPORT SERVICES
// =====================================

module.exports = {
  registerUser,
  loginUser,
  registerAdmin,
  loginAdmin
};
