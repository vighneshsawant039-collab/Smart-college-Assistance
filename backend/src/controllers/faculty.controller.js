import bcrypt from "bcryptjs";
import Admin from "../models/admin.js";

// 1. Create Faculty
export const createFaculty = async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({
        message: "Name, username, email and password are required"
      });
    }

    const existingFaculty = await Admin.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: email.toLowerCase() }
      ]
    });

    if (existingFaculty) {
      return res.status(409).json({
        message: "Username or email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const faculty = await Admin.create({
      name,
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "faculty"
    });

    return res.status(201).json({
      message: "Faculty created successfully",
      faculty: {
        id: faculty._id,
        name: faculty.name,
        username: faculty.username,
        email: faculty.email,
        role: faculty.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create faculty",
      error: error.message
    });
  }
};


// 2. Get All Faculty
export const getAllFaculty = async (req, res) => {
  try {
    const faculty = await Admin.find({ role: "faculty" })
      .select("-password");

    return res.status(200).json({
      count: faculty.length,
      faculty
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch faculty",
      error: error.message
    });
  }
};


// 3. Get Faculty By ID
export const getFacultyById = async (req, res) => {
  try {
    const faculty = await Admin.findOne({
      _id: req.params.id,
      role: "faculty"
    }).select("-password");

    if (!faculty) {
      return res.status(404).json({
        message: "Faculty not found"
      });
    }

    return res.status(200).json({ faculty });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch faculty",
      error: error.message
    });
  }
};


// 4. Update Faculty
export const updateFaculty = async (req, res) => {
  try {
    const allowedFields = ["name", "username", "email"];
    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    }

    if (updateData.username) {
      updateData.username = updateData.username.toLowerCase();
    }

    if (updateData.email) {
      updateData.email = updateData.email.toLowerCase();
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update"
      });
    }

    const faculty = await Admin.findOneAndUpdate(
      { _id: req.params.id, role: "faculty" },
      updateData,
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!faculty) {
      return res.status(404).json({
        message: "Faculty not found"
      });
    }

    return res.status(200).json({
      message: "Faculty updated successfully",
      faculty
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to update faculty. Check for duplicate username or email.",
      error: error.message
    });
  }
};


// 5. Deactivate Faculty
export const deactivateFaculty = async (req, res) => {
  try {
    const faculty = await Admin.findOneAndUpdate(
      { _id: req.params.id, role: "faculty" },
      { isActive: false },
      { new: true }
    ).select("-password");

    if (!faculty) {
      return res.status(404).json({
        message: "Faculty not found"
      });
    }

    return res.status(200).json({
      message: "Faculty deactivated successfully",
      faculty
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to deactivate faculty",
      error: error.message
    });
  }
};