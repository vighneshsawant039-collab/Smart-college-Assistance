
import mongoose from "mongoose";

const timetableSchema = new mongoose.Schema(
  {
    department: {
      type: String,
      required: true
    },

    semester: {
      type: Number,
      required: true
    },

    division: {
      type: String,
      required: true
    },

    academicYear: {
      type: String,
      default: "2026-27"
    },

    day: {
      type: String,
      required: true,
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
      ]
    },

    startTime: {
      type: String,
      required: true
    },

    endTime: {
      type: String,
      required: true
    },

    subject: {
      type: String,
      required: true
    },
    createdBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Admin",
  required: true
},

isActive: {
  type: Boolean,
  default: true
},

    faculty: String,
    room: String
  },
  { timestamps: true }
);

const Timetable = mongoose.model("Timetable", timetableSchema);

export default Timetable;
