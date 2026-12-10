// 1. Handle Not Found (404) URLs
const notFound = (req, res, next) => {
    // Agar koi aisa URL hit kare jo backend mein nahi hai
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error); // Error ko agle general error handler middleware par bhej dein
};

// 2. General Error Handler (Updated & Simplified)
const errorHandler = (err, req, res, next) => {
    // Agar pehle se status code set nahi hai (jaise 404), toh use 500 (Server Error) kar dein
    let statusCode = err.statusCode || err.status || (res.statusCode === 200 ? 500 : res.statusCode);
    
    // Har kism ke error par direct error message nikalna
    let message = err.message;

    // Sirf Mongoose bad/invalid ObjectId ke liye check (jaise galat ID params mein bhej dena)
    if (err.name === 'CastError' && err.kind === 'ObjectId') {
        message = 'Resource not found';
        statusCode = 404;
    }

    // Direct response bhej dein (Koi complex conditions nahi)
    res.status(statusCode).json({
        message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
};

module.exports = { notFound, errorHandler };
