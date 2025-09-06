import express from "express";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Import middleware
import getUserFromToken from "#middleware/getUserFromToken";

// Import routers
import usersRouter from "#api/users";
import newsRouter from "#api/news";
import weatherRouter from "#api/weather";
import exchangeRouter from "#api/exchange";
import cryptoRouter from "#api/crypto";
import stocksRouter from "#api/stocks";
import mapRouter from "#api/map";
import gamesRouter from "#api/games";
import journalRouter from "#api/journal";
import moodRouter from "#api/mood";
import aiRouter from "#api/ai";

const app = express();

// CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Custom body parser for /ai/chat with JSON fixing
app.use('/ai/chat', express.raw({ type: 'application/json', limit: '10mb' }));

// Global JSON parser with error handling
app.use((req, res, next) => {
  if (req.path === '/ai/chat' && req.method === 'POST' && req.body) {
    try {
      let rawBody = req.body.toString();
      console.log("Raw JSON before fix:", rawBody);
      
      // Fix common JSON escaping issues
      rawBody = rawBody.replace(/\\!/g, '!').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
      console.log("Fixed JSON:", rawBody);
      
      req.body = JSON.parse(rawBody);
      console.log("Parsed body:", req.body);
      next();
    } catch (error) {
      console.error("JSON parsing error:", error.message);
      return res.status(400).json({ 
        error: 'Invalid JSON format', 
        details: error.message,
        originalBody: req.body.toString().substring(0, 200) 
      });
    }
  } else {
    next();
  }
});

// Standard body parsing middleware for other endpoints
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Logging middleware
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Authentication middleware
app.use(getUserFromToken);

// API routes
app.use("/users", usersRouter);
app.use("/daily/news", newsRouter);
app.use("/daily/weather", weatherRouter);
app.use("/daily/exchange", exchangeRouter);
app.use("/daily/crypto", cryptoRouter);
app.use("/daily/stocks", stocksRouter);
app.use("/map", mapRouter);
app.use("/games", gamesRouter);
app.use("/journal", journalRouter);
app.use("/mood", moodRouter);
app.use("/ai", aiRouter);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    message: "BrainCloud API Server",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      users: "/users",
      daily: {
        news: "/daily/news",
        weather: "/daily/weather",
        exchange: "/daily/exchange",
        crypto: "/daily/crypto",
        stocks: "/daily/stocks",
      },
      map: "/map",
      games: "/games",
      journal: "/journal",
      mood: "/mood",
      ai: "/ai",
    },
  });
});

// Database error handling middleware
app.use((err, req, res, next) => {
  console.error("Database Error:", err);

  switch (err.code) {
    case "22P02": // Invalid input syntax
      return res.status(400).json({
        error: "Invalid data format",
        message: "Please check your input data",
      });
    case "23505": // Unique constraint violation
      return res.status(409).json({
        error: "Duplicate entry",
        message: "This record already exists",
      });
    case "23503": // Foreign key violation
      return res.status(400).json({
        error: "Invalid reference",
        message: "Referenced record does not exist",
      });
    case "23502": // Not null violation
      return res.status(400).json({
        error: "Missing required field",
        message: "All required fields must be provided",
      });
    default:
      next(err);
  }
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err);

  const isDevelopment = process.env.NODE_ENV !== "production";

  res.status(err.status || 500).json({
    error: "Internal Server Error",
    message: isDevelopment ? err.message : "Something went wrong",
    ...(isDevelopment && { stack: err.stack }),
  });
});

// 404 handler for undefined routes
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

export default app;
