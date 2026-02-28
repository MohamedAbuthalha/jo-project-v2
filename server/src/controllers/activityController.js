import { ActivityLog } from "../models/ActivityLog.js";

export const getActivityLogs = async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;

  const [total, logs] = await Promise.all([
    ActivityLog.countDocuments(),
    ActivityLog.find()
      .populate("actor", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
  ]);

  res.json({
    data: logs,
    pagination: {
      totalItems: total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    }
  });
};

