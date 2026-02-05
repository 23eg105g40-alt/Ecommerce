// create HTTP server
import express from 'express';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import { connect } from 'mongoose';

import userRouter from './API/userAPI.js';
import productRouter from './API/ProductAPI.js';

// create express app
const app = express();
const port = 4000;

// MIDDLEWARES 

// parse JSON request body
app.use(bodyParser.json());

// parse cookies (optional but useful)
app.use(cookieParser());

//  ROUTE FORWARDING

// forward requests to specific APIs
app.use('/user', userRouter);
app.use('/product', productRouter);



//ERROR HANDLING MIDDLEWARE 

// 404 handler (route not found)
app.use((req, res, next) => {
    res.status(404).json({ message: "Route not found" });
});

// global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: "Internal Server Error",
        error: err.message
    });
});

// DATABASE CONNECTION + SERVER START 

async function connecttoDB() {
    try {
        await connect('mongodb://localhost:27017/sampledb');
        console.log("MongoDB connected successfully");

        app.listen(port, () => {
            console.log("HTTP server running on port " + port);
        });
    } catch (err) {
        console.error("Error connecting to DB:", err);
    }
}

connecttoDB();
