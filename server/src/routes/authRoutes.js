import express from "express";
import { login, register, getMe } from "../controllers/authController.js";
import { authRequired } from "../middleware/authMiddleware.js";
import { tenantMiddleware } from "../middleware/tenantMiddleware.js";

const router = express.Router();

// tenantMiddleware reads an optional tenant header/identity for context
router.post("/register", tenantMiddleware, register);
router.post("/login", tenantMiddleware, login);
router.get("/me", authRequired, tenantMiddleware, getMe);

export default router;

