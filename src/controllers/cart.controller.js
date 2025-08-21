const Cart = require('../models/cart.model');

exports.addToCart = async (req, res) => {
  try {
    const { product_id, size_id, quantity } = req.body;
    const userId = req.user.id; // from JWT middleware

    if (!product_id || !size_id || !quantity) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    await Cart.addItem(userId, product_id, size_id, quantity);
    res.json({ message: "Item added to cart successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await Cart.getUserCart(userId);
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await Cart.removeItem(id, userId);
    res.json({ message: "Item removed from cart" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
