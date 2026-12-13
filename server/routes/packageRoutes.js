
import express from "express";
import { getDB } from "../config/db.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import { verifyRole } from "../middleware/verifyRole.js";

const router = express.Router();

// Validate selected hotel
const getSelectedHotel = async (db, hotelId, destinationId) => {
  // Hotel selection is optional
  if (hotelId === undefined || hotelId === null || hotelId === "") {
    return {
      hotelId: null,
      hotelName: ""
    };
  }

  const numericHotelId = Number(hotelId);

  if (!Number.isInteger(numericHotelId) || numericHotelId <= 0) {
    throw new Error("Invalid hotel ID");
  }

  const hotel = await db.collection("hotels").findOne({
    id: numericHotelId,
    destinationId,
    status: "Active"
  });

  if (!hotel) {
    throw new Error("Selected hotel is not available for this destination");
  }

  return {
    hotelId: hotel.id,
    hotelName: hotel.name
  };
};


// Get all active packages (Customer)
router.get("/", async (req, res) => {
  try {
    const packages = await getDB()
      .collection("packages")
      .aggregate([
        {
          $match: {
            status: "Active"
          }
        },
        {
          $lookup: {
            from: "destinations",
            localField: "destinationId",
            foreignField: "id",
            as: "destination"
          }
        },
        {
          $unwind: "$destination"
        },
        {
          $match: {
            $or: [
              { "destination.status": "Active" },
              { "destination.status": { $exists: false } }
            ]
          }
        },
        {
          $project: {
            destination: 0
          }
        }
      ])
      .toArray();

    res.json(packages);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch packages"
    });
  }
});


// Get all packages (Admin only)
router.get(
  "/admin/all",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const packages = await getDB()
        .collection("packages")
        .find({})
        .sort({ id: -1 })
        .toArray();

      res.json(packages);

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to fetch admin packages"
      });
    }
  }
);


// Get single active package (Customer)
router.get("/:id", async (req, res) => {
  try {
    const db = getDB();
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid package ID"
      });
    }

    const pkg = await db.collection("packages").findOne({
      id,
      status: "Active"
    });

    if (!pkg) {
      return res.status(404).json({
        message: "Package not found"
      });
    }

    const destination = await db.collection("destinations").findOne({
      id: pkg.destinationId
    });

    if (
      !destination ||
      destination.status === "Inactive"
    ) {
      return res.status(404).json({
        message: "Package not found"
      });
    }

    res.json(pkg);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch package"
    });
  }
});


// Add new package (Admin only)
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
        hotelId,
        price,
        duration,
        image,
        gallery,
        description,
        itinerary,
        facilities,
        maxTravelers
      } = req.body;

      if (
        !name?.trim() ||
        !destinationId ||
        price === undefined ||
        !duration?.trim() ||
        !description?.trim()
      ) {
        return res.status(400).json({
          message: "Please provide all required fields"
        });
      }

      const numericDestinationId = Number(destinationId);
      const numericPrice = Number(price);

      if (
        !Number.isInteger(numericDestinationId) ||
        numericDestinationId <= 0 ||
        !Number.isFinite(numericPrice) ||
        numericPrice <= 0
      ) {
        return res.status(400).json({
          message: "Invalid destination ID or price"
        });
      }

      // Check destination
      const destination = await db.collection("destinations").findOne({
        id: numericDestinationId
      });

      if (!destination || destination.status === "Inactive") {
        return res.status(404).json({
          message: "Active destination not found"
        });
      }

      // Check selected hotel
      let selectedHotel;

      try {
        selectedHotel = await getSelectedHotel(
          db,
          hotelId,
          numericDestinationId
        );
      } catch (error) {
        return res.status(400).json({
          message: error.message
        });
      }

      // Generate package ID
      const lastPackage = await db.collection("packages").findOne(
        {},
        { sort: { id: -1 } }
      );

      const newId = lastPackage ? lastPackage.id + 1 : 1;

      const newPackage = {
        id: newId,
        name: name.trim(),

        destinationId: numericDestinationId,
        destinationName: destination.name,
        category: destination.category,

        hotelId: selectedHotel.hotelId,
        hotelName: selectedHotel.hotelName,

        price: numericPrice,
        duration: duration.trim(),
        image: image || "",
        gallery: Array.isArray(gallery) ? gallery : [],
        description: description.trim(),
        itinerary: Array.isArray(itinerary) ? itinerary : [],
        facilities: Array.isArray(facilities) ? facilities : [],
        maxTravelers: Number(maxTravelers) || 20,

        status: "Active",
        createdAt: new Date()
      };

      await db.collection("packages").insertOne(newPackage);

      res.status(201).json({
        message: "Package added successfully",
        package: newPackage
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to add package"
      });
    }
  }
);


// Update package (Admin only)
router.put(
  "/:id",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid package ID"
        });
      }

      const {
        name,
        destinationId,
        hotelId,
        price,
        duration,
        description,
        maxTravelers,
        facilities,
        itinerary,
        image
      } = req.body;

      if (
        !name?.trim() ||
        !destinationId ||
        price === undefined ||
        !duration?.trim() ||
        !description?.trim()
      ) {
        return res.status(400).json({
          message: "Please provide all required fields"
        });
      }

      const numericDestinationId = Number(destinationId);
      const numericPrice = Number(price);

      if (
        !Number.isInteger(numericDestinationId) ||
        numericDestinationId <= 0 ||
        !Number.isFinite(numericPrice) ||
        numericPrice <= 0
      ) {
        return res.status(400).json({
          message: "Invalid destination ID or price"
        });
      }

      const destination = await db.collection("destinations").findOne({
        id: numericDestinationId
      });

      if (!destination || destination.status === "Inactive") {
        return res.status(404).json({
          message: "Active destination not found"
        });
      }

      // Check selected hotel
      let selectedHotel;

      try {
        selectedHotel = await getSelectedHotel(
          db,
          hotelId,
          numericDestinationId
        );
      } catch (error) {
        return res.status(400).json({
          message: error.message
        });
      }

      const updateData = {
        name: name.trim(),

        destinationId: numericDestinationId,
        destinationName: destination.name,
        category: destination.category,

        hotelId: selectedHotel.hotelId,
        hotelName: selectedHotel.hotelName,

        price: numericPrice,
        duration: duration.trim(),
        description: description.trim(),
        maxTravelers: Number(maxTravelers) || 20,
        facilities: Array.isArray(facilities) ? facilities : [],
        itinerary: Array.isArray(itinerary) ? itinerary : [],
        updatedAt: new Date()
      };

      if (typeof image === "string" && image.trim()) {
        updateData.image = image.trim();
      }

      const result = await db.collection("packages").updateOne(
        { id },
        {
          $set: updateData
        }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          message: "Package not found"
        });
      }

      res.json({
        message: "Package updated successfully"
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to update package"
      });
    }
  }
);


// Soft delete package (Admin only)
router.delete(
  "/:id",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid package ID"
        });
      }

      const result = await db.collection("packages").updateOne(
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
          message: "Package not found"
        });
      }

      res.json({
        message: "Package deactivated successfully"
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to deactivate package"
      });
    }
  }
);


// Activate package (Admin only)
router.patch(
  "/:id/activate",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid package ID"
        });
      }

      const result = await db.collection("packages").updateOne(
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
          message: "Package not found"
        });
      }

      res.json({
        message: "Package activated successfully"
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to activate package"
      });
    }
  }
);

export default router;
