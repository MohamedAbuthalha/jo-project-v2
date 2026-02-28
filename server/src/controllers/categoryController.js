import { Category } from "../models/Category.js";
import { slugify } from "../utils/slugify.js";

export const createCategory = async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  let slug = req.body.slug || slugify(name);
  const existing = await Category.findOne({ slug });
  if (existing) {
    slug = `${slug}-${Date.now()}`;
  }

  const category = await Category.create({ name, slug, description });
  res.status(201).json(category);
};

export const getCategories = async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
};

export const getCategoryById = async (req, res) => {
  const { id } = req.params;
  const category = await Category.findById(id);
  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }
  res.json(category);
};

export const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  const category = await Category.findById(id);
  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  if (name) {
    category.name = name;
  }
  if (typeof description === "string") {
    category.description = description;
  }

  await category.save();
  res.json(category);
};

export const deleteCategory = async (req, res) => {
  const { id } = req.params;
  const category = await Category.findById(id);
  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  await category.deleteOne();
  res.status(204).end();
};

