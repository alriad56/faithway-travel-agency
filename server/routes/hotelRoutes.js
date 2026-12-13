
import express from "express";
import { getDB } from "../config/db.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import { verifyRole } from "../middleware/verifyRole.js";

const router = express.Router();

const hotelCollection = () =>
  getDB().collection("hotels");

// Check whether destination exists and is active
const checkDestination = async (destinationId) => {
  return await getDB().collection("destinations").findOne({
    id: destinationId,
    $or: [
      { status: "Active" },
      { status: { $exists: false } }
    ]
  });
};

// Get all active hotels (Customer)
// Optional: /api/hotels?destinationId=1
router.get("/", async (req, res) => {
  try {
    const filter = {
      $or: [
        { status: "Active" },
        { status: { $exists: false } }
      ]
    };

    if (req.query.destinationId !== undefined) {
      const destinationId = Number(req.query.destinationId);

      if (!Number.isInteger(destinationId) || destinationId <= 0) {
        return res.status(400).json({
          message: "Invalid destination ID"
        });
      }

      filter.destinationId = destinationId;
    }

    const hotels = await hotelCollection()
      .find(filter)
      .sort({ id: -1 })
      .toArray();

    res.json(hotels);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch hotels"
    });
  }
});

// Get all hotels (Admin only)
router.get(
  "/admin/all",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const hotels = await hotelCollection()
        .find({})
        .sort({ id: -1 })
        .toArray();

      res.json(hotels);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        message: "Failed to fetch admin hotels"
      });
    }
  }
);

// Get single active hotel (Customer)
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid hotel ID"
      });
    }

    const hotel = await hotelCollection().findOne({
      id,
      $or: [
        { status: "Active" },
        { status: { $exists: false } }
      ]
    });

    if (!hotel) {
      return res.status(404).json({
        message: "Hotel not found"
      });
    }

    res.json(hotel);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch hotel"
    });
  }
});

// Add new hotel (Admin only)
router.post(
  "/",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();

      const {
        name,
        destinationId,
        location,
        description,
        image,
        pricePerNight,
        facilities
      } = req.body;

      const parsedDestinationId = Number(destinationId);
      const parsedPrice = Number(pricePerNight);

      if (
        !name?.trim() ||
        !Number.isInteger(parsedDestinationId) ||
        parsedDestinationId <= 0 ||
        !location?.trim() ||
        !description?.trim() ||
        !image?.trim() ||
        !Number.isFinite(parsedPrice) ||
        parsedPrice <= 0
      ) {
        return res.status(400).json({
          message: "Please provide all required fields"
        });
      }

      // Check destination
      const destination = await checkDestination(parsedDestinationId);

      if (!destination) {
        return res.status(400).json({
          message: "Selected destination does not exist or is inactive"
        });
      }

      // Find the highest existing hotel ID
      const lastHotel = await hotelCollection()
        .findOne({}, { sort: { id: -1 } });

      const lastId = lastHotel?.id || 0;

      // Maintain an atomic ID counter
      const counters = db.collection("counters");

      await counters.updateOne(
        { _id: "hotels" },
        { $max: { seq: lastId } },
        { upsert: true }
      );

      const counterResult = await counters.findOneAndUpdate(
        { _id: "hotels" },
        { $inc: { seq: 1 } },
        { returnDocument: "after" }
      );

      const counter = counterResult?.value ?? counterResult;
      const newId = counter.seq;

      const newHotel = {
        id: newId,
        name: name.trim(),
        destinationId: parsedDestinationId,
        destinationName: destination.name,
        location: location.trim(),
        description: description.trim(),
        image: image.trim(),
        pricePerNight: parsedPrice,
        facilities: Array.isArray(facilities) ? facilities : [],
        status: "Active",
        createdAt: new Date()
      };

      await hotelCollection().insertOne(newHotel);

      res.status(201).json({
        message: "Hotel added successfully",
        hotel: newHotel
      });

    } catch (error) {
      console.error("Add Hotel Error:", error);

      res.status(500).json({
        message: "Failed to add hotel"
      });
    }
  }
);

// Update hotel (Admin only)
router.put(
  "/:id",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid hotel ID"
        });
      }

      const {
        name,
        destinationId,
        location,
        description,
        image,
        pricePerNight,
        facilities
      } = req.body;

      const parsedDestinationId = Number(destinationId);
      const parsedPrice = Number(pricePerNight);

      if (
        !name?.trim() ||
        !Number.isInteger(parsedDestinationId) ||
        parsedDestinationId <= 0 ||
        !location?.trim() ||
        !description?.trim() ||
        !Number.isFinite(parsedPrice) ||
        parsedPrice <= 0
      ) {
        return res.status(400).json({
          message: "Please provide all required fields"
        });
      }

      // Check destination
      const destination = await checkDestination(parsedDestinationId);

      if (!destination) {
        return res.status(400).json({
          message: "Selected destination does not exist or is inactive"
        });
      }

      const updateData = {
        name: name.trim(),
        destinationId: parsedDestinationId,
        destinationName: destination.name,
        location: location.trim(),
        description: description.trim(),
        pricePerNight: parsedPrice,
        facilities: Array.isArray(facilities) ? facilities : [],
        updatedAt: new Date()
      };

      // Update image only when a new URL is provided
      if (typeof image === "string" && image.trim()) {
        updateData.image = image.trim();
      }

      const result = await hotelCollection().updateOne(
        { id },
        { $set: updateData }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          message: "Hotel not found"
        });
      }

      res.json({
        message: "Hotel updated successfully"
      });

    } catch (error) {
      console.error("Update Hotel Error:", error);

      res.status(500).json({
        message: "Failed to update hotel"
      });
    }
  }
);

// Deactivate hotel (Soft Delete)
router.delete(
  "/:id",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid hotel ID"
        });
      }

      const result = await hotelCollection().updateOne(
        { id },
        {
          $set: {
            status: "Inactive",
            updatedAt: new Date()
          }
        }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          message: "Hotel not found"
        });
      }

      res.json({
        message: "Hotel deactivated successfully"
      });

    } catch (error) {
      console.error("Deactivate Hotel Error:", error);

      res.status(500).json({
        message: "Failed to deactivate hotel"
      });
    }
  }
);

// Activate hotel (Admin only)
router.patch(
  "/:id/activate",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid hotel ID"
        });
      }

      const result = await hotelCollection().updateOne(
        { id },
        {
          $set: {
            status: "Active",
            updatedAt: new Date()
          }
        }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          message: "Hotel not found"
        });
      }

      res.json({
        message: "Hotel activated successfully"
      });

    } catch (error) {
      console.error("Activate Hotel Error:", error);

      res.status(500).json({
        message: "Failed to activate hotel"
      });
    }
  }
);

export default router;
