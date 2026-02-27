import mongoose from "mongoose";
import dotenv from "dotenv";
import { Tenant } from "../models/Tenant.js";
import { seedTenantRoles } from "./roleSeeder.js";
import { User } from "../models/User.js";

dotenv.config();

// Usage: node src/utils/onboardTenant.js --name=ACME --email=owner@acme.test --password=secret

async function run() {
  const args = process.argv.slice(2);
  const opts = {};
  args.forEach(arg => {
    const [k, v] = arg.split("=");
    opts[k.replace(/^--/, "")] = v;
  });

  if (!opts.name) {
    console.error("tenant name is required");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  const tenant = await Tenant.create({ name: opts.name, domain: opts.domain || null, plan: opts.plan || "free" });
  const { adminRole } = await seedTenantRoles(tenant._id);

  let owner;
  if (opts.email && opts.password) {
    owner = await User.create({
      tenantId: tenant._id,
      name: opts.ownerName || "Owner",
      email: opts.email,
      password: opts.password,
      role: "admin",
      roles: [adminRole._id]
    });
  }

  console.log("tenant created", tenant);
  if (owner) console.log("owner user created", owner.email);
  mongoose.disconnect();
}

if (require.main === module) {
  run().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
