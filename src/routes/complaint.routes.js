const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const {
  createComplaint,
  getMyComplaints,
  getComplaint,
  updateComplaint,
  deleteComplaint,
  getHouseComplaints,
  resolveComplaint,
} = require("../controllers/complaint.controller");
const { protect, restrictTo } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.use(protect);

const complaintValidation = [
  body("title").trim().notEmpty().withMessage("Title is required").isLength({ min: 3, max: 100 }).withMessage("Title must be 3–100 characters"),
  body("description").trim().notEmpty().withMessage("Description is required").isLength({ min: 10, max: 1000 }).withMessage("Description must be 10–1000 characters"),
  body("imageUrl").optional().isURL().withMessage("imageUrl must be a valid URL"),
];

// Tenant routes
router.post("/", restrictTo("tenant"), complaintValidation, validate, createComplaint);
router.get("/my", restrictTo("tenant"), getMyComplaints);
router.get("/my/:id", restrictTo("tenant"), getComplaint);
router.patch(
  "/my/:id",
  restrictTo("tenant"),
  [
    body("title").optional().trim().isLength({ min: 3, max: 100 }).withMessage("Title must be 3–100 characters"),
    body("description").optional().trim().isLength({ min: 10, max: 1000 }).withMessage("Description must be 10–1000 characters"),
    body("imageUrl").optional().isURL().withMessage("imageUrl must be a valid URL"),
  ],
  validate,
  updateComplaint
);
router.delete("/my/:id", restrictTo("tenant"), deleteComplaint);

// Owner routes
router.get("/house", restrictTo("owner"), getHouseComplaints);
router.patch("/house/:id/resolve", restrictTo("owner"), resolveComplaint);

module.exports = router;
