import express from "express";
import { authRequired } from "../middleware/authMiddleware.js";
import { authorizeRoles, ROLES } from "../middleware/roleMiddleware.js";
import { getActivityLogs } from "../controllers/activityController.js";

const router = express.Router();

router.get("/", authRequired, authorizeRoles(ROLES.ADMIN), getActivityLogs);

export default router;

