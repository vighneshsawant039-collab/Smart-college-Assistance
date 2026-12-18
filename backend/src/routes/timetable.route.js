import express from "express";

import {
  createTimetable,
  getAllTimetable,
  getMyTimetable,
  updateTimetable,
  deactivateTimetable
} from "../controllers/timetable.controller.js";

import {
  protect,
  allowRoles
} from "../middleware/auth.middleware.js";

const router = express.Router();

// All routes require a valid JWT
router.use(protect);

// Student: view own timetable
router.get("/my", allowRoles("student"), getMyTimetable);

// Admin and Faculty: manage timetable
router.post(
  "/",
  allowRoles("admin", "faculty"),
  createTimetable
);

router.get(
  "/",
  allowRoles("admin", "faculty"),
  getAllTimetable
);

router.patch(
  "/:id",
  allowRoles("admin", "faculty"),
  updateTimetable
);

router.delete(
  "/:id",
  allowRoles("admin", "faculty"),
  deactivateTimetable
);

export default router;