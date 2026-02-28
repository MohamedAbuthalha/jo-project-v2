import express from "express";
import { createTenant } from "../controllers/tenantController.js";
import { authRequired } from "../middleware/authMiddleware.js";
import { tenantMiddleware } from "../middleware/tenantMiddleware.js";
import { authorizeRoles, ROLES } from "../middleware/roleMiddleware.js";

const router = express.Router();

// only platform super-admins should be allowed to create tenants
router.post("/", authRequired, tenantMiddleware, authorizeRoles(ROLES.ADMIN), createTenant);

export default router;
