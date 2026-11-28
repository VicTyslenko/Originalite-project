const express = require("express");
const router = express.Router();
const passport = require("passport");
const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { message: "Too many attempts from this IP, please try again after 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Import controllers
const {
  createCustomer,
  loginCustomer,
  getCustomer,
  editCustomerInfo,
  updatePassword,
  getCustomers,
  refreshToken,
  verifyCustomer,
  resendEmail,
  handleLogout,
} = require("../controllers/customers");

// @route   POST /customers
// @desc    Register customer
// @access  Public
router.post("/", authLimiter, createCustomer);

// @route   GET /customers
// @desc    List all customers (admin panel)
// @access  Admin
router.get("/", passport.authenticate("jwt-admin", { session: false }), getCustomers);

router.post("/resend-email", authLimiter, resendEmail);

router.get("/verify/:token", verifyCustomer);
// @route   POST /customers/login
// @desc    Login Customer / Returning JWT Token
// @access  Public

router.post("/logout", handleLogout);
router.post("/login", authLimiter, loginCustomer);
// @route  GET /
// @desc   Return access token
router.get("/refresh", refreshToken);
// @route   GET /
// @desc    Return current customer
// @access  Private

router.get("/me", passport.authenticate("jwt", { session: false }), getCustomer);

// @route   PUT /customers/password
// @desc    Change current customer's password
// @access  Private
// NOTE: must stay above PUT /:id, otherwise Express matches "/:id" with id = "password".
router.put("/password", passport.authenticate("jwt", { session: false }), updatePassword);

// @route   PUT /customers/:id
// @desc    Edit customer info (own profile, or any profile for admins)
// @access  Private
router.put("/:id", passport.authenticate("jwt", { session: false }), editCustomerInfo);

module.exports = router;
