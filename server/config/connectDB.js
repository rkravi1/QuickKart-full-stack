import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
if (!process.env.MONGODB_URL) {
  throw new Error("please provide mongoDB url in the .env file");
}
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("Connected DB");
  } catch (error) {
    console.log("MongoDB connection failed error", error);
    process.exit(1);
  }
}

export default connectDB;
