const pool = require('../config/db.config');

class Cart {
  // Add item to cart
  static async addItem(userId, productId, sizeId, quantity) {
    // Check if size exists and has enough stock
    const [sizes] = await pool.query(
      "SELECT * FROM product_sizes WHERE id = ? AND product_id = ?",
      [sizeId, productId]
    );

    if (sizes.length === 0) {
      throw new Error("Invalid size for this product");
    }

    const size = sizes[0];
    if (size.stock < quantity) {
      throw new Error("Not enough stock available");
    }

    // Insert or update quantity in cart
    const [result] = await pool.query(
      `INSERT INTO cart_items (user_id, product_id, size_id, quantity)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [userId, productId, sizeId, quantity]
    );

    return result;
  }

  // Get all items in user's cart
  static async getUserCart(userId) {
    const [rows] = await pool.query(
      `SELECT c.id, p.name, p.price, ps.size, c.quantity, 
              (p.price * c.quantity) AS total
       FROM cart_items c
       JOIN products p ON c.product_id = p.id
       LEFT JOIN product_sizes ps ON c.size_id = ps.id
       WHERE c.user_id = ?`,
      [userId]
    );
    return rows;
  }

  // Remove item from cart
  static async removeItem(cartItemId, userId) {
    const [rows] = await pool.query(
      "DELETE FROM cart_items WHERE id = ? AND user_id = ?",
      [cartItemId, userId]
    );
    return rows;
  }
}

module.exports = Cart;
