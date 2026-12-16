
import Student from "../models/Student.js";
import Admin from "../models/admin.js";

// GET LOGGED-IN USER PROFILE
export const getProfile = async (req, res) => {
    try {
        const { userId, role } = req.user;

        let user;

        if (role === "student") {
            user = await Student.findById(userId);
        } else {
            user = await Admin.findById(userId);
        }

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch profile"
        });
    }
};


// UPDATE LOGGED-IN USER PROFILE
export const updateProfile = async (req, res) => {
    try {
        const { userId, role } = req.user;

        let allowedFields;

        if (role === "student") {
            allowedFields = [
                "name",
                "email",
                "department",
                "semester",
                "division"
            ];
        } else {
            allowedFields = [
                "name",
                "email"
            ];
        }

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        const Model = role === "student" ? Student : Admin;

        const user = await Model.findByIdAndUpdate(
            userId,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        return res.status(500).json({
            message: "Failed to update profile"
        });
    }
};
