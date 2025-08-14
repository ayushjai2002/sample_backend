import { Router } from 'express';
import { readJson, writeJson } from '../utils/fileDb.js';

const router = Router();
const PRODUCTS_FILE = 'data/products.json';

// GET all products
router.get('/', async (req, res) => {
  const products = await readJson(PRODUCTS_FILE);
  res.json(products);
});

// POST add a product
router.post('/', async (req, res) => {
  const { name, price, description, imageUrl } = req.body || {};
  if (!name || !price) {
    return res.status(400).json({ error: 'name and price are required' });
  }
  const products = await readJson(PRODUCTS_FILE);
  const newProduct = {
    id: Date.now(),
    name,
    price: Number(price),
    description: description || '',
    imageUrl: imageUrl || ''
  };
  products.push(newProduct);
  await writeJson(PRODUCTS_FILE, products);
  res.status(201).json(newProduct);
});

export default router;
