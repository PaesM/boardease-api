const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const { signup, verifyEmail, login, refreshToken, logout, getMe } = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.post(
  "/signup",
  [
    body("name").trim().notEmpty().withMessage("Name is required").isLength({ min: 2, max: 50 }).withMessage("Name must be 2–50 characters"),
    body("email").trim().notEmpty().withMessage("Email is required").isEmail().withMessage("Invalid email format"),
    body("password").notEmpty().withMessage("Password is required").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
    body("role").notEmpty().withMessage("Role is required").isIn(["tenant", "owner"]).withMessage("Role must be 'tenant' or 'owner'"),
  ],
  validate,
  signup
);

router.get("/verify-email/:token", verifyEmail);

router.post(
  "/login",
  [
    body("email").trim().notEmpty().withMessage("Email is required").isEmail().withMessage("Invalid email format"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  login
);

router.post("/refresh-token", refreshToken);
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);

module.exports = router;
