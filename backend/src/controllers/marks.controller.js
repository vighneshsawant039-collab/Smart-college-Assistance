import mongoose from "mongoose";
import Marks from "../models/Marks.js";
import Student from "../models/Student.js";
import Admin from "../models/admin.js";

// Helper: Check whether the logged-in user can manage a student
const canManageStudent = async (user, student) => {
  if (user.role === "admin") {
    return true;
  }

  if (user.role === "faculty") {
    const faculty = await Admin.findById(user.userId);

    return Boolean(
      faculty &&
      faculty.isActive &&
      faculty.department &&
      faculty.department === student.department
    );
  }

  return false;
};


// 1. Add Marks (Admin / Faculty)
export const createMarks = async (req, res) => {
  try {
    const {
      studentId,
      subject,
      subjectCode,
      examType,
      obtainedMarks,
      totalMarks,
      academicYear
    } = req.body;

    if (
      !studentId ||
      !subject ||
      !subjectCode ||
      !examType ||
      obtainedMarks === undefined ||
      totalMarks === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required fields"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        message: "Invalid student ID"
      });
    }

    if (
      !Number.isFinite(obtainedMarks) ||
      !Number.isFinite(totalMarks) ||
      obtainedMarks < 0 ||
      totalMarks <= 0 ||
      obtainedMarks > totalMarks
    ) {
      return res.status(400).json({
        message: "Invalid marks. Obtained marks cannot exceed total marks."
      });
    }

    const student = await Student.findById(studentId);

    if (!student || !student.isActive) {
      return res.status(404).json({
        message: "Active student not found"
      });
    }

    const allowed = await canManageStudent(req.user, student);

    if (!allowed) {
      return res.status(403).json({
        message: "You are not authorized to manage this student's marks"
      });
    }

    const marks = await Marks.create({
      studentId: student._id,
      subject,
      subjectCode,
      examType,
      obtainedMarks,
      totalMarks,
      academicYear: academicYear || student.academicYear,
      enteredBy: req.user.userId
    });

    return res.status(201).json({
      message: "Marks added successfully",
      marks
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Marks already exist for this student, subject, exam and academic year"
      });
    }

    return res.status(500).json({
      message: "Failed to add marks",
      error: error.message
    });
  }
};


// 2. Get All Marks (Admin / Faculty)
export const getAllMarks = async (req, res) => {
  try {
    const filter = {};

    if (req.query.studentId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.studentId)) {
        return res.status(400).json({
          message: "Invalid student ID"
        });
      }

      filter.studentId = req.query.studentId;
    }

    if (req.query.subjectCode) {
      filter.subjectCode = req.query.subjectCode;
    }

    if (req.query.examType) {
      filter.examType = req.query.examType;
    }

    if (req.query.academicYear) {
      filter.academicYear = req.query.academicYear;
    }

    // Faculty can only view marks of students in their department
    if (req.user.role === "faculty") {
      const faculty = await Admin.findById(req.user.userId);

      if (!faculty || !faculty.isActive || !faculty.department) {
        return res.status(403).json({
          message: "Faculty department is not configured"
        });
      }

      const students = await Student.find({
        department: faculty.department
      }).select("_id");

      filter.studentId = {
        $in: students.map(student => student._id)
      };
    }

    const marks = await Marks.find(filter)
      .populate("studentId", "name studentId email department semester division")
      .populate("enteredBy", "name username role")
      .sort({ subject: 1 });

    return res.status(200).json({
      count: marks.length,
      marks
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch marks",
      error: error.message
    });
  }
};


// 3. Student Views Own Marks
export const getMyMarks = async (req, res) => {
  try {
    const studentId = req.user.userId;

    const marks = await Marks.find({ studentId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Marks fetched successfully",
      marks
    });

  } catch (error) {
    res.status(500).json({
      message: "Something went wrong",
      error: error.message
    });
  }
};


// 4. Update Marks (Admin / Faculty)
export const updateMarks = async (req, res) => {
  try {
    const allowedFields = ["obtainedMarks", "totalMarks"];
    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "Provide obtainedMarks or totalMarks to update"
      });
    }

    const marks = await Marks.findById(req.params.id);

    if (!marks) {
      return res.status(404).json({
        message: "Marks record not found"
      });
    }

    const student = await Student.findById(marks.studentId);

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    const allowed = await canManageStudent(req.user, student);

    if (!allowed) {
      return res.status(403).json({
        message: "You are not authorized to update these marks"
      });
    }

    const newObtained =
      updateData.obtainedMarks ?? marks.obtainedMarks;

    const newTotal =
      updateData.totalMarks ?? marks.totalMarks;

    if (
      !Number.isFinite(newObtained) ||
      !Number.isFinite(newTotal) ||
      newObtained < 0 ||
      newTotal <= 0 ||
      newObtained > newTotal
    ) {
      return res.status(400).json({
        message: "Invalid marks. Obtained marks cannot exceed total marks."
      });
    }

    marks.obtainedMarks = newObtained;
    marks.totalMarks = newTotal;

    await marks.save();

    return res.status(200).json({
      message: "Marks updated successfully",
      marks
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to update marks",
      error: error.message
    });
  }
};