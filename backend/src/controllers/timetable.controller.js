import mongoose from "mongoose";
import Timetable from "../models/Timetable.js";
import Student from "../models/Student.js";

// 1. Create Timetable (Admin / Faculty)
export const createTimetable = async (req, res) => {
  try {
    const {
      department,
      semester,
      division,
      academicYear,
      day,
      startTime,
      endTime,
      subject,
      faculty,
      room
    } = req.body;

    if (
      !department ||
      !semester ||
      !division ||
      !day ||
      !startTime ||
      !endTime ||
      !subject
    ) {
      return res.status(400).json({
        message: "Please provide all required timetable fields"
      });
    }

    if (startTime >= endTime) {
      return res.status(400).json({
        message: "End time must be after start time"
      });
    }

    const timetable = await Timetable.create({
      department,
      semester,
      division,
      academicYear,
      day,
      startTime,
      endTime,
      subject,
      faculty,
      room,
      createdBy: req.user.userId
    });

    return res.status(201).json({
      message: "Timetable created successfully",
      timetable
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create timetable",
      error: error.message
    });
  }
};


// 2. Get All Timetable Entries (Admin / Faculty)
export const getAllTimetable = async (req, res) => {
  try {
    const filter = { isActive: true };

    // Optional filters
    if (req.query.department) {
      filter.department = req.query.department;
    }

    if (req.query.semester) {
      filter.semester = Number(req.query.semester);
    }

    if (req.query.division) {
      filter.division = req.query.division;
    }

    if (req.query.day) {
      filter.day = req.query.day;
    }

    if (req.query.academicYear) {
      filter.academicYear = req.query.academicYear;
    }

    const timetable = await Timetable.find(filter)
      .populate("createdBy", "name email")
      .sort({ day: 1, startTime: 1 });

    return res.status(200).json({
      count: timetable.length,
      timetable
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch timetable",
      error: error.message
    });
  }
};


// 3. Get Student's Own Timetable
export const getMyTimetable = async (req, res) => {
  try {
    const student = await Student.findById(req.user.userId);

    if (!student || !student.isActive) {
      return res.status(404).json({
        message: "Active student not found"
      });
    }

    const timetable = await Timetable.find({
      department: student.department,
      semester: student.semester,
      division: student.division,
      academicYear: student.academicYear,
      isActive: true
    }).sort({ day: 1, startTime: 1 });

    return res.status(200).json({
      count: timetable.length,
      timetable
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch your timetable",
      error: error.message
    });
  }
};


// 4. Update Timetable (Admin / Faculty)
export const updateTimetable = async (req, res) => {
  try {
    const allowedFields = [
      "department",
      "semester",
      "division",
      "academicYear",
      "day",
      "startTime",
      "endTime",
      "subject",
      "faculty",
      "room"
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update"
      });
    }

    const current = await Timetable.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!current) {
      return res.status(404).json({
        message: "Timetable entry not found"
      });
    }

    const newStartTime = updateData.startTime ?? current.startTime;
    const newEndTime = updateData.endTime ?? current.endTime;

    if (newStartTime >= newEndTime) {
      return res.status(400).json({
        message: "End time must be after start time"
      });
    }

    const timetable = await Timetable.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    return res.status(200).json({
      message: "Timetable updated successfully",
      timetable
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to update timetable",
      error: error.message
    });
  }
};


// 5. Deactivate Timetable Entry (Admin / Faculty)
export const deactivateTimetable = async (req, res) => {
  try {
    const timetable = await Timetable.findOneAndUpdate(
      {
        _id: req.params.id,
        isActive: true
      },
      {
        isActive: false
      },
      {
        new: true
      }
    );

    if (!timetable) {
      return res.status(404).json({
        message: "Active timetable entry not found"
      });
    }

    return res.status(200).json({
      message: "Timetable entry deactivated successfully",
      timetable
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to deactivate timetable",
      error: error.message
    });
  }
};