
import express from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";

const router = express.Router();


// Validate travel date
function isValidTravelDate(travelDate) {
  if (
    typeof travelDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(travelDate)
  ) {
    return false;
  }

  const date = new Date(`${travelDate}T00:00:00Z`);

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== travelDate
  ) {
    return false;
  }

  return travelDate >= new Date().toISOString().slice(0, 10);
}


// Build and validate final booking data
async function buildBookingData(db, data, uid, email) {
  const {
    packageId,
    customer,
    travelDate,
    travelers,
    hotelId,
    paymentPlan
  } = data;

  if (!customer?.name?.trim() || !customer?.phone?.trim()) {
    throw new Error("Customer name and phone are required");
  }

  if (!packageId || !travelDate || !travelers) {
    throw new Error("Package, travel date and travelers are required");
  }

  if (!["full", "advance"].includes(paymentPlan)) {
    throw new Error("Please select a valid payment plan");
  }

  const numericPackageId = Number(packageId);
  const numericTravelers = Number(travelers);

  if (
    !Number.isInteger(numericPackageId) ||
    numericPackageId <= 0 ||
    !Number.isInteger(numericTravelers) ||
    numericTravelers <= 0
  ) {
    throw new Error("Invalid package or traveler information");
  }

  if (!isValidTravelDate(travelDate)) {
    throw new Error("Invalid travel date or travel date is in the past");
  }

  const selectedPackage = await db.collection("packages").findOne({
    id: numericPackageId,
    status: "Active"
  });

  if (!selectedPackage) {
    throw new Error("Package not found or unavailable");
  }

  if (numericTravelers > selectedPackage.maxTravelers) {
    throw new Error(
      `Maximum ${selectedPackage.maxTravelers} travelers allowed`
    );
  }

  // Validate optional hotel
  let selectedHotel = null;

  if (hotelId !== undefined && hotelId !== null && hotelId !== "") {
    const numericHotelId = Number(hotelId);

    if (!Number.isInteger(numericHotelId) || numericHotelId <= 0) {
      throw new Error("Invalid hotel ID");
    }

    selectedHotel = await db.collection("hotels").findOne({
      id: numericHotelId,
      destinationId: selectedPackage.destinationId,
      status: "Active"
    });

    if (!selectedHotel) {
      throw new Error(
        "Selected hotel is unavailable for this destination"
      );
    }
  }

  // Calculate price using database package price
  const packagePrice = Number(selectedPackage.price);
  const totalAmount = packagePrice * numericTravelers;

  if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
    throw new Error("Invalid package price");
  }

  const requiredInitialAmount =
    paymentPlan === "full"
      ? totalAmount
      : Math.ceil(totalAmount * 0.20);

  return {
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
      uid,
      name: customer.name.trim(),
      email: email || "",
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
    }
  };
}


// ==========================================
// CREATE A NEW DRAFT
// ==========================================
router.post("/drafts", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();
    const { packageId } = req.body;

    const numericPackageId = Number(packageId);

    if (
      !Number.isInteger(numericPackageId) ||
      numericPackageId <= 0
    ) {
      return res.status(400).json({
        message: "Valid package ID is required"
      });
    }

    const selectedPackage = await db.collection("packages").findOne({
      id: numericPackageId,
      status: "Active"
    });

    if (!selectedPackage) {
      return res.status(404).json({
        message: "Package not found or unavailable"
      });
    }

    const draft = {
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,

      destinationId: selectedPackage.destinationId,
      destinationName: selectedPackage.destinationName,

      customer: {
        uid: req.user.uid,
        name: req.user.name || "",
        email: req.user.email || "",
        phone: ""
      },

      travelDate: "",
      travelers: "1",
      hotelId: null,
      hotelName: "",
      hotelPricePerNight: null,

      paymentPlan: "advance",

      status: "Draft",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection("bookings").insertOne(draft);

    res.status(201).json({
      message: "Draft created successfully",
      draftId: result.insertedId,
      draft: {
        ...draft,
        _id: result.insertedId
      }
    });

  } catch (error) {
    console.error("Create Draft Error:", error);

    res.status(500).json({
      message: "Failed to create draft"
    });
  }
});


