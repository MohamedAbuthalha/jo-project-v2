import express from "express";
import { authRequired } from "../middleware/authMiddleware.js";
import { createComment, deleteComment, getCommentsForPost } from "../controllers/commentController.js";

const router = express.Router();

router.get("/post/:postId", getCommentsForPost);
router.post("/", authRequired, createComment);
router.delete("/:id", authRequired, deleteComment);

export default router;

