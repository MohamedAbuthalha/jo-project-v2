import express from "express";
import { authRequired } from "../middleware/authMiddleware.js";
import { tenantMiddleware } from "../middleware/tenantMiddleware.js";
import { authorizeRoles, ROLES } from "../middleware/roleMiddleware.js";
import { checkPermission } from "../middleware/permissionMiddleware.js";
import {
  createPost,
  deletePost,
  getPostById,
  getPosts,
  getPublicPostById,
  getPublicPosts,
  updatePost
} from "../controllers/postController.js";

const router = express.Router();

// Public
router.get("/public", getPublicPosts);
router.get("/public/:id", getPublicPostById);

// Protected (authRequired followed by tenantMiddleware to populate tenant)
// permission checks are gradually replacing the old role-based guard
router.get(
  "/",
  authRequired,
  tenantMiddleware,
  checkPermission("post.read"),
  getPosts
);
router.post(
  "/",
  authRequired,
  tenantMiddleware,
  checkPermission("post.create"),
  createPost
);
router.get(
  "/:id",
  authRequired,
  tenantMiddleware,
  checkPermission("post.read"),
  getPostById
);
router.patch(
  "/:id",
  authRequired,
  tenantMiddleware,
  checkPermission("post.update"),
  updatePost
);
router.delete(
  "/:id",
  authRequired,
  tenantMiddleware,
  checkPermission("post.delete"),
  deletePost
);

export default router;

