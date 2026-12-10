const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order.js");
const { verify, verifyAdmin } = require("../auth");

// Checkout and retrieve all orders routes

router.post("/checkout", verify, orderController.checkout);

router.get("/all-orders", verify, verifyAdmin, orderController.getAllOrders);

// Retrieve user's orders route
router.get("/my-orders", verify, orderController.getMyOrders);
module.exports = router;
