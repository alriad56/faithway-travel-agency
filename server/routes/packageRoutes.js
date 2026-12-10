
import express from "express";
import { getDB } from "../config/db.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import { verifyRole } from "../middleware/verifyRole.js";

const router = express.Router();

// Get all active packages
router.get("/", async (req, res) => {
  try {
    const db = getDB();

    const packages = await db
      .collection("packages")
      .find({ status: "Active" })
      .toArray();

    res.json(packages);

  } catch (error) {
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
        const db = getDB();
  
        const packages = await db
          .collection("packages")
          .find({})
          .sort({ id: -1 })
          .toArray();
  
        res.json(packages);
  
      } catch (error) {
        res.status(500).json({
          message: "Failed to fetch admin packages"
        });
      }
    }
  );
  
// Get single package
router.get("/:id", async (req, res) => {
  try {
    const db = getDB();
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({
        message: "Invalid package ID"
      });
    }

    const pkg = await db
      .collection("packages")
      .findOne({ id: id, status: "Active" });

    if (!pkg) {
      return res.status(404).json({
        message: "Package not found"
      });
    }

    res.json(pkg);

  } catch (error) {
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
        price,
        duration,
        image,
        gallery,
        description,
        itinerary,
        facilities,
        maxTravelers
      } = req.body;

      // Check required fields
      if (
        !name ||
        !destinationId ||
        price === undefined ||
        !duration ||
        !description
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
      const destination = await db
        .collection("destinations")
        .findOne({ id: numericDestinationId });

      if (!destination) {
        return res.status(404).json({
          message: "Destination not found"
        });
      }

      // Generate package ID
      const lastPackage = await db
        .collection("packages")
        .findOne({}, { sort: { id: -1 } });

      const newId = lastPackage ? lastPackage.id + 1 : 1;

      // Create package
      const newPackage = {
        id: newId,
        name: name.trim(),
        destinationId: numericDestinationId,
        destinationName: destination.name,
        category: destination.category,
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
      console.log(error);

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
          price,
          duration,
          description,
          maxTravelers,
          facilities,
          itinerary
        } = req.body;
  
        if (
          !name?.trim() ||
          !destinationId ||
          !price ||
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
  
        const destination = await db
          .collection("destinations")
          .findOne({ id: numericDestinationId });
  
        if (!destination) {
          return res.status(404).json({
            message: "Destination not found"
          });
        }
  
        const result = await db.collection("packages").updateOne(
          { id },
          {
            $set: {
              name: name.trim(),
              destinationId: numericDestinationId,
              destinationName: destination.name,
              category: destination.category,
              price: numericPrice,
              duration: duration.trim(),
              description: description.trim(),
              maxTravelers: Number(maxTravelers) || 20,
              facilities: Array.isArray(facilities) ? facilities : [],
              itinerary: Array.isArray(itinerary) ? itinerary : [],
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
          message: "Package updated successfully"
        });
  
      } catch (error) {
        console.log(error);
  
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
        console.log(error);
  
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
        console.log(error);
  
        res.status(500).json({
          message: "Failed to activate package"
        });
      }
    }
  );
  
export default router;
