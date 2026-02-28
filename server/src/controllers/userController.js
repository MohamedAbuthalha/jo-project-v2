import { User } from "../models/User.js";
import { ROLES } from "../utils/roles.js";
import { logActivity } from "../utils/activityLogger.js";

export const getUsers = async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;
  const search = req.query.search || "";

  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } }
    ];
  }

  const [total, users] = await Promise.all([
    User.countDocuments(query),
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).select("-password")
  ]);

  res.json({
    data: users,
    pagination: {
      totalItems: total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    }
  });
};

export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { role, isActive } = req.body;

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (role && !Object.values(ROLES).includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  if (role) user.role = role;
  if (typeof isActive === "boolean") user.isActive = isActive;

  await user.save();

  await logActivity({
    actor: req.user._id,
    action: "user_updated",
    entityType: "User",
    entityId: user._id,
    meta: { role, isActive }
  });

  res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive
  });
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  await user.deleteOne();

  await logActivity({
    actor: req.user._id,
    action: "user_deleted",
    entityType: "User",
    entityId: user._id
  });

  res.status(204).end();
};

