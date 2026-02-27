import express from "express";
import { authRequired } from "../middleware/authMiddleware.js";
import { authorizeRoles, ROLES } from "../middleware/roleMiddleware.js";
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryById,
  updateCategory
} from "../controllers/categoryController.js";

const router = express.Router();

router.get("/", getCategories);
router.get("/:id", getCategoryById);

router.post("/", authRequired, authorizeRoles(ROLES.ADMIN, ROLES.EDITOR), createCategory);
router.patch("/:id", authRequired, authorizeRoles(ROLES.ADMIN, ROLES.EDITOR), updateCategory);
router.delete("/:id", authRequired, authorizeRoles(ROLES.ADMIN), deleteCategory);

export default router;

