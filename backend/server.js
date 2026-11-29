require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const fs = require("fs");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

const uploadsDir = path.join(__dirname, "uploads");

fs.mkdirSync(uploadsDir, { recursive: true });

app.use(
  "/uploads",
  helmet.crossOriginResourcePolicy({
    policy: "cross-origin"
  }),
  express.static(uploadsDir, {
    dotfiles: "deny",
    index: false
  })
);

// Local application logging
const logsDir = path.join(__dirname, "logs");

fs.mkdirSync(logsDir, { recursive: true });

const logStream = fs.createWriteStream(
  path.join(logsDir, "access.log"),
  { flags: "a" }
);

morgan.token("safe-url", (req) => {
  return req.originalUrl.split("?")[0];
});

app.use(morgan(
  ":date[iso] :method :safe-url :status :response-time ms",
  { stream: logStream }
));

// General API rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many requests. Please try again later."
  }
});

app.use("/api", limiter);

// Login and signup rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many authentication attempts. Please try again later."
  }
});

app.use("/api/v1/user/login", authLimiter);
app.use("/api/v1/user/signup", authLimiter);

// MongoDB connection
let connectionPromise;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return;

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing");
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI)
      .finally(() => {
        connectionPromise = null;
      });
  }

  await connectionPromise;
}

// Health check
app.get("/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    status: connected ? "OK" : "ERROR",
    database: connected ? "connected" : "disconnected"
  });
});

// Database connection middleware
app.use("/api/v1", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// API routes
app.use("/api/v1/user", authRoutes);
app.use("/api/v1/emp", employeeRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5001;

if (require.main === module) {
  connectDB()
    .then(() => {
      console.log("MongoDB Connected");

      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch(() => {
      console.error("MongoDB connection failed");
      process.exit(1);
    });
}

module.exports = app;
