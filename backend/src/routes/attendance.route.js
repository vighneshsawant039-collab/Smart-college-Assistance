import express from "express";

import {
  createAttendance,
  updateAttendance,
  getMyAttendance,
  getAllAttendance,
  getMyAttendancePercentage
} from "../controllers/attendance.controller.js";

import {
  protect,
  allowRoles
} from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes require authentication
router.use(protect);

// Student routes
router.get(
  "/my/percentage",
  allowRoles("student"),
  getMyAttendancePercentage
);

router.get(
  "/my",
  allowRoles("student"),
  getMyAttendance
);

// Admin and Faculty routes
router.post(
  "/",
  allowRoles("admin", "faculty"),
  createAttendance
);

router.get(
  "/",
  allowRoles("admin", "faculty"),
  getAllAttendance
);

router.patch(
  "/:id",
  allowRoles("admin", "faculty"),
  updateAttendance
);

export default router;