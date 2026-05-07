const BoardingHouse = require("../models/BoardingHouse");
const User = require("../models/User");

// ─── OWNER: Create a boarding house ───────────────────────────────────────────
exports.createBoardingHouse = async (req, res) => {
  try {
    const { name, address } = req.body;

    // One owner = one boarding house for simplicity
    const existing = await BoardingHouse.findOne({ owner: req.user._id });
    if (existing) {
      return res.status(409).json({ success: false, message: "You already have a boarding house." });
    }

    const house = await BoardingHouse.create({ owner: req.user._id, name, address });

    return res.status(201).json({
      success: true,
      message: "Boarding house created successfully.",
      data: house,
    });
  } catch (error) {
    console.error("Create boarding house error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── OWNER: Get my boarding house ─────────────────────────────────────────────
exports.getMyBoardingHouse = async (req, res) => {
  try {
    const house = await BoardingHouse.findOne({ owner: req.user._id });
    if (!house) {
      return res.status(404).json({ success: false, message: "You have not created a boarding house yet." });
    }
    return res.status(200).json({ success: true, data: house });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── TENANT: Join a boarding house via join code ───────────────────────────────
exports.joinBoardingHouse = async (req, res) => {
  try {
    const { joinCode } = req.body;

    if (req.user.boardingHouse) {
      return res.status(400).json({ success: false, message: "You are already part of a boarding house." });
    }

    const house = await BoardingHouse.findOne({ joinCode: joinCode.toUpperCase() });
    if (!house) {
      return res.status(404).json({ success: false, message: "Invalid join code." });
    }

    await User.findByIdAndUpdate(req.user._id, { boardingHouse: house._id });

    return res.status(200).json({
      success: true,
      message: `Successfully joined ${house.name}.`,
      data: { boardingHouseId: house._id, name: house.name, address: house.address },
    });
  } catch (error) {
    console.error("Join boarding house error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── OWNER: Get all tenants in my boarding house ───────────────────────────────
exports.getMyTenants = async (req, res) => {
  try {
    const house = await BoardingHouse.findOne({ owner: req.user._id });
    if (!house) {
      return res.status(404).json({ success: false, message: "No boarding house found." });
    }

    const tenants = await User.find({ boardingHouse: house._id, role: "tenant" })
      .select("name email room createdAt");

    return res.status(200).json({ success: true, count: tenants.length, data: tenants });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── OWNER: Assign room to a tenant ───────────────────────────────────────────
exports.assignRoom = async (req, res) => {
  try {
    const { tenantId, room } = req.body;

    // Verify tenant belongs to this owner's house
    const house = await BoardingHouse.findOne({ owner: req.user._id });
    if (!house) {
      return res.status(404).json({ success: false, message: "No boarding house found." });
    }

    const tenant = await User.findOne({ _id: tenantId, boardingHouse: house._id, role: "tenant" });
    if (!tenant) {
      return res.status(404).json({ success: false, message: "Tenant not found in your boarding house." });
    }

    tenant.room = room;
    await tenant.save();

    return res.status(200).json({ success: true, message: "Room assigned successfully.", data: { tenantId, room } });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};
