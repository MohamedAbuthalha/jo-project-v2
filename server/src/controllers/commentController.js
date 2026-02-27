import { Comment } from "../models/Comment.js";
import { Post } from "../models/Post.js";
import { logActivity } from "../utils/activityLogger.js";
import { ROLES } from "../utils/roles.js";

export const createComment = async (req, res) => {
  const { postId, content } = req.body;

  if (!postId || !content) {
    return res.status(400).json({ message: "postId and content are required" });
  }

  const post = await Post.findById(postId);
  if (!post || !post.allowComments) {
    return res.status(400).json({ message: "Comments are disabled for this post" });
  }

  const comment = await Comment.create({
    post: postId,
    author: req.user?._id,
    authorName: req.user?.name,
    content
  });

  await logActivity({
    actor: req.user?._id,
    action: "comment_created",
    entityType: "Comment",
    entityId: comment._id,
    meta: { postId }
  });

  res.status(201).json(comment);
};

export const getCommentsForPost = async (req, res) => {
  const { postId } = req.params;
  const comments = await Comment.find({ post: postId, isApproved: true })
    .populate("author", "name")
    .sort({ createdAt: 1 });

  res.json(comments);
};

export const deleteComment = async (req, res) => {
  const { id } = req.params;

  const comment = await Comment.findById(id).populate("author", "_id").populate("post", "author");
  if (!comment) {
    return res.status(404).json({ message: "Comment not found" });
  }

  const isAuthor = comment.author && comment.author._id.toString() === req.user._id.toString();
  const isPostAuthor =
    comment.post && comment.post.author.toString && comment.post.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isAdmin && !isAuthor && !isPostAuthor) {
    return res.status(403).json({ message: "Forbidden" });
  }

  await comment.deleteOne();

  await logActivity({
    actor: req.user._id,
    action: "comment_deleted",
    entityType: "Comment",
    entityId: comment._id
  });

  res.status(204).end();
};

