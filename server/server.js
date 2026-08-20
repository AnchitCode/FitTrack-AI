const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const morgan = require("morgan");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const foodRoutes = require("./routes/foodRoutes");
const activityRoutes = require("./routes/activityRoutes");
const weightRoutes = require("./routes/weightRoutes");
const insightRoutes = require("./routes/insightRoutes");
const visionRoutes = require("./routes/visionRoutes");
const fitnessProfileRoutes = require("./routes/fitnessProfileRoutes");
const nutritionRoutes = require("./routes/nutritionRoutes");
const planRoutes = require("./routes/planRoutes");
const coachRoutes = require("./routes/coachRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const aiCoachRoutes = require("./routes/aiCoachRoutes");
const goalTargetRoutes = require("./routes/goalTargetRoutes");

// When launched from repo root (nodemon server/server.js), CWD is the root.
// Explicitly load server/.env so MONGO_URI/JWT_SECRET are available.
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests from any localhost port (3000-3010)
      // and the configured CLIENT_ORIGIN
      if (!origin || /^https?:\/\/localhost:\d+$/.test(origin) || /^https?:\/\/127\.0\.0\.1:\d+$/.test(origin) || origin === process.env.CLIENT_ORIGIN) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key", "idempotency-key"],
  })
);
app.use(morgan("dev"));

app.get("/api/health", (req, res) => res.json({ ok: true, service: "fittrack-ai-server" }));

app.use("/api/auth", authRoutes);
app.use("/api/food", foodRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/weight", weightRoutes);
app.use("/api/insights", insightRoutes);
app.use("/api/vision", visionRoutes);
app.use("/api/fitness-profile", fitnessProfileRoutes);
app.use("/api/nutrition", nutritionRoutes);
app.use("/api/plan", planRoutes);
app.use("/api/coach", coachRoutes);
app.use("/api/review", reviewRoutes);
app.use("/api/coach/ai", aiCoachRoutes);
app.use("/api/goal-target", goalTargetRoutes);

app.use((err, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ message: "Internal server error." });
});

const PORT = Number(process.env.PORT) || 5200;

connectDB()
  .then(() => {
    const server = app.listen(PORT, "0.0.0.0", () => {
      // eslint-disable-next-line no-console
      console.log(`FitTrack AI server running on port ${PORT}`);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        // eslint-disable-next-line no-console
        console.error(
          `\n❌ Port ${PORT} is already in use.\n` +
          `   Run: lsof -ti :${PORT} | xargs kill -9\n` +
          `   Then restart the server.\n`
        );
      } else {
        // eslint-disable-next-line no-console
        console.error("Server error:", err);
      }
      process.exit(1);
    });
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(
      "\n❌ Failed to connect to MongoDB:\n" +
      `   ${err.message}\n\n` +
      "   Make sure MongoDB is installed and running:\n" +
      "     brew tap mongodb/brew\n" +
      "     brew install mongodb-community\n" +
      "     brew services start mongodb-community\n\n" +
      "   Or use MongoDB Atlas (cloud) and update MONGO_URI in server/.env\n"
    );
    process.exit(1);
  });
