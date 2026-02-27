import request from "supertest";
import { createApp } from "../server/src/app.js";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

let app;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST, { useNewUrlParser: true, useUnifiedTopology: true });
  app = createApp();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test("onboarding flow creates tenant and owner", async () => {
  const res = await request(app)
    .post("/api/tenants")
    .send({
      name: "test-tenant",
      ownerEmail: "owner@test.com",
      ownerPassword: "password123"
    });

  expect(res.statusCode).toBe(201);
  expect(res.body.tenant).toHaveProperty("_id");
  expect(res.body.owner.email).toBe("owner@test.com");
});
