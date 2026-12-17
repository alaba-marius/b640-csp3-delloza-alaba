const Product = require("../models/Product.js");

// Student 1 functions (create, get all, get all active)

module.exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, image } = req.body;

    if (!name || !description || !price) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const product = await Product.create({ name, description, price, image: image ?? "" });
    return res.status(201).json(product);
  } catch (err) {
    return res.status(500).json({ error: "Failed in Create", details: err });
  }
};

module.exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    return res.status(200).json(products);
  } catch (err) {
    return res.status(500).json({ error: "Failed in Find", details: err });
  }
};

module.exports.getAllActiveProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    return res.status(200).json(products);
  } catch (err) {
    return res.status(500).json({ error: "Failed in Find", details: err });
  }
};

// Student 2 functions (get one, update, archive, activate)

module.exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    return res.status(200).json(product);
  } catch (err) {
    return res.status(500).json({ error: "Failed in Find", details: err });
  }
};

module.exports.updateProduct = async (req, res) => {
  try {
    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.price !== undefined) updates.price = req.body.price;
    if (req.body.image !== undefined) updates.image = req.body.image;

    const product = await Product.findByIdAndUpdate(req.params.productId, updates, { new: true });
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    return res.status(200).json({ success: true, message: "Product updated successfully" });
  } catch (err) {
    return res.status(500).json({ error: "Failed in Update", details: err });
  }
};

module.exports.archiveProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (product.isActive === false) {
      return res.status(200).json({ message: "Product already archived", archivedProduct: product });
    }
    product.isActive = false;
    await product.save();
    return res.status(200).json({ success: true, message: "Product archived successfully" });
  } catch (err) {
    return res.status(500).json({ error: "Failed in Archive", details: err });
  }
};

module.exports.activateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (product.isActive === true) {
      return res.status(200).json({ message: "Product already active", activateProduct: product });
    }
    product.isActive = true;
    await product.save();
    return res.status(200).json({ success: true, message: "Product activated successfully" });
  } catch (err) {
    return res.status(500).json({ error: "Failed in Activate", details: err });
  }
};

// Search functions

module.exports.searchProductsByName = async (req, res) => {
  try {
    const { name } = req.body;
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const products = await Product.find({
      name: { $regex: escapedName, $options: "i" },
    });
    return res.status(200).json(products);
  } catch (err) {
    return res.status(500).json({ error: "Failed in Find", details: err.message });
  }
};

module.exports.searchProductsByPrice = async (req, res) => {
  try {
    const { minPrice, maxPrice } = req.body;
    const products = await Product.find({
      price: { $gte: minPrice, $lte: maxPrice },
    });
    return res.status(200).json(products);
  } catch (err) {
    return res.status(500).json({ error: "Failed in Find", details: err.message });
  }
};
