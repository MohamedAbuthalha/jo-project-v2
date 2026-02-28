import { TenantUsage } from "../models/TenantUsage.js";

export async function recordUsage(tenantId, metric, amount = 1, period = "hourly") {
  if (!tenantId) return;
  await TenantUsage.findOneAndUpdate(
    { tenantId, metric, period },
    { $inc: { value: amount } },
    { upsert: true }
  );
}

export async function getUsage(tenantId, metric, period = "hourly") {
  const doc = await TenantUsage.findOne({ tenantId, metric, period });
  return doc ? doc.value : 0;
}
