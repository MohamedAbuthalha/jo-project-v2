import jwt from "jsonwebtoken";

export const generateToken = (user) => {
  const payload = {
    sub: user._id,
    role: user.role,
    tenantId: user.tenantId || null,
    isPlatformAdmin: user.isPlatformAdmin || false
  };

  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";

  return jwt.sign(payload, secret, { expiresIn });
};

