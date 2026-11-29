const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");

// Signup validation
const signupValidation = [
  body("username")
    .isString()
    .withMessage("Username must be text")
    .bail()
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("Username must be 3 to 50 characters"),

  body("email")
    .isString()
    .bail()
    .trim()
    .isEmail()
    .withMessage("Invalid email address")
    .normalizeEmail(),

  body("password")
    .isString()
    .bail()
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be 8 to 128 characters")
    .custom(value => {
      if (Buffer.byteLength(value, "utf8") > 72) {
        throw new Error("Password must not exceed 72 bytes");
      }

      return true;
    })
];

// Login validation
const loginValidation = [
  body("username")
    .optional()
    .isString()
    .bail()
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("Invalid username"),

  body("email")
    .optional()
    .isString()
    .bail()
    .trim()
    .isEmail()
    .withMessage("Invalid email address")
    .normalizeEmail(),

  body("password")
    .isString()
    .bail()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ max: 128 })
    .withMessage("Invalid password")
    .custom(value => {
      if (Buffer.byteLength(value, "utf8") > 72) {
        throw new Error("Invalid password");
      }

      return true;
    }),

  body().custom(value => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("Invalid request body");
    }

    if (!value.username && !value.email) {
      throw new Error("Username or email is required");
    }

    if (value.username && value.email) {
      throw new Error("Provide username or email, not both");
    }

    return true;
  })
];

// Handle validation errors
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed",
      errors: errors.array().map(error => ({
        field: error.path || "body",
        message: error.msg
      }))
    });
  }

  next();
};

// Register a new user
const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const existing = await User.findOne({
      $or: [{ username }, { email }]
    });

    if (existing) {
      return res.status(409).json({
        message: "Username or email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      username,
      email,
      password: hashedPassword
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Username or email already exists"
      });
    }

    next(error);
  }
};

// Authenticate a user
const login = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const user = await User.findOne(
      email ? { email } : { username }
    ).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "1h"
      }
    );

    return res.status(200).json({
      message: "Login successful",
      token
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  signupValidation,
  loginValidation,
  handleValidation
};