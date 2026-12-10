const Cart = require("../models/Cart.js");
const Product = require("../models/Product.js");
const { errorHandler } = require('../auth');
// Add to cart and update quantity functions

module.exports.addToCart = async (req, res) => {
  try {
    const { productId, price, quantity, subtotal } = req.body;
    const userId = req.user.id;

    let cart = await Cart.findOne({ userId });

    const itemSubtotal =
      subtotal !== undefined ? subtotal : quantity * price;

    if (!cart) {
      cart = new Cart({
        userId,
        cartItems: [{ productId, quantity, subtotal: itemSubtotal }],
        totalPrice: itemSubtotal,
      });
    } else {
      const existingIndex = cart.cartItems.findIndex(
        (item) => item.productId.toString() === productId.toString()
      );

      if (existingIndex !== -1) {
        cart.cartItems[existingIndex].quantity = quantity;
        cart.cartItems[existingIndex].subtotal = itemSubtotal;
      } else {
        cart.cartItems.push({ productId, quantity, subtotal: itemSubtotal });
      }
    }

    cart.totalPrice = cart.cartItems.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    await cart.save();

    return res.status(200).json({
      message: "Item added to cart successfully",
      cart,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed in Add to Cart",
      error: err.message,
    });
  }
};

module.exports.updateCartQuantity = async (req, res) => {
  try {
    const { productId, newQuantity } = req.body;
    const userId = req.user.id;

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemIndex = cart.cartItems.findIndex(
      (item) => item.productId.toString() === productId.toString()
    );
    if (itemIndex === -1) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    let unitPrice;
    const product = await Product.findById(productId);
    if (product) {
      unitPrice = product.price;
    } else {
      unitPrice =
        cart.cartItems[itemIndex].subtotal /
        cart.cartItems[itemIndex].quantity;
    }

    cart.cartItems[itemIndex].quantity = newQuantity;
    cart.cartItems[itemIndex].subtotal = newQuantity * unitPrice;

    cart.totalPrice = cart.cartItems.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    await cart.save();

    return res.status(200).json({
      message: "Item quantity updated successfully",
      updatedCart: cart,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed in Update",
      error: err.message,
    });
  }
};

// Retrieve cart function
module.exports.getUserCart = (req,res) =>{
    if(req.user.isAdmin){
        return res.status(403).send({message: 'Admin is forbidden' });
    }
    
    return Cart.findOne({userId : req.user.id})
    .then(cart => {
        if(!cart){
            return res.status(404).send({
                message: "Cart not found"
            });
        }

        return res.status(200).send({
            cart: cart
        });
    })
    .catch(error => errorHandler(error, req,res));
};

// Remove from cart and clear cart functions

module.exports.removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemIndex = cart.cartItems.findIndex(
      (item) => item.productId.toString() === req.params.productId.toString()
    );
    if (itemIndex === -1) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    cart.cartItems = cart.cartItems.filter(
      (item) => item.productId.toString() !== req.params.productId.toString()
    );

    cart.totalPrice = cart.cartItems.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    await cart.save();

    return res.status(200).json({
      message: "Item removed from cart successfully",
      updatedCart: cart,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed in Remove",
      error: err.message,
    });
  }
};

module.exports.clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    if (cart.cartItems.length === 0) {
      return res.status(200).json({ message: "Cart is already empty" });
    }

    cart.cartItems = [];
    cart.totalPrice = 0;

    await cart.save();

    return res.status(200).json({
      message: "Cart cleared successfully",
      cart,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Failed in Clear",
      error: err.message,
    });
  }
};