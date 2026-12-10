
import express from "express";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import { getDB } from "../config/db.js";
const router = express.Router();

router.get("/me", verifyFirebaseToken, (req, res) => {
  res.json({
    message: "User authenticated successfully",
    user: {
      uid: req.user.uid,
      name: req.user.name,
      email: req.user.email,
      picture: req.user.picture
    }
  });
});

router.post("/sync", verifyFirebaseToken, async (req, res) => {
    try {
      const db = getDB();
  
      const uid = req.user.uid;
  
      // Check user already exists
      let user = await db.collection("users").findOne({ uid });
  
      // If new user, save in MongoDB
      if (!user) {
        const newUser = {
          uid: uid,
          name: req.user.name,
          email: req.user.email,
          photoURL: req.user.picture,
          role: "customer",
          createdAt: new Date()
        };
  
        await db.collection("users").insertOne(newUser);
  
        user = newUser;
      }
  
      res.json({
        message: "User synced successfully",
        user: user
      });
  
    } catch (error) {
      res.status(500).json({
        message: "Failed to sync user"
      });
    }
  });
  
export default router;
