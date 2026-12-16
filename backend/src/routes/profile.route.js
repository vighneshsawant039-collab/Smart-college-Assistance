
import express from "express";

import {
    getProfile,
    updateProfile
} from "../controllers/profile.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// View logged-in user's profile
router.get("/", protect, getProfile);

// Update logged-in user's profile
router.patch("/", protect, updateProfile);

export default router;
