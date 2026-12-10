
import dns from "node:dns";
import authRoutes from "./routes/authRoutes.js";
dns.setServers(["1.1.1.1", "8.8.8.8"]);
import adminRoutes from "./routes/adminRoutes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import packageRoutes from "./routes/packageRoutes.js";
import { connectDB } from "./config/db.js";

import destinationRoutes from "./routes/destinationRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/destinations", destinationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/packages", packageRoutes);
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
