
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Subscription Control Management System API",
      version: "1.0.0",
      description:
        "API documentation for user/admin authentication, subscription plans, and subscriptions."
    },
    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development"
      },
      {
        url: "https://subscription-control-management-system.onrender.com",
        description: "Production server"
      }
    ],
    tags: [
      { name: "Health", description: "Server health" },
      {
        name: "Authentication",
        description: "User and admin registration, login, and logout"
      },
      {
        name: "Plans",
        description: "Subscription plan management"
      },
      {
        name: "Subscriptions",
        description: "User and admin subscription operations"
      }
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token",
          description: "HttpOnly JWT cookie set by login/register endpoints."
        },
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Alternative JWT Authorization header: Bearer <token>."
        }
      },
      schemas: {
        AuthCredentials: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "user@example.com"
            },
            password: {
              type: "string",
              minLength: 6,
              example: "secret123"
            }
          }
        },
        Registration: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", example: "Alex Kumar" },
            email: {
              type: "string",
              format: "email",
              example: "alex@example.com"
            },
            password: {
              type: "string",
              minLength: 6,
              example: "secret123"
            }
          }
        },
        PlanInput: {
          type: "object",
          required: ["planName", "description", "price", "duration"],
          properties: {
            planName: { type: "string", example: "Standard Plan" },
            description: {
              type: "string",
              example: "Standard monthly access"
            },
            price: { type: "number", minimum: 0, example: 550 },
            duration: { type: "integer", minimum: 1, example: 30 }
          }
        },
        SubscriptionInput: {
          type: "object",
          required: ["planId"],
          properties: {
            planId: {
              type: "string",
              example: "65f123456789abcdef123456"
            }
          }
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Invalid request" }
          }
        }
      }
    }
  },
  apis: ["./routes/*.js", "./index.js"]
};

module.exports = swaggerJsdoc(options);
