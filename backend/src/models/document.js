
import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true
    },

    originalName: {
      type: String,
      required: true
    },

    filePath: {
      type: String,
      required: true
    },

    fileType: {
      type: String,
      required: true
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin"
    },

    department: {
      type: String,
      default: "All"
    },

    subject: String,

    processingStatus: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending"
    },

    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

const Document = mongoose.model("Document", documentSchema);

export default Document;
