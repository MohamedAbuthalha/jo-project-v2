import mongoose from "mongoose";
import { Tenant } from "../models/Tenant.js";
import { User } from "../models/User.js";
import { Post } from "../models/Post.js";
import { Category } from "../models/Category.js";
import { Comment } from "../models/Comment.js";
import { ActivityLog } from "../models/ActivityLog.js";

/**
 * Simple migration script for turning a single‑tenant database
 * into a multi‑tenant one. Run once, then remove or safeguard.
 */
async function migrate() {
  // 1. create a default tenant record
  let tenant = await Tenant.findOne({ name: "default" });
  if (!tenant) {
    tenant = await Tenant.create({ name: "default" });
    console.log("Created default tenant", tenant._id);
  }

  const tid = tenant._id;
  const models = [User, Post, Category, Comment, ActivityLog];

  for (const Model of models) {
    const update = { $set: { tenantId: tid } };
    const filter = { tenantId: { $exists: false } };
    const result = await Model.updateMany(filter, update);
    console.log(`${Model.modelName}: modified ${result.nModified} documents`);
  }

  // seed default roles/permissions for the single tenant
  const { seedTenantRoles } = await import("./roleSeeder.js");
  await seedTenantRoles(tid);
  // associate existing users with admin/viewer roles based on their legacy role
  const { Role } = await import("../models/Role.js");
  const adminRole = await Role.findOne({ tenantId: tid, name: "admin" });
  const viewerRole = await Role.findOne({ tenantId: tid, name: "viewer" });
  if (adminRole) {
    await User.updateMany({ tenantId: tid, role: "admin" }, { $set: { roles: [adminRole._id] } });
  }
  if (viewerRole) {
    await User.updateMany({ tenantId: tid, role: "viewer" }, { $set: { roles: [viewerRole._id] } });
  }

  console.log("Migration complete.  You can now make tenantId required in schemas.");
}

if (require.main === module) {
  mongoose
    .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => migrate())
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
