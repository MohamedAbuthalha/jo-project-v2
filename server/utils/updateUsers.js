import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { User } from "../src/models/User.js";

// changes the credentials of the first admin and first editor users
// run with: node server/utils/updateUsers.js

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

  // helper to hash
  const hash = async (plain) => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(plain, salt);
  };

  const admin = await User.findOne({ role: "admin" });
  if (admin) {
    admin.email = "admin@gmail.com";
    admin.password = await hash("admin123");
    await admin.save();
    console.log("Updated admin account", admin._id);
  } else {
    console.log("No admin user found");
  }

  const editor = await User.findOne({ role: "editor" });
  if (editor) {
    editor.email = "editor@gmail.com";
    editor.password = await hash("editor123");
    await editor.save();
    console.log("Updated editor account", editor._id);
  } else {
    console.log("No editor user found");
  }

  mongoose.disconnect();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
