
import express from "express";

import {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deactivateStudent
} from "../controllers/admin.controller.js";

import {
  protect,
  allowRoles
} from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes require admin authentication
router.use(protect, allowRoles("admin"));

// Student management routes
router.post("/students", createStudent);

router.get("/students", getAllStudents);

router.get("/students/:id", getStudentById);

router.patch("/students/:id", updateStudent);

router.delete("/students/:id", deactivateStudent);

export default router;
