// simple response-time logger per tenant; integrate with any monitoring system
import { recordUsage } from "../utils/usageTracker.js";

export function responseTimeMiddleware(req, res, next) {
  const start = Date.now();
  res.on("finish", async () => {
    const duration = Date.now() - start;
    const tenantId = req.tenant && req.tenant._id;
    if (tenantId) {
      // record duration as custom metric, e.g. 'response_ms'
      await recordUsage(tenantId, "response_ms", duration, "hourly");
    }
  });
  next();
}
