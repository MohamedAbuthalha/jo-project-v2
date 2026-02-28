import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    domain: { type: String, trim: true }, // optional custom domain for lookup
    plan: { type: String, default: "free" },
    status: { type: String, default: "active" }
    // additional metadata or settings can be added here
  },
  { timestamps: true }
);

export const Tenant = mongoose.model("Tenant", tenantSchema);
