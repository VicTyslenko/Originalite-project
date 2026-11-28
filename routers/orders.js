const express = require("express");
const router = express.Router();
const passport = require("passport");
const optionalAuth = require("../config/optionalAuth");

const { placeOrder, updateOrder, cancelOrder, deleteOrder, getOrders, getOrder } = require("../controllers/orders");

// Guests can place and pay for orders, so these use optionalAuth.
// Ownership is checked in the controller: orders that belong to a customer
// can only be changed by that customer or an admin.
router.post("/", optionalAuth, placeOrder);

router.put("/:id", optionalAuth, updateOrder);

router.delete("/cancel/:id", passport.authenticate("jwt", { session: false }), cancelOrder);

router.delete("/:id", passport.authenticate("jwt-admin", { session: false }), deleteOrder);

router.get("/", passport.authenticate("jwt", { session: false }), getOrders);

router.get("/:orderNo", passport.authenticate("jwt", { session: false }), getOrder);

module.exports = router;
