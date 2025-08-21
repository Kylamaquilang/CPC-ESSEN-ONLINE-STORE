const { pool } = require('../config/db.config');

const Category = {
  getAll: async () => {
    const [rows] = await pool().query('SELECT * FROM categories ORDER BY id ASC');
    return rows;
  },

  create: async (name) => {
    const [result] = await pool().query('INSERT INTO categories (name) VALUES (?)', [name]);
    return { id: result.insertId, name };
  },
};

module.exports = Category;
