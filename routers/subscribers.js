const express = require("express");
const router = express.Router();
const passport = require("passport");

const {
  addSubscriber,
  updateSubscriberById,
  updateSubscriberByEmail,
  getSubscribers,
  getSubscriber
} = require("../controllers/subscribers");

const adminOnly = passport.authenticate("jwt-admin", { session: false });

// Public: anyone can subscribe to the newsletter (welcome email content is fixed on the server).
router.post("/", addSubscriber);

// Admin only: these expose subscriber emails or send emails with admin-supplied content.
router.put("/:id", adminOnly, updateSubscriberById);

router.put("/email/:email", adminOnly, updateSubscriberByEmail);

router.get("/", adminOnly, getSubscribers);

router.get("/:email", adminOnly, getSubscriber);

module.exports = router;
