import { ActivityLog } from "../models/ActivityLog.js";

export const logActivity = async ({ actor, tenantId, action, entityType, entityId, meta }) => {
  try {
    await ActivityLog.create({
      tenantId: tenantId || undefined,
      actor: actor || undefined,
      action,
      entityType,
      entityId,
      meta
    });
  } catch (err) {
    // Avoid crashing on logging failures
    console.error("[ActivityLog error]", err.message);
  }
};

