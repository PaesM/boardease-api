const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const {
  submitPayment,
  getMyPayments,
  getPayment,
  getHousePayments,
  updatePaymentStatus,
} = require("../controllers/payment.controller");
const { protect, restrictTo } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.use(protect);

// Tenant routes
router.post(
  "/",
  restrictTo("tenant"),
  [
    body("amount").notEmpty().withMessage("Amount is required").isFloat({ min: 1 }).withMessage("Amount must be greater than 0"),
    body("type").notEmpty().withMessage("Type is required").isIn(["online", "manual"]).withMessage("Type must be 'online' or 'manual'"),
    body("onlineMethod").optional().isIn(["gcash", "bank_transfer"]).withMessage("onlineMethod must be 'gcash' or 'bank_transfer'"),
    body("proofUrl").optional().isURL().withMessage("proofUrl must be a valid URL"),
    body("forMonth").trim().notEmpty().withMessage("forMonth is required (e.g. 'January 2025')"),
  ],
  validate,
  submitPayment
);

router.get("/my", restrictTo("tenant"), getMyPayments);
router.get("/my/:id", restrictTo("tenant"), getPayment);

// Owner routes
router.get("/house", restrictTo("owner"), getHousePayments);
router.patch(
  "/house/:id/status",
  restrictTo("owner"),
  [body("status").notEmpty().withMessage("Status is required").isIn(["approved", "rejected"]).withMessage("Status must be 'approved' or 'rejected'")],
  validate,
  updatePaymentStatus
);

module.exports = router;
