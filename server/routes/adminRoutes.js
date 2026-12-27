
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

  
// Business Analytics Report
router.get(
  "/analytics",
  verifyFirebaseToken,
  verifyRole(["admin", "employee"]),
  async (req, res) => {
    try {
      const db = getDB();

      const period = req.query.period || "monthly";
      const year = Number(req.query.year);
      const month = Number(req.query.month);

      if (!["monthly", "yearly"].includes(period)) {
        return res.status(400).json({
          message: "Invalid report period"
        });
      }

      if (!Number.isInteger(year) || year < 2000 || year > 2100) {
        return res.status(400).json({
          message: "Invalid year"
        });
      }

      if (
        period === "monthly" &&
        (!Number.isInteger(month) || month < 1 || month > 12)
      ) {
        return res.status(400).json({
          message: "Invalid month"
        });
      }

      // Bangladesh timezone (UTC +6)
      const startDate = period === "monthly"
        ? new Date(Date.UTC(year, month - 1, 1) - 6 * 60 * 60 * 1000)
        : new Date(Date.UTC(year, 0, 1) - 6 * 60 * 60 * 1000);

      const endDate = period === "monthly"
        ? new Date(Date.UTC(year, month, 1) - 6 * 60 * 60 * 1000)
        : new Date(Date.UTC(year + 1, 0, 1) - 6 * 60 * 60 * 1000);

      const matchStage = {
        createdAt: {
          $gte: startDate,
          $lt: endDate
        }
      };

      const bookings = db.collection("bookings");

      // Booking Summary
      const summaryResult = await bookings.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalBookings: { $sum: 1 },

            confirmedBookings: {
              $sum: {
                $cond: [{ $eq: ["$status", "Confirmed"] }, 1, 0]
              }
            },

            pendingBookings: {
              $sum: {
                $cond: [{ $eq: ["$status", "Pending"] }, 1, 0]
              }
            },

            rejectedBookings: {
              $sum: {
                $cond: [{ $eq: ["$status", "Rejected"] }, 1, 0]
              }
            },

            confirmedBookingValue: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "Confirmed"] },
                  { $ifNull: ["$totalAmount", 0] },
                  0
                ]
              }
            },

            totalTravelers: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "Confirmed"] },
                  { $ifNull: ["$travelers", 0] },
                  0
                ]
              }
            }
          }
        }
      ]).toArray();

      const summary = summaryResult[0] || {
        totalBookings: 0,
        confirmedBookings: 0,
        pendingBookings: 0,
        rejectedBookings: 0,
        confirmedBookingValue: 0,
        totalTravelers: 0
      };

      delete summary._id;

      summary.averageBookingValue =
        summary.confirmedBookings > 0
          ? Math.round(
              summary.confirmedBookingValue / summary.confirmedBookings
            )
          : 0;

      // Booking and revenue trend
      const trend = await bookings.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: {
              $dateToString: {
                format: period === "monthly" ? "%Y-%m-%d" : "%Y-%m",
                date: "$createdAt",
                timezone: "Asia/Dhaka"
              }
            },
            totalBookings: { $sum: 1 },
            confirmedBookingValue: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "Confirmed"] },
                  { $ifNull: ["$totalAmount", 0] },
                  0
                ]
              }
            }
          }
        },
        { $sort: { _id: 1 } }
      ]).toArray();

      // Popular Packages
      const popularPackages = await bookings.aggregate([
        {
          $match: {
            ...matchStage,
            status: "Confirmed"
          }
        },
        {
          $group: {
            _id: "$packageName",
            totalBookings: { $sum: 1 },
            totalValue: { $sum: { $ifNull: ["$totalAmount", 0] } }
          }
        },
        { $sort: { totalBookings: -1 } },
        { $limit: 5 }
      ]).toArray();

      // Popular Destinations
      const popularDestinations = await bookings.aggregate([
        {
          $match: {
            ...matchStage,
            status: "Confirmed"
          }
        },
        {
          $group: {
            _id: "$destinationName",
            totalBookings: { $sum: 1 }
          }
        },
        { $sort: { totalBookings: -1 } },
        { $limit: 5 }
      ]).toArray();

      // Popular Hotels
      const popularHotels = await bookings.aggregate([
        {
          $match: {
            ...matchStage,
            status: "Confirmed"
          }
        },
        {
          $group: {
            _id: "$hotelName",
            totalBookings: { $sum: 1 }
          }
        },
        { $sort: { totalBookings: -1 } },
        { $limit: 5 }
      ]).toArray();

      res.json({
        period,
        year,
        month: period === "monthly" ? month : null,
        summary,
        trend,
        popularPackages,
        popularDestinations,
        popularHotels
      });

    } catch (error) {
      console.error("Analytics Error:", error);

      res.status(500).json({
        message: "Failed to generate analytics report"
      });
    }
  }
);

  // Get all bookings
