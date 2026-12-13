
import express from "express";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import { verifyRole } from "../middleware/verifyRole.js";
import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";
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
  // Get all bookings
router.get(
  "/bookings",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();

      const bookings = await db
        .collection("bookings")
        .find({})
        .sort({ createdAt: -1 })
        .toArray();

      res.json(bookings);

    } catch (error) {
      console.error("Admin Bookings Error:", error);
      res.status(500).json({
        message: "Failed to load bookings"
      });
    }
  }
);


// Update booking status
router.patch(
  "/bookings/:id/status",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();
      const { id } = req.params;
      const { status } = req.body;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid booking ID"
        });
      }

      if (!["Confirmed", "Rejected"].includes(status)) {
        return res.status(400).json({
          message: "Invalid booking status"
        });
      }

      const result = await db.collection("bookings").updateOne(
        {
          _id: new ObjectId(id),
          status: "Pending"
        },
        {
          $set: {
            status,
            updatedAt: new Date(),
            updatedBy: req.user.uid
          }
        }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          message: "Pending booking not found"
        });
      }

      res.json({
        message: `Booking ${status.toLowerCase()} successfully`
      });

    } catch (error) {
      console.error("Booking Status Update Error:", error);
      res.status(500).json({
        message: "Failed to update booking status"
      });
    }
  }
);
  
export default router;
