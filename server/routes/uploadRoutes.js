
import express from "express";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import { verifyRole } from "../middleware/verifyRole.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

router.post(
  "/package-image",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select an image",
        });
      }

      const fileData = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

      const result = await cloudinary.uploader.upload(fileData, {
        folder: "faithway/packages",
      });

      res.status(200).json({
        message: "Image uploaded successfully",
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });
    } catch (error) {
      console.error("Image upload failed:", error.message);

      res.status(500).json({
        message: "Image upload failed",
      });
    }
  }
);
router.post(
  "/destination-image",
  verifyFirebaseToken,
  verifyRole(["admin", "employee"]),
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select an image",
        });
      }

      const fileData = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

      const result = await cloudinary.uploader.upload(fileData, {
        folder: "faithway/destinations",
      });

      res.status(200).json({
        message: "Destination image uploaded successfully",
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });

    } catch (error) {
      console.error("Destination image upload failed:", error.message);

      res.status(500).json({
        message: "Destination image upload failed",
      });
    }
  }
);
// Upload hotel image (Admin only)
router.post(
  "/hotel-image",
  verifyFirebaseToken,
  verifyRole(["admin"]),
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select an image",
        });
      }

      const fileData = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

      const result = await cloudinary.uploader.upload(fileData, {
        folder: "faithway/hotels",
      });

      res.status(200).json({
        message: "Hotel image uploaded successfully",
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });

    } catch (error) {
      console.error("Hotel image upload failed:", error.message);

      res.status(500).json({
        message: "Hotel image upload failed",
      });
    }
  }
);
export default router;
