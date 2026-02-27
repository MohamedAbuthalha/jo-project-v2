import { Permission } from "../models/Permission.js";
import { Role } from "../models/Role.js";

/**
 * seed default permissions and roles for a given tenantId.
 * call this after creating a tenant record (onboarding).
 */
export async function seedTenantRoles(tenantId) {
  const permNames = [
    // posts
    "post.create",
    "post.read",
    "post.update",
    "post.delete",
    // categories
    "category.manage",
    // comments
    "comment.moderate",
    // users (for admin only)
    "user.manage"
  ];

  // ensure all permissions exist
  const perms = [];
  for (const name of permNames) {
    let p = await Permission.findOne({ tenantId, name });
    if (!p) p = await Permission.create({ tenantId, name });
    perms.push(p);
  }

  // admin role gets all perms
  let adminRole = await Role.findOne({ tenantId, name: "admin" });
  if (!adminRole) {
    adminRole = await Role.create({ tenantId, name: "admin", permissions: perms.map(p => p._id) });
  } else {
    adminRole.permissions = perms.map(p => p._id);
    await adminRole.save();
  }

  // editor role: create/update/delete posts, moderate comments
  const editorPerms = perms.filter(p =>
    ["post.create", "post.read", "post.update", "post.delete", "comment.moderate"].includes(p.name)
  );
  let editorRole = await Role.findOne({ tenantId, name: "editor" });
  if (!editorRole) {
    editorRole = await Role.create({ tenantId, name: "editor", permissions: editorPerms.map(p => p._id) });
  } else {
    editorRole.permissions = editorPerms.map(p => p._id);
    await editorRole.save();
  }

  // viewer role: read only
  const viewerPerms = perms.filter(p => p.name === "post.read");
  let viewerRole = await Role.findOne({ tenantId, name: "viewer" });
  if (!viewerRole) {
    viewerRole = await Role.create({ tenantId, name: "viewer", permissions: viewerPerms.map(p => p._id) });
  } else {
    viewerRole.permissions = viewerPerms.map(p => p._id);
    await viewerRole.save();
  }

  return { adminRole, editorRole, viewerRole };
}
