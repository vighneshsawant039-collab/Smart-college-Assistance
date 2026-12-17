
import Student from "../models/Student.js";
import bcrypt from "bcryptjs";

// 1. CREATE STUDENT
export const createStudent = async (req, res) => {
  try {
    const {
      studentId,
      name,
      email,
      password,
      department,
      semester,
      division,
      academicYear
    } = req.body;

    // Validate required fields
    if (
      !studentId ||
      !name ||
      !email ||
      !password ||
      !department ||
      semester === undefined ||
      !division
    ) {
      return res.status(400).json({
        message: "Please provide all required fields"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }

    // Check duplicate student ID or email
    const existingStudent = await Student.findOne({
      $or: [
        { studentId: studentId.trim() },
        { email: email.trim().toLowerCase() }
      ]
    });

    if (existingStudent) {
      return res.status(409).json({
        message: "Student ID or email already exists"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create student
    const student = await Student.create({
      studentId,
      name,
      email,
      password: hashedPassword,
      department,
      semester,
      division,
      academicYear
    });

    return res.status(201).json({
      message: "Student created successfully",
      student: {
        id: student._id,
        studentId: student.studentId,
        name: student.name,
        email: student.email,
        department: student.department,
        semester: student.semester,
        division: student.division,
        academicYear: student.academicYear
      }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Student ID or email already exists"
      });
    }

    console.error(error);
    return res.status(500).json({
      message: "Failed to create student"
    });
  }
};


// 2. GET ALL STUDENTS
export const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: students.length,
      students
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Failed to fetch students"
    });
  }
};


// 3. GET SINGLE STUDENT
export const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id).select("-password");

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    return res.status(200).json({
      student
    });

  } catch (error) {
    return res.status(400).json({
      message: "Invalid student ID"
    });
  }
};


// 4. UPDATE STUDENT
export const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;

    // Only these fields can be updated
    const allowedFields = [
      "name",
      "email",
      "department",
      "semester",
      "division",
      "academicYear"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided"
      });
    }

    const student = await Student.findByIdAndUpdate(
      id,
      updates,
      {
        returnDocument: "after",
        runValidators: true
      }
    ).select("-password");

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    return res.status(200).json({
      message: "Student updated successfully",
      student
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already exists"
      });
    }

    return res.status(400).json({
      message: "Failed to update student"
    });
  }
};


// 5. DEACTIVATE STUDENT
export const deactivateStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findByIdAndUpdate(
      id,
      { isActive: false },
      { returnDocument: "after" }
    ).select("-password");

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    return res.status(200).json({
      message: "Student deactivated successfully",
      student
    });

  } catch (error) {
    return res.status(400).json({
      message: "Invalid student ID"
    });
  }
};
