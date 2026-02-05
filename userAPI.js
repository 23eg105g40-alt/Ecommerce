import express from 'express';
import bcrypt from 'bcryptjs';
import { UserModel } from '../Modles/UserModel.js';

const router = express.Router();

// test user api
router.get('/test', (req, res) => {
    res.json({ message: "User API is working fine" });
});

// CREATE USER (hash password)
router.post('/create', async (req, res) => {
    try {
        let newUser = req.body;
        //run validator
        await new UserModel(newUser).validate();


        // hash password
        let hashedPassword = await bcrypt.hash(newUser.password, 12);
        newUser.password = hashedPassword;

        let userDoc = new UserModel(newUser);
        await userDoc.save( );

        res.status(201).json({
            message: "User created successfully",
            payload: userDoc
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET ALL USERS (populate cart)
router.get('/users', async (req, res) => {
    try {
        let users = await UserModel.find().populate('cart.product');

        res.status(200).json({
            message: "Users fetched successfully",
            payload: users
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET USER BY ID
router.get('/users/:id', async (req, res) => {
    try {
        let user = await UserModel
            .findById(req.params.id)
            .populate('cart.product',"productName price ");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({
            message: "User fetched successfully",
            payload: user
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// UPDATE USER (hash password if updated)
router.put('/update/:id', async (req, res) => {
    try {
        let updatedData = req.body;

        // hash password if present
        if (updatedData.password) {
            let hashedPassword = await bcrypt.hash(updatedData.password, 12);
            updatedData.password = hashedPassword;
        }

        let updatedUser = await UserModel.findByIdAndUpdate(
            req.params.id,
            { $set: updatedData },
            { new: true }
        );

        res.status(200).json({
            message: "User updated successfully",
            payload: updatedUser
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE USER
router.delete('/delete/:id', async (req, res) => {
    try {
        await UserModel.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "User deleted successfully"
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ADD PRODUCT TO CART WITH QUANTITY LOGIC
router.put('/user-id/:uid/product-id/:pid', async (req, res) => {
    try {
        let { uid, pid } = req.params;

        // find user
        let user = await UserModel.findById(uid);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // check if product already exists in cart
        let cartItem = user.cart.find(
            item => item.product.toString() === pid
        );

        if (cartItem) {
            // product exists → increment quantity
            cartItem.quantity += 1;
        } else {
            // product not exists → add with quantity = 1
            user.cart.push({
                product: pid,
                quantity: 1
            });
        }

        // save updated user
        await user.save();

        // populate product details for response
        await user.populate('cart.product');

        res.status(200).json({
            message: "Product added to cart",
            payload: user
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});




export default router;
