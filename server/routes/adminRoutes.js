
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

// Dashboard Stats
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

      // Draft bookings are excluded
      const totalBookings = await db
        .collection("bookings")
        .countDocuments({
          status: { $ne: "Draft" }
        });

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
      console.error("Dashboard Stats Error:", error);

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

      // Draft bookings are excluded from all analytics
      const matchStage = {
        status: { $ne: "Draft" },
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
        .find({
          status: { $ne: "Draft" }
        })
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

      // Booking cannot be manually confirmed.
      // It must be confirmed through payment approval.
      if (status !== "Rejected") {
        return res.status(400).json({
          message: "Booking confirmation requires verified payment."
        });
      }

      const result = await db.collection("bookings").updateOne(
        {
          _id: new ObjectId(id),
          status: "Pending"
        },
        {
          $set: {
            status: "Rejected",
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
        message: "Booking rejected successfully"
      });

    } catch (error) {
      console.error("Booking Status Update Error:", error);

      res.status(500).json({
        message: "Failed to update booking status"
      });
    }
  }
);


// Get all payment submissions (Admin only)
router.get(
  "/payments",
  verifyFirebaseToken,
  verifyRole(["admin", "employee"]),
  async (req, res) => {
    try {
      const db = getDB();

      const payments = await db.collection("payments")
        .find({})
        .sort({ createdAt: -1 })
        .toArray();

      res.json(payments);

    } catch (error) {
      console.error("Get Payments Error:", error);

      res.status(500).json({
        message: "Failed to load payments"
      });
    }
  }
);


// Approve payment (Admin only)
router.patch(
  "/payments/:id/approve",
  verifyFirebaseToken,
  verifyRole(["admin", "employee"]),
  async (req, res) => {
    try {
      const db = getDB();
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid payment ID"
        });
      }

      const payment = await db.collection("payments").findOne({
        _id: new ObjectId(id),
        status: "Submitted"
      });

      if (!payment) {
        return res.status(404).json({
          message: "Pending payment not found or already processed"
        });
      }

      const booking = await db.collection("bookings").findOne({
        _id: payment.bookingId
      });

      if (!booking) {
        return res.status(404).json({
          message: "Related booking not found"
        });
      }

      if (booking.status === "Rejected") {
        return res.status(400).json({
          message: "Cannot approve payment for a rejected booking"
        });
      }

      const paymentSummary = booking.paymentSummary;

      if (!paymentSummary) {
        return res.status(400).json({
          message: "Booking payment information not found"
        });
      }

      const amount = Number(payment.amount);
      const paidAmount = Number(paymentSummary.paidAmount || 0);
      const totalAmount = Number(paymentSummary.totalAmount);

      if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !Number.isFinite(totalAmount) ||
        totalAmount <= 0
      ) {
        return res.status(400).json({
          message: "Invalid payment amount"
        });
      }

      const dueBeforePayment = totalAmount - paidAmount;

      if (amount > dueBeforePayment) {
        return res.status(400).json({
          message: "Payment amount exceeds the remaining due"
        });
      }

      // Prevent approving the same payment twice
      const paymentUpdate = await db.collection("payments").updateOne(
        {
          _id: payment._id,
          status: "Submitted"
        },
        {
          $set: {
            status: "Approved",
            verifiedAt: new Date(),
            verifiedBy: req.user.uid
          }
        }
      );

      if (paymentUpdate.modifiedCount === 0) {
        return res.status(409).json({
          message: "This payment has already been processed"
        });
      }

      const newPaidAmount = paidAmount + amount;
      const newDueAmount = Math.max(0, totalAmount - newPaidAmount);

      const newPaymentStatus = newDueAmount === 0
        ? "Paid"
        : "Partially Paid";

      await db.collection("bookings").updateOne(
        {
          _id: booking._id
        },
        {
          $set: {
            "paymentSummary.paidAmount": newPaidAmount,
            "paymentSummary.dueAmount": newDueAmount,
            "paymentSummary.status": newPaymentStatus,
            status: "Confirmed",
            updatedAt: new Date()
          }
        }
      );

      res.json({
        message: "Payment approved successfully",
        paymentStatus: newPaymentStatus,
        paidAmount: newPaidAmount,
        dueAmount: newDueAmount
      });

    } catch (error) {
      console.error("Approve Payment Error:", error);

      res.status(500).json({
        message: "Failed to approve payment"
      });
    }
  }
);


// Reject payment (Admin only)
router.patch(
  "/payments/:id/reject",
  verifyFirebaseToken,
  verifyRole(["admin", "employee"]),
  async (req, res) => {
    try {
      const db = getDB();
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({
          message: "Invalid payment ID"
        });
      }

      const payment = await db.collection("payments").findOne({
        _id: new ObjectId(id),
        status: "Submitted"
      });

      if (!payment) {
        return res.status(404).json({
          message: "Pending payment not found or already processed"
        });
      }

      const booking = await db.collection("bookings").findOne({
        _id: payment.bookingId
      });

      if (!booking) {
        return res.status(404).json({
          message: "Related booking not found"
        });
      }

      const paymentUpdate = await db.collection("payments").updateOne(
        {
          _id: payment._id,
          status: "Submitted"
        },
        {
          $set: {
            status: "Rejected",
            verifiedAt: new Date(),
            verifiedBy: req.user.uid
          }
        }
      );

      if (paymentUpdate.modifiedCount === 0) {
        return res.status(409).json({
          message: "This payment has already been processed"
        });
      }

      const paidAmount = Number(
        booking.paymentSummary?.paidAmount || 0
      );

      const paymentStatus = paidAmount > 0
        ? "Partially Paid"
        : "Unpaid";

      await db.collection("bookings").updateOne(
        {
          _id: booking._id
        },
        {
          $set: {
            "paymentSummary.status": paymentStatus,
            updatedAt: new Date()
          }
        }
      );

      res.json({
        message: "Payment rejected successfully"
      });

    } catch (error) {
      console.error("Reject Payment Error:", error);

      res.status(500).json({
        message: "Failed to reject payment"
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
