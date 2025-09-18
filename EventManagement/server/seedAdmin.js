require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const adminEmail = "admin@example.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (existingAdmin) {
    console.log("Admin user already exists.");
    process.exit(0);
  }
  const hashedPassword = await bcrypt.hash("Admin@123", 10);
  const adminUser = await User.create({
    name: "Admin",
    email: adminEmail,
    password: hashedPassword,
    role: "admin",
  });
  console.log("Admin user created:", adminUser.email);
  process.exit(0);
})();
