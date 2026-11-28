const Order = require("../models/Order");
const Product = require("../models/Product");
const sendMail = require("../commonHelpers/mailSender");
const jwt = require("jsonwebtoken");
const validateOrderForm = require("../validation/validationHelper");
const productAvailibilityChecker = require("../commonHelpers/productAvailibilityChecker");
const subtractProductsFromCart = require("../commonHelpers/subtractProductsFromCart");
const keys = require("../config/keys");
const _ = require("lodash");

const Customer = require("../models/Customer");

const uniqueRandom = require("unique-random");
const rand = uniqueRandom(1000000, 9999999);

// Fields a client may change on an existing order. Everything else (customerId, totalSum,
// products, canceled, guest, ...) is server-controlled.
const ORDER_UPDATE_FIELDS = ["email", "firstName", "lastName", "telephone", "address", "paymentInfo", "paymentStatus"];

// Fields a client must never set when placing an order.
const ORDER_SERVER_FIELDS = ["_id", "customerId", "guest", "paymentStatus", "canceled", "status", "orderNo", "date"];

// Email content is always built on the server. Never send client-supplied subject/HTML —
// that would let anyone use the shop's mailbox to send arbitrary emails.
const orderEmails = {
  paid: (order) => ({
    subject: "Order Payment Confirmation",
    html: `<p>Your order #${order.orderNo} has been successfully paid. Thank you for shopping with us!</p>`,
  }),
  updated: (order) => ({
    subject: "Order Updated",
    html: `<p>Your order #${order.orderNo} has been updated.</p>`,
  }),
  canceled: (order) => ({
    subject: "Order Canceled",
    html: `<p>Your order #${order.orderNo} has been canceled.</p>`,
  }),
};

const isOwnerOrAdmin = (order, user) =>
  !!user && (user.isAdmin || (!!order.customerId && String(order.customerId._id || order.customerId) === String(user._id)));

// Guest orders have no owner; the order id (returned only to whoever placed the order) is the access check.
const canModifyOrder = (order, user) => (order.guest || !order.customerId ? true : isOwnerOrAdmin(order, user));

// Sending email must not fail a request whose DB change already succeeded.
const sendOrderMail = async (order, letter) => {
  if (!order.email) return null;
  try {
    return await sendMail(order.email, letter.subject, letter.html);
  } catch (err) {
    console.error("Failed to send order email", err);
    return null;
  }
};

exports.placeOrder = async (req, res) => {
  try {
    const orderDetails = _.omit(_.cloneDeep(req.body), ORDER_SERVER_FIELDS);
    orderDetails.orderNo = String(rand());

    // The owner comes from the verified token (optionalAuth), never from the request body.
    const customer = req.user || null;

    const newOrder = new Order({
      ...orderDetails,
      customerId: customer ? customer._id : null,
      guest: !customer,
    });

    await newOrder.save();

    return res.status(200).json({ message: "Success placing order!", orderDetails, orderId: newOrder._id });

    // if (req.body.address) {
    //   order.address = req.body.address;
    //   customer.address = req.body.address;
    // }

    // if (req.body.telephone) {
    //   customer.telephone = req.body.telephone;
    // }

    // await customer.save();

    // const accessTokenPayload = {
    //   address: customer.address,
    //   telephone: customer.telephone,
    // };

    // const accessToken = jwt.sign(accessTokenPayload, keys.secretOrKey, { expiresIn: 36000 });

    // let cartProducts = [];

    // const isGuest = !req.body.customerId;

    // if (!isGuest) {
    //   order.customerId = req.body.customerId;
    //   cartProducts = await subtractProductsFromCart(order.customerId);
    // }

    // order.products = isGuest ? req.body.products : cartProducts.length > 0 ? cartProducts : req.body.products;
    // order.guest = isGuest;

    // if (!req.body.products && cartProducts.length < 1) {
    //   res.status(400).json({ message: "The list of products is required, but absent!" });
    // }

    // order.totalSum = order.products.reduce((sum, cartItem) => sum + cartItem.product.currentPrice * cartItem.cartQuantity, 0);

    // // const productAvailibilityInfo = await productAvailibilityChecker(order.products);

    // // if (productAvailibilityInfo.productsAvailibilityStatus) {
    // //   // res.json({
    // //   //   message: "Some of your products are unavailable for now",
    // //   //   productAvailibilityInfo,
    // //   // });
    // //   console.warn("Warning: Some products may be limited, but order will proceed.");
    // // } else {
    // const subscriberMail = req.body.email;
    // const letterSubject = req.body.letterSubject;
    // const letterHtml = req.body.letterHtml;

    // const { errors, isValid } = validateOrderForm(req.body);

    // // Check Validation
    // if (!isValid) {
    //   return res.status(400).json(errors);
    // }

    // // checking if the order details are the same and the status is 'pending', just update the order
    // const { orderId } = req.body;

    // const existingOrder = await Order.findOne({
    //   _id: orderId,
    //   paymentStatus: "pending",
    // });

    // if (existingOrder) {
    //   existingOrder.address = req.body.address ?? existingOrder.address;
    //   existingOrder.products = req.body.products;
    //   existingOrder.firstName = req.body.firstName ?? existingOrder.firstName;
    //   existingOrder.lastName = req.body.lastName ?? existingOrder.lastName;
    //   existingOrder.telephone = req.body.telephone ?? existingOrder.telephone;
    //   existingOrder.email = req.body.email ?? existingOrder.email;

    //   await existingOrder.save();

    //   return res.status(200).json({
    //     message: "Existing order updated successfully.",
    //     order: existingOrder,
    //     orderId: existingOrder._id,
    //     accessToken,
    //   });
    // }

    // /// Placing a new order ///

    // const newOrder = new Order(order);

    // if (order.customerId) {
    //   newOrder.populate("customerId").execPopulate();
    // }

    // newOrder
    //   .save()
    //   .then(async (order) => {
    //     const mailResult = await sendMail(subscriberMail, letterSubject, letterHtml, res);

    //     for (item of order.products) {
    //       const id = item.product._id;
    //       const product = await Product.findOne({ _id: id });
    //       const productQuantity = product.quantity;
    //       await Product.findOneAndUpdate({ _id: id }, { quantity: productQuantity - item.cartQuantity }, { new: true });
    //     }

    //     // return orderId to save it on frontend to update the same order in the future
    //     return res.status(201).json({ message: "Order created successfully", order, orderId: newOrder._id, mailResult, accessToken });
    //   })
    //   .catch((err) =>
    //     res.status(400).json({
    //       message: `Error happened on server when placing an order: ${err}`,
    //     })
    //   );
    // // }
  } catch (err) {
    res.status(400).json({
      message: `Error happened on server: "${err}" `,
    });
  }
};

