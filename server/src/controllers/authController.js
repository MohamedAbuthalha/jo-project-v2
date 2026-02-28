import { User } from "../models/User.js";
import { ROLES } from "../utils/roles.js";
import { generateToken } from "../utils/generateToken.js";
import { logActivity } from "../utils/activityLogger.js";

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }

  const existing = await User.findOne({
    email,
    tenantId: req.tenant && req.tenant._id
  });
  if (existing) {
    return res.status(400).json({ message: "User with this email already exists" });
  }

  // scope count to current tenant if available
  const tenantId = req.tenant && req.tenant._id;
  const userCount = tenantId
    ? await User.countDocuments({ tenantId })
    : await User.countDocuments();

  // legacy single string role preserved for compatibility
  const legacyRole = userCount === 0 ? ROLES.ADMIN : ROLES.VIEWER;

  // find corresponding Role document(s) and assign to user.roles
  let assignedRoles = [];
  if (tenantId) {
    const { Role } = await import("../models/Role.js");
    const name = userCount === 0 ? "admin" : "viewer";
    const roleDoc = await Role.findOne({ tenantId, name });
    if (roleDoc) {
      assignedRoles = [roleDoc._id];
    }
  }

  const user = await User.create({
    tenantId,
    name,
    email,
    password,
    role: legacyRole,
    roles: assignedRoles
  });
  const token = generateToken(user);

  await logActivity({
    actor: user._id,
    action: "user_registered",
    entityType: "User",
    entityId: user._id
  });

  res.status(201).json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({
    email,
    tenantId: req.tenant && req.tenant._id
  });
  if (!user || !user.isActive) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = generateToken(user);

  await logActivity({
    actor: user._id,
    action: "user_logged_in",
    entityType: "User",
    entityId: user._id
  });

  res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  });
};

export const getMe = async (req, res) => {
  const user = req.user;
  res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
  });
};

