import { Permission } from "../models/Permission.js";
import { Role } from "../models/Role.js";

// returns Express middleware
export const checkPermission = (permissionName) => {
  return async (req, res, next) => {
    // platform admin bypass
    if (req.user && req.user.isPlatformAdmin) {
      return next();
    }

    const tenantId = req.tenant && req.tenant._id;
    if (!tenantId) {
      return res.status(403).json({ message: "Tenant context required" });
    }

    // find permission by name (creates if absent?)
    const permission = await Permission.findOne({ tenantId, name: permissionName });
    if (!permission) {
      // during transition we may not have seeded permissions yet
      // fall back to legacy role check if present
      if (req.user && req.user.role) {
        // crude mapping: admin sees everything
        if (req.user.role === "admin") return next();
        // editor/readers have limited access; individual controllers still check
      }
      return res.status(403).json({ message: "Permission not defined" });
    }

    // check user roles contain this permission
    const roles = await Role.find({
      _id: { $in: req.user.roles || [] },
      permissions: permission._id
    });

    if (roles.length === 0) {
      return res.status(403).json({ message: "Forbidden: insufficient rights" });
    }

    next();
  };
};
