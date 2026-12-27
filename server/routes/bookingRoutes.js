
import express from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";

const router = express.Router();

// Create a new package booking
router.post("/", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();

    const {
      packageId,
      customer,
      travelDate,
      travelers,
      hotelId,
      paymentPlan
    } = req.body;

    // Validate customer information
    if (!customer?.name || !customer?.phone) {
      return res.status(400).json({
        message: "Customer name and phone are required"
      });
    }

    if (!packageId || !travelDate || !travelers) {
      return res.status(400).json({
        message: "Package, travel date and travelers are required"
      });
    }

    // Validate payment plan
    if (!["full", "advance"].includes(paymentPlan)) {
      return res.status(400).json({
        message: "Please select a valid payment plan"
      });
    }

    const numericPackageId = Number(packageId);
    const numericTravelers = Number(travelers);

    if (
      !Number.isInteger(numericPackageId) ||
      numericPackageId <= 0 ||
      !Number.isInteger(numericTravelers) ||
      numericTravelers <= 0
    ) {
      return res.status(400).json({
        message: "Invalid package or traveler information"
      });
    }

    // Validate travel date
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(travelDate) ||
      !Number.isFinite(Date.parse(`${travelDate}T00:00:00Z`)) ||
      new Date(`${travelDate}T00:00:00Z`)
        .toISOString()
        .slice(0, 10) !== travelDate
    ) {
      return res.status(400).json({
        message: "Invalid travel date"
      });
    }

    if (travelDate < new Date().toISOString().slice(0, 10)) {
      return res.status(400).json({
        message: "Travel date cannot be in the past"
      });
    }

    // Find active package
    const selectedPackage = await db.collection("packages").findOne({
      id: numericPackageId,
      status: "Active"
    });

    if (!selectedPackage) {
      return res.status(404).json({
        message: "Package not found or unavailable"
      });
    }

    if (numericTravelers > selectedPackage.maxTravelers) {
      return res.status(400).json({
        message: `Maximum ${selectedPackage.maxTravelers} travelers allowed`
      });
    }

    // Validate optional hotel
    let selectedHotel = null;

    if (hotelId !== undefined && hotelId !== null && hotelId !== "") {
      const numericHotelId = Number(hotelId);

      if (!Number.isInteger(numericHotelId) || numericHotelId <= 0) {
        return res.status(400).json({
          message: "Invalid hotel ID"
        });
      }

      selectedHotel = await db.collection("hotels").findOne({
        id: numericHotelId,
        destinationId: selectedPackage.destinationId,
        status: "Active"
      });

      if (!selectedHotel) {
        return res.status(400).json({
          message: "Selected hotel is unavailable for this destination"
        });
      }
    }

    // Calculate price using database package price
    const packagePrice = Number(selectedPackage.price);
    const totalAmount = packagePrice * numericTravelers;

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({
        message: "Invalid package price"
      });
    }

    // Calculate initial payment
    const requiredInitialAmount =
      paymentPlan === "full"
        ? totalAmount
        : Math.ceil(totalAmount * 0.20);

    // Create booking
    const booking = {
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,

      destinationId: selectedPackage.destinationId,
      destinationName: selectedPackage.destinationName,

      hotelId: selectedHotel ? selectedHotel.id : null,
      hotelName: selectedHotel ? selectedHotel.name : "",
      hotelPricePerNight: selectedHotel
        ? selectedHotel.pricePerNight
        : null,

      customer: {
        uid: req.user.uid,
        name: customer.name.trim(),
        email: req.user.email || "",
        phone: customer.phone.trim()
      },

      travelDate,
      travelers: numericTravelers,

      packagePrice,
      totalAmount,

      paymentPlan,

      paymentSummary: {
        totalAmount,
        requiredInitialAmount,
        paidAmount: 0,
        dueAmount: totalAmount,
        status: "Unpaid"
      },

      status: "Pending",
      createdAt: new Date()
    };

    const result = await db.collection("bookings").insertOne(booking);

    res.status(201).json({
      message: "Booking submitted successfully",
      bookingId: result.insertedId,
      booking
    });

  } catch (error) {
    console.error("Booking Error:", error);

    res.status(500).json({
      message: "Failed to create booking"
    });
  }
});


// Get bookings of logged-in customer
router.get("/my", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();

    const bookings = await db.collection("bookings")
      .find({
        "customer.uid": req.user.uid
      })
      .sort({ createdAt: -1 })
      .toArray();

    res.json(bookings);

  } catch (error) {
    console.error("My Bookings Error:", error);

    res.status(500).json({
      message: "Failed to load bookings"
    });
  }
});


// Get payment instructions for a specific booking
router.get("/:bookingId/payment-details", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();
    const { bookingId } = req.params;

    if (!ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        message: "Invalid booking ID"
      });
    }

    // Find booking belonging to logged-in customer
    const booking = await db.collection("bookings").findOne({
      _id: new ObjectId(bookingId),
      "customer.uid": req.user.uid
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    res.json({
      bookingId: booking._id,
      packageName: booking.packageName,
      destinationName: booking.destinationName,
      travelDate: booking.travelDate,
      travelers: booking.travelers,

      paymentPlan: booking.paymentPlan,
      totalAmount: booking.paymentSummary.totalAmount,
      requiredInitialAmount: booking.paymentSummary.requiredInitialAmount,
      paidAmount: booking.paymentSummary.paidAmount,
      dueAmount: booking.paymentSummary.dueAmount,
      paymentStatus: booking.paymentSummary.status,

      bookingStatus: booking.status,

      bkashNumber: process.env.BKASH_NUMBER || ""
    });

  } catch (error) {
    console.error("Payment Details Error:", error);

    res.status(500).json({
      message: "Failed to load payment details"
    });
  }
});

export default router;
