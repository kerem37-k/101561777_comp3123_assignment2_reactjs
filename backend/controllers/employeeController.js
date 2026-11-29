const Employee = require("../models/Employee");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const validId = (id) =>
  typeof id === "string" && mongoose.isValidObjectId(id);

const allowedFields = [
  "first_name",
  "last_name",
  "email",
  "position",
  "salary",
  "date_of_joining",
  "department"
];

// Only accept allowed employee fields
const getEmployeeFields = (body) => {
  const fields = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      fields[field] = body[field];
    }
  }

  return fields;
};

// Escape special regex characters
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Safely remove a stored profile picture
const removePicture = async (picture) => {
  if (!picture || typeof picture !== "string") return;

  if (!/^\/uploads\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(picture)) {
    return;
  }

  const filePath = path.join(
    __dirname,
    "../uploads",
    path.basename(picture)
  );

  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Profile picture cleanup failed");
    }
  }
};

// List employees
const listEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find({
      user: req.user._id
    });

    res.status(200).json(employees);
  } catch (error) {
    next(error);
  }
};

// Search employees by department and/or position
const searchEmployees = async (req, res, next) => {
  try {
    const { department, position } = req.query;

    const filter = {
      user: req.user._id
    };

    for (const field of ["department", "position"]) {
      const value = req.query[field];

      if (value !== undefined) {
        if (
          typeof value !== "string" ||
          value.trim().length === 0 ||
          value.trim().length > 100
        ) {
          return res.status(400).json({
            message: `Invalid ${field} search parameter`
          });
        }

        filter[field] = {
          $regex: escapeRegex(value.trim()),
          $options: "i"
        };
      }
    }

    if (department === undefined && position === undefined) {
      return res.status(400).json({
        message: "Provide department or position"
      });
    }

    const employees = await Employee.find(filter);

    res.status(200).json(employees);
  } catch (error) {
    next(error);
  }
};

// Create employee
const createEmployee = async (req, res, next) => {
  try {
    const employeeData = getEmployeeFields(req.body);

    if (req.file) {
      employeeData.profile_picture =
        `/uploads/${req.file.filename}`;
    }

    const employee = await Employee.create({
      ...employeeData,
      user: req.user._id
    });

    req.pictureSaved = true;

    res.status(201).json(employee);
  } catch (error) {
    next(error);
  }
};

// Get employee details
const getEmployee = async (req, res, next) => {
  try {
    if (!validId(req.params.eid)) {
      return res.status(400).json({
        message: "Invalid employee ID"
      });
    }

    const employee = await Employee.findOne({
      _id: req.params.eid,
      user: req.user._id
    });

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    res.status(200).json(employee);
  } catch (error) {
    next(error);
  }
};

// Update employee
const updateEmployee = async (req, res, next) => {
  const newPicture = req.file
    ? `/uploads/${req.file.filename}`
    : null;

  try {
    if (!validId(req.params.eid)) {
      await removePicture(newPicture);

      return res.status(400).json({
        message: "Invalid employee ID"
      });
    }

    const filter = {
      _id: req.params.eid,
      user: req.user._id
    };

    const updates = getEmployeeFields(req.body);

    if (newPicture) {
      updates.profile_picture = newPicture;
    }

    const previousEmployee = await Employee.findOneAndUpdate(
      filter,
      { $set: updates },
      { new: false, runValidators: true }
    );

    if (!previousEmployee) {
      await removePicture(newPicture);

      return res.status(404).json({
        message: "Employee not found"
      });
    }

    req.pictureSaved = true;

    if (newPicture) {
      await removePicture(previousEmployee.profile_picture);
    }

    const employee = await Employee.findOne(filter);

    res.status(200).json(employee);
  } catch (error) {
    next(error);
  }
};

// Delete employee
const deleteEmployee = async (req, res, next) => {
  try {
    if (!validId(req.query.eid)) {
      return res.status(400).json({
        message: "Invalid employee ID"
      });
    }

    const employee = await Employee.findOneAndDelete({
      _id: req.query.eid,
      user: req.user._id
    });

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    await removePicture(employee.profile_picture);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listEmployees,
  searchEmployees,
  createEmployee,
  getEmployee,
  updateEmployee,
  deleteEmployee
};