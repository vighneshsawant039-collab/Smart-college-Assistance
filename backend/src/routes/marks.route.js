import express from "express";

import {
  createMarks,
  getAllMarks,
  getMyMarks,
  updateMarks
} from "../controllers/marks.controller.js";

import {
  protect,
  allowRoles
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

// Student: View own marks
router.get(
  "/my",
  allowRoles("student"),
  getMyMarks
);

// Admin and Faculty: Manage marks
router.post(
  "/",
  allowRoles("admin", "faculty"),
  createMarks
);

router.get(
  "/",
  allowRoles("admin", "faculty"),
  getAllMarks
);

router.patch(
  "/:id",
  allowRoles("admin", "faculty"),
  updateMarks
);

export default router;