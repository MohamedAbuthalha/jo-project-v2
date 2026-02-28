import mongoose from "mongoose";
import dotenv from "dotenv";
import { Tenant } from "../src/models/Tenant.js";
import { User } from "../src/models/User.js";
import { Category } from "../src/models/Category.js";
import { Post } from "../src/models/Post.js";
import { seedTenantRoles } from "../src/utils/roleSeeder.js";

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  console.log("Connected to database");

  // clear existing data
  await Promise.all([
    Tenant.deleteMany({}),
    User.deleteMany({}),
    Category.deleteMany({}),
    Post.deleteMany({})
  ]);

  // create default tenant
  const tenant = await Tenant.create({ name: "default", domain: "", plan: "free" });
  console.log("Created tenant", tenant._id);

  // seed roles/permissions
  const { adminRole, editorRole, viewerRole } = await seedTenantRoles(tenant._id);
  console.log("Seeded roles");

  // create users
  const admin = await User.create({
    tenantId: tenant._id,
    name: "Administrator",
    email: "admin@example.com",
    password: "password",
    role: "admin",
    roles: [adminRole._id]
  });
  const editor = await User.create({
    tenantId: tenant._id,
    name: "Editor User",
    email: "editor@example.com",
    password: "password",
    role: "editor",
    roles: [editorRole._id]
  });
  const viewer = await User.create({
    tenantId: tenant._id,
    name: "Viewer User",
    email: "viewer@example.com",
    password: "password",
    role: "viewer",
    roles: [viewerRole._id]
  });
  console.log("Created users", admin.email, editor.email, viewer.email);

  // create some sample categories
  const cat1 = await Category.create({ tenantId: tenant._id, name: "General", slug: "general" });
  const cat2 = await Category.create({ tenantId: tenant._id, name: "Announcements", slug: "announcements" });
  console.log("Created categories");

  // create sample posts
  await Post.create({
    tenantId: tenant._id,
    title: "Welcome to the Blog",
    slug: "welcome-to-the-blog",
    content: "This is your first post. Edit or delete it, then start blogging!",
    status: "published",
    author: admin._id,
    categories: [cat1._id],
    tags: ["welcome"],
    publishedAt: new Date()
  });

  await Post.create({
    tenantId: tenant._id,
    title: "Another Update",
    slug: "another-update",
    content: "Here's another piece of content to get things rolling.",
    status: "draft",
    author: editor._id,
    categories: [cat2._id],
    tags: ["update"],
  });

  console.log("Sample posts created");
  mongoose.disconnect();
}

// when executed directly invoke run()
if (import.meta.url === `file://${process.argv[1]}`) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