// ==========================================
// GET ALL DRAFTS OF LOGGED-IN CUSTOMER
// ==========================================
router.get("/drafts", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();

    const drafts = await db.collection("bookings")
      .find({
        "customer.uid": req.user.uid,
        status: "Draft"
      })
      .sort({ updatedAt: -1 })
      .toArray();

    res.json(drafts);

  } catch (error) {
    console.error("Get Drafts Error:", error);

    res.status(500).json({
      message: "Failed to load drafts"
    });
  }
});


// ==========================================
// GET ONE DRAFT
// ==========================================
router.get("/drafts/:id", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid draft ID"
      });
    }

    const draft = await db.collection("bookings").findOne({
      _id: new ObjectId(id),
      "customer.uid": req.user.uid,
      status: "Draft"
    });

    if (!draft) {
      return res.status(404).json({
        message: "Draft not found"
      });
    }

    res.json(draft);

  } catch (error) {
    console.error("Get Draft Error:", error);

    res.status(500).json({
      message: "Failed to load draft"
    });
  }
});


// ==========================================
// UPDATE DRAFT
// ==========================================
router.patch("/drafts/:id", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid draft ID"
      });
    }

    const existingDraft = await db.collection("bookings").findOne({
      _id: new ObjectId(id),
      "customer.uid": req.user.uid,
      status: "Draft"
    });

    if (!existingDraft) {
      return res.status(404).json({
        message: "Draft not found"
      });
    }

    const updates = {};
    const data = req.body;

    // Only allow these fields to be updated
    if (data.customer?.name !== undefined) {
      if (typeof data.customer.name !== "string") {
        return res.status(400).json({
          message: "Invalid customer name"
        });
      }

      updates["customer.name"] = data.customer.name.trim();
    }

    if (data.customer?.phone !== undefined) {
      if (typeof data.customer.phone !== "string") {
        return res.status(400).json({
          message: "Invalid phone number"
        });
      }

      updates["customer.phone"] = data.customer.phone.trim();
    }

    if (data.travelDate !== undefined) {
      updates.travelDate = data.travelDate;
    }

    if (data.travelers !== undefined) {
      const travelers = Number(data.travelers);

      if (
        !Number.isInteger(travelers) ||
        travelers <= 0
      ) {
        return res.status(400).json({
          message: "Invalid number of travelers"
        });
      }

      updates.travelers = travelers;
    }

    if (data.hotelId !== undefined) {
      if (data.hotelId === null || data.hotelId === "") {
        updates.hotelId = null;
        updates.hotelName = "";
        updates.hotelPricePerNight = null;
      } else {
        const numericHotelId = Number(data.hotelId);

        if (
          !Number.isInteger(numericHotelId) ||
          numericHotelId <= 0
        ) {
          return res.status(400).json({
            message: "Invalid hotel ID"
          });
        }

        const hotel = await db.collection("hotels").findOne({
          id: numericHotelId,
          destinationId: existingDraft.destinationId,
          status: "Active"
        });

        if (!hotel) {
          return res.status(400).json({
            message: "Selected hotel is unavailable"
          });
        }

        updates.hotelId = hotel.id;
        updates.hotelName = hotel.name;
        updates.hotelPricePerNight = hotel.pricePerNight;
      }
    }

    if (data.paymentPlan !== undefined) {
      if (!["full", "advance"].includes(data.paymentPlan)) {
        return res.status(400).json({
          message: "Invalid payment plan"
        });
      }

      updates.paymentPlan = data.paymentPlan;
    }

    updates.updatedAt = new Date();

    await db.collection("bookings").updateOne(
      {
        _id: new ObjectId(id),
        "customer.uid": req.user.uid,
        status: "Draft"
      },
      {
        $set: updates
      }
    );

    const updatedDraft = await db.collection("bookings").findOne({
      _id: new ObjectId(id),
      "customer.uid": req.user.uid,
      status: "Draft"
    });

    res.json({
      message: "Draft saved successfully",
      draft: updatedDraft
    });

  } catch (error) {
    console.error("Update Draft Error:", error);

    res.status(500).json({
      message: "Failed to update draft"
    });
  }
});


