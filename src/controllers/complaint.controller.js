const Complaint = require("../models/Complaint");
const BoardingHouse = require("../models/BoardingHouse");

// ─── TENANT: Submit a complaint ────────────────────────────────────────────────
exports.createComplaint = async (req, res) => {
  try {
    if (!req.user.boardingHouse) {
      return res.status(400).json({ success: false, message: "You must join a boarding house first." });
    }

    const { title, description, imageUrl } = req.body;

    const complaint = await Complaint.create({
      user: req.user._id,
      boardingHouse: req.user.boardingHouse._id,
      title,
      description,
      imageUrl: imageUrl || null,
    });

    return res.status(201).json({ success: true, message: "Complaint submitted successfully.", data: complaint });
  } catch (error) {
    console.error("Create complaint error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── TENANT: Get my complaints ─────────────────────────────────────────────────
exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: complaints.length, data: complaints });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── TENANT: Get a single complaint ───────────────────────────────────────────
exports.getComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ _id: req.params.id, user: req.user._id });
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }
    return res.status(200).json({ success: true, data: complaint });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── TENANT: Update a complaint (only if pending) ─────────────────────────────
exports.updateComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ _id: req.params.id, user: req.user._id });
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    if (complaint.status === "resolved") {
      return res.status(400).json({ success: false, message: "Resolved complaints cannot be edited." });
    }

    const { title, description, imageUrl } = req.body;
    complaint.title = title ?? complaint.title;
    complaint.description = description ?? complaint.description;
    complaint.imageUrl = imageUrl ?? complaint.imageUrl;
    await complaint.save();

    return res.status(200).json({ success: true, message: "Complaint updated.", data: complaint });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── TENANT: Delete a complaint ───────────────────────────────────────────────
exports.deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }
    return res.status(200).json({ success: true, message: "Complaint deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── OWNER: Get all complaints for my boarding house ──────────────────────────
exports.getHouseComplaints = async (req, res) => {
  try {
    const house = await BoardingHouse.findOne({ owner: req.user._id });
    if (!house) {
      return res.status(404).json({ success: false, message: "No boarding house found." });
    }

    const complaints = await Complaint.find({ boardingHouse: house._id })
      .populate("user", "name email room")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: complaints.length, data: complaints });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── OWNER: Mark complaint as resolved ────────────────────────────────────────
exports.resolveComplaint = async (req, res) => {
  try {
    const house = await BoardingHouse.findOne({ owner: req.user._id });
    if (!house) {
      return res.status(404).json({ success: false, message: "No boarding house found." });
    }

    const complaint = await Complaint.findOne({ _id: req.params.id, boardingHouse: house._id });
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found." });
    }

    complaint.status = "resolved";
    await complaint.save();

    return res.status(200).json({ success: true, message: "Complaint marked as resolved.", data: complaint });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};
