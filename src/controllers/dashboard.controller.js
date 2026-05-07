const Payment = require("../models/Payment");
const Complaint = require("../models/Complaint");
const BoardingHouse = require("../models/BoardingHouse");
const User = require("../models/User");

// ─── TENANT DASHBOARD ─────────────────────────────────────────────────────────
exports.getTenantDashboard = async (req, res) => {
  try {
    if (!req.user.boardingHouse) {
      return res.status(400).json({ success: false, message: "You have not joined a boarding house yet." });
    }

    // Latest pending payment (balance due)
    const pendingPayment = await Payment.findOne({
      user: req.user._id,
      status: "pending",
    }).sort({ createdAt: -1 });

    // Last approved payment
    const lastPayment = await Payment.findOne({
      user: req.user._id,
      status: "approved",
    }).sort({ createdAt: -1 });

    // Active (pending) complaints count
    const activeComplaints = await Complaint.countDocuments({
      user: req.user._id,
      status: "pending",
    });

    return res.status(200).json({
      success: true,
      data: {
        tenant: {
          name: req.user.name,
          room: req.user.room,
          boardingHouse: req.user.boardingHouse,
        },
        balanceDue: pendingPayment ? pendingPayment.amount : 0,
        duePayment: pendingPayment || null,
        lastPayment: lastPayment
          ? { amount: lastPayment.amount, forMonth: lastPayment.forMonth, paidAt: lastPayment.updatedAt }
          : null,
        activeComplaints,
        // Utility statuses are managed on the front end / future extension
        utilities: { electricity: "active", water: "active" },
      },
    });
  } catch (error) {
    console.error("Tenant dashboard error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── OWNER DASHBOARD ──────────────────────────────────────────────────────────
exports.getOwnerDashboard = async (req, res) => {
  try {
    const house = await BoardingHouse.findOne({ owner: req.user._id });
    if (!house) {
      return res.status(404).json({ success: false, message: "You have not created a boarding house yet." });
    }

    const totalTenants = await User.countDocuments({ boardingHouse: house._id, role: "tenant" });
    const pendingPayments = await Payment.countDocuments({ boardingHouse: house._id, status: "pending" });
    const activeComplaints = await Complaint.countDocuments({ boardingHouse: house._id, status: "pending" });

    return res.status(200).json({
      success: true,
      data: {
        boardingHouse: { name: house.name, address: house.address, joinCode: house.joinCode },
        totalTenants,
        pendingPayments,
        activeComplaints,
      },
    });
  } catch (error) {
    console.error("Owner dashboard error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};
