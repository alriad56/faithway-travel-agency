
import express from "express";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import { verifyRole } from "../middleware/verifyRole.js";
import { getDB } from "../config/db.js";
const router = express.Router();

router.get(
  "/dashboard",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  (req, res) => {
    res.json({
      message: "Welcome to Admin Dashboard!"
    });
  }
);

router.get(
    "/stats",
    verifyFirebaseToken,
    verifyRole(["admin"]),
    async (req, res) => {
      try {
        const db = getDB();
  
        const totalDestinations = await db
          .collection("destinations")
          .countDocuments();
  
        const totalPackages = await db
          .collection("packages")
          .countDocuments();
  
        const totalBookings = await db
          .collection("bookings")
          .countDocuments();
  
        const totalCustomers = await db
          .collection("users")
          .countDocuments({ role: "customer" });
  
        const totalEmployees = await db
          .collection("users")
          .countDocuments({ role: "employee" });
  
        res.json({
          totalDestinations,
          totalPackages,
          totalBookings,
          totalCustomers,
          totalEmployees
        });
  
      } catch (error) {
        res.status(500).json({
          message: "Failed to load dashboard stats"
        });
      }
    }
  );
  
  
export default router;
