import mongoose from "mongoose";

const tenantUsageSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true
    },
    metric: { type: String, required: true }, // e.g., 'api_calls', 'storage_bytes'
    value: { type: Number, default: 0 },
    period: { type: String, default: "hourly" } // could be hourly/daily/monthly
  },
  { timestamps: true }
);

tenantUsageSchema.index({ tenantId: 1, metric: 1, period: 1 });

export const TenantUsage = mongoose.model("TenantUsage", tenantUsageSchema);
