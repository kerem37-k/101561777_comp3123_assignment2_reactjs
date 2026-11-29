const Employee = require("../models/Employee");

const employeeOwnership = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({
      _id: req.params.eid,
      user: req.user._id
    }).select("_id");

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = employeeOwnership;