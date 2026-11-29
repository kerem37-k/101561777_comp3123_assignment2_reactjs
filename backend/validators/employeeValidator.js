const {
  body,
  param,
  query,
  validationResult
} = require("express-validator");

const fs = require("fs");

const employeeFields = [
  "first_name",
  "last_name",
  "email",
  "position",
  "salary",
  "date_of_joining",
  "department"
];

const validateEmployee = (isUpdate = false) => {
  const validators = [];

  for (const field of employeeFields) {
    let rule = body(field);

    if (isUpdate) {
      rule = rule.optional();
    } else {
      rule = rule.exists()
        .withMessage(`${field} is required`)
        .bail();
    }

    if (field === "email") {
      rule = rule
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage("Invalid email")
        .normalizeEmail();

    } else if (field === "salary") {
      rule = rule
        .custom(value => {
          if (
            typeof value !== "number" &&
            typeof value !== "string"
          ) {
            throw new Error("Invalid salary");
          }

          return true;
        })
        .bail()
        .isFloat({ min: 0 })
        .withMessage("Salary must be a positive number or zero")
        .toFloat();

    } else if (field === "date_of_joining") {
      rule = rule
        .isString()
        .bail()
        .isISO8601({
          strict: true,
          strictSeparator: true
        })
        .withMessage("Invalid date");

    } else {
      rule = rule
        .isString()
        .withMessage(`${field} must be text`)
        .bail()
        .trim()
        .isLength({ min: 1, max: 100 })
        .withMessage(
          `${field} must be 1 to 100 characters`
        );
    }

    validators.push(rule);
  }

  // Validate request body
  validators.push(
    body().custom((value, { req }) => {
      if (
        !value ||
        Array.isArray(value) ||
        typeof value !== "object"
      ) {
        throw new Error("Invalid employee request body");
      }

      if (
        Object.keys(value).some(
          key => !employeeFields.includes(key)
        )
      ) {
        throw new Error("Unexpected employee field");
      }

      if (
        isUpdate &&
        Object.keys(value).length === 0 &&
        !req.file
      ) {
        throw new Error(
          "Provide at least one field or a profile picture"
        );
      }

      return true;
    })
  );

  return validators;
};

// Validate employee ID in URL
const validateParamId = [
  param("eid")
    .isMongoId()
    .withMessage("Invalid employee ID")
];

// Validate employee ID in query parameter
const validateQueryId = [
  query("eid")
    .isMongoId()
    .withMessage("Invalid employee ID")
];

// Handle validation errors
const checkValidation = async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Remove uploaded picture if validation fails
    if (req.file && req.file.path) {
      try {
        await fs.promises.unlink(req.file.path);
      } catch (error) {
        if (error.code !== "ENOENT") {
          console.error("Upload cleanup failed");
        }
      }
    }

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

module.exports = {
  validateEmployee,
  validateParamId,
  validateQueryId,
  checkValidation
};