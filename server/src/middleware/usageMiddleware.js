import { recordUsage, getUsage } from "../utils/usageTracker.js";

// simple per‑tenant rate limiter by metric
export function quotaEnforcer(metric, limitPerPeriod, period = "hourly") {
  return async (req, res, next) => {
    const tenantId = req.tenant && req.tenant._id;
    if (!tenantId) {
      return res.status(403).json({ message: "Quota enforcement requires tenant context" });
    }

    const used = await getUsage(tenantId, metric, period);
    if (used >= limitPerPeriod) {
      return res.status(429).json({ message: "Quota exceeded" });
    }

    await recordUsage(tenantId, metric, 1, period);
    next();
  };
}
