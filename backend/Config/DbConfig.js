const mongoose = require("mongoose");

const connectdb = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing from backend/.env');
  const conn = await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectdb;
