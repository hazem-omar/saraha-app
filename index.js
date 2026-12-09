import app from "./src/app.js";
import { env } from "./src/config/env.config.js";
import { connectDB } from "./src/DB/db.connection.js";

const startServer = async () => {
  try {
    await connectDB();

    app.listen(env.PORT, () => {
      console.log(`Saraha server is running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
