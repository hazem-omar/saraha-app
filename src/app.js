import express from "express";
import indexRouter from "./routes/index.routes.js";

const app = express();

// Global Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/", indexRouter);

export default app;
