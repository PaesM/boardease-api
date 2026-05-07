const Payment = require("../models/Payment");
const BoardingHouse = require("../models/BoardingHouse");

// ─── TENANT: Submit a payment ──────────────────────────────────────────────────
exports.submitPayment = async (req, res) => {
  try {
    if (!req.user.boardingHouse) {
      return res.status(400).json({ success: false, message: "You must join a boarding house first." });
    }

    const { amount, type, onlineMethod, proofUrl, forMonth, note } = req.body;

    // Online payments require a method and proof
    if (type === "online" && !onlineMethod) {
      return res.status(400).json({ success: false, message: "onlineMethod is required for online payments (gcash or bank_transfer)." });
    }
    if (type === "online" && !proofUrl) {
      return res.status(400).json({ success: false, message: "proofUrl is required for online payments." });
    }

    const payment = await Payment.create({
      user: req.user._id,
      boardingHouse: req.user.boardingHouse._id,
      amount,
      type,
      onlineMethod: type === "online" ? onlineMethod : null,
      proofUrl: type === "online" ? proofUrl : null,
      forMonth,
      note: note || null,
    });

    return res.status(201).json({ success: true, message: "Payment submitted successfully.", data: payment });
  } catch (error) {
    console.error("Submit payment error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── TENANT: Get my payment history ───────────────────────────────────────────
exports.getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── TENANT: Get a single payment ─────────────────────────────────────────────
exports.getPayment = async (req, res) => {
  try {
    const payment = await Payment.findOne({ _id: req.params.id, user: req.user._id });
    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment not found." });
    }
    return res.status(200).json({ success: true, data: payment });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── OWNER: Get all payments for my boarding house ────────────────────────────
exports.getHousePayments = async (req, res) => {
  try {
    const house = await BoardingHouse.findOne({ owner: req.user._id });
    if (!house) {
      return res.status(404).json({ success: false, message: "No boarding house found." });
    }

    const payments = await Payment.find({ boardingHouse: house._id })
      .populate("user", "name email room")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── OWNER: Approve or reject a payment ───────────────────────────────────────
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be 'approved' or 'rejected'." });
    }

    const house = await BoardingHouse.findOne({ owner: req.user._id });
    if (!house) {
      return res.status(404).json({ success: false, message: "No boarding house found." });
    }

    const payment = await Payment.findOne({ _id: req.params.id, boardingHouse: house._id });
    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment not found." });
    }

    if (payment.status !== "pending") {
      return res.status(400).json({ success: false, message: "Only pending payments can be updated." });
    }

    payment.status = status;
    await payment.save();

    return res.status(200).json({
      success: true,
      message: `Payment ${status} successfully.`,
      data: payment,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};
