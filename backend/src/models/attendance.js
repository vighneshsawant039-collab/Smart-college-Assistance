
import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    subject: {
      type: String,
      required: true
    },

    subjectCode: {
      type: String,
      required: true
    },

    attendedClasses: {
      type: Number,
      default: 0,
      min: 0
    },

    totalClasses: {
      type: Number,
      default: 0,
      min: 0
    },

    academicYear: {
      type: String,
      default: "2026-27"
    }
  },
  { timestamps: true }
);

attendanceSchema.index(
  { studentId: 1, subjectCode: 1, academicYear: 1 },
  { unique: true }
);

const Attendance = mongoose.model("Attendance", attendanceSchema);

export default Attendance;
