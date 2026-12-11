
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const connectDB = require("./config/db");

const {
  notFound,
  errorHandler
} = require("./middleware/errorMiddleware");

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();

// =====================================
// GLOBAL MIDDLEWARE
// =====================================

app.use(cors());
app.use(express.json());

// =====================================
// HEALTH CHECK ROUTE
// =====================================

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running successfully"
  });
});

// =====================================
// API ROUTES
// =====================================

app.use("/api/auth", require("./routes/authRoutes"));

app.use("/api/plans", require("./routes/planRoutes"));

app.use(
  "/api/subscriptions",
  require("./routes/subscriptionRoutes")
);

// =====================================
// ERROR HANDLING MIDDLEWARE
// Keep these AFTER all routes
// =====================================

app.use(notFound);
app.use(errorHandler);

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error(
      "Failed to start server:",
      error.message
    );

    process.exit(1);
  }
};

startServer();
