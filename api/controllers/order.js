const Order = require("../models/Order.js");
const Cart = require("../models/Cart.js");
const { errorHandler } = require("../auth.js");

// Checkout and retrieve all orders functions

const checkout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart || !cart.cartItems.length) {
      return res.status(404).json({ error: "No Items to Checkout" });
    }
    const order = new Order({
      userId: req.user.id,
      productsOrdered: cart.cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        subtotal: item.subtotal,
      })),
      totalPrice: cart.totalPrice,
    });
    await order.save();
    return res.status(201).json({ message: "Ordered Successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed in Checkout", error: err.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find();
    return res.status(200).json({ orders });
  } catch (err) {
    res.status(500).json({ message: "Failed in Find", error: err.message });
  }
};

module.exports = { checkout, getAllOrders };

// Retrieve user's orders function
module.exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id });
    if (!orders.length) {
      return res.status(404).json({ message: "No orders found" });
    }
    return res.status(200).json({ orders });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed in Find", error: err.message });
  }
};