router.get(
  "/bookings",
  verifyFirebaseToken,
  verifyRole(["admin", "employee"]),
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
  verifyRole(["admin", "employee"]),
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
  
// Get all employees
router.get(
  "/employees",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();

      const employees = await db.collection("users")
        .find({ role: "employee" })
        .sort({ createdAt: -1 })
        .toArray();

      res.json(employees);

    } catch (error) {
      console.error("Get Employees Error:", error);

      res.status(500).json({
        message: "Failed to load employees"
      });
    }
  }
);

// Promote customer to employee
router.patch(
  "/employees/:id/promote",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid user ID"
        });
      }

      const result = await db.collection("users").updateOne(
        {
          _id: new ObjectId(id),
          role: "customer"
        },
        {
          $set: {
            role: "employee",
            status: "active",
            designation: "Employee",
            updatedAt: new Date()
          }
        }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          message: "Customer not found"
        });
      }

      res.json({
        message: "Employee added successfully"
      });

    } catch (error) {
      console.error("Promote Employee Error:", error);

      res.status(500).json({
        message: "Failed to add employee"
      });
    }
  }
);

// Deactivate employee
router.patch(
  "/employees/:id/deactivate",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid employee ID"
        });
      }

      const result = await db.collection("users").updateOne(
        {
          _id: new ObjectId(id),
          role: "employee",
          status: "active"
        },
        {
          $set: {
            status: "inactive",
            updatedAt: new Date()
          }
        }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          message: "Active employee not found"
        });
      }

      res.json({
        message: "Employee deactivated successfully"
      });

    } catch (error) {
      console.error("Deactivate Employee Error:", error);

      res.status(500).json({
        message: "Failed to deactivate employee"
      });
    }
  }
);

// Activate employee
router.patch(
  "/employees/:id/activate",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid employee ID"
        });
      }

      const result = await db.collection("users").updateOne(
        {
          _id: new ObjectId(id),
          role: "employee",
          status: "inactive"
        },
        {
          $set: {
            status: "active",
            updatedAt: new Date()
          }
        }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          message: "Inactive employee not found"
        });
      }

      res.json({
        message: "Employee activated successfully"
      });

    } catch (error) {
      console.error("Activate Employee Error:", error);

      res.status(500).json({
        message: "Failed to activate employee"
      });
    }
  }
);
// Get all customers
router.get(
  "/customers",
  verifyFirebaseToken,
  verifyRole(["admin", "employee"]),
  async (req, res) => {
    try {
      const db = getDB();

      const customers = await db.collection("users")
        .find(
          { role: "customer" },
          {
            projection: {
              name: 1,
              email: 1,
              phone: 1,
              createdAt: 1
            }
          }
        )
        .sort({ createdAt: -1 })
        .toArray();

      res.json(customers);

    } catch (error) {
      console.error("Get Customers Error:", error);

      res.status(500).json({
        message: "Failed to load customers"
      });
    }
  }
);
export default router;
