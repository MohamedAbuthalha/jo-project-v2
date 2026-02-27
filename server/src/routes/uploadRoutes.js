import express from "express";
import { authRequired } from "../middleware/authMiddleware.js";
import { authorizeRoles, ROLES } from "../middleware/roleMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
import { uploadImage } from "../controllers/uploadController.js";

const router = express.Router();

router.post(
  "/image",
  authRequired,
  authorizeRoles(ROLES.ADMIN, ROLES.EDITOR),
  upload.single("image"),
  uploadImage
);

export default router;

