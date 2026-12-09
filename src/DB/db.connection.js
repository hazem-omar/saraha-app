import mongoose from "mongoose";
import { databaseConfig } from "../config/database.config.js";

export const connectDB = async () => {
  try {
    await mongoose.connect(databaseConfig.uri);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
};
