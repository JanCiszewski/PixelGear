const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");
const requireAdmin = require("../middleware/requireAdmin");

router.get("/", productController.getProducts);
router.post("/", requireAdmin.requireAdmin, productController.createProduct);
router.get("/search", productController.searchProducts);

router.get("/:slug", productController.findProductBySlug);
router.patch("/:id", requireAdmin.requireAdmin, productController.updateProduct);
router.delete("/:id", requireAdmin.requireAdmin, productController.deleteProduct);

module.exports = router;