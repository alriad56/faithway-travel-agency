
import express from "express";
import { getDB } from "../config/db.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import { verifyRole } from "../middleware/verifyRole.js";

const router = express.Router();

const destinationCollection = () =>
  getDB().collection("destinations");

// Get all active destinations (Customer)
router.get("/", async (req, res) => {
  try {
    const destinations = await destinationCollection()
      .find({
        $or: [
          { status: "Active" },
          { status: { $exists: false } }
        ]
      })
      .toArray();

    res.json(destinations);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch destinations"
    });
  }
});

// Get all destinations (Admin only)
router.get(
  "/admin/all",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const destinations = await destinationCollection()
        .find({})
        .sort({ id: -1 })
        .toArray();

      res.json(destinations);

    } catch (error) {
      console.error(error);
      res.status(500).json({
        message: "Failed to fetch admin destinations"
      });
    }
  }
);

// Get single active destination (Customer)
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid destination ID"
      });
    }

    const destination = await destinationCollection().findOne({
      id,
      $or: [
        { status: "Active" },
        { status: { $exists: false } }
      ]
    });

    if (!destination) {
      return res.status(404).json({
        message: "Destination not found"
      });
    }

    res.json(destination);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch destination"
    });
  }
});

// Add new destination (Admin only)
router.post(
  "/",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const db = getDB();

      const {
        name,
        country,
        category,
        shortDesc,
        description,
        image
      } = req.body;

      if (
        !name?.trim() ||
        !country?.trim() ||
        !category?.trim() ||
        !shortDesc?.trim() ||
        !description?.trim() ||
        !image?.trim()
      ) {
        return res.status(400).json({
          message: "Please provide all required fields"
        });
      }

      // Find the highest existing destination ID
      const lastDestination = await destinationCollection()
        .findOne({}, { sort: { id: -1 } });

      const lastId = lastDestination?.id || 0;

      // Maintain an atomic ID counter
      const counters = db.collection("counters");

      try {
        await counters.updateOne(
          { _id: "destinations" },
          { $max: { seq: lastId } },
          { upsert: true }
        );
      } catch (error) {
        if (error.code !== 11000) throw error;
      }

      const counterResult = await counters.findOneAndUpdate(
        { _id: "destinations" },
        { $inc: { seq: 1 } },
        { returnDocument: "after" }
      );

      const counter = counterResult?.value ?? counterResult;
      const newId = counter.seq;

      const newDestination = {
        id: newId,
        name: name.trim(),
        country: country.trim(),
        category: category.trim(),
        shortDesc: shortDesc.trim(),
        description: description.trim(),
        image: image.trim(),
        status: "Active",
        createdAt: new Date()
      };

      await destinationCollection().insertOne(newDestination);

      res.status(201).json({
        message: "Destination added successfully",
        destination: newDestination
      });

    } catch (error) {
      console.error("Add Destination Error:", error);

      res.status(500).json({
        message: "Failed to add destination"
      });
    }
  }
);

// Update destination (Admin only)
router.put(
  "/:id",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid destination ID"
        });
      }

      const {
        name,
        country,
        category,
        shortDesc,
        description,
        image
      } = req.body;

      if (
        !name?.trim() ||
        !country?.trim() ||
        !category?.trim() ||
        !shortDesc?.trim() ||
        !description?.trim()
      ) {
        return res.status(400).json({
          message: "Please provide all required fields"
        });
      }

      const updateData = {
        name: name.trim(),
        country: country.trim(),
        category: category.trim(),
        shortDesc: shortDesc.trim(),
        description: description.trim(),
        updatedAt: new Date()
      };

      // Update image only when a new URL is provided
      if (typeof image === "string" && image.trim()) {
        updateData.image = image.trim();
      }

      const result = await destinationCollection().updateOne(
        { id },
        { $set: updateData }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          message: "Destination not found"
        });
      }

      res.json({
        message: "Destination updated successfully"
      });

    } catch (error) {
      console.error("Update Destination Error:", error);

      res.status(500).json({
        message: "Failed to update destination"
      });
    }
  }
);

// Deactivate destination (Soft Delete)
router.delete(
  "/:id",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid destination ID"
        });
      }

      const result = await destinationCollection().updateOne(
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
          message: "Destination not found"
        });
      }

      res.json({
        message: "Destination deactivated successfully"
      });

    } catch (error) {
      console.error("Deactivate Destination Error:", error);

      res.status(500).json({
        message: "Failed to deactivate destination"
      });
    }
  }
);

// Activate destination (Admin only)
router.patch(
  "/:id/activate",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid destination ID"
        });
      }

      const result = await destinationCollection().updateOne(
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
          message: "Destination not found"
        });
      }

      res.json({
        message: "Destination activated successfully"
      });

    } catch (error) {
      console.error("Activate Destination Error:", error);

      res.status(500).json({
        message: "Failed to activate destination"
      });
    }
  }
);

export default router;
