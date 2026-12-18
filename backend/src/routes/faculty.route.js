import express from "express";

import {
  createFaculty,
  getAllFaculty,
  getFacultyById,
  updateFaculty,
  deactivateFaculty
} from "../controllers/faculty.controller.js";

import {
  protect,
  allowRoles
} from "../middleware/auth.middleware.js";

const router = express.Router();

// All faculty management routes are Admin-only
router.use(protect, allowRoles("admin"));

router.post("/", createFaculty);

router.get("/", getAllFaculty);

router.get("/:id", getFacultyById);

router.patch("/:id", updateFaculty);

router.delete("/:id", deactivateFaculty);

export default router;