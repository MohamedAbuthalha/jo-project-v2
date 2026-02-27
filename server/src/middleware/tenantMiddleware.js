import { Tenant } from "../models/Tenant.js";

// must run after authRequired so req.user and req.tokenTenantId exist
export const tenantMiddleware = async (req, res, next) => {
  // platform admins may operate without a tenant context
  if (req.user && req.user.isPlatformAdmin) {
    req.tenant = null;
    return next();
  }

  const tenantId = req.tokenTenantId || (req.user && req.user.tenantId);
  if (!tenantId) {
    // for public / registration routes we may not have a tenant yet
    return next();
  }

  const tenant = await Tenant.findById(tenantId);
  if (!tenant) {
    return res.status(404).json({ message: "Tenant not found" });
  }

  req.tenant = tenant;
  next();
};
