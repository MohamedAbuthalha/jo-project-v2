import request from "supertest";
import { createApp } from "../src/app.js";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

let app;

beforeAll(async () => {
  const uri = process.env.MONGO_URI_TEST || process.env.MONGO_URI;
  if (!uri) {
    throw new Error("Mongo URI not configured for tests");
  }
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  app = createApp();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

// regression test for the issue where an authenticated user without a
// tenantId could not perform tenant‑scoped operations (e.g. creating
// a post) because tenantMiddleware returned early.  After the fix we
// expect the default tenant to be inferred instead.
test("legacy user without tenantId is mapped to default tenant", async () => {
  // manually insert a user with no tenantId
  const { User } = await import("../src/models/User.js");
  // look up (or create) the default tenant record directly
  const { Tenant } = await import("../src/models/Tenant.js");
  let defaultTenant = await Tenant.findOne({ name: "default" });
  if (!defaultTenant) {
    defaultTenant = await Tenant.create({ name: "default" });
  }

  const user = await User.create({
    name: "Legacy User",
    email: "legacy@example.com",
    password: "password",
    role: "admin"
    // intentionally omit tenantId
  });

  // login with that user
  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ email: "legacy@example.com", password: "password" });

  expect(loginRes.statusCode).toBe(200);
  const token = loginRes.body.token;
  expect(token).toBeDefined();

  // now try to create a post; previously this would hit "Tenant context required"
  const postRes = await request(app)
    .post("/api/posts")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Hi", content: "there" });

  expect(postRes.statusCode).toBe(201);
  expect(postRes.body).toHaveProperty("tenantId");
  expect(postRes.body.tenantId).toBe(defaultTenant._id.toString());
});
