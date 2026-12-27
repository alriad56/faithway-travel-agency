
import express from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";

const router = express.Router();

// Customer submits payment information
router.post("/submit", verifyFirebaseToken, async (req, res) => {
  try {
    const { bookingId, trxId, senderLastTwoDigits } = req.body;

    // Validate required fields
    if (!bookingId || !trxId || !senderLastTwoDigits) {
      return res.status(400).json({
        message: "All payment fields are required."
      });
    }

    if (!ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        message: "Invalid booking ID."
      });
    }

    if (!/^\d{2}$/.test(senderLastTwoDigits)) {
      return res.status(400).json({
        message: "Sender number must contain exactly 2 digits."
      });
    }

    const cleanTrxId = trxId.trim();

    if (!cleanTrxId) {
      return res.status(400).json({
        message: "Transaction ID is required."
      });
    }

    const db = getDB();

    // Find booking belonging to this customer
    const booking = await db.collection("bookings").findOne({
      _id: new ObjectId(bookingId),
      "customer.uid": req.user.uid
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found."
      });
    }

    const paymentSummary = booking.paymentSummary;

    if (!paymentSummary) {
      return res.status(400).json({
        message: "Payment information not found for this booking."
      });
    }

    if (paymentSummary.status === "Paid") {
      return res.status(400).json({
        message: "This booking is already fully paid."
      });
    }

    if (paymentSummary.status === "Submitted") {
      return res.status(400).json({
        message: "A payment submission is already awaiting verification."
      });
    }

    const amount = Number(
      paymentSummary.requiredInitialAmount
    );

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        message: "Invalid payment amount."
      });
    }

    // Prevent duplicate transaction IDs
    const existingPayment = await db.collection("payments").findOne({
      trxId: cleanTrxId
    });

    if (existingPayment) {
      return res.status(400).json({
        message: "This Transaction ID has already been submitted."
      });
    }

    const paymentData = {
      bookingId: booking._id,
      customerUid: req.user.uid,
      amount,
      paymentType: booking.paymentPlan,
      trxId: cleanTrxId,
      senderLastTwoDigits,
      status: "Submitted",
      createdAt: new Date()
    };

    const result = await db.collection("payments").insertOne(paymentData);

    await db.collection("bookings").updateOne(
      { _id: booking._id },
      {
        $set: {
          "paymentSummary.status": "Submitted",
          updatedAt: new Date()
        }
      }
    );

    res.status(201).json({
      message: "Payment submitted successfully. Waiting for admin verification.",
      paymentId: result.insertedId
    });

  } catch (error) {
    console.error("Payment submission error:", error);

    res.status(500).json({
      message: "Failed to submit payment."
    });
  }
});

export default router;
