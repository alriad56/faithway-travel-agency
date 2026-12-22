
import express from "express";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import { getDB } from "../config/db.js";

const router = express.Router();

// Get logged-in user
router.get("/me", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();

    const user = await db.collection("users").findOne({
      uid: req.user.uid
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      message: "User authenticated successfully",
      user
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to get user"
    });
  }
});


// Register user profile
router.post("/register", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();

    const { name, phone, role } = req.body;

    const uid = req.user.uid;
    const email = req.user.email?.toLowerCase();

    if (!name || !phone || !email) {
      return res.status(400).json({
        message: "Name, phone and email are required"
      });
    }

    if (!["customer", "employee"].includes(role)) {
      return res.status(400).json({
        message: "Invalid account type"
      });
    }

    const existingUser = await db.collection("users").findOne({
      uid
    });

    if (existingUser) {
      return res.status(409).json({
        message: "User profile already exists"
      });
    }

    const emailExists = await db.collection("users").findOne({
      email
    });

    if (emailExists) {
      return res.status(409).json({
        message: "This email is already registered"
      });
    }

    const newUser = {
      uid,
      name: name.trim(),
      email,
      phone: phone.trim(),
      photoURL: req.user.picture || "",
      role,
      status: role === "employee" ? "pending" : "active",
      createdAt: new Date()
    };

    await db.collection("users").insertOne(newUser);

    res.status(201).json({
      message: "Registration successful",
      user: newUser
    });

  } catch (error) {
    console.error("Registration Error:", error);

    res.status(500).json({
      message: "Registration failed"
    });
  }
});


// Sync Firebase user with MongoDB
router.post("/sync", verifyFirebaseToken, async (req, res) => {
  try {
    const db = getDB();

    const uid = req.user.uid;
    const email = req.user.email?.toLowerCase();

    let user = await db.collection("users").findOne({ uid });

    if (!user) {
      // Do not automatically create a customer profile
      // for a new Email/Password registration.
      const provider = req.user.firebase?.sign_in_provider;

      if (provider === "password") {
        return res.status(404).json({
          message: "Registration required"
        });
      }

      user = {
        uid,
        name: req.user.name || "",
        email,
        photoURL: req.user.picture || "",
        role: "customer",
        status: "active",
        createdAt: new Date()
      };

      await db.collection("users").insertOne(user);
    }

    res.json({
      message: "User synced successfully",
      user
    });

  } catch (error) {
    console.error("User Sync Error:", error);

    res.status(500).json({
      message: "Failed to sync user"
    });
  }
});

export default router;
