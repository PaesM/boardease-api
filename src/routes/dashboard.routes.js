const express = require("express");
const router = express.Router();
const { getTenantDashboard, getOwnerDashboard } = require("../controllers/dashboard.controller");
const { protect, restrictTo } = require("../middleware/auth");

router.use(protect);

router.get("/tenant", restrictTo("tenant"), getTenantDashboard);
router.get("/owner", restrictTo("owner"), getOwnerDashboard);

module.exports = router;