exports.updateOrder = async (req, res) => {
  try {
    const currentOrder = await Order.findById(req.params.id);

    if (!currentOrder) {
      return res.status(400).json({ message: `Order with id ${req.params.id} is not found` });
    }

    if (!canModifyOrder(currentOrder, req.user)) {
      return res.status(403).json({ message: "You don't have access to this order" });
    }

    const updates = _.pick(req.body, ORDER_UPDATE_FIELDS);

    const { errors, isValid } = validateOrderForm(updates);
    if (!isValid) {
      return res.status(400).json(errors);
    }

    const order = await Order.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true }).populate("customerId");

    const letter = updates.paymentStatus === "paid" ? orderEmails.paid(order) : orderEmails.updated(order);
    const mailResult = await sendOrderMail(order, letter);

    res.json({ order, mailResult });
  } catch (err) {
    res.status(400).json({
      message: `Error happened on server when updating an order "${err}" `,
    });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const currentOrder = await Order.findById(req.params.id);

    if (!currentOrder) {
      return res.status(400).json({ message: `Order with id ${req.params.id} is not found` });
    }

    if (!isOwnerOrAdmin(currentOrder, req.user)) {
      return res.status(403).json({ message: "You don't have access to this order" });
    }

    const order = await Order.findByIdAndUpdate(req.params.id, { canceled: true }, { new: true }).populate("customerId");

    const mailResult = await sendOrderMail(order, orderEmails.canceled(order));

    res.json({ order, mailResult });
  } catch (err) {
    res.status(400).json({
      message: `Error happened on server: "${err}" `,
    });
  }
};
exports.deleteOrder = (req, res, next) => {
  Order.findOne({ _id: req.params.id }).then(async (order) => {
    if (!order) {
      return res.status(400).json({ message: `Order with id ${req.params.id} is not found.` });
    } else {
      const orderToDelete = await Order.findOne({ _id: req.params.id });

      Order.deleteOne({ _id: req.params.id })
        .then((deletedCount) =>
          res.status(200).json({
            message: `Order witn id "${orderToDelete._id}" is successfully deletes from DB. Order Details: ${orderToDelete}`,
          })
        )
        .catch((err) =>
          res.status(400).json({
            message: `Error happened on server: "${err}" `,
          })
        );
    }
  });
};

exports.getOrders = (req, res, next) => {
  Order.find({ customerId: req.user.id })
    .populate("customerId")
    .then((orders) => res.json(orders))
    .catch((err) =>
      res.status(400).json({
        message: `Error happened on server: "${err}" `,
      })
    );
};

exports.getOrder = (req, res, next) => {
  Order.findOne({ orderNo: req.params.orderNo })
    .populate("customerId")
    .then((order) => {
      // Order numbers are short and guessable — only the owner or an admin may read an order.
      // 404 rather than 403 so the endpoint doesn't confirm which order numbers exist.
      if (!order || !isOwnerOrAdmin(order, req.user)) {
        return res.status(404).json({ message: `Order ${req.params.orderNo} is not found` });
      }
      res.json(order);
    })
    .catch((err) =>
      res.status(400).json({
        message: `Error happened on server: "${err}" `,
      })
    );
};
