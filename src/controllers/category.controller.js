const Category = require('../models/category.model');

exports.getCategories = async (_req, res) => {
  try {
    const categories = await Category.getAll();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Category name is required' });
    const category = await Category.create(name.trim());
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
