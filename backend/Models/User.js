const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    profileImage: { type: String, default: "" },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    addresses: [
      {
        street: String,
        city: String,
        postalCode: String,
        phone: String,
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
