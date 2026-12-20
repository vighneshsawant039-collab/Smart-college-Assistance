


import express from "express";
import cors from 'cors';
import authRoutes from "./routes/auth.route.js";
import profileRoutes from "./routes/profile.route.js";
import adminRoutes from "./routes/admin.route.js";
import healthroutes from "./routes/health.route.js"
import facultyRoutes from "./routes/faculty.route.js";
import timetableRoutes from "./routes/timetable.route.js";
import attendanceRoutes from "./routes/attendance.route.js";
import marksRoutes from "./routes/marks.route.js";

const app = express();

app.use(cors());

app.use(express.json());

app.use("/api/health",healthroutes);

app.use("/api/auth", authRoutes);

app.use("/api/profile", profileRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/admin/faculty", facultyRoutes);

app.use("/api/timetable", timetableRoutes);

app.use("/api/attendance", attendanceRoutes);

app.use("/api/marks", marksRoutes);

app.get("/", (req , res) => {
    res.send("application running succesfull");
});
import { protect, allowRoles } from "./middleware/auth.middleware.js";

// Any logged-in user
app.get("/api/protected", protect, (req, res) => {
    res.json({
        message: "You are authenticated",
        user: req.user
    });
});

// Only students
app.get(
    "/api/student/dashboard",
    protect,
    allowRoles("student"),
    (req, res) => {
        res.json({ message: "Welcome Student" });
    }
);

// Only faculty
app.get(
    "/api/faculty/dashboard",
    protect,
    allowRoles("faculty"),
    (req, res) => {
        res.json({ message: "Welcome Faculty" });
    }
);

// Only admin
app.get(
    "/api/admin/dashboard",
    protect,
    allowRoles("admin"),
    (req, res) => {
        res.json({ message: "Welcome Admin" });
    }
);


app.get("/", (req , res) => {
    res.send("application running succesfull");
});


export default app;
