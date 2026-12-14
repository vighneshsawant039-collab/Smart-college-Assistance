import express from "express";

import {
    registerStudent,
    login
} from "../controllers/auth.controller.js";

const router = express.Router();

// Student registration
router.post("/register", registerStudent);

// Student, Faculty and Admin login
router.post("/login", login);

export default router;