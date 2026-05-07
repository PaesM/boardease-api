const mongoose = require("mongoose");
const crypto = require("crypto");

const boardingHouseSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Boarding house name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
      maxlength: [200, "Address cannot exceed 200 characters"],
    },
    joinCode: {
      type: String,
      unique: true,
    },
  },
  { timestamps: true }
);

// Auto-generate a unique 6-char join code before saving
boardingHouseSchema.pre("save", function (next) {
  if (!this.joinCode) {
    this.joinCode = crypto.randomBytes(3).toString("hex").toUpperCase(); // e.g. "A3F9B2"
  }
  next();
});

module.exports = mongoose.model("BoardingHouse", boardingHouseSchema);
