const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./Config/DbConfig');
const { notFound, errorHandler } = require('./Middleware/ErrorMiddleware');
const Cart = require('./Models/Cart');
const { recoverPendingOrders } = require('./Services/OrderService');

// 1. Load Environment Variables
dotenv.config(process.env);

// 3. Initialize Express App
const app = express();

// 4. Global Middlewares

app.use(cors());
app.use(express.json());

// 5. Root / Test Route
app.get('/', (req, res) => {
    res.send('API is running successfully...');
});

// 6. Mount API Routes
app.use('/api/auth', require('./Routes/AuthRoutes'));
app.use('/api/products', require('./Routes/ProductRoutes')); // Reviews iske andar khud chalenge
app.use('/api/categories', require('./Routes/CategoryRoutes'));
app.use('/api/cart', require('./Routes/CartRoutes'));
app.use('/api/orders', require('./Routes/OrderRoutes'));
app.use('/api/users', require('./Routes/UserRoutes'));
app.use('/api/wishlist', require('./Routes/WishlistRoutes'));
// Note: Review wale route ki line ko yahan se hta diya gaya hai taake nesting sahi chale!

// 7. Error Handling Middlewares (Must be last after routes)
app.use(notFound);
app.use(errorHandler);

// 8. Define Port and Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing from backend/.env');
        await connectDB();
        await Cart.init();
        await recoverPendingOrders();
        let recovering = false;
        const recoveryTimer = setInterval(async () => {
            if (recovering) return;
            recovering = true;
            try { await recoverPendingOrders(); }
            catch (error) { console.error('Order recovery will retry:', error.message); }
            finally { recovering = false; }
        }, 30000);
        recoveryTimer.unref();
        app.listen(PORT, () => {
            console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
        });
    } catch (error) {
        console.error(`Backend startup failed: ${error.message}`);
        process.exitCode = 1;
    }
};

startServer();
