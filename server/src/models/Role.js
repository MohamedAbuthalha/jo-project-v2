import mongoose from "mongoose";

const roleSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true
    },
    name: { type: String, required: true, trim: true }, // 'admin','editor','viewer'
    permissions: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Permission" }
    ]
  },
  { timestamps: true }
);

roleSchema.index({ tenantId: 1, name: 1 }, { unique: true });

export const Role = mongoose.model("Role", roleSchema);
