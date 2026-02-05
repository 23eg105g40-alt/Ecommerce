import express from 'express';
import { ProductModel } from '../Modles/ProductModel.js';

const router = express.Router();

// test product API
router.get('/test', (req, res) => {
    res.json({ message: "Product API is working fine" });
});

// CREATE PRODUCT (save to MongoDB)
router.post('/create', async (req, res) => {
    try {
        let newProduct = req.body;

        let productDoc = new ProductModel(newProduct);
        await productDoc.save();

        res.status(201).json({
            message: "Product created successfully",
            payload: productDoc
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET ALL PRODUCTS (from MongoDB)
router.get('/products', async (req, res) => {
    try {
        let products = await ProductModel.find();

        res.status(200).json({
            message: "All products",
            payload: products
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
