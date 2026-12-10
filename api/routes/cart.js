const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cart.js");
const { verify } = require("../auth");

// Add to cart and update quantity routes

router.post("/add-to-cart", verify, cartController.addToCart);

router.patch("/update-cart-quantity", verify, cartController.updateCartQuantity);

// Retrieve cart route
router.get("/get-cart", verify, cartController.getUserCart);

// Remove from cart and clear cart routes

router.patch("/:productId/remove-from-cart", verify, cartController.removeFromCart);

router.put("/clear-cart", verify, cartController.clearCart);

module.exports = router;