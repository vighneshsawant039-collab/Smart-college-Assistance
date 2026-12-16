import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Student from "../models/Student.js";
import Admin from "../models/admin.js";

// Generate JWT token
const generateToken = (userId, role) => {
    return jwt.sign(
        { userId, role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );
};

// Student registration
export const registerStudent = async (req, res) => {
    try {
        const {
            studentId,
            name,
            email,
            password,
            department,
            semester,
            division
        } = req.body;

        if (
            !studentId || !name || !email || !password ||
            !department || !semester || !division
        ) {
            return res.status(400).json({
                message: "All required fields must be provided"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const existingStudent = await Student.findOne({
            $or: [
                { studentId },
                { email: email.toLowerCase() }
            ]
        });

        if (existingStudent) {
            return res.status(409).json({
                message: "Student ID or email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const student = await Student.create({
            studentId,
            name,
            email,
            password: hashedPassword,
            department,
            semester,
            division
        });

        return res.status(201).json({
            message: "Student registered successfully",
            student: {
                id: student._id,
                studentId: student.studentId,
                name: student.name,
                email: student.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
};

// Login for Student, Faculty and Admin
export const login = async (req, res) => {
    try {
        const { role, identifier, password } = req.body;

        if (!role || !identifier || !password) {
            return res.status(400).json({
                message: "Role, identifier and password are required"
            });
        }

        let user;
        let userRole;

        if (role === "student") {
            user = await Student.findOne({
                $or: [
                    { studentId: identifier },
                    { email: identifier.toLowerCase() }
                ]
            }).select("+password");

            userRole = "student";

        } else if (role === "faculty" || role === "admin") {
            user = await Admin.findOne({
                role,
                $or: [
                    { username: identifier.toLowerCase() },
                    { email: identifier.toLowerCase() }
                ]
            }).select("+password");

            userRole = role;

        } else {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        if (!user || !user.isActive) {
            return res.status(401).json({
                message: "Invalid credentials or inactive account"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const token = generateToken(user._id.toString(), userRole);

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                role: userRole
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
};