
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "./config/db.js";

import Student from "./models/student.js";
import Admin from "./models/admin.js";
import Attendance from "./models/attendance.js";
import Timetable from "./models/timetable.js";

dotenv.config();

const seedDatabase = async () => {
  try {
    if (!process.env.DEMO_STUDENT_PASSWORD ||
        !process.env.DEMO_ADMIN_PASSWORD) {
      throw new Error("Demo passwords are missing from .env");
    }

    await connectDB();

    // 1. Create demo student
    const studentPassword = await bcrypt.hash(
      process.env.DEMO_STUDENT_PASSWORD,
      10
    );

    const student = await Student.findOneAndUpdate(
      { studentId: "STU001" },
      {
        $set: {
          name: "Rahul Patil",
          email: "rahul@example.com",
          password: studentPassword,
          department: "Computer Engineering",
          semester: 5,
          division: "A",
          academicYear: "2026-27"
        }
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );

    // 2. Create demo admin
    const adminPassword = await bcrypt.hash(
      process.env.DEMO_ADMIN_PASSWORD,
      10
    );

    await Admin.findOneAndUpdate(
      { username: "admin" },
      {
        $set: {
          name: "College Administrator",
          email: "admin@example.com",
          password: adminPassword,
          role: "admin"
        }
      },
      { upsert: true, new: true, runValidators: true }
    );

    // 3. Create attendance records
    const attendanceRecords = [
      {
        studentId: student._id,
        subject: "Database Management System",
        subjectCode: "DBMS",
        attendedClasses: 35,
        totalClasses: 40,
        academicYear: "2026-27"
      },
      {
        studentId: student._id,
        subject: "Computer Networks",
        subjectCode: "CN",
        attendedClasses: 30,
        totalClasses: 40,
        academicYear: "2026-27"
      }
    ];

    for (const record of attendanceRecords) {
      await Attendance.findOneAndUpdate(
        {
          studentId: record.studentId,
          subjectCode: record.subjectCode,
          academicYear: record.academicYear
        },
        { $set: record },
        { upsert: true, runValidators: true }
      );
    }

    // 4. Create timetable records
    const timetableRecords = [
      {
        department: "Computer Engineering",
        semester: 5,
        division: "A",
        day: "Monday",
        startTime: "09:00 AM",
        endTime: "10:00 AM",
        subject: "Database Management System",
        faculty: "Prof. Sharma",
        room: "Lab 101"
      },
      {
        department: "Computer Engineering",
        semester: 5,
        division: "A",
        day: "Monday",
        startTime: "10:00 AM",
        endTime: "11:00 AM",
        subject: "Computer Networks",
        faculty: "Prof. Patil",
        room: "Room 202"
      }
    ];

    for (const record of timetableRecords) {
      await Timetable.findOneAndUpdate(
        {
          department: record.department,
          semester: record.semester,
          division: record.division,
          day: record.day,
          startTime: record.startTime,
          subject: record.subject
        },
        { $set: record },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Sample database records created successfully!");
    console.log("Demo Student ID: STU001");
    console.log("Demo Admin Username: admin");

  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
