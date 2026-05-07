const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const {
  createBoardingHouse,
  getMyBoardingHouse,
  joinBoardingHouse,
  getMyTenants,
  assignRoom,
} = require("../controllers/boardinghouse.controller");
const { protect, restrictTo } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.use(protect);

// Owner routes
router.post(
  "/",
  restrictTo("owner"),
  [
    body("name").trim().notEmpty().withMessage("Name is required").isLength({ min: 2, max: 100 }).withMessage("Name must be 2–100 characters"),
    body("address").trim().notEmpty().withMessage("Address is required"),
  ],
  validate,
  createBoardingHouse
);

router.get("/mine", restrictTo("owner"), getMyBoardingHouse);
router.get("/tenants", restrictTo("owner"), getMyTenants);
router.patch(
  "/tenants/assign-room",
  restrictTo("owner"),
  [
    body("tenantId").notEmpty().withMessage("tenantId is required"),
    body("room").trim().notEmpty().withMessage("Room is required"),
  ],
  validate,
  assignRoom
);

// Tenant routes
router.post(
  "/join",
  restrictTo("tenant"),
  [body("joinCode").trim().notEmpty().withMessage("Join code is required")],
  validate,
  joinBoardingHouse
);

module.exports = router;
