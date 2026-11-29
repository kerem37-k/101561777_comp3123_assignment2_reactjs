const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const uploadProfilePicture = require("../middleware/uploadMiddleware");
const employeeOwnership = require("../middleware/employeeOwnership");
const controller = require("../controllers/employeeController");

const {
  validateEmployee,
  validateParamId,
  validateQueryId,
  checkValidation
} = require("../validators/employeeValidator");

// Protect all employee routes
router.use(auth);

// List employees
router.get("/employees", controller.listEmployees);

// Search employees
router.get("/employees/search", controller.searchEmployees);

// Create employee
router.post(
  "/employees",
  uploadProfilePicture,
  validateEmployee(false),
  checkValidation,
  controller.createEmployee
);

// Get employee details
router.get(
  "/employees/:eid",
  validateParamId,
  checkValidation,
  controller.getEmployee
);

// Update employee
router.put(
  "/employees/:eid",
  validateParamId,
  checkValidation,
  employeeOwnership,
  uploadProfilePicture,
  validateEmployee(true),
  checkValidation,
  controller.updateEmployee
);

// Delete employee
router.delete(
  "/employees",
  validateQueryId,
  checkValidation,
  controller.deleteEmployee
);

module.exports = router;