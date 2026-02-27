import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      index: true
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    action: {
      type: String,
      required: true,
      trim: true
    },
    entityType: {
      type: String,
      trim: true
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId
    },
    meta: {
      type: Object
    }
  },
  {
    timestamps: true
  }
);

export const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