// ==========================================
// FINAL SUBMIT BOOKING
// ==========================================
router.post("/", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();

    const { draftId } = req.body;

    let bookingInput = req.body;
    let existingDraft = null;

    // If draftId exists, convert that draft into a booking
    if (draftId) {
      if (!ObjectId.isValid(draftId)) {
        return res.status(400).json({
          message: "Invalid draft ID"
        });
      }

      existingDraft = await db.collection("bookings").findOne({
        _id: new ObjectId(draftId),
        "customer.uid": req.user.uid,
        status: "Draft"
      });

      if (!existingDraft) {
        return res.status(404).json({
          message: "Draft not found or already submitted"
        });
      }

      // Merge saved draft information with latest form data
      bookingInput = {
        ...existingDraft,
        ...req.body,
        customer: {
          ...existingDraft.customer,
          ...req.body.customer
        }
      };
    }

    const bookingData = await buildBookingData(
      db,
      bookingInput,
      req.user.uid,
      req.user.email
    );

    if (existingDraft) {
      // Convert existing draft into Pending booking
      const result = await db.collection("bookings").updateOne(
        {
          _id: existingDraft._id,
          "customer.uid": req.user.uid,
          status: "Draft"
        },
        {
          $set: {
            ...bookingData,
            status: "Pending",
            updatedAt: new Date(),
            submittedAt: new Date()
          },
          $unset: {
            draftOnly: ""
          }
        }
      );

      if (result.modifiedCount === 0) {
        return res.status(409).json({
          message: "Draft was already submitted"
        });
      }

      const booking = await db.collection("bookings").findOne({
        _id: existingDraft._id
      });

      return res.status(200).json({
        message: "Booking submitted successfully",
        bookingId: existingDraft._id,
        booking
      });
    }

    // Backward compatibility:
    // Old frontend can still create a booking without draftId.
    const booking = {
      ...bookingData,
      status: "Pending",
      createdAt: new Date()
    };

    const result = await db.collection("bookings").insertOne(booking);

    res.status(201).json({
      message: "Booking submitted successfully",
      bookingId: result.insertedId,
      booking: {
        ...booking,
        _id: result.insertedId
      }
    });

  } catch (error) {
    console.error("Booking Error:", error);

    const validationErrors = [
      "Customer name and phone are required",
      "Package, travel date and travelers are required",
      "Please select a valid payment plan",
      "Invalid package or traveler information",
      "Invalid travel date or travel date is in the past",
      "Package not found or unavailable",
      "Invalid hotel ID",
      "Selected hotel is unavailable for this destination",
      "Invalid package price"
    ];

    if (
      validationErrors.includes(error.message) ||
      error.message.startsWith("Maximum ")
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    res.status(500).json({
      message: "Failed to create booking"
    });
  }
});


// ==========================================
// GET BOOKINGS OF LOGGED-IN CUSTOMER
// ==========================================
router.get("/my", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();

    const bookings = await db.collection("bookings")
      .find({
        "customer.uid": req.user.uid,
        status: { $ne: "Draft" }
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


// ==========================================
// GET PAYMENT INSTRUCTIONS
// ==========================================
router.get(
  "/:bookingId/payment-details",
  verifyFirebaseToken,
  async (req, res) => {
    try {
      const db = getDB();
      const { bookingId } = req.params;

      if (!ObjectId.isValid(bookingId)) {
        return res.status(400).json({
          message: "Invalid booking ID"
        });
      }

      const booking = await db.collection("bookings").findOne({
        _id: new ObjectId(bookingId),
        "customer.uid": req.user.uid,
        status: { $ne: "Draft" }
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
        totalAmount: booking.paymentSummary?.totalAmount || 0,
        requiredInitialAmount:
          booking.paymentSummary?.requiredInitialAmount || 0,
        paidAmount: booking.paymentSummary?.paidAmount || 0,
        dueAmount: booking.paymentSummary?.dueAmount || 0,
        paymentStatus: booking.paymentSummary?.status || "Unpaid",

        bookingStatus: booking.status,

        bkashNumber: process.env.BKASH_NUMBER || ""
      });

    } catch (error) {
      console.error("Payment Details Error:", error);

      res.status(500).json({
        message: "Failed to load payment details"
      });
    }
  }
);

export default router;
