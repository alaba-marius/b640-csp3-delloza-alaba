const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User Id is Required"],
  },
  cartItems: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: [true, "Product Id is Required"],
      },
      quantity: { type: Number, required: [true, "Quantity is Required"] },
      subtotal: { type: Number, required: [true, "Subtotal is Required"] },
    },
  ],
  totalPrice: { type: Number },
  orderedOn: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Cart", cartSchema);
