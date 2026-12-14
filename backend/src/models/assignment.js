
import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    subject: {
      type: String,
      required: true
    },

    subjectCode: String,

    description: {
      type: String,
      required: true
    },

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
      default: "All"
    },

    dueDate: {
      type: Date,
      required: true
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin"
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

const Assignment = mongoose.model("Assignment", assignmentSchema);

export default Assignment;
