import { Post } from "../models/Post.js";
import { Category } from "../models/Category.js";
import { logActivity } from "../utils/activityLogger.js";
import { slugify } from "../utils/slugify.js";
import { ROLES } from "../utils/roles.js";
import { scopeQuery } from "../utils/tenantHelper.js"; // new helper


const buildPostQuery = (query, forPublic = false, currentUser) => {
  const filter = {};

  if (forPublic) {
    filter.status = "published";
  } else if (query.status) {
    filter.status = query.status;
  }

  if (query.category) {
    filter.categories = query.category;
  }

  if (query.tag) {
    filter.tags = query.tag;
  }

  if (query.author) {
    filter.author = query.author;
  }

  if (query.q) {
    filter.$or = [
      { title: { $regex: query.q, $options: "i" } },
      { content: { $regex: query.q, $options: "i" } }
    ];
  }

  if (!forPublic && currentUser && currentUser.role === ROLES.EDITOR) {
    // Editors see their own posts by default if no explicit author filter
    if (!query.author) {
      filter.author = currentUser._id;
    }
  }

  return filter;
};

export const createPost = async (req, res) => {
  const { title, content, status, categories, tags, excerpt, coverImageUrl, allowComments } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: "Title and content are required" });
  }

  let slug = req.body.slug || slugify(title);

  // ensure we only check within the current tenant
  const existingSlug = await scopeQuery(Post.findOne({ slug }), req.tenant);
  if (existingSlug) {
    slug = `${slug}-${Date.now()}`;
  }

  let categoryIds = [];
  if (Array.isArray(categories) && categories.length > 0) {
    categoryIds = categories;
    const count = await Category.countDocuments({ _id: { $in: categoryIds } });
    if (count !== categoryIds.length) {
      return res.status(400).json({ message: "Some categories are invalid" });
    }
  }

  const post = await Post.create({
    tenantId: req.tenant && req.tenant._id,
    title,
    slug,
    content,
    status: status || "draft",
    categories: categoryIds,
    tags: tags || [],
    excerpt,
    coverImageUrl,
    allowComments,
    author: req.user._id,
    publishedAt: status === "published" ? new Date() : undefined
  });

  await logActivity({
    tenantId: req.tenant && req.tenant._id,
    actor: req.user._id,
    action: "post_created",
    entityType: "Post",
    entityId: post._id
  });

  res.status(201).json(post);
};

export const getPosts = async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const filter = buildPostQuery(req.query, false, req.user);

  const [total, posts] = await Promise.all([
    scopeQuery(Post.countDocuments(filter), req.tenant),
    scopeQuery(
      Post.find(filter)
        .populate("author", "name email role")
        .populate("categories", "name slug")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      req.tenant
    )
  ]);

  res.json({
    data: posts,
    pagination: {
      totalItems: total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    }
  });
};

export const getPublicPosts = async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const filter = buildPostQuery(req.query, true);

  const [total, posts] = await Promise.all([
    scopeQuery(Post.countDocuments(filter), req.tenant),
    scopeQuery(
      Post.find(filter)
        .populate("author", "name email role")
        .populate("categories", "name slug")
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit),
      req.tenant
    )
  ]);

  res.json({
    data: posts,
    pagination: {
      totalItems: total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    }
  });
};

export const getPostById = async (req, res) => {
  const { id } = req.params;
  const post = await scopeQuery(
    Post.findById(id)
      .populate("author", "name email role")
      .populate("categories", "name slug"),
    req.tenant
  );

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  res.json(post);
};

export const getPublicPostById = async (req, res) => {
  const { id } = req.params;
  const post = await scopeQuery(
    Post.findOne({ _id: id, status: "published" })
      .populate("author", "name")
      .populate("categories", "name slug"),
    req.tenant
  );

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  post.views += 1;
  await post.save();

  res.json(post);
};

export const updatePost = async (req, res) => {
  const { id } = req.params;
  const { title, content, status, categories, tags, excerpt, coverImageUrl, allowComments } = req.body;

  const post = await scopeQuery(Post.findById(id), req.tenant);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const isAuthor = post.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === ROLES.ADMIN;
  const isEditor = req.user.role === ROLES.EDITOR;

  if (!isAdmin && !isEditor && !isAuthor) {
    return res.status(403).json({ message: "Forbidden" });
  }

  if (title) {
    post.title = title;
  }

  if (content) {
    post.content = content;
  }

  if (status) {
    post.status = status;
    if (status === "published" && !post.publishedAt) {
      post.publishedAt = new Date();
    }
  }

  if (Array.isArray(categories)) {
    post.categories = categories;
  }

  if (Array.isArray(tags)) {
    post.tags = tags;
  }

  if (typeof excerpt === "string") {
    post.excerpt = excerpt;
  }

  if (typeof coverImageUrl === "string") {
    post.coverImageUrl = coverImageUrl;
  }

  if (typeof allowComments === "boolean") {
    post.allowComments = allowComments;
  }

  await post.save();

  await logActivity({
    actor: req.user._id,
    action: "post_updated",
    entityType: "Post",
    entityId: post._id
  });

  res.json(post);
};

export const deletePost = async (req, res) => {
  const { id } = req.params;

  const post = await scopeQuery(Post.findById(id), req.tenant);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const isAuthor = post.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isAdmin && !isAuthor) {
    return res.status(403).json({ message: "Forbidden" });
  }

  await post.deleteOne();

  await logActivity({
    actor: req.user._id,
    action: "post_deleted",
    entityType: "Post",
    entityId: post._id
  });

  res.status(204).end();
};

