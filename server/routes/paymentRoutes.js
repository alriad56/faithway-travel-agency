
import express from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";

const router = express.Router();

// Customer submits payment information
router.post("/submit", verifyFirebaseToken, async (req, res) => {
  try {
    const { bookingId, trxId, senderLastTwoDigits } = req.body;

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

    if (typeof trxId !== "string" || !trxId.trim()) {
      return res.status(400).json({
        message: "Transaction ID is required."
      });
    }

    const cleanTrxId = trxId.trim();
    const db = getDB();

    // Find customer's booking
    const booking = await db.collection("bookings").findOne({
      _id: new ObjectId(bookingId),
      "customer.uid": req.user.uid
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found."
      });
    }

    if (booking.status === "Rejected") {
      return res.status(400).json({
        message: "Payment is not allowed for a rejected booking."
      });
    }

    const paymentSummary = booking.paymentSummary;

    if (!paymentSummary) {
      return res.status(400).json({
        message: "Payment information not found."
      });
    }

    const totalAmount = Number(paymentSummary.totalAmount);
    const paidAmount = Number(paymentSummary.paidAmount || 0);
    const dueAmount = totalAmount - paidAmount;

    if (
      !Number.isFinite(totalAmount) ||
      totalAmount <= 0 ||
      !Number.isFinite(paidAmount) ||
      paidAmount < 0 ||
      dueAmount <= 0
    ) {
      return res.status(400).json({
        message: "No valid payment due found."
      });
    }

    // Check pending payment
    const pendingPayment = await db.collection("payments").findOne({
      bookingId: booking._id,
      status: "Submitted"
    });

    if (pendingPayment) {
      return res.status(400).json({
        message: "A payment is already waiting for verification."
      });
    }

    // Determine payment amount
    let amount;
    let paymentType;

    if (paidAmount === 0) {
      // First payment: Full or Advance
      paymentType = booking.paymentPlan;

      if (paymentType === "full") {
        amount = totalAmount;
      } else if (paymentType === "advance") {
        amount = Number(paymentSummary.requiredInitialAmount);
      } else {
        return res.status(400).json({
          message: "Invalid payment plan."
        });
      }
    } else {
      // Remaining payment
      paymentType = "remaining";
      amount = dueAmount;
    }

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > dueAmount
    ) {
      return res.status(400).json({
        message: "Invalid payment amount."
      });
    }

    // Check duplicate transaction ID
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
      paymentType,
      trxId: cleanTrxId,
      senderLastTwoDigits,
      status: "Submitted",
      createdAt: new Date()
    };

    const result = await db.collection("payments").insertOne(paymentData);

    await db.collection("bookings").updateOne(
      {
        _id: booking._id
      },
      {
        $set: {
          "paymentSummary.status": "Submitted",
          updatedAt: new Date()
        }
      }
    );

    res.status(201).json({
      message: "Payment submitted successfully. Waiting for admin verification.",
      paymentId: result.insertedId,
      amount,
      paymentType
    });

  } catch (error) {
    console.error("Payment submission error:", error);

    res.status(500).json({
      message: "Failed to submit payment."
    });
  }
});

export default router;
