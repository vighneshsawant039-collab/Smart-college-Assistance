
import mongoose from "mongoose";

const marksSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    subject: {
      type: String,
      required: true,
      trim: true
    },

    subjectCode: {
      type: String,
      required: true,
      trim: true
    },

    examType: {
      type: String,
      required: true,
      enum: ["internal", "midterm", "endterm", "practical", "final"]
    },

    obtainedMarks: {
      type: Number,
      required: true,
      min: 0
    },

    totalMarks: {
      type: Number,
      required: true,
      min: 1
    },

    academicYear: {
      type: String,
      default: "2026-27"
    },

    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate marks for the same student,
// subject, exam type and academic year.
marksSchema.index(
  {
    studentId: 1,
    subjectCode: 1,
    examType: 1,
    academicYear: 1
  },
  {
    unique: true
  }
);

// Validate obtained marks
marksSchema.pre("validate", function () {
  if (this.obtainedMarks > this.totalMarks) {
    this.invalidate(
      "obtainedMarks",
      "Obtained marks cannot exceed total marks"
    );
  }
});

const Marks = mongoose.model("Marks", marksSchema);

export default Marks;