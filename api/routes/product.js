const express = require("express");
const router = express.Router();
const productController = require("../controllers/product.js");
const { verify, verifyAdmin } = require("../auth");

// Student 1 functions (create, get all, get all active)
router.post("/", verify, verifyAdmin, productController.createProduct);
router.get("/all", verify, verifyAdmin, productController.getAllProducts);
router.get("/active", productController.getAllActiveProducts);

// Student 2 functions (get one, update, archive, activate)
router.get("/:productId", productController.getProduct);
router.patch("/:productId/update", verify, verifyAdmin, productController.updateProduct);
router.patch("/:productId/archive", verify, verifyAdmin, productController.archiveProduct);
router.patch("/:productId/activate", verify, verifyAdmin, productController.activateProduct);
// Fixed paths (/all, /active) must be defined BEFORE any /:productId routes.

// Search routes

router.post("/search-by-name", productController.searchProductsByName);

router.post("/search-by-price", productController.searchProductsByPrice);

module.exports = router;
