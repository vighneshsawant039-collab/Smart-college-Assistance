
import mongoose from "mongoose";

const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    category: {
      type: String,
      enum: [
        "General",
        "Examination",
        "Event",
        "Holiday",
        "Academic"
      ],
      default: "General"
    },

    department: {
      type: String,
      default: "All"
    },

    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin"
    },

    publishedAt: {
      type: Date,
      default: Date.now
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

const Notice = mongoose.model("Notice", noticeSchema);

export default Notice;
