import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

export const authRequired = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.sub).select("-password");

    if (!user || !user.isActive) {
      return res.status(401).json({ message: "User not found or inactive" });
    }

    // verify tenantId consistency (token vs stored user)
    if (decoded.tenantId && user.tenantId && user.tenantId.toString() !== decoded.tenantId) {
      return res.status(401).json({ message: "Token tenant mismatch" });
    }

    req.user = user;
    // keep tenant id from token accessible for middleware
    req.tokenTenantId = decoded.tenantId || null;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

