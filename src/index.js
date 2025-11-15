require("dotenv").config();
const express = require("express");
const ankrRoutes = require("./routes/ankrRoutes");

const app = express();
app.use(express.json());

// Health check endpoint
app.get("/", (req, res) => {
  res.send("Wallet API wrapper is running.");
});

// Ankr API routes
app.use("/api/ankr", ankrRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
