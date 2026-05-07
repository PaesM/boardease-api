const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    boardingHouse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BoardingHouse",
      required: true,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [1, "Amount must be greater than 0"],
    },
    type: {
      type: String,
      enum: ["online", "manual"],
      required: [true, "Payment type is required"],
    },
    // For online payments: gcash or bank_transfer
    onlineMethod: {
      type: String,
      enum: ["gcash", "bank_transfer", null],
      default: null,
    },
    // URL of uploaded proof of payment (for online payments)
    proofUrl: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    // Month this payment is for, e.g. "January 2025"
    forMonth: {
      type: String,
      required: [true, "Payment month is required"],
    },
    note: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
