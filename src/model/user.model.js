const { pool } = require('../config/db.config');
const bcrypt = require('bcryptjs');

const User = {
  findByStudentId: async (student_id) => {
    const [rows] = await pool().query('SELECT * FROM users WHERE student_id = ? LIMIT 1', [student_id]);
    return rows[0];
  },

  findByEmail: async (email) => {
    const [rows] = await pool().query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    return rows[0];
  },

  createAdmin: async (name, email, password) => {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool().query(
      'INSERT INTO users (name, email, password, role, must_change_password) VALUES (?, ?, ?, "admin", 1)',
      [name, email, hashed]
    );
    return { id: result.insertId, name, email, role: 'admin' };
  },

  updatePassword: async (id, newPassword) => {
    const hashed = await bcrypt.hash(newPassword, 10);
    await pool().query('UPDATE users SET password = ?, must_change_password = 0 WHERE id = ?', [hashed, id]);
  },
};

module.exports = User;
