const { pool } = require('../config/db.config');

const Product = {
  // Group products with sizes
  getAllWithSizes: async () => {
    const [rows] = await pool().query(`
      SELECT 
        p.id, p.name, p.description, p.price, p.image, p.category_id, c.name AS category_name,
        s.id AS size_id, s.size, s.stock
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_sizes s ON p.id = s.product_id
      ORDER BY p.id, s.size
    `);

    const map = {};
    rows.forEach(r => {
      if (!map[r.id]) {
        map[r.id] = {
          id: r.id,
          name: r.name,
          description: r.description,
          price: Number(r.price),
          image: r.image,
          category_id: r.category_id,
          category: r.category_name || null,
          sizes: []
        };
      }
      if (r.size_id) {
        map[r.id].sizes.push({
          id: r.size_id,
          size: r.size,
          stock: r.stock
        });
      }
    });

    return Object.values(map);
  },

  // Create product, return new id
  create: async ({ name, description, price, stock = 0, category_id, image }) => {
    const [result] = await pool().query(
      `INSERT INTO products (name, description, price, stock, category_id, image) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, description || null, price, stock, category_id, image || null]
    );
    return result.insertId;
  },

  // Bulk add sizes
  addSizes: async (productId, sizes) => {
    if (!Array.isArray(sizes) || !sizes.length) return;
    const values = sizes.map(s => [productId, s.size, s.stock ?? 0]);
    await pool().query(
      `INSERT INTO product_sizes (product_id, size, stock) VALUES ?`,
      [values]
    );
  },

  // Update product core fields
  update: async (id, fields) => {
    const allowed = ['name', 'description', 'price', 'stock', 'category_id', 'image'];
    const keys = Object.keys(fields).filter(k => allowed.includes(k));
    if (!keys.length) return;

    const sets = keys.map(k => `${k} = ?`).join(', ');
    const params = keys.map(k => fields[k]);
    params.push(id);

    await pool().query(`UPDATE products SET ${sets} WHERE id = ?`, params);
  },

  // Upsert single size row (create or update)
  upsertSize: async (productId, size, stock) => {
    // Try update first
    const [rows] = await pool().query(
      `SELECT id FROM product_sizes WHERE product_id = ? AND size = ? LIMIT 1`,
      [productId, size]
    );
    if (rows[0]) {
      await pool().query(`UPDATE product_sizes SET stock = ? WHERE id = ?`, [stock, rows[0].id]);
      return rows[0].id;
    } else {
      const [res] = await pool().query(
        `INSERT INTO product_sizes (product_id, size, stock) VALUES (?, ?, ?)`,
        [productId, size, stock]
      );
      return res.insertId;
    }
  },

  delete: async (id) => {
    await pool().query(`DELETE FROM products WHERE id = ?`, [id]); // cascades sizes if FK is ON DELETE CASCADE
  },

  deleteSize: async (sizeId) => {
    await pool().query(`DELETE FROM product_sizes WHERE id = ?`, [sizeId]);
  },
};

module.exports = Product;
