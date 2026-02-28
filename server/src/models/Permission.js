import mongoose from "mongoose";

const permissionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true
    },
    name: { type: String, required: true, trim: true } // e.g. 'post.create'
  },
  { timestamps: true }
);

permissionSchema.index({ tenantId: 1, name: 1 }, { unique: true });

export const Permission = mongoose.model("Permission", permissionSchema);
