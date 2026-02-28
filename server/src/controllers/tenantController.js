import { Tenant } from "../models/Tenant.js";
import { seedTenantRoles } from "../utils/roleSeeder.js";

export const createTenant = async (req, res) => {
  const { name, domain, plan, ownerEmail, ownerName, ownerPassword } = req.body;
  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  const existing = await Tenant.findOne({ name });
  if (existing) {
    return res.status(400).json({ message: "Tenant already exists" });
  }

  const tenant = await Tenant.create({ name, domain, plan });
  const { adminRole } = await seedTenantRoles(tenant._id);

  // optionally create an owner user and attach admin role
  let owner;
  if (ownerEmail && ownerPassword) {
    const { User } = await import("../models/User.js");
    owner = await User.create({
      tenantId: tenant._id,
      name: ownerName || "Owner",
      email: ownerEmail,
      password: ownerPassword,
      role: "admin",
      roles: [adminRole._id]
    });
  }

  res.status(201).json({ tenant, owner });
};
