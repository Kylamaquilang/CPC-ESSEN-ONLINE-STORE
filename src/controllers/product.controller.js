const Product = require('../models/product.model');

exports.getProducts = async (_req, res) => {
  try {
    const products = await Product.getAllWithSizes();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin-only
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category_id, image, sizes } = req.body;
    if (!name || price == null || !category_id) {
      return res.status(400).json({ error: 'name, price, category_id are required' });
    }

    const productId = await Product.create({ name, description, price, stock, category_id, image });

    if (Array.isArray(sizes) && sizes.length) {
      await Product.addSizes(productId, sizes);
    }

    res.status(201).json({ message: 'Product created', productId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin-only
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await Product.update(id, req.body);
    res.json({ message: 'Product updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin-only - upsert a size for a product
exports.upsertSize = async (req, res) => {
  try {
    const { id } = req.params; // product id
    const { size, stock } = req.body;
    if (!size) return res.status(400).json({ error: 'size is required' });

    const sizeId = await Product.upsertSize(id, size, Number(stock ?? 0));
    res.json({ message: 'Size saved', sizeId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin-only
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await Product.delete(id);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin-only
exports.deleteSize = async (req, res) => {
  try {
    const { sizeId } = req.params;
    await Product.deleteSize(sizeId);
    res.json({ message: 'Size deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
