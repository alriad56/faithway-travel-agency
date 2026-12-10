import express from "express";
import { getDB } from "../config/db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const db = getDB();

    const destinations = await db
      .collection("destinations")
      .find({})
      .toArray();

    res.json(destinations);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch destinations"
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const db = getDB();

    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({
        message: "Invalid destination ID"
      });
    }

    const destination = await db
      .collection("destinations")
      .findOne({ id: id });

    if (!destination) {
      return res.status(404).json({
        message: "Destination not found"
      });
    }

    res.json(destination);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch destination"
    });
  }
});

export default router;