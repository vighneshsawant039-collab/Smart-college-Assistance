<<<<<<< HEAD


import express from "express";
import cors from 'cors';
import authRoutes from "./routes/auth.route.js";
=======
import express from "express";
import cors from 'cors';

>>>>>>> e71f2d603240980f8593e1ebe3531e3c09bd4136
import healthroutes from "./routes/health.route.js"

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/health",healthroutes);
<<<<<<< HEAD
app.use("/api/auth", authRoutes);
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
=======

app.get("/", (req , res) => {
    res.send("application running succesfull");
});

>>>>>>> e71f2d603240980f8593e1ebe3531e3c09bd4136
export default app;
