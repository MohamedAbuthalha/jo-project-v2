import { Tenant } from "../models/Tenant.js";

// must run after authRequired so req.user and req.tokenTenantId exist
export const tenantMiddleware = async (req, res, next) => {
  // platform admins may operate without a tenant context
  if (req.user && req.user.isPlatformAdmin) {
    req.tenant = null;
    return next();
  }

  // first try the tenant id that may have come from the JWT
  let tenantId = req.tokenTenantId || (req.user && req.user.tenantId);

  // legacy users (existing pre‑migration) may not have a tenantId at all.
  // rather than failing later with "Tenant context required" we gracefully
  // associate them with the default tenant so that admin logins continue to
  // work, and update the user document for future requests.
  if (!tenantId && req.user) {
    // try to locate the default tenant; create lazily if it doesn't exist
    let defaultTenant = await Tenant.findOne({ name: "default" });
    if (!defaultTenant) {
      // small race condition here is acceptable since only one default tenant
      // record is needed and duplicates are harmless for now.
      defaultTenant = await Tenant.create({ name: "default", domain: "", plan: "free" });
    }
    tenantId = defaultTenant._id;

    // persist the tenantId on the user for convenience/consistency
    if (!req.user.tenantId) {
      req.user.tenantId = tenantId;
      // we don't care about the result, just fire-and-forget so that
      // subsequent requests no longer hit this branch.
      req.user.save().catch(() => {});
    }
  }

  if (!tenantId) {
    // for public / registration routes we may not have a tenant yet; let
    // the controller handle the absence if necessary.
    return next();
  }

  const tenant = await Tenant.findById(tenantId);
  if (!tenant) {
    return res.status(404).json({ message: "Tenant not found" });
  }

  req.tenant = tenant;
  next();
};
