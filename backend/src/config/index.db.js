import mongoose from "mongoose";
import { DB_NAME } from "../constant.js";

let isConnected = false; // 🔹 Cached connection flag

const connectDB = async () => {
  if (isConnected) {
    console.log("✅ MongoDB already connected");
    return;
  }

  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGODB_URI}/${DB_NAME}`
    );
    isConnected = connectionInstance.connections[0].readyState;
    console.log(`
      \nMongoDB connected !! DB HOST: ${connectionInstance.connection.host}
      `);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
    // throw error;

  }
};
export default connectDB;
