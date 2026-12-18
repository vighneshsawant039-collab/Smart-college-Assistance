import Attendance from "../models/Attendance.js";
import Student from "../models/Student.js";

// 1. Create Attendance Record (Admin / Faculty)
export const createAttendance = async (req, res) => {
  try {
    const {
      studentId,
      subject,
      subjectCode,
      attendedClasses,
      totalClasses,
      academicYear
    } = req.body;

    if (!studentId || !subject || !subjectCode) {
      return res.status(400).json({
        message: "Student ID, subject and subject code are required"
      });
    }

    if (!Number.isInteger(attendedClasses) ||
        !Number.isInteger(totalClasses) ||
        attendedClasses < 0 ||
        totalClasses < 0 ||
        attendedClasses > totalClasses) {
      return res.status(400).json({
        message: "Invalid attendance counts"
      });
    }

    const student = await Student.findById(studentId);

    if (!student || !student.isActive) {
      return res.status(404).json({
        message: "Active student not found"
      });
    }

    const attendance = await Attendance.create({
      studentId: student._id,
      subject,
      subjectCode,
      attendedClasses,
      totalClasses,
      academicYear: academicYear || student.academicYear
    });

    return res.status(201).json({
      message: "Attendance record created successfully",
      attendance
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Attendance record already exists for this subject and academic year"
      });
    }

    return res.status(500).json({
      message: "Failed to create attendance record",
      error: error.message
    });
  }
};


// 2. Update Attendance Record (Admin / Faculty)
export const updateAttendance = async (req, res) => {
  try {
    const { attendedClasses, totalClasses } = req.body;

    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        message: "Attendance record not found"
      });
    }

    const newAttended =
      attendedClasses !== undefined
        ? attendedClasses
        : attendance.attendedClasses;

    const newTotal =
      totalClasses !== undefined
        ? totalClasses
        : attendance.totalClasses;

    if (
      !Number.isInteger(newAttended) ||
      !Number.isInteger(newTotal) ||
      newAttended < 0 ||
      newTotal < 0 ||
      newAttended > newTotal
    ) {
      return res.status(400).json({
        message: "Invalid attendance counts"
      });
    }

    attendance.attendedClasses = newAttended;
    attendance.totalClasses = newTotal;

    await attendance.save();

    return res.status(200).json({
      message: "Attendance updated successfully",
      attendance
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update attendance",
      error: error.message
    });
  }
};


// 3. Student Views Own Attendance
export const getMyAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find({
      studentId: req.user.userId
    }).sort({ subject: 1 });

    return res.status(200).json({
      count: attendance.length,
      attendance
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch your attendance",
      error: error.message
    });
  }
};


// 4. Admin / Faculty Views Attendance
export const getAllAttendance = async (req, res) => {
  try {
    const filter = {};

    if (req.query.studentId) {
      filter.studentId = req.query.studentId;
    }

    if (req.query.subjectCode) {
      filter.subjectCode = req.query.subjectCode;
    }

    if (req.query.academicYear) {
      filter.academicYear = req.query.academicYear;
    }

    const attendance = await Attendance.find(filter)
      .populate("studentId", "name studentId email department semester division")
      .sort({ subject: 1 });

    return res.status(200).json({
      count: attendance.length,
      attendance
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch attendance",
      error: error.message
    });
  }
};


// 5. Student Views Attendance Percentage
export const getMyAttendancePercentage = async (req, res) => {
  try {
    const attendance = await Attendance.find({
      studentId: req.user.userId
    });

    if (attendance.length === 0) {
      return res.status(200).json({
        message: "No attendance records found",
        overallPercentage: 0,
        subjects: []
      });
    }

    let totalAttended = 0;
    let totalConducted = 0;

    const subjects = attendance.map((record) => {
      const percentage =
        record.totalClasses === 0
          ? 0
          : Number(
              (
                (record.attendedClasses / record.totalClasses) * 100
              ).toFixed(2)
            );

      totalAttended += record.attendedClasses;
      totalConducted += record.totalClasses;

      return {
        subject: record.subject,
        subjectCode: record.subjectCode,
        attendedClasses: record.attendedClasses,
        totalClasses: record.totalClasses,
        percentage
      };
    });

    const overallPercentage =
      totalConducted === 0
        ? 0
        : Number(
            ((totalAttended / totalConducted) * 100).toFixed(2)
          );

    return res.status(200).json({
      overallPercentage,
      totalAttended,
      totalConducted,
      subjects
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to calculate attendance percentage",
      error: error.message
    });
  }
};